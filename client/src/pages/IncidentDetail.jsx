import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import useFetch from '../api/useFetch';
import Badge from '../components/Badge';
import IncidentForm from '../components/IncidentForm';
import { NEXT_ACTION } from '../components/constants';
import { useAuth } from '../context/AuthContext';

export default function IncidentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: incident, error: loadError, setData } = useFetch(`/incidents/${id}`);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loadError) return <p className="error" role="alert">{loadError}</p>;
  if (!incident) return <p>Loading...</p>;

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const send = async (path, method, body) =>
    setData(await api(`/incidents/${id}${path}`, { method, body }));

  const addUpdate = (e) => {
    e.preventDefault();
    run(async () => {
      await send('/updates', 'POST', { message });
      setMessage('');
    });
  };

  const remove = () => {
    if (!window.confirm('Delete this incident?')) return;
    run(async () => {
      await api(`/incidents/${id}`, { method: 'DELETE' });
      navigate('/');
    });
  };

  if (editing) {
    return (
      <>
        <h2>Edit incident</h2>
        <IncidentForm
          initial={{
            title: incident.title,
            description: incident.description,
            severity: incident.severity,
            assignee: incident.assignee?._id || '',
          }}
          submitLabel="Save changes"
          onCancel={() => setEditing(false)}
          onSubmit={async (form) => {
            await send('', 'PATCH', form);
            setEditing(false);
          }}
        />
      </>
    );
  }

  const action = NEXT_ACTION[incident.status];

  return (
    <>
      <article className="card">
        <h2>{incident.title}</h2>
        <div className="row">
          <Badge value={incident.severity} />
          <Badge value={incident.status} />
        </div>
        <p className="pre">{incident.description}</p>
        <small>
          Reported by {incident.reporter?.name} · Assigned to {incident.assignee?.name || 'nobody'}
        </small>
        <div className="row">
          <button disabled={busy} onClick={() => run(() => send('/status', 'PATCH', { status: action.status }))}>
            {action.label}
          </button>
          <button className="secondary" onClick={() => setEditing(true)}>Edit</button>
          {incident.reporter?._id === user._id && (
            <button className="danger" disabled={busy} onClick={remove}>Delete</button>
          )}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
      </article>

      <h3>Timeline</h3>
      {incident.updates.length === 0 && <p>No updates yet.</p>}
      {incident.updates.map((u) => (
        <div key={u._id} className="card">
          <p className="pre">{u.message}</p>
          <small>{u.author?.name} · {new Date(u.createdAt).toLocaleString()}</small>
        </div>
      ))}

      <form onSubmit={addUpdate} className="card">
        <label>
          Add an update
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} required maxLength={1000} rows={3} />
        </label>
        <button disabled={busy}>Post update</button>
      </form>
    </>
  );
}
