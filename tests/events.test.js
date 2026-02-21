const request = require('supertest');
const app = require('../src/app');
const STATUS_CODES = require('../src/config/statusCodes');

jest.mock('../src/services/email.service', () => ({
  sendEventRegistrationEmail: jest.fn().mockResolvedValue({ sent: true })
}));

const getAuthToken = async (email, password) => {
  const res = await request(app).post('/api/login').send({ email, password });
  return res.body.token;
};

const createOrganizerAndEvent = async () => {
  await request(app)
    .post('/api/register')
    .send({
      email: 'organizer@events.com',
      password: 'pass123',
      name: 'Event Organizer',
      role: 'organizer'
    });

  const token = await getAuthToken('organizer@events.com', 'pass123');
  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Test Event',
      description: 'A test event',
      date: '2025-12-31',
      time: '10:00 AM'
    });

  return { token, eventId: eventRes.body.event._id };
};

describe('Events API', () => {
  describe('GET /api/events', () => {
    it('should return empty list when no events exist', async () => {
      const res = await request(app).get('/api/events');

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body).toHaveProperty('events');
      expect(res.body.events).toEqual([]);
    });

    it('should return list of events', async () => {
      const { eventId } = await createOrganizerAndEvent();

      const res = await request(app).get('/api/events');

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body.events).toHaveLength(1);
      expect(res.body.events[0]).toMatchObject({
        title: 'Test Event',
        description: 'A test event',
        time: '10:00 AM'
      });
      expect(res.body.events[0]).toHaveProperty('_id', eventId);
    });
  });

  describe('GET /api/events/:id', () => {
    it('should return event by id', async () => {
      const { eventId } = await createOrganizerAndEvent();

      const res = await request(app).get(`/api/events/${eventId}`);

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body).toMatchObject({
        title: 'Test Event',
        description: 'A test event',
        time: '10:00 AM'
      });
    });

    it('should return 404 for non-existent event', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app).get(`/api/events/${fakeId}`);

      expect(res.status).toBe(STATUS_CODES.NOT_FOUND);
      expect(res.body.error).toBe('Event not found');
    });

    it('should return 400 for invalid id format', async () => {
      const res = await request(app).get('/api/events/invalid-id');

      expect(res.status).toBe(STATUS_CODES.BAD_REQUEST);
      expect(res.body.error).toContain('Invalid');
    });
  });

  describe('POST /api/events', () => {
    it('should create event when authenticated as organizer', async () => {
      await request(app).post('/api/register').send({
        email: 'org@test.com',
        password: 'pass123',
        name: 'Organizer',
        role: 'organizer'
      });

      const token = await getAuthToken('org@test.com', 'pass123');
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'New Event',
          description: 'Event description',
          date: '2025-06-15',
          time: '2:00 PM'
        });

      expect(res.status).toBe(STATUS_CODES.CREATED);
      expect(res.body.message).toBe('Event created successfully');
      expect(res.body.event).toMatchObject({
        title: 'New Event',
        description: 'Event description',
        date: expect.any(String),
        time: '2:00 PM'
      });
    });

    it('should return 401 when no token provided', async () => {
      const res = await request(app)
        .post('/api/events')
        .send({
          title: 'New Event',
          description: 'Desc',
          date: '2025-06-15',
          time: '10:00 AM'
        });

      expect(res.status).toBe(STATUS_CODES.UNAUTHORIZED);
    });

    it('should return 403 when authenticated as attendee', async () => {
      await request(app).post('/api/register').send({
        email: 'attendee@test.com',
        password: 'pass123',
        name: 'Attendee',
        role: 'attendee'
      });

      const token = await getAuthToken('attendee@test.com', 'pass123');
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'New Event',
          description: 'Desc',
          date: '2025-06-15',
          time: '10:00 AM'
        });

      expect(res.status).toBe(STATUS_CODES.FORBIDDEN);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('should update event when organizer', async () => {
      const { token, eventId } = await createOrganizerAndEvent();

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Updated Event',
          description: 'Updated description'
        });

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body.event).toMatchObject({
        title: 'Updated Event',
        description: 'Updated description'
      });
    });

    it('should return 403 when attendee tries to update', async () => {
      const { eventId } = await createOrganizerAndEvent();

      await request(app).post('/api/register').send({
        email: 'att@test.com',
        password: 'pass123',
        name: 'Attendee',
        role: 'attendee'
      });
      const token = await getAuthToken('att@test.com', 'pass123');

      const res = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Hacked Title' });

      expect(res.status).toBe(STATUS_CODES.FORBIDDEN);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('should delete event when organizer', async () => {
      const { token, eventId } = await createOrganizerAndEvent();

      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(STATUS_CODES.OK);
      expect(res.body.message).toBe('Event deleted successfully');

      const getRes = await request(app).get(`/api/events/${eventId}`);
      expect(getRes.status).toBe(STATUS_CODES.NOT_FOUND);
    });

    it('should return 403 when attendee tries to delete', async () => {
      const { eventId } = await createOrganizerAndEvent();

      await request(app).post('/api/register').send({
        email: 'delatt@test.com',
        password: 'pass123',
        name: 'Attendee',
        role: 'attendee'
      });
      const token = await getAuthToken('delatt@test.com', 'pass123');

      const res = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(STATUS_CODES.FORBIDDEN);
    });
  });

  describe('POST /api/events/:id/register', () => {
    it('should register attendee for event', async () => {
      const { eventId } = await createOrganizerAndEvent();

      await request(app).post('/api/register').send({
        email: 'reguser@test.com',
        password: 'pass123',
        name: 'Reg User',
        role: 'attendee'
      });
      const token = await getAuthToken('reguser@test.com', 'pass123');

      const res = await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(STATUS_CODES.CREATED);
      expect(res.body.message).toContain('Successfully registered');
      expect(res.body.event.participants).toHaveLength(1);
    });

    it('should return 409 when already registered', async () => {
      const { eventId } = await createOrganizerAndEvent();

      await request(app).post('/api/register').send({
        email: 'double@test.com',
        password: 'pass123',
        name: 'Double Reg',
        role: 'attendee'
      });
      const token = await getAuthToken('double@test.com', 'pass123');

      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${token}`);

      const res = await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(STATUS_CODES.CONFLICT);
      expect(res.body.error).toContain('Already registered');
    });

    it('should return 401 when no token', async () => {
      const { eventId } = await createOrganizerAndEvent();

      const res = await request(app).post(`/api/events/${eventId}/register`);

      expect(res.status).toBe(STATUS_CODES.UNAUTHORIZED);
    });

    it('should return 404 for non-existent event', async () => {
      await request(app).post('/api/register').send({
        email: 'reg404@test.com',
        password: 'pass123',
        name: 'User',
        role: 'attendee'
      });
      const token = await getAuthToken('reg404@test.com', 'pass123');

      const res = await request(app)
        .post('/api/events/507f1f77bcf86cd799439011/register')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(STATUS_CODES.NOT_FOUND);
    });
  });
});
