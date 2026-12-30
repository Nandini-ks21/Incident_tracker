import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import IncidentForm from '../components/IncidentForm';

export default function NewIncident() {
  const navigate = useNavigate();

  async function create(form) {
    const created = await api('/incidents', { method: 'POST', body: form });
    navigate(`/incidents/${created._id}`);
  }

  return (
    <>
      <h2>New incident</h2>
      <IncidentForm submitLabel="Create incident" onSubmit={create} onCancel={() => navigate('/')} />
    </>
  );
}
