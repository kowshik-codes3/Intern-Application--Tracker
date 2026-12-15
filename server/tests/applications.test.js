require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Application = require('../models/Application');

beforeAll(async () => {
  const testUri = process.env.MONGO_URI.replace('/applicationTracker', '/applicationTracker_test');
  await mongoose.connect(testUri);
});

afterEach(async () => {
  await Application.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('Applications API', () => {
  it('creates an application', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Frigga Cloud Labs',
      role: 'Software Developer Intern',
      status: 'Applied',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.company).toBe('Frigga Cloud Labs');
  });

  it('lists applications', async () => {
    await Application.create({ company: 'Acme', role: 'Backend Intern' });
    const res = await request(app).get('/api/applications');

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it('rejects missing required fields', async () => {
    const res = await request(app).post('/api/applications').send({ company: 'Acme' });
    expect(res.statusCode).toBe(400);
  });

  it('returns 404 when deleting unknown id', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app).delete(`/api/applications/${fakeId}`);
    expect(res.statusCode).toBe(404);
  });
});