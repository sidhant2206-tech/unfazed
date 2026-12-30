const Therapist = require('../models/Therapist');

const RESERVED = ['login', 'register', 'dashboard', 'api'];

const generateSlug = async (name) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'therapist';
  let slug = base;
  let count = 2;
  while (RESERVED.includes(slug) || (await Therapist.exists({ slug }))) {
    slug = `${base}-${count++}`;
  }
  return slug;
};

module.exports = generateSlug;