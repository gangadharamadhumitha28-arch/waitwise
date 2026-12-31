import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { usePoll } from '../components/usePoll.js';
import Status from '../components/Status.jsx';

export default function QueueDetail() {
  const { id } = useParams();
  const { data: q, loading, error } = usePoll(`/queues/${id}`);
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function join(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const t = await api(`/queues/${id}/tickets`, { method: 'POST', body: { customerName: name } });
      localStorage.setItem(`ticket:${t.id}`, t.key);
      navigate(`/tickets/${t.id}`);
    } catch (err) {
      setProblem(err.message);
      setBusy(false);
    }
  }
  return (
    <>
      <Status loading={loading} error={error || problem} />
      {q && <>
        <h1>{q.name}</h1>
        <p>{q.location}. {q.waiting} waiting, about {q.avgServiceMinutes} minutes each.</p>
        {q.isOpen ? (
          <form onSubmit={join}>
            <label>Your name <input required minLength="2" maxLength="50" value={name} onChange={(e) => setName(e.target.value)} /></label>
            <button disabled={busy}>Join queue</button>
          </form>
        ) : <p>This queue is closed right now.</p>}
      </>}
    </>
  );
}
