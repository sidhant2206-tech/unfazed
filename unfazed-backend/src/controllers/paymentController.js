const jwt = require('jsonwebtoken');
const sendInvoice = require('../services/invoiceService');
const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const Payment = require('../models/Payment');
const Session = require('../models/Session');
const Therapist = require('../models/Therapist');
const Client = require('../models/Client');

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

  const order = await razorpay.orders.create({
    amount: Math.round(service.price * 100), // paise
    currency: 'INR',
    receipt: String(session._id),
  });
  await Payment.create({
    therapistId: session.therapistId,
    clientId: client._id,
    sessionId,
    order_id: order.id,
    amount: service.price,
  });
  res.status(201).json({ orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID });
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