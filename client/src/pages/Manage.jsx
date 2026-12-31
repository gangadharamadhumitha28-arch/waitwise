import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { usePoll } from '../components/usePoll.js';
import Status from '../components/Status.jsx';

export default function Manage() {
  const { id } = useParams();
  const queue = usePoll(`/queues/${id}`);
  const line = usePoll(`/queues/${id}/tickets`);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [minutes, setMinutes] = useState('');

  async function act(path, method, body) {
    setBusy(true); setProblem('');
    try { await api(path, { method, body }); await Promise.all([queue.reload(), line.reload()]); }
    catch (e) { setProblem(e.message); }
    setBusy(false);
  }
  const serving = line.data?.find((t) => t.status === 'serving');
  return (
    <>
      <h1>{queue.data?.name}</h1>
      <Status loading={line.loading} error={line.error || problem} />
      {queue.data && line.data && <>
        <p>
          <button disabled={busy} onClick={() => act(`/queues/${id}/next`, 'POST')}>Call next</button>{' '}
          <button disabled={busy} onClick={() => act(`/queues/${id}`, 'PATCH', { isOpen: !queue.data.isOpen })}>{queue.data.isOpen ? 'Close queue' : 'Open queue'}</button>
        </p>
        <form onSubmit={(e) => { e.preventDefault(); act(`/queues/${id}`, 'PATCH', { avgServiceMinutes: Number(minutes) }); }}>
          <label>Minutes per person (now {queue.data.avgServiceMinutes}) <input type="number" min="1" max="120" required value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
          <button disabled={busy}>Save time</button>
        </form>
        {serving && <p>Serving token {serving.tokenNumber}{' '}
          <button disabled={busy} onClick={() => act(`/tickets/${serving._id}/status`, 'PATCH', { status: 'done' })}>Done</button>{' '}
          <button disabled={busy} onClick={() => act(`/tickets/${serving._id}/status`, 'PATCH', { status: 'skipped' })}>Skip</button></p>}
        {line.data.length === 0 && <p>Nobody is in line.</p>}
        {line.data.map((t) => <div className="row" key={t._id}><strong>{t.tokenNumber}. {t.customerName}</strong><span>{t.status}</span></div>)}
      </>}
    </>
  );
}
