const { notify } = require('../services/notificationService');
const jwt = require('jsonwebtoken');
const { fromZonedTime } = require('date-fns-tz');
const Therapist = require('../models/Therapist');
const Availability = require('../models/Availability');
const Session = require('../models/Session');
const Client = require('../models/Client');

const MIN = 60000;
const DURATIONS = [30, 45, 60, 90];

const toCells = (from, to) => {
  const cells = [];
  for (let t = from; t < to; t += 5 * MIN) cells.push(t / (5 * MIN));
  return cells;
};

const findSlots = async (therapistId, date, duration) => {
  const a = await Availability.findOne({ therapistId });
  if (!a || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !DURATIONS.includes(duration)) return [];

  const override = a.overrides.find((o) => o.date === date);
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  const windows = override ? override.slots : a.weekly.filter((w) => w.day === day);

  const slots = [];
  for (const w of windows) {
    const open = fromZonedTime(`${date}T${w.start}:00`, a.timezone).getTime();
    const close = fromZonedTime(`${date}T${w.end}:00`, a.timezone).getTime();
    for (let t = open; t + duration * MIN <= close; t += (duration + a.bufferMinutes) * MIN) {
      const end = t + duration * MIN;
      const isBlocked = a.blocked.some((b) => t < b.end && end > b.start);
      if (t > Date.now() && !isBlocked) {
        slots.push({ start: t, end, cells: toCells(t, end + a.bufferMinutes * MIN) });
      }
    }
  }

  const booked = await Session.find({
    therapistId,
    status: 'booked',
    cells: { $in: slots.flatMap((s) => s.cells) },
  });
  const taken = new Set(booked.flatMap((s) => s.cells));
  return slots.filter((s) => !s.cells.some((c) => taken.has(c)));
};

exports.getAvailability = async (req, res) => {
  res.json((await Availability.findOne({ therapistId: req.therapistId })) || { weekly: [] });
};

exports.saveAvailability = async (req, res) => {
  const updates = {};
  for (const key of ['bufferMinutes', 'weekly', 'overrides', 'blocked']) {
    if (req.body?.[key] !== undefined) updates[key] = req.body[key];
  }
  try {
    const saved = await Availability.findOneAndUpdate({ therapistId: req.therapistId }, updates, {
      upsert: true,
      returnDocument: 'after',
      runValidators: true,
    });
    res.json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getSlots = async (req, res) => {
  const therapist = await Therapist.findOne({ slug: req.params.slug });
  if (!therapist) return res.status(404).json({ message: 'Profile not found' });
  const slots = await findSlots(therapist._id, req.query.date, Number(req.query.duration));
  res.json(slots.map((s) => ({ start: new Date(s.start), end: new Date(s.end) })));
};

exports.book = async (req, res) => {
  const { date, start, duration, name, email } = req.body || {};
  if (![date, start, name, email].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ message: 'Date, time, name and email are required' });
  }
  const therapist = await Therapist.findOne({ slug: req.params.slug });
  if (!therapist) return res.status(404).json({ message: 'Profile not found' });

  const slots = await findSlots(therapist._id, date, Number(duration));
  const slot = slots.find((s) => s.start === new Date(start).getTime());
  if (!slot) return res.status(409).json({ message: 'This slot is no longer available' });

  const client = await Client.findOneAndUpdate(
    { therapistId: therapist._id, email: email.toLowerCase().trim() },
    { $setOnInsert: { name: name.trim() } },
    { upsert: true, returnDocument: 'after' }
  );
  try {
    const session = await Session.create({ ...slot, therapistId: therapist._id, clientId: client._id });
        notify('booking.confirmed', { sessionId: session._id, start: session.start });
    const intakeToken = client.intake?.submittedAt
      ? null
      : jwt.sign({ clientId: client._id }, process.env.JWT_SECRET + ':intake', { expiresIn: '1d' });
    res.status(201).json({ id: session._id, start: session.start, end: session.end, intakeToken });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'This slot was just booked' });
    throw err;
  }
};