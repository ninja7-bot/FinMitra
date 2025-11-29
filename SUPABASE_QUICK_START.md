# Supabase Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### 1. Create Supabase Project
- Go to [https://app.supabase.com](https://app.supabase.com)
- Sign up/Login → Click "New Project"
- Fill in project details and wait ~2 minutes for setup

### 2. Get Your Keys
- In Supabase dashboard: **Settings** → **API**
- Copy:
  - **Project URL**
  - **anon/public key**

### 3. Set Environment Variables
Create `frontend/vite-project/.env`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Create Database Tables
- Go to **SQL Editor** in Supabase
- Copy and paste the SQL from `SUPABASE_SETUP.md` (Step 4)
- Click "Run"

### 5. Test It!
```bash
cd frontend/vite-project
npm run dev
```

## ✅ What's Integrated

- ✅ **Transactions** - All saved to Supabase
- ✅ **Rewards System** - Coins and redemptions in database
- ✅ **Authentication** - Ready for user accounts
- ✅ **Fallback** - Works with localStorage if Supabase not configured

## 🔄 How It Works

1. **Without Supabase**: App uses localStorage (works offline)
2. **With Supabase**: App automatically uses database when configured
3. **Authentication**: Users can sign up/login (optional for now)

## 📝 Next Steps

- See `SUPABASE_SETUP.md` for detailed setup
- Enable authentication if you want user accounts
- Customize RLS policies for your needs

## 🆘 Troubleshooting

**"Invalid API key"**
- Check `.env` file has correct values
- Restart dev server after changing `.env`

**Tables not found**
- Run the SQL script in SQL Editor
- Check table names match exactly

**Data not saving**
- Check browser console for errors
- Verify RLS policies are set up correctly

