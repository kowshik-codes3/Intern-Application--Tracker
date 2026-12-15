import { useEffect, useState } from 'react';
import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from './api/applications';
import ApplicationForm from './components/ApplicationForm';
import StatusFilter from './components/StatusFilter';
import ApplicationList from './components/ApplicationList';
import './App.css';

export default function App() {
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getApplications()
      .then(setApps)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleAdd = async (formData) => {
    const created = await createApplication(formData);
    setApps((prev) => [created, ...prev]);
  };

  const handleStatusChange = async (id, status) => {
    try {
      const updated = await updateApplication(id, { status });
      setApps((prev) => prev.map((a) => (a._id === id ? updated : a)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteApplication(id);
      setApps((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const total = apps.length;
  const activeCount = apps.filter(
    (a) => a.status === 'Applied' || a.status === 'Interviewing'
  ).length;
  const offersCount = apps.filter((a) => a.status === 'Offer').length;
  const interviewRate = total
    ? Math.round(
        (apps.filter((a) => a.status === 'Interviewing' || a.status === 'Offer')
          .length /
          total) *
          100
      )
    : 0;

  const filteredApps = apps.filter((a) => {
    const matchesStatus = filter === 'All' || a.status === filter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      a.company.toLowerCase().includes(term) ||
      a.role.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="container">
      <header className="app-header">
        <h1>Internship Application Tracker</h1>
        <p>Keep track of your applications and interview stages.</p>
      </header>

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Total Applied</span>
          <strong className="stat-value">{total}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Active Pipeline</span>
          <strong className="stat-value">{activeCount}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Offers</span>
          <strong className="stat-value">{offersCount}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Interview Rate</span>
          <strong className="stat-value">{interviewRate}%</strong>
        </div>
      </div>

      <ApplicationForm onAdd={handleAdd} />

      <section className="board-section">
        <div className="board-top">
          <h2>Applications</h2>
          <input
            type="search"
            className="search-input"
            placeholder="Search company or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-row">
          <StatusFilter active={filter} onChange={setFilter} apps={apps} />
        </div>

        {error && <p className="error-banner">{error}</p>}

        {loading ? (
          <p className="loading-text">Loading...</p>
        ) : (
          <ApplicationList
            apps={filteredApps}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )}
      </section>
    </div>
  );
}