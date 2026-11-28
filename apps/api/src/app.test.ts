import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from './app.js';

describe('API foundation', () => {
  it('returns service metadata', async () => {
    const response = await request(app).get('/api/v1');

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe('HangarIQ API');
  });

  it('exposes a health endpoint', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('ok');
  });

  it('rejects access to the current user without a bearer token', async () => {
    const response = await request(app).get('/api/v1/auth/me');
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('validates registration input before touching persistence', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({ email: 'not-an-email', password: 'weak' });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns a consistent 404 response', async () => {
    const response = await request(app).get('/not-a-route');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
