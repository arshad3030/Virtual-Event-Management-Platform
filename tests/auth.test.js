const request = require('supertest');
const app = require('../src/app');
const STATUS_CODES = require('../src/config/statusCodes');

describe('Auth API', () => {
  describe('POST /api/register', () => {
    it('should register a new user with attendee role', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          email: 'attendee@test.com',
          password: 'password123',
          name: 'Test Attendee',
          role: 'attendee'
        });

      expect(res.status).toBe(STATUS_CODES.CREATED);
      expect(res.body).toHaveProperty('message', 'User registered successfully');
      expect(res.body.user).toMatchObject({
        email: 'attendee@test.com',
        name: 'Test Attendee',
        role: 'attendee'
      });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should register a new user with organizer role', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          email: 'organizer@test.com',
          password: 'password123',
          name: 'Test Organizer',
          role: 'organizer'
        });

      expect(res.status).toBe(STATUS_CODES.CREATED);
      expect(res.body.user).toMatchObject({
        email: 'organizer@test.com',
        name: 'Test Organizer',
        role: 'organizer'
      });
    });

    it('should default to attendee role when role not provided', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          email: 'default@test.com',
          password: 'password123',
          name: 'Default User'
        });

      expect(res.status).toBe(STATUS_CODES.CREATED);
      expect(res.body.user.role).toBe('attendee');
    });

    it('should fail with 400 for missing required fields', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({ email: 'incomplete@test.com' });

      expect(res.status).toBe(STATUS_CODES.BAD_REQUEST);
    });

    it('should fail with 409 for duplicate email', async () => {
      await request(app)
        .post('/api/register')
        .send({
          email: 'duplicate@test.com',
          password: 'password123',
          name: 'First User',
          role: 'attendee'
        });

      const res = await request(app)
        .post('/api/register')
        .send({
          email: 'duplicate@test.com',
          password: 'password456',
          name: 'Second User',
          role: 'attendee'
        });

      expect(res.status).toBe(STATUS_CODES.CONFLICT);
    });
  });

  describe('POST /api/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/register')
        .send({
          email: 'login@test.com',
          password: 'password123',
          name: 'Login User',
          role: 'attendee'
        });
    });

    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({
          email: 'login@test.com',
          password: 'password123'
        });

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body).toHaveProperty('message', 'Login successful');
      expect(res.body).toHaveProperty('token');
      expect(res.body.user).toMatchObject({
        email: 'login@test.com',
        name: 'Login User'
      });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should fail with 401 for invalid email', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password123'
        });

      expect(res.status).toBe(STATUS_CODES.UNAUTHORIZED);
      expect(res.body.error).toContain('Invalid');
    });

    it('should fail with 401 for wrong password', async () => {
      const res = await request(app)
        .post('/api/login')
        .send({
          email: 'login@test.com',
          password: 'wrongpassword'
        });

      expect(res.status).toBe(STATUS_CODES.UNAUTHORIZED);
      expect(res.body.error).toContain('Invalid');
    });
  });
});
