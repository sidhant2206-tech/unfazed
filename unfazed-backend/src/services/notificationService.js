const EventEmitter = require('events');
const Session = require('../models/Session');

const events = new EventEmitter();

// WhatsApp is a stub: we only log the message
const send = (type, data) => console.log(`[WhatsApp stub] ${type}:`, JSON.stringify(data));

['booking.confirmed', 'payment.success', 'session.reminder', 'session.followup']
  .forEach((type) => events.on(type, (data) => send(type, data)));

const fire = async (filter, flag, type) => {
  let session;
  while ((session = await Session.findOneAndUpdate({ ...filter, [flag]: { $ne: true } }, { [flag]: true }))) {
    events.emit(type, { sessionId: session._id, start: session.start });
  }
};

const startScheduler = () => {
  const run = async () => {
    const now = new Date();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await fire({ status: 'booked', start: { $gt: now, $lte: tomorrow } }, 'reminderSent', 'session.reminder');
    await fire({ status: { $ne: 'cancelled' }, end: { $lt: now } }, 'followUpSent', 'session.followup');
  };
  const safeRun = () => run().catch((err) => console.error(err.message));
  safeRun();
  setInterval(safeRun, 60000);
};

module.exports = { notify: (type, data) => events.emit(type, data), startScheduler };