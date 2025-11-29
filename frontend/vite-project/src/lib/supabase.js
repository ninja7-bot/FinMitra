import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Get these from your Supabase project settings: https://app.supabase.com
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase credentials not found. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file');
  console.warn('⚠️ App will work in offline mode with localStorage fallback');
}

// Create Supabase client (use dummy values if not configured to prevent errors)
export const supabase = createClient(
  supabaseUrl || 'https://dummy.supabase.co',
  supabaseAnonKey || 'dummy-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);

// Database helper functions
export const db = {
  // Transactions
  async getTransactions(userId) {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async addTransaction(userId, transaction) {
    const { data, error } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        title: transaction.title || transaction.note,
        amount: transaction.amount,
        category: transaction.category,
        type: transaction.type,
        status: transaction.status || 'pending',
        date: transaction.date || new Date().toISOString().split('T')[0],
        note: transaction.note || transaction.title || '',
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async updateTransaction(transactionId, updates) {
    const { data, error } = await supabase
      .from('transactions')
      .update(updates)
      .eq('id', transactionId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async deleteTransaction(transactionId) {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', transactionId);
    
    if (error) throw error;
  },

  // Rewards
  async getRewardsData(userId) {
    const { data, error } = await supabase
      .from('rewards')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found
    return data || { user_id: userId, coins: 0 };
  },

  async updateRewardsCoins(userId, coins) {
    const { data, error } = await supabase
      .from('rewards')
      .upsert({
        user_id: userId,
        coins: coins,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getRedemptions(userId) {
    const { data, error } = await supabase
      .from('redemptions')
      .select('*')
      .eq('user_id', userId)
      .order('redeemed_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  async addRedemption(userId, redemption) {
    const { data, error } = await supabase
      .from('redemptions')
      .insert({
        user_id: userId,
        reward_id: redemption.rewardId,
        reward_name: redemption.rewardName,
        cost: redemption.cost,
        status: redemption.status || 'pending',
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },
};

