import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DB_FILE = path.resolve(__dirname, '../data_store.json');

const MONGO_URI = process.env.MONGODB_URI;

let isMongoConnected = false;

export function connectDatabase() {
  if (!MONGO_URI) {
    console.warn('MONGODB_URI is not set; using persistent JSON datastore.');
    return;
  }

  mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
      isMongoConnected = true;
      console.log('Connected to MongoDB Atlas successfully');
    })
    .catch(err => {
      console.warn('MongoDB Atlas unavailable, using persistent JSON datastore:', err.message);
    });
}

export function getIsMongoConnected() {
  return isMongoConnected;
}

const IMG_HERO = '/src/assets/images/hero_tech_banner_1797951725000.jpg';
const IMG_LAPTOP = '/src/assets/images/product_laptop_dell_1797951725273.jpg';
const IMG_DESKTOP = '/src/assets/images/product_desktop_pc_1797951723672.jpg';
const IMG_PRINTER = '/src/assets/images/product_printer_epson_1797951724344.jpg';
const IMG_CCTV = '/src/assets/images/product_cctv_kit_1797951725344.jpg';
const IMG_ROUTER_UPS = '/src/assets/images/product_router_ups_1797951725293.jpg';

const defaultData = {
  users: [
    {
      uid: 'u-admin',
      email: 'adhikaripradeep11@gmail.com',
      username: 'pradeep.admin',
      name: 'Pradeep Adhikari',
      role: 'admin',
      phone: '9842012345',
      address: 'Phidim-4, Panchthar',
      specialty: 'Management',
      createdAt: new Date().toISOString()
    },
    {
      uid: 'u-tech-1',
      email: 'bikash.tech@syangbosuppliers.com.np',
      username: 'bikash.tech',
      name: 'Bikash Syangbo',
      role: 'technician',
      phone: '9817098765',
      address: 'Phidim-1, Panchthar',
      specialty: 'CCTV, Networking & Server Repair',
      createdAt: new Date().toISOString()
    },
    {
      uid: 'u-tech-2',
      email: 'ram.tech@syangbosuppliers.com.np',
      username: 'ram.tech',
      name: 'Ram Limbu',
      role: 'technician',
      phone: '9842066778',
      address: 'Phidim-4, Panchthar',
      specialty: 'Laptop & EcoTank Printer Repair',
      createdAt: new Date().toISOString()
    },
    {
      uid: 'u-sales',
      email: 'sales@syangbosuppliers.com.np',
      username: 'suman.sales',
      name: 'Suman Rai',
      role: 'sales_person',
      phone: '9842054321',
      address: 'Phidim-2, Panchthar',
      specialty: 'Institutional Sales',
      createdAt: new Date().toISOString()
    },
    {
      uid: 'u-support',
      email: 'support@syangbosuppliers.com.np',
      username: 'anita.support',
      name: 'Anita Limbu',
      role: 'customer_support',
      phone: '9804911223',
      address: 'Phidim-4, Panchthar',
      specialty: 'Customer Desk',
      createdAt: new Date().toISOString()
    }
  ],
  categories: [
    { id: 'cat-1', name: 'Laptops', slug: 'laptops', description: 'Business, Ultrabook & Student Laptops', image: IMG_LAPTOP, active: true },
    { id: 'cat-2', name: 'Desktop Computers', slug: 'desktop-computers', description: 'Office Workstations & All-in-One PCs', image: IMG_DESKTOP, active: true },
    { id: 'cat-3', name: 'Printers & Scanners', slug: 'printers', description: 'EcoTank, LaserJet & Multifunction Printers', image: IMG_PRINTER, active: true },
    { id: 'cat-4', name: 'CCTV & Security', slug: 'cctv-security', description: 'IP Cameras, NVR Kits & Surveillance', image: IMG_CCTV, active: true },
    { id: 'cat-5', name: 'Networking & Wi-Fi', slug: 'networking', description: 'Wi-Fi 6 Routers, Switches & LAN Gear', image: IMG_ROUTER_UPS, active: true },
    { id: 'cat-6', name: 'UPS & Power Backup', slug: 'ups-power', description: 'Line-Interactive & Online UPS Units', image: IMG_ROUTER_UPS, active: true }
  ],
  products: [
    {
      id: 'prod-1',
      name: 'Dell Inspiron 15 3520 Core i5 12th Gen Laptop',
      category: 'Laptops',
      brand: 'Dell',
      model: 'Inspiron 3520',
      sku: 'DELL-INS-3520',
      description: '12th Gen Intel Core i5-1235U, 16GB DDR4 RAM, 512GB PCIe NVMe SSD, 15.6-inch FHD 120Hz Display, Windows 11 Home.',
      specifications: 'Processor: Intel Core i5-1235U (10 Cores)\nMemory: 16GB DDR4 3200MHz\nStorage: 512GB M.2 PCIe NVMe SSD\nDisplay: 15.6" FHD Anti-Glare 120Hz\nGraphics: Intel Iris Xe Graphics',
      regularPrice: 85000,
      discountPrice: 79999,
      stockQuantity: 12,
      warranty: '1 Year Authorized Brand Warranty',
      condition: 'Brand New',
      featured: true,
      active: true,
      images: [IMG_LAPTOP, IMG_HERO]
    },
    {
      id: 'prod-2',
      name: 'HP ProDesk 400 G9 Business Desktop with 24" IPS Monitor',
      category: 'Desktop Computers',
      brand: 'HP',
      model: 'ProDesk 400 G9 MT',
      sku: 'HP-PD-400G9',
      description: '13th Gen Intel Core i7-13700, 16GB DDR4 RAM, 512GB SSD + 1TB HDD, paired with 24" Slim-Bezel IPS Monitor and Keyboard/Mouse.',
      specifications: 'Processor: Intel Core i7-13700\nMemory: 16GB DDR4 RAM\nStorage: 512GB NVMe SSD + 1TB SATA HDD\nMonitor: 24" Full HD IPS Display\nPorts: USB-C, HDMI, DisplayPort, RJ45 LAN',
      regularPrice: 118000,
      discountPrice: 109500,
      stockQuantity: 8,
      warranty: '3 Years On-Site Warranty',
      condition: 'Brand New',
      featured: true,
      active: true,
      images: [IMG_DESKTOP]
    },
    {
      id: 'prod-3',
      name: 'Epson EcoTank L3250 Wi-Fi All-in-One Ink Tank Printer',
      category: 'Printers & Scanners',
      brand: 'Epson',
      model: 'EcoTank L3250',
      sku: 'EPSON-L3250',
      description: 'Wireless Print, Scan & Copy with high-yield refillable ink tanks for offices, schools, and institutions across Panchthar.',
      specifications: 'Functions: Print, Scan, Copy (Wi-Fi Direct)\nPrint Speed: 33 ppm Black / 15 ppm Color\nPage Yield: 4,500 Black / 7,500 Color pages\nConnectivity: USB 2.0, Wi-Fi, Epson Smart Panel',
      regularPrice: 31500,
      discountPrice: 28900,
      stockQuantity: 15,
      warranty: '1 Year or 30,000 Pages Warranty',
      condition: 'Brand New',
      featured: true,
      active: true,
      images: [IMG_PRINTER]
    },
    {
      id: 'prod-4',
      name: 'Hikvision 4-Channel 2MP Full HD CCTV Surveillance Kit',
      category: 'CCTV & Security',
      brand: 'Hikvision',
      model: 'DS-7104HQHI-K1 Kit',
      sku: 'HIK-4CH-2MP',
      description: 'Complete security package with 2 Outdoor Bullet + 2 Indoor Dome 1080p Cameras, 4CH DVR, 1TB Surveillance HDD, and 90m coaxial cable.',
      specifications: 'DVR: 4-Channel 1080p Turbo HD\nCameras: 2MP Weatherproof IP67 Night Vision\nStorage: 1TB Seagate SkyHawk Surveillance HDD\nRemote Access: Hik-Connect Android/iOS App',
      regularPrice: 33500,
      discountPrice: 29999,
      stockQuantity: 10,
      warranty: '2 Years Replacement Warranty',
      condition: 'Brand New',
      featured: true,
      active: true,
      images: [IMG_CCTV]
    },
    {
      id: 'prod-5',
      name: 'TP-Link Archer AX5400 Dual-Band Wi-Fi 6 Gigabit Router',
      category: 'Networking & Wi-Fi',
      brand: 'TP-Link',
      model: 'Archer AX73',
      sku: 'TPL-AX73',
      description: 'High-speed AX5400 Dual-Band Wi-Fi 6 Router with 6 high-gain antennas, OneMesh support, and full Gigabit ports for offices.',
      specifications: 'Wi-Fi Speed: 4804 Mbps (5 GHz) + 574 Mbps (2.4 GHz)\nAntennas: 6 High-Performance External Antennas\nPorts: 1x Gigabit WAN + 4x Gigabit LAN + USB 3.0',
      regularPrice: 16500,
      discountPrice: 14900,
      stockQuantity: 18,
      warranty: '2 Years Brand Warranty',
      condition: 'Brand New',
      featured: true,
      active: true,
      images: [IMG_ROUTER_UPS]
    },
    {
      id: 'prod-6',
      name: 'APC Back-UPS 1100VA / 660W Power Backup & Surge Protector',
      category: 'UPS & Power Backup',
      brand: 'APC',
      model: 'BX1100C-IN',
      sku: 'APC-BX1100',
      description: 'Reliable Automatic Voltage Regulation (AVR) battery backup protecting computers, routers, and POS systems from power surges.',
      specifications: 'Output Capacity: 1100VA / 660W\nInput Voltage: 145V - 290V AVR\nOutlets: 4 Battery Backup + Surge Outlets\nIndicator: LED Status & Audible Alarms',
      regularPrice: 13800,
      discountPrice: 12499,
      stockQuantity: 14,
      warranty: '2 Years Onsite Warranty',
      condition: 'Brand New',
      featured: true,
      active: true,
      images: [IMG_ROUTER_UPS]
    }
  ],
  orders: [
    {
      id: 'ORD-1001',
      customerName: 'Ram Bahadur Thapa',
      phone: '9842012345',
      email: 'ram.thapa@gmail.com',
      address: 'Main Bazaar, Phidim-4',
      municipality: 'Phidim Municipality',
      district: 'Panchthar',
      province: 'Koshi Province',
      items: [
        { productId: 'prod-3', name: 'Epson EcoTank L3250 Wi-Fi All-in-One Ink Tank Printer', price: 28900, quantity: 1 }
      ],
      totalAmount: 28900,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Pending',
      orderStatus: 'Confirmed',
      createdAt: new Date().toISOString()
    }
  ],
  serviceRequests: [
    {
      id: 'SRV-5001',
      customerName: 'Saraswoti Higher Secondary School',
      phone: '024-460123',
      email: 'saraswoti.school@edu.np',
      organizationName: 'Saraswoti Secondary School Phidim',
      serviceCategory: 'CCTV Installation & Maintenance',
      serviceDescription: 'Re-cabling and maintenance for 8 campus surveillance cameras and NVR storage check.',
      location: 'Phidim-2, School Chowk',
      preferredDate: '2026-12-26',
      preferredTime: '11:00 AM',
      serviceType: 'On-site service',
      status: 'Technician Assigned',
      technicianId: 'u-tech-1',
      technicianUsername: 'bikash.tech',
      technicianAssigned: 'Bikash Syangbo',
      technicianNotes: '',
      pickupDate: '2026-12-27',
      pickupTime: '02:00 PM',
      scheduleSentToCustomer: false,
      adminRemarks: 'Senior Technician assigned for on-site inspection.',
      createdAt: new Date().toISOString()
    }
  ],
  maintenanceRequests: [
    {
      id: 'MNT-8001',
      customerName: 'Panchthar District Hospital',
      phone: '9817098765',
      email: 'hospital.ict@gmail.com',
      organizationName: 'District Hospital Phidim',
      productCategory: 'Desktop Computers',
      productName: 'HP ProLiant ML350 Server',
      brand: 'HP',
      model: 'ML350 Gen10',
      serialNumber: 'CNU8372XYZ',
      warrantyStatus: 'Out of Warranty',
      problemDescription: 'Power supply module replacement and thermal paste servicing.',
      appointmentDate: '2026-12-23',
      appointmentTime: '10:30 AM',
      status: 'Ready for Collection',
      technicianId: 'u-tech-1',
      technicianUsername: 'bikash.tech',
      technicianAssigned: 'Bikash Syangbo',
      technicianNotes: 'PSU replaced and thermal burn-in passed.',
      pickupDate: '2026-12-24',
      pickupTime: '03:30 PM',
      scheduleSentToCustomer: true,
      adminRemarks: 'Power supply replaced and stress-tested. Ready for pickup at Phidim Service Center.',
      createdAt: new Date().toISOString()
    }
  ],
  services: [
    {
      id: 'svc-1',
      title: 'Computer & Laptop Repair',
      description: 'Motherboard chip-level servicing, SSD & RAM upgrades, display replacement, and licensed OS installation for all major brands.',
      icon: 'laptop',
      active: true,
      order: 1,
      createdAt: new Date().toISOString()
    },
    {
      id: 'svc-2',
      title: 'CCTV Installation & Surveillance',
      description: 'HD & IP security camera installation, NVR setup, remote mobile viewing configuration, and structured cabling for offices and homes.',
      icon: 'shield',
      active: true,
      order: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 'svc-3',
      title: 'Networking & LAN Cabling',
      description: 'Structured office LAN cabling, Wi-Fi 6 router configuration, managed switches, and enterprise wireless coverage setup.',
      icon: 'network',
      active: true,
      order: 3,
      createdAt: new Date().toISOString()
    },
    {
      id: 'svc-4',
      title: 'Printer & Scanner Servicing',
      description: 'EcoTank printhead cleaning, roller replacement, paper feed troubleshooting, and laser toner maintenance.',
      icon: 'printer',
      active: true,
      order: 4,
      createdAt: new Date().toISOString()
    },
    {
      id: 'svc-5',
      title: 'Biometric & Attendance Systems',
      description: 'Fingerprint and facial attendance terminal installation, staff enrollment, and attendance export software setup.',
      icon: 'cpu',
      active: true,
      order: 5,
      createdAt: new Date().toISOString()
    },
    {
      id: 'svc-6',
      title: 'UPS & Power Backup Service',
      description: 'Line-interactive and online UPS battery replacement, AVR testing, and power backup maintenance for IT desks.',
      icon: 'wrench',
      active: true,
      order: 6,
      createdAt: new Date().toISOString()
    }
  ],
  heroSlides: [
    {
      id: 'hero-1',
      eyebrow: 'Syangbo Suppliers · Phidim, Panchthar',
      title: 'Authorized IT Hardware & Technical Services in Phidim',
      subtitle: 'Genuine laptops, business desktops, EcoTank printers, CCTV surveillance, and certified workshop repair with real-time service tracking.',
      bannerImage: IMG_HERO,
      primaryCtaLabel: 'Browse All Hardware',
      primaryCtaLink: '/products',
      secondaryCtaLabel: 'Book Repair Service',
      secondaryCtaLink: '/mechanical-service',
      active: true,
      order: 1,
      createdAt: new Date().toISOString()
    },
    {
      id: 'hero-2',
      eyebrow: 'Institutional & Office Supply',
      title: 'Complete Office Setup, CCTV & Network Solutions',
      subtitle: 'Trusted IT equipment partner for schools, municipalities, hospitals, and businesses across Koshi Province with on-site technician support.',
      bannerImage: IMG_DESKTOP,
      primaryCtaLabel: 'Explore Services',
      primaryCtaLink: '/services',
      secondaryCtaLabel: 'Request a Quote',
      secondaryCtaLink: '/contact',
      active: true,
      order: 2,
      createdAt: new Date().toISOString()
    }
  ],
  contactContent: [
    {
      id: 'cnt-header',
      type: 'header',
      label: 'Visit or Message Syangbo Suppliers',
      value: 'Questions about institutional quotes, stock availability, or workshop repairs.',
      subtext: 'Phidim Store & Workshop',
      active: true,
      order: 0,
      createdAt: new Date().toISOString()
    },
    {
      id: 'cnt-address',
      type: 'address',
      label: 'Store & Workshop Address',
      value: 'Main Bazaar, Phidim-4, Panchthar District, Koshi Province, Nepal',
      subtext: 'Near Phidim Chowk',
      active: true,
      order: 1,
      createdAt: new Date().toISOString()
    },
    {
      id: 'cnt-phone',
      type: 'phone',
      label: 'Phone / Hotline',
      value: '+977-9842012345 / 024-460123',
      subtext: 'Sales & Workshop Desk',
      active: true,
      order: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 'cnt-email',
      type: 'email',
      label: 'Email Support',
      value: 'info@syangbosuppliers.com.np',
      subtext: 'Institutional & Quote Inquiries',
      active: true,
      order: 3,
      createdAt: new Date().toISOString()
    },
    {
      id: 'cnt-hours',
      type: 'hours',
      label: 'Opening Hours',
      value: 'Sunday – Friday · 9:00 AM – 6:00 PM',
      subtext: 'Closed on Saturday & Public Holidays',
      active: true,
      order: 4,
      createdAt: new Date().toISOString()
    }
  ],
  clientOrgs: [
    { id: 'org-1', name: 'District Administration Office Panchthar', category: 'Government Office' },
    { id: 'org-2', name: 'Phidim Municipality Office', category: 'Local Government' },
    { id: 'org-3', name: 'Panchthar Multiple Campus', category: 'Higher Education' },
    { id: 'org-4', name: 'Panchthar District Hospital', category: 'Healthcare Institution' }
  ],
  reviews: [
    { id: 'rev-1', customerName: 'Er. Rajesh Karki', organization: 'Panchthar IT Hub', rating: 5, comment: 'Reliable hardware distributor in Koshi Province. Genuine Dell & Epson equipment with dependable pickup scheduling for repairs.', active: true, createdAt: new Date().toISOString() },
    { id: 'rev-2', customerName: 'Sunita Subba', organization: 'Phidim Model School', rating: 5, comment: 'Supplied 25 desktop workstations and handled complete LAN cabling on schedule with clear after-sales warranty support.', active: true, createdAt: new Date().toISOString() },
    { id: 'rev-3', customerName: 'Dipendra Rai', organization: 'Phidim Municipality Office', rating: 5, comment: 'Fast workshop response and clear pickup time notifications. Very dependable IT partner for government offices.', active: true, createdAt: new Date().toISOString() }
  ],
  cms: {
    heroTitle: 'Authorized IT Hardware & Technical Services in Phidim',
    heroSubtitle: 'Genuine laptops, business desktops, EcoTank printers, CCTV surveillance, and certified workshop repair with real-time service tracking.',
    bannerImage: IMG_HERO,
    aboutText: 'Syangbo Suppliers in Phidim, Panchthar delivers genuine IT hardware, institutional equipment supply, and certified mechanical & electronic repair services across Koshi Province.'
  },
  notifications: [
    {
      id: 'notif-1',
      title: 'Ready for Collection (#MNT-8001)',
      message: 'HP ProLiant ML350 Server repair complete. Please collect on 2026-12-24 at 03:30 PM.',
      targetRole: 'customer',
      refId: 'MNT-8001',
      read: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'notif-2',
      title: 'Service Assigned (#SRV-5001)',
      message: 'Assigned to Bikash Syangbo: CCTV Installation & Maintenance at Phidim-2, School Chowk.',
      targetRole: 'technician',
      targetUserId: 'u-tech-1',
      targetUsername: 'bikash.tech',
      refId: 'SRV-5001',
      read: false,
      createdAt: new Date().toISOString()
    }
  ],
  contactMessages: [
    {
      id: 'msg-1001',
      name: 'Kiran Angdembe',
      email: 'kiran.school@edu.np',
      phone: '9842677889',
      subject: 'Quotation for 10 Office Desktops & CCTV',
      message: 'Please share an official VAT quotation for 10 desktop sets and a 4-channel Hikvision kit for our campus in Phidim-1.',
      status: 'New',
      read: false,
      createdAt: new Date().toISOString()
    }
  ]
};

export const db = { ...defaultData };

export function loadDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      Object.assign(db, data);
      // Ensure newly added collections exist on older data_store.json files
      if (!Array.isArray(db.services) || db.services.length === 0) db.services = [...defaultData.services];
      if (!Array.isArray(db.heroSlides)) db.heroSlides = [...defaultData.heroSlides];
      if (!Array.isArray(db.contactContent)) db.contactContent = [...defaultData.contactContent];
      if (!Array.isArray(db.contactMessages)) db.contactMessages = [...defaultData.contactMessages];
      if (!Array.isArray(db.reviews)) db.reviews = [...defaultData.reviews];
    } else {
      saveDb();
    }
  } catch (e) {
    console.error('Error loading DB file:', e);
  }
}

export function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving DB file:', e);
  }
}

loadDb();
