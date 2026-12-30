import { Link, useSearchParams } from 'react-router-dom';
import useFetch from '../api/useFetch';
import Badge from '../components/Badge';
import { SEVERITIES, STATUSES } from '../components/constants';

const formatDuration = (minutes) => {
  if (minutes === null) return '-';
  if (minutes < 1) return '< 1 min';
  return minutes < 60 ? `${minutes} min` : `${(minutes / 60).toFixed(1)} h`;
};

export default function Dashboard() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const { data: stats } = useFetch('/incidents/stats');
  const { data, error } = useFetch(`/incidents?${params}`);

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  }

  const filter = (key, label, options) => (
    <label>
      {label}
      <select value={params.get(key) || ''} onChange={(e) => setFilter(key, e.target.value)}>
        <option value="">All</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <>
      {stats && (
        <section className="stats">
          {SEVERITIES.map((s) => (
            <div key={s} className="card">
              <strong>{stats.activeBySeverity[s]}</strong>Active {s}
            </div>
          ))}
          <div className="card">
            <strong>{formatDuration(stats.avgResolutionMinutes)}</strong>Avg. resolution time
          </div>
        </section>
      )}

      <div className="row">
        {filter('status', 'Status', STATUSES)}
        {filter('severity', 'Severity', SEVERITIES)}
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {!data && !error && <p>Loading...</p>}
      {data?.items.length === 0 && <p className="card">No incidents found.</p>}

      {data?.items.map((item) => (
        <Link key={item._id} to={`/incidents/${item._id}`} className="card item">
          <div>
            <h3>{item.title}</h3>
            <small>
              {new Date(item.createdAt).toLocaleString()} · {item.assignee?.name || 'Unassigned'}
            </small>
          </div>
          <div className="row">
            <Badge value={item.severity} />
            <Badge value={item.status} />
          </div>
        </Link>
      ))}

      {data && data.pages > 1 && (
        <div className="row">
          <button disabled={page <= 1} onClick={() => setFilter('page', String(page - 1))}>Previous</button>
          <span>Page {page} of {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setFilter('page', String(page + 1))}>Next</button>
        </div>
      )}
    </>
  );
}
