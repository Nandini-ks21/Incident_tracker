import { useEffect, useState } from 'react';
import { api } from './client';

export default function useFetch(path) {
  const [state, setState] = useState({ path: null, data: null, error: '' });

  useEffect(() => {
    let cancelled = false; // ignore responses that arrive after the path changed
    api(path)
      .then((data) => !cancelled && setState({ path, data, error: '' }))
      .catch((err) => !cancelled && setState({ path, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [path]);

  const current = state.path === path;
  return {
    data: current ? state.data : null,
    error: current ? state.error : '',
    setData: (data) => setState({ path, data, error: '' }),
  };
}
