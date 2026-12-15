const STATUSES = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

export default function ApplicationList({ apps, onStatusChange, onDelete }) {
  if (!apps.length) {
    return <div className="card empty-state">No applications here yet.</div>;
  }

  return (
    <div className="list-grid">
      {apps.map((app) => (
        <div key={app._id} className="card item-card">
          <div className="item-header">
            <div>
              <h3>{app.role}</h3>
              <p className="company-name">{app.company}</p>
            </div>
            <span className={`badge badge-${app.status.toLowerCase()}`}>
              {app.status}
            </span>
          </div>

          <p className="meta-text">
            Applied: {new Date(app.appliedDate).toLocaleDateString()}
          </p>

          {app.notes && <p className="notes-text">{app.notes}</p>}

          <div className="item-actions">
            <select
              value={app.status}
              onChange={(e) => onStatusChange(app._id, e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <button
              type="button"
              className="btn-danger"
              onClick={() => onDelete(app._id)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
