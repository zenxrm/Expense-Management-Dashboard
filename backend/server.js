const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  ssl: process.env.DB_SSL === 'true' ? {
    minVersion: 'TLSv1.2',
    ca: process.env.DB_SSL_CA,
    rejectUnauthorized: true
} : undefined,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true,
  decimalNumbers: true
}).promise();

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Bills', 'Entertainment', 'Others'];
const MODES = ['Cash', 'UPI', 'Debit/Credit Card', 'Net Banking'];

function validate(b = {}) {
  if (typeof b.title !== 'string' || !b.title.trim() || b.title.length > 255) return 'Title is required (max 255 characters)';
  const amount = Number(b.amount);
  if (!(amount >= 0.01 && amount <= 99999999.99)) return 'Amount must be a positive number';
  if (!CATEGORIES.includes(b.category)) return 'Invalid category';
  if (!MODES.includes(b.payment_mode)) return 'Invalid payment mode';
  const d = new Date(b.expense_date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.expense_date) || isNaN(d) || d.toISOString().slice(0, 10) !== b.expense_date) return 'Valid date is required';
  return null;
}

const values = b => [b.title.trim(), Number(b.amount), b.category, b.payment_mode, b.expense_date, b.description || ''];

const handle = fn => (req, res) => fn(req, res).catch(err => {
  console.error(err);
  res.status(500).json({ error: 'Database error' });
});

app.get('/api/expenses', handle(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM expenses ORDER BY expense_date DESC, id DESC');
  res.json(rows);
}));

// Needed by the Edit page to load one expense
app.get('/api/expenses/:id', handle(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: 'Expense not found' });
  res.json(rows[0]);
}));

app.post('/api/expenses', handle(async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const [result] = await db.query(
    'INSERT INTO expenses (title, amount, category, payment_mode, expense_date, description) VALUES (?, ?, ?, ?, ?, ?)',
    values(req.body));
  res.status(201).json({ id: result.insertId });
}));

// Saves the edited expense
app.put('/api/expenses/:id', handle(async (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });
  const [result] = await db.query(
    'UPDATE expenses SET title=?, amount=?, category=?, payment_mode=?, expense_date=?, description=? WHERE id=?',
    [...values(req.body), req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Expense not found' });
  res.json({ message: 'Updated' });
}));

app.delete('/api/expenses/:id', handle(async (req, res) => {
  const [result] = await db.query('DELETE FROM expenses WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: 'Expense not found' });
  res.json({ message: 'Deleted' });
}));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`NEW server running on port ${PORT}`));
