const request = require('supertest');
const app = require('../src/app');
const STATUS_CODES = require('../src/config/statusCodes');

describe('App Routes', () => {
  describe('GET /health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/health');

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body).toMatchObject({
        status: 'ok',
        timestamp: expect.any(String)
      });
    });
  });

  describe('404 Not Found', () => {
    it('should return 404 for unknown route', async () => {
      const res = await request(app).get('/api/unknown-route');

      expect(res.status).toBe(STATUS_CODES.NOT_FOUND);
      expect(res.body.error).toContain('not found');
    });
  });
});
