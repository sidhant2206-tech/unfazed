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
const escapeHtml = (text = '') =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

exports.sharePage = async (req, res) => {
  const therapist = await Therapist.findOne({ slug: req.params.slug }).select('name slug bio');
  if (!therapist) return res.status(404).send('Profile not found');

  const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/${therapist.slug}`;
  const title = escapeHtml(`${therapist.name} | Unfazed`);
  const description = escapeHtml(therapist.bio || 'Book a therapy session');

  res.send(`<!doctype html><html><head>
<meta charset="utf-8">
<title>${title}</title>
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="profile">
<meta http-equiv="refresh" content="0; url=${url}">
</head><body><a href="${url}">Open profile</a></body></html>`);
};