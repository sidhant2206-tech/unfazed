const { notify } = require('../services/notificationService');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const razorpay = require('../config/razorpay');
const sendInvoice = require('../services/invoiceService');
const Payment = require('../models/Payment');
const Session = require('../models/Session');
const Therapist = require('../models/Therapist');
const Client = require('../models/Client');
const Package = require('../models/Package');
const ClientPackage = require('../models/ClientPackage');

const startOrder = async (res, amount, details) => {
  const order = await razorpay.orders.create({ amount: Math.round(amount * 100), currency: 'INR' });
  await Payment.create({ ...details, order_id: order.id, amount });
  res.status(201).json({ orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID });
};

exports.createOrder = async (req, res) => {
  const { sessionId, email } = req.body || {};
  if (!razorpay) return res.status(503).json({ message: 'Payments are not configured' });

  const session = await Session.findOne({ _id: sessionId, status: 'booked' }).catch(() => null);
  const client = session && (await Client.findById(session.clientId));
  if (!client || client.email !== String(email).toLowerCase().trim()) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  if (await Payment.exists({ sessionId, status: 'paid' })) {
    return res.status(409).json({ message: 'This session is already paid' });
  }
  const therapist = await Therapist.findById(session.therapistId);
  const minutes = (session.end - session.start) / 60000;
  const service = therapist.services.find((s) => s.duration === minutes);
  if (!service?.price) return res.status(400).json({ message: 'No price set for this session' });

  await startOrder(res, service.price, { therapistId: therapist._id, clientId: client._id, sessionId });
};

exports.createPackageOrder = async (req, res) => {
  const { packageId, name, email } = req.body || {};
  if (!razorpay) return res.status(503).json({ message: 'Payments are not configured' });
  if (![name, email].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ message: 'Name and email are required' });
  }
  const pack = await Package.findById(packageId).catch(() => null);
  if (!pack) return res.status(404).json({ message: 'Package not found' });

  const client = await Client.findOneAndUpdate(
    { therapistId: pack.therapistId, email: email.toLowerCase().trim() },
    { $setOnInsert: { name: name.trim() } },
    { upsert: true, returnDocument: 'after' }
  );
  await startOrder(res, pack.sessions * pack.perSessionRate, {
    therapistId: pack.therapistId, clientId: client._id, packageId: pack._id,
  });
};

exports.verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  if (expected !== razorpay_signature) {
    return res.status(400).json({ message: 'Payment verification failed' });
  }
  const payment = await Payment.findOne({ order_id: razorpay_order_id });
  if (!payment) return res.status(404).json({ message: 'Payment not found' });

  const fee = (payment.amount * Number(process.env.PLATFORM_FEE_PERCENT || 0)) / 100;
  payment.set({
    status: 'paid',
    gateway_transaction_id: razorpay_payment_id,
    platform_fee: fee,
    net_amount: payment.amount - fee,
  });
  await payment.save();
    notify('payment.success', { paymentId: payment._id, amount: payment.amount });

  if (payment.packageId) {
    const pack = await Package.findById(payment.packageId);
    await ClientPackage.updateOne(
      { paymentId: payment._id }, // same payment never creates two packages
      { $setOnInsert: {
        therapistId: payment.therapistId,
        clientId: payment.clientId,
        packageId: pack._id,
        totalSessions: pack.sessions,
        expiresAt: new Date(Date.now() + pack.validityDays * 86400000),
      } },
      { upsert: true }
    );
  }
  const invoiceToken = jwt.sign({ id: payment._id }, process.env.JWT_SECRET + ':invoice', { expiresIn: '7d' });
  res.json({ message: 'Payment successful', invoiceToken });
};

exports.downloadInvoice = async (req, res) => {
  try {
    const { id } = jwt.verify(req.query.token, process.env.JWT_SECRET + ':invoice');
    const payment = await Payment.findOne({ _id: id, status: 'paid' })
      .populate('therapistId clientId sessionId');
    if (!payment) return res.status(404).json({ message: 'Invoice not found' });
    sendInvoice(payment, res);
  } catch {
    res.status(401).json({ message: 'Invalid or expired link' });
  }
};

exports.savePackage = async (req, res) => {
  const { sessions, duration = 60, perSessionRate, validityDays } = req.body || {};
  try {
    const saved = await Package.findOneAndUpdate(
      { therapistId: req.therapistId, sessions, duration },
      { perSessionRate, validityDays },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
    res.json(saved);
  } catch {
    res.status(400).json({ message: 'Invalid package details' });
  }
};

exports.listPackages = async (req, res) => {
  const therapist = await Therapist.findOne({ slug: req.params.slug });
  if (!therapist) return res.status(404).json({ message: 'Profile not found' });
  res.json(await Package.find({ therapistId: therapist._id }).sort({ sessions: 1 }));
};