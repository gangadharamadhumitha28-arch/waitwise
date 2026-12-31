import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import QueueList from './pages/QueueList.jsx';
import QueueDetail from './pages/QueueDetail.jsx';
import TicketPage from './pages/TicketPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Manage from './pages/Manage.jsx';

export default function App() {
  const { loggedIn, logout } = useAuth();
  const staff = (page) => (loggedIn ? page : <Navigate to="/login" replace />);
  return (
    <>
      <nav>
        <Link to="/"><strong>WaitWise</strong></Link>
        <span>
          {loggedIn ? <><Link to="/dashboard">My queues</Link> <button onClick={logout}>Log out</button></> : <Link to="/login">Staff login</Link>}
        </span>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<QueueList />} />
          <Route path="/queues/:id" element={<QueueDetail />} />
          <Route path="/tickets/:id" element={<TicketPage />} />
          <Route path="/login" element={<AuthPage key="login" mode="login" />} />
          <Route path="/register" element={<AuthPage key="register" mode="register" />} />
          <Route path="/dashboard" element={staff(<Dashboard />)} />
          <Route path="/dashboard/queues/:id" element={staff(<Manage />)} />
          <Route path="*" element={<p>Page not found. <Link to="/">See all queues</Link></p>} />
        </Routes>
      </main>
    </>
  );
}
