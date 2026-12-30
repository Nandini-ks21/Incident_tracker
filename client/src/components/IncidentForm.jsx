import { useState } from 'react';
import useFetch from '../api/useFetch';
import { SEVERITIES } from './constants';

const EMPTY = { title: '', description: '', severity: 'medium', assignee: '' };

export default function IncidentForm({ initial = EMPTY, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { data: users, error: usersError } = useFetch('/auth/users');

  const bind = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <label>
        Title
        <input {...bind('title')} required minLength={3} maxLength={120} />
      </label>
      <label>
        Description
        <textarea {...bind('description')} required minLength={5} maxLength={2000} rows={5} />
      </label>
      <label>
        Severity
        <select {...bind('severity')}>
          {SEVERITIES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>
        Assignee
        <select {...bind('assignee')} disabled={!users}>
          <option value="">Unassigned</option>
          {users?.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
        </select>
      </label>
      {(error || usersError) && <p className="error" role="alert">{error || usersError}</p>}
      <div className="row">
        <button disabled={busy || !users}>{submitLabel}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
