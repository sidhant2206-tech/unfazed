const Razorpay = require('razorpay');

const { RAZORPAY_KEY_ID: key_id, RAZORPAY_KEY_SECRET: key_secret } = process.env;

module.exports = key_id && key_secret ? new Razorpay({ key_id, key_secret }) : null;