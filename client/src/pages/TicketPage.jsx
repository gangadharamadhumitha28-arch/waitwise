import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { usePoll } from '../components/usePoll.js';
import Status from '../components/Status.jsx';

const messages = { serving: 'It’s your turn', done: 'Your visit is complete', skipped: 'Your turn was skipped. Please ask the staff.', cancelled: 'You left the queue' };

export default function TicketPage() {
  const { id } = useParams();
  const key = localStorage.getItem(`ticket:${id}`) || '';
  const { data: t, loading, error, reload } = usePoll(`/tickets/${id}`, key);
  const [problem, setProblem] = useState('');
  const cancel = () => api(`/tickets/${id}/cancel`, { method: 'PATCH', key }).then(reload).catch((e) => setProblem(e.message));
  return (
    <>
      <Status loading={loading} error={error || problem} />
      {t && <div className={`ticket ${t.status}`} aria-live="polite">
        <p>{t.queueName}, {t.customerName}</p>
        <div className="token">{t.tokenNumber}</div>
        {t.status === 'waiting' ? <>
          <h2>{t.ahead} ahead of you, about {t.estimatedMinutes} min</h2>
          <button onClick={cancel}>Leave queue</button>
        </> : <h2>{messages[t.status]}</h2>}
      </div>}
    </>
  );
}
