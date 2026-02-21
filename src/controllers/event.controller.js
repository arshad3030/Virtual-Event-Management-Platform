const eventService = require('../services/event.service');
const emailService = require('../services/email.service');
const STATUS_CODES = require('../config/statusCodes');

async function createEvent(req, res, next) {
  try {
    const event = await eventService.createEvent(req.body, req.user._id);
    res.status(STATUS_CODES.CREATED).json({ message: 'Event created successfully', event });
  } catch (error) {
    next(error);
  }
}

async function getEvents(req, res, next) {
  try {
    const filters = {};
    if (req.query.date) filters.date = req.query.date;
    if (req.query.organizer) filters.organizer = req.query.organizer;

    const events = await eventService.getEvents(filters);
    res.json({ events });
  } catch (error) {
    next(error);
  }
}

async function getEventById(req, res, next) {
  try {
    const event = await eventService.getEventById(req.params.id);
    if (!event) {
      return res.status(STATUS_CODES.NOT_FOUND).json({ error: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    next(error);
  }
}

async function updateEvent(req, res, next) {
  try {
    const event = await eventService.updateEvent(
      req.params.id,
      req.body,
      req.user._id
    );
    res.json({ message: 'Event updated successfully', event });
  } catch (error) {
    next(error);
  }
}

async function deleteEvent(req, res, next) {
  try {
    await eventService.deleteEvent(req.params.id, req.user._id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
}

async function registerForEvent(req, res, next) {
  try {
    const event = await eventService.registerForEvent(req.params.id, req.user._id);

    await emailService.sendEventRegistrationEmail(
      req.user.email,
      event.title,
      event.date
    );

    res.status(STATUS_CODES.CREATED).json({
      message: 'Successfully registered for event. Confirmation email sent.',
      event
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerForEvent
};
