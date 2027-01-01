const mongoose = require('mongoose');
const Payment = require('../models/Payment');
const Client = require('../models/Client');
const Session = require('../models/Session');

const me = (req) => new mongoose.Types.ObjectId(req.therapistId);

exports.summary = async (req, res) => {
  const therapistId = me(req);
  const [active] = await Client.aggregate([
    { $match: { therapistId, status: 'active' } },
    { $count: 'total' },
  ]);
  const [attendance] = await Session.aggregate([
    { $match: { therapistId, status: { $in: ['completed', 'no-show'] } } },
    { $group: {
      _id: null,
      total: { $sum: 1 },
      missed: { $sum: { $cond: [{ $eq: ['$status', 'no-show'] }, 1, 0] } },
    } },
  ]);
  const payments = await Payment.find({ therapistId }).sort({ createdAt: -1 }).limit(10)
    .populate('clientId', 'name').select('clientId amount status createdAt');
  res.json({
    activeClients: active?.total || 0,
    noShowRate: attendance ? Math.round((attendance.missed / attendance.total) * 100) : 0,
    payments,
  });
};

exports.revenue = async (req, res) => {
  res.json(await Payment.aggregate([
    { $match: { therapistId: me(req), status: 'paid' } },
    { $group: {
      _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
      revenue: { $sum: '$amount' },
    } },
    { $sort: { _id: 1 } },
  ]));
};