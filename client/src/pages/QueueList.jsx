import { Link } from 'react-router-dom';
import { usePoll } from '../components/usePoll.js';
import Status from '../components/Status.jsx';

export default function QueueList() {
  const { data, loading, error } = usePoll('/queues');
  return (
    <>
      <h1>Check the crowd before you go</h1>
      <Status loading={loading} error={error} />
      {data?.length === 0 && <p>No queues yet. Staff can log in and create one.</p>}
      {data?.map((q) => (
        <Link className="row" key={q.id} to={`/queues/${q.id}`}>
          <span><strong>{q.name}</strong><br />{q.location}</span>
          <span className={`crowd ${q.crowd}`}>{q.isOpen ? `${q.crowd} crowd, ${q.waiting} waiting` : 'Closed'}</span>
        </Link>
      ))}
    </>
  );
}
