import { useState } from 'react';

const emptyForm = {
  company: '',
  role: '',
  status: 'Applied',
  appliedDate: new Date().toISOString().slice(0, 10),
  notes: '',
};

export default function ApplicationForm({ onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSaving(true);
      await onAdd(form);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card form-card">
      <h2>Add Application</h2>
      {error && <p className="error-banner">{error}</p>}

      <div className="form-grid">
        <label>
          Company *
          <input
            name="company"
            value={form.company}
            onChange={handleChange}
            placeholder="Frigga Cloud Labs"
            required
          />
        </label>

        <label>
          Role *
          <input
            name="role"
            value={form.role}
            onChange={handleChange}
            placeholder="Software Developer Intern"
            required
          />
        </label>

        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="Applied">Applied</option>
            <option value="Interviewing">Interviewing</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </label>

        <label>
          Date Applied
          <input
            type="date"
            name="appliedDate"
            value={form.appliedDate}
            onChange={handleChange}
          />
        </label>
      </div>

      <label className="notes-field">
        Notes
        <input
          name="notes"
          value={form.notes}
          onChange={handleChange}
          placeholder="Round details, recruiter name, etc."
        />
      </label>

      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? 'Adding...' : 'Add Application'}
      </button>
    </form>
  );
}