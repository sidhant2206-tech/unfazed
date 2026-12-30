const Therapist = require('../models/Therapist');

exports.getMe = async (req, res) => {
  const therapist = await Therapist.findById(req.therapistId).select('-password_hash');
  if (!therapist) return res.status(404).json({ message: 'Therapist not found' });
  res.json(therapist);
};

exports.updateMe = async (req, res) => {
  const updates = {};
  for (const key of ['name', 'bio', 'specializations', 'languages', 'services']) {
    if (req.body?.[key] !== undefined) updates[key] = req.body[key];
  }
  const therapist = await Therapist.findByIdAndUpdate(req.therapistId, updates, {
    returnDocument: 'after',
    runValidators: true,
  }).select('-password_hash');
  if (!therapist) return res.status(404).json({ message: 'Therapist not found' });
  res.json(therapist);
};

exports.getPublicProfile = async (req, res) => {
  const therapist = await Therapist.findOne({ slug: req.params.slug })
    .select('name slug bio specializations languages services');
  if (!therapist) return res.status(404).json({ message: 'Profile not found' });
  res.json(therapist);
};