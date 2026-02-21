const express = require('express');
const eventController = require('../controllers/event.controller');
const { authenticate, authorizeOrganizer } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', eventController.getEvents);
router.get('/:id', eventController.getEventById);

router.post('/', authenticate, authorizeOrganizer, eventController.createEvent);
router.put('/:id', authenticate, authorizeOrganizer, eventController.updateEvent);
router.delete('/:id', authenticate, authorizeOrganizer, eventController.deleteEvent);

router.post('/:id/register', authenticate, eventController.registerForEvent);

module.exports = router;
