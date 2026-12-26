const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Converts amount to a number and timestamp to YYYY-MM-DD
const clean = e => ({
  ...e,
  amount: Number(e.amount),
  expense_date: e.expense_date.length > 10 ? new Date(e.expense_date).toLocaleDateString('en-CA') : e.expense_date
});

export async function api(path, method = 'GET', body) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the backend is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed. Restart the backend with the latest server.js.');
  if (Array.isArray(data)) return data.map(clean);
  return data.expense_date ? clean(data) : data;
}

export const CATEGORY = {
  Food: { icon: '🍔', color: '#f97316' },
  Travel: { icon: '🚇', color: '#0ea5e9' },
  Shopping: { icon: '🛍️', color: '#ec4899' },
  Bills: { icon: '💡', color: '#eab308' },
  Entertainment: { icon: '🎬', color: '#8b5cf6' },
  Others: { icon: '📦', color: '#64748b' }
};
export const CATEGORIES = Object.keys(CATEGORY);
export const MODES = ['Cash', 'UPI', 'Debit/Credit Card', 'Net Banking'];
export const money = n => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });