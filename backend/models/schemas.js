import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  uid: String,
  email: { type: String, unique: true, sparse: true },
  username: { type: String, unique: true, sparse: true },
  name: String,
  role: { type: String, default: 'customer' },
  phone: String,
  address: String,
  specialty: String,
  passwordHash: String,
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  id: String,
  name: String,
  category: String,
  subcategory: String,
  brand: String,
  model: String,
  sku: String,
  description: String,
  specifications: String,
  regularPrice: Number,
  discountPrice: Number,
  stockQuantity: Number,
  warranty: String,
  condition: String,
  featured: Boolean,
  active: Boolean,
  images: [String],
  createdAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
  id: String,
  customerName: String,
  phone: String,
  email: String,
  address: String,
  municipality: String,
  district: String,
  province: String,
  items: Array,
  totalAmount: Number,
  paymentMethod: String,
  paymentStatus: String,
  orderStatus: String,
  createdAt: { type: Date, default: Date.now }
});

const serviceRequestSchema = new mongoose.Schema({
  id: String,
  customerName: String,
  phone: String,
  email: String,
  organizationName: String,
  serviceCategory: String,
  serviceDescription: String,
  location: String,
  preferredDate: String,
  preferredTime: String,
  serviceType: String,
  status: String,
  technicianId: String,
  technicianUsername: String,
  technicianAssigned: String,
  technicianNotes: String,
  adminRemarks: String,
  pickupDate: String,
  pickupTime: String,
  scheduleSentToCustomer: Boolean,
  createdAt: { type: Date, default: Date.now }
});

const maintenanceRequestSchema = new mongoose.Schema({
  id: String,
  customerName: String,
  phone: String,
  email: String,
  organizationName: String,
  productCategory: String,
  productName: String,
  brand: String,
  model: String,
  serialNumber: String,
  warrantyStatus: String,
  problemDescription: String,
  appointmentDate: String,
  appointmentTime: String,
  status: String,
  technicianId: String,
  technicianUsername: String,
  technicianAssigned: String,
  technicianNotes: String,
  adminRemarks: String,
  pickupDate: String,
  pickupTime: String,
  scheduleSentToCustomer: Boolean,
  images: [String],
  createdAt: { type: Date, default: Date.now }
});

const serviceCatalogSchema = new mongoose.Schema({
  id: String,
  title: String,
  description: String,
  icon: { type: String, default: 'wrench' },
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const reviewSchema = new mongoose.Schema({
  id: String,
  customerName: String,
  organization: String,
  rating: { type: Number, default: 5 },
  comment: String,
  active: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const heroSlideSchema = new mongoose.Schema({
  id: String,
  eyebrow: String,
  title: String,
  subtitle: String,
  bannerImage: String,
  primaryCtaLabel: String,
  primaryCtaLink: String,
  secondaryCtaLabel: String,
  secondaryCtaLink: String,
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const contactContentSchema = new mongoose.Schema({
  id: String,
  type: { type: String, default: 'info' }, // 'address' | 'phone' | 'email' | 'hours' | 'header' | 'info'
  label: String,
  value: String,
  subtext: String,
  active: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const contactMessageSchema = new mongoose.Schema({
  id: String,
  name: String,
  email: String,
  phone: String,
  subject: String,
  message: String,
  status: { type: String, default: 'New' },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export const ServiceRequest = mongoose.models.ServiceRequest || mongoose.model('ServiceRequest', serviceRequestSchema);
export const MaintenanceRequest = mongoose.models.MaintenanceRequest || mongoose.model('MaintenanceRequest', maintenanceRequestSchema);
export const ServiceCatalog = mongoose.models.ServiceCatalog || mongoose.model('ServiceCatalog', serviceCatalogSchema);
export const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);
export const HeroSlide = mongoose.models.HeroSlide || mongoose.model('HeroSlide', heroSlideSchema);
export const ContactContent = mongoose.models.ContactContent || mongoose.model('ContactContent', contactContentSchema);
export const ContactMessage = mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);
