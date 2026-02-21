const Event = require('../models/event.model');
const STATUS_CODES = require('../config/statusCodes');

async function createEvent(eventData, organizerId) {
  const event = await Event.create({
    ...eventData,
    organizer: organizerId,
    participants: []
  });
  return event.populate('organizer', 'name email');
}

async function getEvents(filters = {}) {
  const query = Event.find()
    .populate('organizer', 'name email')
    .populate('participants.user', 'name email');

  if (filters.date) query.where('date').equals(filters.date);
  if (filters.organizer) query.where('organizer').equals(filters.organizer);

  return query.sort({ date: 1, time: 1 }).lean();
}

async function getEventById(eventId) {
  return Event.findById(eventId)
    .populate('organizer', 'name email')
    .populate('participants.user', 'name email')
    .lean();
}

async function updateEvent(eventId, updates, organizerId) {
  const event = await Event.findOneAndUpdate(
    { _id: eventId, organizer: organizerId },
    { $set: updates },
    { new: true, runValidators: true }
  )
    .populate('organizer', 'name email')
    .populate('participants.user', 'name email');

  if (!event) {
    const error = new Error('Event not found or you are not authorized to update it');
    error.statusCode = STATUS_CODES.NOT_FOUND;
    throw error;
  }
  return event;
}

async function deleteEvent(eventId, organizerId) {
  const result = await Event.findOneAndDelete({ _id: eventId, organizer: organizerId });
  if (!result) {
    const error = new Error('Event not found or you are not authorized to delete it');
    error.statusCode = STATUS_CODES.NOT_FOUND;
    throw error;
  }
  return result;
}

async function registerForEvent(eventId, userId) {
  const event = await Event.findById(eventId);
  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = STATUS_CODES.NOT_FOUND;
    throw error;
  }

  const alreadyRegistered = event.participants.some(
    (p) => p.user.toString() === userId.toString()
  );
  if (alreadyRegistered) {
    const error = new Error('Already registered for this event');
    error.statusCode = STATUS_CODES.CONFLICT;
    throw error;
  }

  event.participants.push({ user: userId });
  await event.save();
  await event.populate(['organizer', 'participants.user']);
  return event;
}

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  registerForEvent
};
