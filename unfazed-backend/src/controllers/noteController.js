const jwt = require('jsonwebtoken');
const SessionNote = require('../models/SessionNote');
const Client = require('../models/Client');

const ownClient = (req) =>
  Client.findOne({ _id: req.params.clientId, therapistId: req.therapistId }).catch(() => null);
const secret = () => process.env.JWT_SECRET + ':portal';

exports.createNote = async (req, res) => {
  const client = await ownClient(req);
  if (!client) return res.status(404).json({ message: 'Client not found' });
  const { type, content } = req.body || {};
  if (!['private', 'shared'].includes(type) || !content) {
    return res.status(400).json({ message: 'Note type and content are required' });
  }
  const note = await SessionNote.create({
    therapistId: req.therapistId, clientId: client._id, type, content,
  });
  res.status(201).json(note);
};

exports.listNotes = async (req, res) => {
  const client = await ownClient(req);
  if (!client) return res.status(404).json({ message: 'Client not found' });
  res.json(await SessionNote.find({ clientId: client._id }).sort({ createdAt: -1 }));
};

exports.portalLink = async (req, res) => {
  const client = await ownClient(req);
  if (!client) return res.status(404).json({ message: 'Client not found' });
  res.json({ token: jwt.sign({ clientId: client._id }, secret(), { expiresIn: '7d' }) });
};

// Client-facing: the query itself only allows shared notes
exports.portalNotes = async (req, res) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { clientId } = jwt.verify(token, secret());
    res.json(await SessionNote.find({ clientId, type: 'shared' })
      .select('content createdAt').sort({ createdAt: -1 }));
  } catch {
    res.status(401).json({ message: 'This link is invalid or expired' });
  }
};