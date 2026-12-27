import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import {
  ServiceCatalog,
  Review,
  HeroSlide,
  ContactContent,
  ContactMessage
} from '../models/schemas.js';
import { triggerNotification } from '../utils/notify.js';

function sanitizeList(list) {
  return (list || []).map(item => {
    const plain = typeof item.toObject === 'function' ? item.toObject() : { ...item };
    delete plain._id;
    delete plain.__v;
    return plain;
  });
}

// ---------- SERVICE CATALOG (Public Services Page) ----------
export async function listCatalogServices(req, res) {
  let items = [...(db.services || [])];
  try {
    if (getIsMongoConnected()) {
      const mongoItems = await ServiceCatalog.find().sort({ order: 1 });
      if (mongoItems.length > 0) items = sanitizeList(mongoItems);
    }
  } catch {}
  if (req.query.active === 'true') {
    items = items.filter(i => i.active !== false);
  }
  items.sort((a, b) => (a.order || 0) - (b.order || 0));
  res.json(items);
}

export async function createCatalogService(req, res) {
  const title = String(req.body.title || '').trim();
  const description = String(req.body.description || '').trim();
  if (!title) return res.status(400).json({ error: 'Service title is required' });

  const newItem = {
    id: 'svc-' + Date.now(),
    title,
    description,
    icon: String(req.body.icon || 'wrench').trim(),
    active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    order: Number(req.body.order ?? (db.services.length + 1)),
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await ServiceCatalog.create(newItem);
  } catch {}
  db.services.push(newItem);
  saveDb();
  res.status(201).json(newItem);
}

export async function updateCatalogService(req, res) {
  const sid = String(req.params.id || '');
  const idx = db.services.findIndex(s => s.id === sid);
  if (idx === -1) return res.status(404).json({ error: 'Service not found' });

  const updated = {
    ...db.services[idx],
    ...(req.body.title !== undefined ? { title: String(req.body.title).trim() } : {}),
    ...(req.body.description !== undefined ? { description: String(req.body.description).trim() } : {}),
    ...(req.body.icon !== undefined ? { icon: String(req.body.icon).trim() } : {}),
    ...(req.body.active !== undefined ? { active: Boolean(req.body.active) } : {}),
    ...(req.body.order !== undefined ? { order: Number(req.body.order) } : {})
  };
  db.services[idx] = updated;
  saveDb();

  try {
    if (getIsMongoConnected()) await ServiceCatalog.findOneAndUpdate({ id: sid }, updated);
  } catch {}
  res.json(updated);
}

export async function deleteCatalogService(req, res) {
  const sid = String(req.params.id || '');
  db.services = db.services.filter(s => s.id !== sid);
  saveDb();
  try {
    if (getIsMongoConnected()) await ServiceCatalog.findOneAndDelete({ id: sid });
  } catch {}
  res.json({ success: true });
}

// ---------- REVIEWS / TESTIMONIALS (Homepage Carousel) ----------
export async function listReviews(req, res) {
  let items = [...(db.reviews || [])];
  try {
    if (getIsMongoConnected()) {
      const mongoItems = await Review.find().sort({ createdAt: -1 });
      if (mongoItems.length > 0) items = sanitizeList(mongoItems);
    }
  } catch {}
  if (req.query.active === 'true') {
    items = items.filter(i => i.active !== false);
  }
  res.json(items);
}

export async function createReview(req, res) {
  const customerName = String(req.body.customerName || '').trim();
  const comment = String(req.body.comment || '').trim();
  if (!customerName || !comment) {
    return res.status(400).json({ error: 'Customer name and review comment are required' });
  }

  const ratingNum = Math.min(5, Math.max(1, Number(req.body.rating || 5)));
  const newReview = {
    id: 'rev-' + Date.now(),
    customerName,
    organization: String(req.body.organization || '').trim(),
    rating: ratingNum,
    comment,
    active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await Review.create(newReview);
  } catch {}
  db.reviews.unshift(newReview);
  saveDb();
  res.status(201).json(newReview);
}

export async function updateReview(req, res) {
  const rid = String(req.params.id || '');
  const idx = db.reviews.findIndex(r => r.id === rid);
  if (idx === -1) return res.status(404).json({ error: 'Review not found' });

  const ratingVal =
    req.body.rating !== undefined ? Math.min(5, Math.max(1, Number(req.body.rating))) : db.reviews[idx].rating;

  const updated = {
    ...db.reviews[idx],
    ...(req.body.customerName !== undefined ? { customerName: String(req.body.customerName).trim() } : {}),
    ...(req.body.organization !== undefined ? { organization: String(req.body.organization).trim() } : {}),
    rating: ratingVal,
    ...(req.body.comment !== undefined ? { comment: String(req.body.comment).trim() } : {}),
    ...(req.body.active !== undefined ? { active: Boolean(req.body.active) } : {})
  };
  db.reviews[idx] = updated;
  saveDb();

  try {
    if (getIsMongoConnected()) await Review.findOneAndUpdate({ id: rid }, updated);
  } catch {}
  res.json(updated);
}

export async function deleteReview(req, res) {
  const rid = String(req.params.id || '');
  db.reviews = db.reviews.filter(r => r.id !== rid);
  saveDb();
  try {
    if (getIsMongoConnected()) await Review.findOneAndDelete({ id: rid });
  } catch {}
  res.json({ success: true });
}

// ---------- HERO SECTION SLIDES (Homepage Hero) ----------
function syncLegacyCmsFromHero() {
  const firstActive = (db.heroSlides || []).find(s => s.active !== false) || db.heroSlides?.[0];
  if (firstActive) {
    db.cms = {
      ...db.cms,
      heroTitle: firstActive.title,
      heroSubtitle: firstActive.subtitle,
      bannerImage: firstActive.bannerImage
    };
  }
}

export async function listHeroSlides(req, res) {
  let items = [...(db.heroSlides || [])];
  try {
    if (getIsMongoConnected()) {
      const mongoItems = await HeroSlide.find().sort({ order: 1 });
      if (mongoItems.length > 0) items = sanitizeList(mongoItems);
    }
  } catch {}
  if (req.query.active === 'true') {
    items = items.filter(i => i.active !== false);
  }
  items.sort((a, b) => (a.order || 0) - (b.order || 0));
  res.json(items);
}

export async function createHeroSlide(req, res) {
  const title = String(req.body.title || '').trim();
  if (!title) return res.status(400).json({ error: 'Hero headline title is required' });

  const newSlide = {
    id: 'hero-' + Date.now(),
    eyebrow: String(req.body.eyebrow || 'Syangbo Suppliers · Phidim, Panchthar').trim(),
    title,
    subtitle: String(req.body.subtitle || '').trim(),
    bannerImage: String(req.body.bannerImage || '/src/assets/images/hero_tech_banner_1797951725000.jpg').trim(),
    primaryCtaLabel: String(req.body.primaryCtaLabel || 'Browse All Hardware').trim(),
    primaryCtaLink: String(req.body.primaryCtaLink || '/products').trim(),
    secondaryCtaLabel: String(req.body.secondaryCtaLabel || 'Book Repair Service').trim(),
    secondaryCtaLink: String(req.body.secondaryCtaLink || '/mechanical-service').trim(),
    active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    order: Number(req.body.order ?? (db.heroSlides.length + 1)),
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await HeroSlide.create(newSlide);
  } catch {}
  db.heroSlides.push(newSlide);
  syncLegacyCmsFromHero();
  saveDb();
  res.status(201).json(newSlide);
}

export async function updateHeroSlide(req, res) {
  const hid = String(req.params.id || '');
  const idx = db.heroSlides.findIndex(h => h.id === hid);
  if (idx === -1) return res.status(404).json({ error: 'Hero slide not found' });

  const updated = {
    ...db.heroSlides[idx],
    ...(req.body.eyebrow !== undefined ? { eyebrow: String(req.body.eyebrow).trim() } : {}),
    ...(req.body.title !== undefined ? { title: String(req.body.title).trim() } : {}),
    ...(req.body.subtitle !== undefined ? { subtitle: String(req.body.subtitle).trim() } : {}),
    ...(req.body.bannerImage !== undefined ? { bannerImage: String(req.body.bannerImage).trim() } : {}),
    ...(req.body.primaryCtaLabel !== undefined ? { primaryCtaLabel: String(req.body.primaryCtaLabel).trim() } : {}),
    ...(req.body.primaryCtaLink !== undefined ? { primaryCtaLink: String(req.body.primaryCtaLink).trim() } : {}),
    ...(req.body.secondaryCtaLabel !== undefined ? { secondaryCtaLabel: String(req.body.secondaryCtaLabel).trim() } : {}),
    ...(req.body.secondaryCtaLink !== undefined ? { secondaryCtaLink: String(req.body.secondaryCtaLink).trim() } : {}),
    ...(req.body.active !== undefined ? { active: Boolean(req.body.active) } : {}),
    ...(req.body.order !== undefined ? { order: Number(req.body.order) } : {})
  };
  db.heroSlides[idx] = updated;
  syncLegacyCmsFromHero();
  saveDb();

  try {
    if (getIsMongoConnected()) await HeroSlide.findOneAndUpdate({ id: hid }, updated);
  } catch {}
  res.json(updated);
}

export async function deleteHeroSlide(req, res) {
  const hid = String(req.params.id || '');
  db.heroSlides = db.heroSlides.filter(h => h.id !== hid);
  syncLegacyCmsFromHero();
  saveDb();
  try {
    if (getIsMongoConnected()) await HeroSlide.findOneAndDelete({ id: hid });
  } catch {}
  res.json({ success: true });
}

// ---------- CONTACT PAGE CONTENT ----------
export async function listContactContent(req, res) {
  let items = [...(db.contactContent || [])];
  try {
    if (getIsMongoConnected()) {
      const mongoItems = await ContactContent.find().sort({ order: 1 });
      if (mongoItems.length > 0) items = sanitizeList(mongoItems);
    }
  } catch {}
  if (req.query.active === 'true') {
    items = items.filter(i => i.active !== false);
  }
  items.sort((a, b) => (a.order || 0) - (b.order || 0));
  res.json(items);
}

export async function createContactContent(req, res) {
  const label = String(req.body.label || '').trim();
  const value = String(req.body.value || '').trim();
  if (!label || !value) {
    return res.status(400).json({ error: 'Label and value are required' });
  }

  const newItem = {
    id: 'cnt-' + Date.now(),
    type: String(req.body.type || 'info').trim(),
    label,
    value,
    subtext: String(req.body.subtext || '').trim(),
    active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    order: Number(req.body.order ?? (db.contactContent.length + 1)),
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await ContactContent.create(newItem);
  } catch {}
  db.contactContent.push(newItem);
  saveDb();
  res.status(201).json(newItem);
}

export async function updateContactContent(req, res) {
  const cid = String(req.params.id || '');
  const idx = db.contactContent.findIndex(c => c.id === cid);
  if (idx === -1) return res.status(404).json({ error: 'Contact content item not found' });

  const updated = {
    ...db.contactContent[idx],
    ...(req.body.type !== undefined ? { type: String(req.body.type).trim() } : {}),
    ...(req.body.label !== undefined ? { label: String(req.body.label).trim() } : {}),
    ...(req.body.value !== undefined ? { value: String(req.body.value).trim() } : {}),
    ...(req.body.subtext !== undefined ? { subtext: String(req.body.subtext).trim() } : {}),
    ...(req.body.active !== undefined ? { active: Boolean(req.body.active) } : {}),
    ...(req.body.order !== undefined ? { order: Number(req.body.order) } : {})
  };
  db.contactContent[idx] = updated;
  saveDb();

  try {
    if (getIsMongoConnected()) await ContactContent.findOneAndUpdate({ id: cid }, updated);
  } catch {}
  res.json(updated);
}

export async function deleteContactContent(req, res) {
  const cid = String(req.params.id || '');
  db.contactContent = db.contactContent.filter(c => c.id !== cid);
  saveDb();
  try {
    if (getIsMongoConnected()) await ContactContent.findOneAndDelete({ id: cid });
  } catch {}
  res.json({ success: true });
}

// ---------- CONTACT FORM SUBMISSIONS ----------
export async function submitContactMessage(req, res) {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim();
  const phone = String(req.body.phone || '').trim();
  const subject = String(req.body.subject || '').trim();
  const message = String(req.body.message || '').trim();
  if (!name || !message) {
    return res.status(400).json({ error: 'Name and message are required' });
  }

  const msg = {
    id: 'msg-' + Date.now(),
    name,
    email,
    phone,
    subject: subject || 'General Inquiry',
    message,
    status: 'New',
    read: false,
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await ContactMessage.create(msg);
  } catch {}
  db.contactMessages.unshift(msg);
  saveDb();

  triggerNotification({
    title: 'New Contact Inquiry',
    message: `Message from ${msg.name}: ${msg.subject}`,
    targetRole: 'admin',
    refId: msg.id
  });
  res.status(201).json({ success: true, message: 'Inquiry sent successfully', data: msg });
}

export async function listContactMessages(req, res) {
  let items = [...(db.contactMessages || [])];
  try {
    if (getIsMongoConnected()) {
      const mongoItems = await ContactMessage.find().sort({ createdAt: -1 });
      if (mongoItems.length > 0) items = sanitizeList(mongoItems);
    }
  } catch {}
  res.json(items);
}

export async function updateContactMessage(req, res) {
  const mid = String(req.params.id || '');
  const idx = db.contactMessages.findIndex(m => m.id === mid);
  if (idx === -1) return res.status(404).json({ error: 'Contact message not found' });

  const updated = {
    ...db.contactMessages[idx],
    ...(req.body.status !== undefined ? { status: String(req.body.status).trim() } : {}),
    ...(req.body.read !== undefined ? { read: Boolean(req.body.read) } : {})
  };
  db.contactMessages[idx] = updated;
  saveDb();

  try {
    if (getIsMongoConnected()) await ContactMessage.findOneAndUpdate({ id: mid }, updated);
  } catch {}
  res.json(updated);
}

export async function deleteContactMessage(req, res) {
  const mid = String(req.params.id || '');
  db.contactMessages = db.contactMessages.filter(m => m.id !== mid);
  saveDb();
  try {
    if (getIsMongoConnected()) await ContactMessage.findOneAndDelete({ id: mid });
  } catch {}
  res.json({ success: true });
}
