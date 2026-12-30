import { useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(new FormData(e.target));
      login(await api(`/auth/${mode}`, { method: 'POST', body }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <h1>Incident Tracker</h1>
      <form onSubmit={handleSubmit} className="card">
        <h2>{isRegister ? 'Create account' : 'Log in'}</h2>
        {isRegister && (
          <label>Name<input name="name" required minLength={2} maxLength={60} /></label>
        )}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="password" type="password" required minLength={8} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{isRegister ? 'Sign up' : 'Log in'}</button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setMode(isRegister ? 'login' : 'register');
            setError('');
          }}
        >
          {isRegister ? 'I already have an account' : 'Create a new account'}
        </button>
      </form>
    </main>
  );
}
