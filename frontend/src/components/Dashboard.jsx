import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { api, CATEGORY, CATEGORIES, money } from '../api';

const NO_FILTERS = { search: '', category: '', from: '', to: '' };
const card = 'bg-white rounded-2xl border shadow-sm p-5';
const field = 'border border-slate-300 rounded-xl p-2 bg-white';
const showDate = d => new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export default function Dashboard() {
  const [expenses, setExpenses] = useState([]);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState({ key: 'expense_date', dir: -1 });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => api('/expenses')
    .then(data => { setExpenses(data); setError(''); })
    .catch(err => setError(err.message))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const remove = async e => {
    if (!window.confirm(`Delete "${e.title}"?`)) return;
    try {
      await api(`/expenses/${e.id}`, 'DELETE');
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const top = expenses.reduce((a, e) => (!a || e.amount > a.amount ? e : a), null);
  const byCategory = CATEGORIES.map(name => {
    const value = expenses.filter(e => e.category === name).reduce((s, e) => s + e.amount, 0);
    return { name, value, percent: total ? (value / total) * 100 : 0, ...CATEGORY[name] };
  }).filter(c => c.value > 0).sort((a, b) => b.value - a.value);

  const q = filters.search.trim().toLowerCase();
  const shown = expenses.filter(e =>
    (!q || `${e.title} ${e.description || ''}`.toLowerCase().includes(q)) &&
    (!filters.category || e.category === filters.category) &&
    (!filters.from || e.expense_date >= filters.from) &&
    (!filters.to || e.expense_date <= filters.to)
  ).sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);

  const set = (name, value) => setFilters(f => ({ ...f, [name]: value }));
  const change = e => set(e.target.name, e.target.value);
  const toggle = name => set('category', filters.category === name ? '' : name);
  const sortBy = key => setSort(s => ({ key, dir: s.key === key ? -s.dir : -1 }));
  const head = (label, key) => (
    <th className="p-3">
      <button onClick={() => sortBy(key)} className="font-semibold">{label} {sort.key === key ? (sort.dir > 0 ? '▲' : '▼') : '↕'}</button>
    </th>
  );

  if (loading) return <p className="text-center py-20 text-slate-500">Loading your expenses...</p>;

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="bg-red-50 text-red-700 p-3 rounded-xl">{error}</p>}

      <div className="grid md:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 bg-indigo-600 text-white">
          <p>Total expenses</p>
          <p className="text-3xl font-extrabold break-words">{money(total)}</p>
        </div>
        <div className={card}>
          <p className="text-slate-500">Transactions</p>
          <p className="text-3xl font-extrabold">{expenses.length}</p>
        </div>
        <div className={card}>
          <p className="text-slate-500">Highest expense</p>
          <p className="text-3xl font-extrabold">{money(top?.amount || 0)}</p>
          <p className="text-sm text-slate-500 truncate">{top?.title}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className={card}>
          <h3 className="font-bold">Spending split</h3>
          <p className="text-sm text-slate-500">Click a slice to filter the table</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={3} onClick={d => toggle(d.name)} label={({ percent }) => `${(percent * 100).toFixed(1)}%`}>
                {byCategory.map(c => (
                  <Cell key={c.name} fill={c.color} cursor="pointer" opacity={!filters.category || filters.category === c.name ? 1 : 0.3} />
                ))}
              </Pie>
              <Tooltip formatter={v => `${money(v)} (${((v / total) * 100).toFixed(1)}%)`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className={card}>
          <h3 className="font-bold mb-3">Category summary</h3>
          {byCategory.length === 0 && <p className="text-slate-500">No expenses yet.</p>}
          {byCategory.map(c => (
            <button key={c.name} onClick={() => toggle(c.name)} className={`w-full text-left rounded-xl p-2 hover:bg-slate-50 ${filters.category === c.name ? 'bg-indigo-50' : ''}`}>
              <span className="flex justify-between">
                <span className="font-medium">{c.icon} {c.name}</span>
                <span>{money(c.value)} · {c.percent.toFixed(1)}%</span>
              </span>
              <span className="block h-2 bg-slate-100 rounded-full mt-1">
                <span className="block h-2 rounded-full" style={{ width: `${c.percent}%`, background: c.color }} />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={card}>
        <h3 className="font-bold mb-3">Recent transactions ({shown.length})</h3>
        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <input className={field + ' flex-1 min-w-[200px]'} name="search" placeholder="🔍 Search title or description" value={filters.search} onChange={change} />
          <select className={field} name="category" value={filters.category} onChange={change}>
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <label>From <input className={field} type="date" name="from" value={filters.from} onChange={change} /></label>
          <label>To <input className={field} type="date" name="to" value={filters.to} onChange={change} /></label>
          <button className="text-indigo-600 font-semibold" onClick={() => setFilters(NO_FILTERS)}>Clear filters</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-sm">
              <tr>
                {head('Title', 'title')}
                {head('Amount', 'amount')}
                <th className="p-3">Category</th>
                <th className="p-3">Payment mode</th>
                {head('Date', 'expense_date')}
                <th className="p-3">Description</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map(e => (
                <tr key={e.id} className="border-t hover:bg-slate-50">
                  <td className="p-3 font-medium">{e.title}</td>
                  <td className="p-3 font-bold">{money(e.amount)}</td>
                  <td className="p-3 whitespace-nowrap">{CATEGORY[e.category]?.icon} {e.category}</td>
                  <td className="p-3">{e.payment_mode}</td>
                  <td className="p-3 whitespace-nowrap">{showDate(e.expense_date)}</td>
                  <td className="p-3 text-slate-500">{e.description || '-'}</td>
                  <td className="p-3 whitespace-nowrap">
                    <Link to={`/edit/${e.id}`} className="text-indigo-600 font-medium mr-3">Edit</Link>
                    <button onClick={() => remove(e)} className="text-red-600 font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && (
          <p className="text-center text-slate-500 py-8">
            No expenses to show. <Link to="/" className="text-indigo-600 underline">Add one</Link> or clear the filters.
          </p>
        )}
      </div>
    </div>
  );
}