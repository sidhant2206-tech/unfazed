const { canAccess } = require('../services/entitlementService');
const jwt = require('jsonwebtoken');
const Client = require('../models/Client');
const Session = require('../models/Session');

exports.listClients = async (req, res) => {
  const clients = await Client.find({ therapistId: req.therapistId }).select('name email status tags').lean();
  const sessions = await Session.find({
    therapistId: req.therapistId,
    status: { $ne: 'cancelled' },
    start: { $lte: new Date() },
  }).sort({ start: 1 });
  const last = Object.fromEntries(sessions.map((s) => [s.clientId, s.start]));
  res.json(clients.map((c) => ({ ...c, lastSession: last[c._id] || null })));
};

exports.getClient = async (req, res) => {
  const client = await Client.findOne({ _id: req.params.id, therapistId: req.therapistId }).catch(() => null);
  if (!client) return res.status(404).json({ message: 'Client not found' });
  const sessions = await Session.find({ clientId: client._id }).sort({ start: -1 }).select('start end status');
  res.json({ client, sessions });
};

exports.updateClient = async (req, res) => {
  const updates = {};
  for (const key of ['status', 'tags']) {
    if (req.body?.[key] !== undefined) updates[key] = req.body[key];
  }
    if (updates.status === 'active') {
    const already = await Client.exists({ _id: req.params.id, status: 'active' }).catch(() => null);
    if (!already && !(await canAccess(req.therapistId, 'moreActiveClients'))) {
      return res.status(403).json({ upgrade: true, message: 'Active client limit reached. Upgrade your plan.' });
    }
  }
  try {
    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, therapistId: req.therapistId },
      updates,
      { returnDocument: 'after', runValidators: true }
    );
    if (!client) return res.status(404).json({ message: 'Client not found' });
    res.json(client);
  } catch {
    res.status(400).json({ message: 'Invalid data' });
  }
};

exports.submitIntake = async (req, res) => {
  const { token, age, gender, phone, concern, history, consent } = req.body || {};
  if (consent !== true || !concern) {
    return res.status(400).json({ message: 'Concern and consent are required' });
  }
  try {
    const { clientId } = jwt.verify(token, process.env.JWT_SECRET + ':intake');
    const now = new Date();
    const client = await Client.findOneAndUpdate(
      { _id: clientId, 'intake.submittedAt': null },
      {
        intake: { age, gender, phone, concern, history, submittedAt: now },
        consent: { accepted: true, acceptedAt: now },
      },
      { returnDocument: 'after', runValidators: true }
    );
    if (!client) return res.status(409).json({ message: 'Intake already submitted' });
    res.status(201).json({ message: 'Thank you, your intake is saved' });
  } catch {
    res.status(400).json({ message: 'Could not save intake, please check your details' });
  }
};