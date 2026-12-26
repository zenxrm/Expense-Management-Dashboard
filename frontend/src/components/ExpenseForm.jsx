import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api, CATEGORY, CATEGORIES, MODES } from '../api';

const today = () => new Date().toLocaleDateString('en-CA');
const empty = () => ({ title: '', amount: '', category: 'Food', payment_mode: 'UPI', expense_date: today(), description: '' });

export default function ExpenseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/expenses/${id}`)
      .then(e => setForm({ ...e, description: e.description || '' }))
      .catch(err => setMessage({ ok: false, text: err.message }));
  }, [id]);

  const set = (name, value) => setForm(f => ({ ...f, [name]: value }));
  const change = e => set(e.target.name, e.target.value);

  const submit = async e => {
    e.preventDefault();
    if (!form.title.trim()) return setMessage({ ok: false, text: 'Title is required' });
    if (!(Number(form.amount) > 0)) return setMessage({ ok: false, text: 'Amount must be a positive number' });
    setSaving(true);
    try {
      await api(id ? `/expenses/${id}` : '/expenses', id ? 'PUT' : 'POST', form);
      if (id) return navigate('/dashboard');
      setForm(empty());
      setMessage({ ok: true, text: 'Expense added successfully' });
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const input = 'w-full border border-slate-300 rounded-xl p-3 mt-1 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500';
  const chip = active => `px-3 py-2 rounded-xl border text-sm font-medium transition ${active ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 hover:border-indigo-400'}`;

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl shadow-sm border p-6 md:p-8 max-w-2xl mx-auto space-y-5">
      <h2 className="text-2xl font-bold">{id ? 'Edit expense' : 'Add expense'}</h2>
      {message && (
        <p role="alert" className={`p-3 rounded-xl ${message.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {message.text} {message.ok && <Link to="/dashboard" className="underline font-semibold">View dashboard</Link>}
        </p>
      )}
      <label className="block font-medium">Amount (₹)
        <input className={input + ' text-3xl font-bold'} type="number" name="amount" min="0.01" step="0.01" placeholder="0" value={form.amount} onChange={change} required />
      </label>
      <label className="block font-medium">Title
        <input className={input} name="title" maxLength="255" placeholder="e.g. Lunch" value={form.title} onChange={change} required />
      </label>
      <div>
        <p className="font-medium mb-2">Category</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button type="button" key={c} aria-pressed={form.category === c} className={chip(form.category === c)} onClick={() => set('category', c)}>
              {CATEGORY[c].icon} {c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="font-medium mb-2">Payment mode</p>
        <div className="flex flex-wrap gap-2">
          {MODES.map(m => (
            <button type="button" key={m} aria-pressed={form.payment_mode === m} className={chip(form.payment_mode === m)} onClick={() => set('payment_mode', m)}>{m}</button>
          ))}
        </div>
      </div>
      <label className="block font-medium">Date
        <input className={input} type="date" name="expense_date" value={form.expense_date} onChange={change} required />
      </label>
      <label className="block font-medium">Description (optional)
        <textarea className={input} rows="3" name="description" value={form.description} onChange={change} />
      </label>
      <button disabled={saving} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl disabled:opacity-50">
        {saving ? 'Saving...' : id ? 'Save changes' : 'Add expense'}
      </button>
    </form>
  );
}