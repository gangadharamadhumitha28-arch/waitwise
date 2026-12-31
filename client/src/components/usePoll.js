import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

// Loads a path now and again every 5 seconds.
export function usePoll(path, key) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const { logout } = useAuth();
  const reload = useCallback(async () => {
    try {
      setState({ data: await api(path, { key }), error: '', loading: false });
    } catch (e) {
      if (e.status === 401) logout();
      setState((s) => ({ ...s, error: e.message, loading: false }));
    }
  }, [path, key]);
  useEffect(() => {
    reload();
    const id = setInterval(reload, 5000);
    return () => clearInterval(id);
  }, [reload]);
  return { ...state, reload };
}
