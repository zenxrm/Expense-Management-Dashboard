import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import ExpenseForm from './components/ExpenseForm';
import Dashboard from './components/Dashboard';

const link = ({ isActive }) =>
  `px-4 py-2 rounded-full text-sm font-semibold transition ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-100 text-slate-800">
        <header className="bg-white border-b sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap justify-between items-center gap-3">
            <h1 className="text-xl font-extrabold">💰 Expense Management</h1>
            <nav className="flex gap-2">
              <NavLink to="/" className={link} end>+ Add expense</NavLink>
              <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
            </nav>
          </div>
        </header>
        <main className="max-w-6xl mx-auto p-4 md:py-8">
          <Routes>
            <Route path="/" element={<ExpenseForm key="add" />} />
            <Route path="/edit/:id" element={<ExpenseForm key="edit" />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}