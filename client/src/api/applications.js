const API_URL = '/api/applications';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const getApplications = () => request(API_URL);

export const createApplication = (body) =>
  request(API_URL, { method: 'POST', body: JSON.stringify(body) });

export const updateApplication = (id, body) =>
  request(`${API_URL}/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteApplication = (id) =>
  request(`${API_URL}/${id}`, { method: 'DELETE' });