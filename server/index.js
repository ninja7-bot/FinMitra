import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const PORT = process.env.PORT || 4000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

let genAI = null;
if (!GEMINI_API_KEY) {
  console.warn('⚠️ GEMINI_API_KEY not found. The AI advisor endpoint will return an error until it is provided.');
} else {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ai-advisor' });
});

app.post('/api/ai-advisor', async (req, res) => {
  try {
    if (!genAI) {
      return res.status(500).json({ error: 'AI service is not configured. Please set GEMINI_API_KEY.' });
    }

    const { question, transactions = [] } = req.body || {};
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'A user question is required.' });
    }

    const cleanedTransactions = (Array.isArray(transactions) ? transactions : [])
      .slice(0, 40)
      .map((tx) => ({
        title: tx.title || tx.note || 'Transaction',
        amount: Number(tx.amount) || 0,
        category: tx.category || 'General',
        type: tx.type || (tx.amount >= 0 ? 'income' : 'expense'),
        date: tx.date || '',
        status: tx.status || 'pending',
      }));

    const summary = buildFinancialSummary(cleanedTransactions);
    const prompt = buildPrompt(question, summary, cleanedTransactions);

    const model = genAI.getGenerativeModel({ model: GEMINI_MODEL });
    const result = await model.generateContent(prompt);
    const answer = result?.response?.text()?.trim();

    return res.json({
      summary,
      answer: answer || "I couldn't generate advice right now. Please try again shortly.",
    });
  } catch (error) {
    console.error('AI advisor error:', error);
    return res.status(500).json({ error: 'Failed to generate AI advice. Please try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`✨ AI advisor server ready at http://localhost:${PORT}`);
});

function buildFinancialSummary(transactions) {
  if (!transactions.length) {
    return {
      totalIncome: 0,
      totalExpense: 0,
      netSavings: 0,
      topCategories: [],
    };
  }

  let totalIncome = 0;
  let totalExpense = 0;
  const categoryMap = {};

  transactions.forEach((tx) => {
    if (tx.amount >= 0) totalIncome += tx.amount;
    else totalExpense += Math.abs(tx.amount);

    const key = tx.category || 'General';
    categoryMap[key] = (categoryMap[key] || 0) + Math.abs(tx.amount);
  });

  const topCategories = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, amount]) => ({
      category,
      amount,
    }));

  return {
    totalIncome,
    totalExpense,
    netSavings: totalIncome - totalExpense,
    topCategories,
  };
}

function buildPrompt(question, summary, transactions) {
  const txLines = transactions
    .slice(0, 20)
    .map(
      (tx) =>
        `${tx.date || 'Recent'} • ${tx.category}: ${tx.title} (${tx.type === 'income' ? '+' : '-'}₹${Math.abs(
          tx.amount
        ).toLocaleString('en-IN')})`
    )
    .join('\n');

  const categoriesText = summary.topCategories
    .map((cat) => `- ${cat.category}: ₹${Math.round(cat.amount).toLocaleString('en-IN')}`)
    .join('\n');

  return `
You are FinMitra AI, a wealth advisor that delivers precise, empathetic financial coaching in plain English.

User financial summary:
- Total Income: ₹${Math.round(summary.totalIncome).toLocaleString('en-IN')}
- Total Expense: ₹${Math.round(summary.totalExpense).toLocaleString('en-IN')}
- Net Savings: ₹${Math.round(summary.netSavings).toLocaleString('en-IN')}

Biggest spend categories:
${categoriesText || '- Not enough data yet'}

Recent transactions:
${txLines || '- Not enough transactions submitted'}

User question: "${question}"

Respond with:
1. Quick diagnostic (what stands out)
2. Wasteful spending or risks
3. Suggested reallocations or habit nudges (action items)
4. Optional long-term tip

Keep it under 200 words, use bullet points when helpful, and always mention rupee figures as ₹.
`;
}

