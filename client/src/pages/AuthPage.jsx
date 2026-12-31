import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isNew = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const field = (name, label, type, extra) => (
    <label>{label} <input type={type} required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...extra} /></label>
  );
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const { token } = await api(`/auth/${mode}`, { method: 'POST', body: form });
      login(token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <h1>{isNew ? 'Create a staff account' : 'Staff login'}</h1>
      {isNew && field('name', 'Name', 'text', { minLength: 2 })}
      {field('email', 'Email', 'email')}
      {field('password', 'Password', 'password', { minLength: 8 })}
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
      <Link to={isNew ? '/login' : '/register'}>{isNew ? 'I already have an account' : 'Create an account'}</Link>
    </form>
  );
}
