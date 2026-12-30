const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Therapist = require('../models/Therapist');
const generateSlug = require('../utils/generateSlug');

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Name, email and a 6+ character password are required' });
  }
  if (await Therapist.exists({ email: email.toLowerCase().trim() })) {
    return res.status(409).json({ message: 'Email already registered' });
  }
  const password_hash = await bcrypt.hash(password, 10);
  const slug = await generateSlug(name);
  const therapist = await Therapist.create({ name, email, password_hash, slug });
  res.status(201).json({ token: createToken(therapist._id), slug });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  const therapist = email && (await Therapist.findOne({ email: email.toLowerCase().trim() }));
  if (!therapist || !password || !(await bcrypt.compare(password, therapist.password_hash))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: createToken(therapist._id), slug: therapist.slug });
};