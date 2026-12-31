import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { usePoll } from '../components/usePoll.js';
import Status from '../components/Status.jsx';

const empty = { name: '', location: '', avgServiceMinutes: 5 };

export default function Dashboard() {
  const { data, loading, error, reload } = usePoll('/queues/mine');
  const [form, setForm] = useState(empty);
  const [problem, setProblem] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  async function create(e) {
    e.preventDefault();
    try {
      await api('/queues', { method: 'POST', body: { ...form, avgServiceMinutes: Number(form.avgServiceMinutes) } });
      setForm(empty); setProblem(''); reload();
    } catch (err) { setProblem(err.message); }
  }
  return (
    <>
      <h1>My queues</h1>
      <Status loading={loading} error={error || problem} />
      {data?.length === 0 && <p>Create your first queue below.</p>}
      {data?.map((q) => <Link className="row" key={q.id} to={`/dashboard/queues/${q.id}`}><strong>{q.name}</strong><span>{q.waiting} waiting, {q.isOpen ? 'open' : 'closed'}</span></Link>)}
      <form onSubmit={create}>
        <h2>New queue</h2>
        <label>Name <input required minLength="2" value={form.name} onChange={set('name')} /></label>
        <label>Location <input required minLength="2" value={form.location} onChange={set('location')} /></label>
        <label>Minutes per person <input type="number" min="1" max="120" required value={form.avgServiceMinutes} onChange={set('avgServiceMinutes')} /></label>
        <button>Create queue</button>
      </form>
    </>
  );
}
