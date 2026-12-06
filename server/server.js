const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config();
const path = require('path');
const { randomUUID } = require('crypto');

const app = express();
const PORT = process.env.PORT || 5100;
const JWT_SECRET = process.env.JWT_SECRET || 'billing-demo-secret';

app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const products = [
  {
    id: 'P-1001',
    sku: 'MS-PIPE-40-8',
    name: 'MS Pipe 40mm x 8mm',
    category: 'MS Pipes',
    brand: 'Jindal',
    grade: 'IS 1239',
    thickness: '8 mm',
    width: '40 mm',
    length: '6 m',
    diameter: '40 mm',
    pipeShape: 'Round',
    weightPerUnit: 18.5,
    unit: 'Nos',
    hsn: '7306',
    gstRate: 18,
    purchasePrice: 1200,
    sellingPrice: 1450,
    stock: 52,
    minStock: 20,
    description: 'Mild steel pipe for structural and plumbing usage.'
  },
  {
    id: 'P-1002',
    sku: 'GI-PIPE-40-2',
    name: 'GI Pipe 40mm',
    category: 'GI Pipes',
    brand: 'Tata',
    grade: 'GI Class B',
    thickness: '2.5 mm',
    width: '40 mm',
    length: '6 m',
    diameter: '40 mm',
    pipeShape: 'Round',
    weightPerUnit: 16.8,
    unit: 'Nos',
    hsn: '7306',
    gstRate: 18,
    purchasePrice: 1100,
    sellingPrice: 1380,
    stock: 41,
    minStock: 18,
    description: 'Galvanized steel pipe for industrial and irrigation applications.'
  },
  {
    id: 'P-1003',
    sku: 'TMT-ROD-12',
    name: 'TMT Rod 12mm',
    category: 'TMT Rods',
    brand: 'JSW Steel',
    grade: 'Fe 500D',
    thickness: '12 mm',
    width: '12 mm',
    length: '12 m',
    diameter: '12 mm',
    pipeShape: 'Round',
    weightPerUnit: 0.89,
    unit: 'Kg',
    hsn: '7214',
    gstRate: 18,
    purchasePrice: 72,
    sellingPrice: 89,
    stock: 980,
    minStock: 400,
    description: 'High-strength TMT steel reinforcement bar.'
  },
  {
    id: 'P-1004',
    sku: 'STEEL-SHEET-4x8',
    name: 'Steel Sheet 4x8',
    category: 'Steel Sheets',
    brand: 'SAIL',
    grade: 'CR CA',
    thickness: '2 mm',
    width: '4 ft',
    length: '8 ft',
    diameter: '',
    pipeShape: 'Rectangular',
    weightPerUnit: 24,
    unit: 'Nos',
    hsn: '7207',
    gstRate: 18,
    purchasePrice: 1750,
    sellingPrice: 2100,
    stock: 28,
    minStock: 12,
    description: 'Cold rolled steel sheet for fabrication and panel work.'
  },
  {
    id: 'P-1005',
    sku: 'ROOF-SHEET-AG',
    name: 'Roofing Sheet AG',
    category: 'Roofing Sheets',
    brand: 'Jindal',
    grade: 'AG 550',
    thickness: '0.47 mm',
    width: '3 ft',
    length: '12 ft',
    diameter: '',
    pipeShape: 'Rectangular',
    weightPerUnit: 6.4,
    unit: 'Nos',
    hsn: '7210',
    gstRate: 18,
    purchasePrice: 900,
    sellingPrice: 1100,
    stock: 75,
    minStock: 25,
    description: 'Metal roofing sheet for industrial sheds and workshops.'
  },
  {
    id: 'P-1006',
    sku: 'ANGLE-50x50',
    name: 'Angle 50x50x5',
    category: 'Angles',
    brand: 'Jindal',
    grade: 'IS 808',
    thickness: '5 mm',
    width: '50 mm',
    length: '6 m',
    diameter: '',
    pipeShape: 'Custom',
    weightPerUnit: 3.8,
    unit: 'Nos',
    hsn: '7216',
    gstRate: 18,
    purchasePrice: 420,
    sellingPrice: 510,
    stock: 36,
    minStock: 12,
    description: 'Mild steel equal angle section used in fabrication.'
  },
  {
    id: 'P-1007',
    sku: 'PLATE-12MM',
    name: 'Steel Plate 12mm',
    category: 'Steel Plates',
    brand: 'SAIL',
    grade: 'IS 2062',
    thickness: '12 mm',
    width: '2400 mm',
    length: '6000 mm',
    diameter: '',
    pipeShape: 'Rectangular',
    weightPerUnit: 113.8,
    unit: 'Kg',
    hsn: '7208',
    gstRate: 18,
    purchasePrice: 82,
    sellingPrice: 95,
    stock: 440,
    minStock: 180,
    description: 'Structural steel plate suitable for fabrication and industrial structures.'
  },
  {
    id: 'P-1008',
    sku: 'CHANNEL-100x50',
    name: 'Channel 100x50',
    category: 'Channels',
    brand: 'JSW Steel',
    grade: 'IS 808',
    thickness: '6 mm',
    width: '100 mm',
    length: '6 m',
    diameter: '',
    pipeShape: 'Custom',
    weightPerUnit: 6.5,
    unit: 'Nos',
    hsn: '7216',
    gstRate: 18,
    purchasePrice: 650,
    sellingPrice: 820,
    stock: 18,
    minStock: 12,
    description: 'Structural channel for supports, racks and frames.'
  }
];

const customers = [
  {
    id: 'CUST-1001',
    name: 'Apex Constructions',
    businessName: 'Apex Builders Pvt Ltd',
    phone: '+91 9876543210',
    email: 'billing@apexbuild.com',
    gstin: '29ABCDE1234F1Z5',
    billingAddress: '12 MG Road, Bengaluru',
    shippingAddress: '12 MG Road, Bengaluru',
    state: 'Karnataka',
    stateCode: '29',
    creditLimit: 200000,
    openingBalance: 0
  },
  {
    id: 'CUST-1002',
    name: 'Lattice Projects',
    businessName: 'Lattice Projects',
    phone: '+91 9123456780',
    email: 'sales@latticeprojects.in',
    gstin: '27FGHIJ9876A1Z4',
    billingAddress: '56 Andheri East, Mumbai',
    shippingAddress: '56 Andheri East, Mumbai',
    state: 'Maharashtra',
    stateCode: '27',
    creditLimit: 180000,
    openingBalance: 25000
  }
];

const suppliers = [
  {
    id: 'SUP-1001',
    name: 'Jindal Steel & Power',
    contactPerson: 'Rohan Patil',
    phone: '+91 9988776655',
    email: 'accounts@jindalsteel.in',
    gstin: '29JINDAL1234F1Z8',
    address: 'Industrial Area, Bengaluru',
    state: 'Karnataka',
    openingBalance: 0
  },
  {
    id: 'SUP-1002',
    name: 'Tata Steel',
    contactPerson: 'Neha Sharma',
    phone: '+91 9812345678',
    email: 'supplies@tatasteel.com',
    gstin: '27TATASTEEL2233D1Z3',
    address: 'Mumbai',
    state: 'Maharashtra',
    openingBalance: 18000
  }
];

const payments = [
  {
    id: 'PAY-1001',
    date: '2026-11-05',
    customer: 'Apex Constructions',
    invoiceReference: 'INV-2026-0001',
    amount: 88000,
    paymentMethod: 'Bank Transfer',
    transactionReference: 'NEFT-8841',
    notes: 'Part payment received'
  },
  {
    id: 'PAY-1002',
    date: '2026-11-08',
    customer: 'Lattice Projects',
    invoiceReference: 'INV-2026-0002',
    amount: 45600,
    paymentMethod: 'UPI',
    transactionReference: 'UPI-9874',
    notes: 'Advance receipt'
  }
];

const purchases = [
  {
    id: 'PUR-1001',
    purchaseNumber: 'PO-1001',
    supplier: 'Jindal Steel & Power',
    supplierInvoiceNumber: 'JS-9012',
    date: '2026-11-04',
    material: 'MS Pipe 40mm x 8mm',
    quantity: 24,
    unit: 'Nos',
    rate: 1180,
    gst: 18,
    totalAmount: 33420,
    paymentStatus: 'Paid'
  }
];

const quotations = [
  {
    id: 'Q-1001',
    number: 'QTN-2026-001',
    customer: 'Lattice Projects',
    date: '2026-11-10',
    status: 'Sent',
    subtotal: 142500,
    tax: 25650,
    total: 168150
  }
];

const stockMovements = [
  {
    id: 'SM-101',
    material: 'MS Pipe 40mm x 8mm',
    type: 'Stock In',
    quantity: 30,
    unit: 'Nos',
    reference: 'PO-1001',
    date: '2026-11-04',
    remarks: 'Purchase entry'
  },
  {
    id: 'SM-102',
    material: 'TMT Rod 12mm',
    type: 'Stock Out',
    quantity: 120,
    unit: 'Kg',
    reference: 'INV-2026-0003',
    date: '2026-11-08',
    remarks: 'Sales issue'
  }
];

const invoices = [
  {
    id: 'INV-2026-0001',
    invoiceNumber: 'INV-2026-0001',
    invoiceDate: '2026-11-02',
    dueDate: '2026-11-20',
    customerName: 'Apex Constructions',
    customerGSTIN: '29ABCDE1234F1Z5',
    customerAddress: '12 MG Road, Bengaluru',
    customerPhone: '+91 9876543210',
    paymentTerms: 'Net 15',
    placeOfSupply: 'Karnataka',
    paymentStatus: 'Paid',
    invoiceStatus: 'Confirmed',
    subtotal: 120000,
    totalDiscount: 5000,
    additionalCharges: 0,
    taxableAmount: 115000,
    cgst: 10350,
    sgst: 10350,
    igst: 0,
    roundOff: 0,
    grandTotal: 135700,
    amountReceived: 135700,
    balanceDue: 0,
    items: [
      { id: 'line-1', material: 'MS Pipe 40mm x 8mm', specification: '40mm x 8mm', hsn: '7306', quantity: 30, unit: 'Nos', rate: 1450, discount: 5, taxableValue: 41325, gstRate: 18, gst: 7438.5, amount: 48763.5 },
      { id: 'line-2', material: 'TMT Rod 12mm', specification: 'Fe 500D, 12mm', hsn: '7214', quantity: 245, unit: 'Kg', rate: 89, discount: 0, taxableValue: 21805, gstRate: 18, gst: 3924.9, amount: 25729.9 }
    ]
  },
  {
    id: 'INV-2026-0002',
    invoiceNumber: 'INV-2026-0002',
    invoiceDate: '2026-11-06',
    dueDate: '2026-11-25',
    customerName: 'Lattice Projects',
    customerGSTIN: '27FGHIJ9876A1Z4',
    customerAddress: '56 Andheri East, Mumbai',
    customerPhone: '+91 9123456780',
    paymentTerms: 'Net 30',
    placeOfSupply: 'Maharashtra',
    paymentStatus: 'Partially Paid',
    invoiceStatus: 'Confirmed',
    subtotal: 76000,
    totalDiscount: 1500,
    additionalCharges: 300,
    taxableAmount: 74800,
    cgst: 0,
    sgst: 0,
    igst: 13464,
    roundOff: 0,
    grandTotal: 88264,
    amountReceived: 45600,
    balanceDue: 42664,
    items: [
      { id: 'line-3', material: 'GI Pipe 40mm', specification: 'GI Class B', hsn: '7306', quantity: 18, unit: 'Nos', rate: 1380, discount: 2, taxableValue: 24312, gstRate: 18, gst: 4376.16, amount: 28688.16 },
      { id: 'line-4', material: 'Roofing Sheet AG', specification: 'AG 550, 0.47mm', hsn: '7210', quantity: 20, unit: 'Nos', rate: 1100, discount: 0, taxableValue: 22000, gstRate: 18, gst: 3960, amount: 25960 }
    ]
  }
];

let settings = {
  company: {
    name: 'Vikram Steel & Materials',
    email: 'accounts@vikramsteel.in',
    phone: '+91 8045678901',
    gstin: '29VIKRAM1234E1Z2',
    address: '11 Steel City, Bengaluru',
    state: 'Karnataka',
    stateCode: '29'
  },
  billing: {
    invoiceFormat: 'INV-{YYYY}-{NNNN}',
    financialYear: '2026-27',
    defaultGst: 18,
    paymentTerms: 'Net 15 days',
    roundOff: true,
    terms: 'Payment due within 15 days from invoice date. Goods remain property of the company until full payment is received.'
  },
  roles: ['Admin', 'Billing Staff', 'Inventory Staff', 'Viewer']
};

const databaseUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const seedCollections = {
  products,
  customers,
  suppliers,
  payments,
  purchases,
  quotations,
  stockMovements,
  invoices
};
const collections = Object.fromEntries(
  Object.keys(seedCollections).map((collectionName) => [
    collectionName,
    mongoose.model(
      collectionName,
      new mongoose.Schema({ id: { type: String, unique: true } }, { strict: false, versionKey: false }),
      collectionName
    )
  ])
);
const SettingsCollection = mongoose.model(
  'BillingSettings',
  new mongoose.Schema({ id: { type: String, unique: true } }, { strict: false, versionKey: false }),
  'settings'
);

async function initializeDatabase() {
  await mongoose.connect(databaseUri, { dbName: process.env.MONGODB_DATABASE || 'billing' });
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);

  for (const [collectionName, seedRecords] of Object.entries(seedCollections)) {
    const Collection = collections[collectionName];
    if (await Collection.countDocuments() === 0 && seedRecords.length > 0) {
      await Collection.insertMany(seedRecords);
      console.log(`Seeded ${seedRecords.length} ${collectionName}`);
    }
    const records = await Collection.find().lean();
    seedRecords.splice(0, seedRecords.length, ...records.map(({ _id, ...record }) => record));
  }

  if (await SettingsCollection.countDocuments() === 0) {
    await SettingsCollection.create({ id: 'settings-main', ...settings });
  }
  const savedSettings = await SettingsCollection.findOne({ id: 'settings-main' }).lean();
  if (savedSettings) {
    const { _id, id, ...savedValues } = savedSettings;
    settings = savedValues;
  }
}

function saveRecord(collectionName, record) {
  return collections[collectionName].replaceOne({ id: record.id }, record, { upsert: true });
}

async function refreshCollection(collectionName) {
  const records = await collections[collectionName].find().lean();
  const target = seedCollections[collectionName];
  target.splice(0, target.length, ...records.map(({ _id, ...record }) => record));
}

async function refreshCollections(collectionNames) {
  await Promise.all(collectionNames.map(refreshCollection));
}

async function refreshSettings() {
  const savedSettings = await SettingsCollection.findOne({ id: 'settings-main' }).lean();
  if (savedSettings) {
    const { _id, id, ...savedValues } = savedSettings;
    settings = savedValues;
  }
}

function formatCurrency(value = 0) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(value);
}

function calculateSummary(items = []) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.rate || 0), 0);
  const discount = items.reduce((sum, item) => sum + (((Number(item.quantity || 0) * Number(item.rate || 0)) * Number(item.discount || 0)) / 100), 0);
  const taxable = Math.max(subtotal - discount, 0);
  const gst = taxable * 0.18;
  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    taxable: Number(taxable.toFixed(2)),
    gst: Number(gst.toFixed(2)),
    grandTotal: Number((taxable + gst).toFixed(2))
  };
}

function getDashboardData() {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  const monthlySales = monthNames.map((name, monthIndex) => ({
    name,
    sales: invoices
      .filter((invoice) => String(invoice.invoiceDate).slice(0, 4) === String(currentYear)
        && Number(String(invoice.invoiceDate).slice(5, 7)) === monthIndex + 1)
      .reduce((sum, invoice) => sum + Number(invoice.grandTotal || 0), 0)
  }));

  const outstanding = invoices.reduce((sum, invoice) => sum + Number(invoice.balanceDue || 0), 0);
  const paymentTotals = { Cash: 0, Bank: 0, UPI: 0, Credit: outstanding };
  payments.forEach((payment) => {
    const method = String(payment.paymentMethod || '').toLowerCase();
    const category = method.includes('cash') ? 'Cash' : method.includes('upi') ? 'UPI' : 'Bank';
    paymentTotals[category] += Number(payment.amount || 0);
  });
  const paymentTotal = Object.values(paymentTotals).reduce((sum, amount) => sum + amount, 0);
  const paymentMix = Object.entries(paymentTotals).map(([name, amount]) => ({
    name,
    value: paymentTotal ? Math.round((amount / paymentTotal) * 100) : 0
  }));

  const categoryTotals = new Map();
  invoices.forEach((invoice) => {
    (invoice.items || []).forEach((item) => {
      const product = products.find((entry) => entry.name === item.material);
      const category = product?.category || 'Other';
      const amount = Number(item.amount || item.taxableValue || Number(item.quantity || 0) * Number(item.rate || 0));
      categoryTotals.set(category, (categoryTotals.get(category) || 0) + amount);
    });
  });
  const categorySales = [...categoryTotals.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((left, right) => right.value - left.value)
    .slice(0, 5);

  const lowStock = products.filter((product) => product.stock <= product.minStock);
  const today = new Date().toISOString().slice(0, 10);
  const todaysSales = invoices
    .filter((invoice) => invoice.invoiceDate === today)
    .reduce((sum, invoice) => sum + Number(invoice.grandTotal || 0), 0);
  const thisMonthSales = monthlySales[new Date().getMonth()].sales;

  return {
    summary: [
      { label: "Today's Sales", value: formatCurrency(todaysSales), icon: 'Receipt' },
      { label: 'Total Sales This Month', value: formatCurrency(thisMonthSales), icon: 'TrendingUp' },
      { label: 'Total Outstanding', value: formatCurrency(outstanding), icon: 'Wallet' },
      { label: 'Total Received', value: formatCurrency(payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)), icon: 'CreditCard' },
      { label: 'Total Products', value: String(products.length), icon: 'Box' },
      { label: 'Low Stock Materials', value: String(lowStock.length), icon: 'TriangleAlert' }
    ],
    monthlySales,
    paymentMix,
    categorySales,
    recentInvoices: invoices.slice(0, 4),
    recentPayments: payments.slice(0, 3),
    recentStock: stockMovements.slice(0, 3),
    lowStock: lowStock.slice(0, 5)
  };
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'Engineering Materials Billing API', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  const passwordHash = await bcrypt.hash('admin123', 10);
  const isValid = username === 'admin' && (await bcrypt.compare(password, passwordHash));

  if (!isValid) {
    return res.status(401).json({ message: 'Invalid credentials.' });
  }

  const token = jwt.sign({ username, role: 'Admin' }, JWT_SECRET, { expiresIn: '8h' });
  return res.json({ token, user: { username, role: 'Admin' } });
});

app.get('/api/dashboard', async (req, res) => {
  await refreshCollections(['products', 'invoices', 'payments', 'stockMovements']);
  res.json(getDashboardData());
});

app.get('/api/products', async (req, res) => {
  await refreshCollection('products');
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const payload = req.body || {};
  const product = {
    id: payload.id || `P-${Date.now()}`,
    sku: payload.sku || `SKU-${Date.now()}`,
    name: payload.name || 'New Material',
    category: payload.category || 'Custom Materials',
    brand: payload.brand || 'Custom',
    grade: payload.grade || 'N/A',
    thickness: payload.thickness || '',
    width: payload.width || '',
    length: payload.length || '',
    diameter: payload.diameter || '',
    pipeShape: payload.pipeShape || 'Custom',
    weightPerUnit: Number(payload.weightPerUnit || 0),
    unit: payload.unit || 'Nos',
    hsn: payload.hsn || '0000',
    gstRate: Number(payload.gstRate || 18),
    purchasePrice: Number(payload.purchasePrice || 0),
    sellingPrice: Number(payload.sellingPrice || 0),
    stock: Number(payload.stock || 0),
    minStock: Number(payload.minStock || 0),
    description: payload.description || ''
  };

  products.unshift(product);
  await saveRecord('products', product);
  res.status(201).json(product);
});

app.get('/api/customers', async (req, res) => {
  await refreshCollection('customers');
  res.json(customers);
});

app.get('/api/suppliers', async (req, res) => {
  await refreshCollection('suppliers');
  res.json(suppliers);
});

app.get('/api/invoices', async (req, res) => {
  await refreshCollection('invoices');
  res.json(invoices);
});

app.post('/api/invoices', async (req, res) => {
  const payload = req.body || {};
  const customerName = payload.customerName || 'Walk-in Customer';
  const items = Array.isArray(payload.items) ? payload.items : [];
  const summary = calculateSummary(items);

  const invoiceNumber = `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(4, '0')}`;
  const invoiceBase = {
    id: randomUUID(),
    invoiceNumber,
    invoiceDate: payload.invoiceDate || new Date().toISOString().slice(0, 10),
    dueDate: payload.dueDate || new Date(Date.now() + 12096e5).toISOString().slice(0, 10),
    customerName,
    customerGSTIN: payload.customerGSTIN || 'N/A',
    customerAddress: payload.customerAddress || 'N/A',
    customerPhone: payload.customerPhone || 'N/A',
    paymentTerms: payload.paymentTerms || 'Net 15',
    placeOfSupply: payload.placeOfSupply || 'Karnataka',
    paymentStatus: payload.amountReceived > 0 ? 'Partially Paid' : 'Pending',
    invoiceStatus: 'Confirmed',
    subtotal: summary.subtotal,
    totalDiscount: summary.discount,
    additionalCharges: Number(payload.additionalCharges || 0),
    taxableAmount: summary.taxable,
    cgst: 0,
    sgst: 0,
    igst: 0,
    roundOff: 0,
    grandTotal: summary.grandTotal + Number(payload.additionalCharges || 0),
    amountReceived: Number(payload.amountReceived || 0),
    balanceDue: Math.max((summary.grandTotal + Number(payload.additionalCharges || 0)) - Number(payload.amountReceived || 0), 0),
    items: items.map((item, index) => ({
      id: item.id || `line-${index + 1}`,
      material: item.material,
      specification: item.specification || 'Standard',
      hsn: item.hsn || '0000',
      quantity: Number(item.quantity || 0),
      unit: item.unit || 'Nos',
      rate: Number(item.rate || 0),
      discount: Number(item.discount || 0),
      taxableValue: Number(item.taxableValue || 0),
      gstRate: Number(item.gstRate || 18),
      gst: Number(item.gst || 0),
      amount: Number(item.amount || 0)
    }))
  };

  for (const item of items) {
    const product = products.find((entry) => entry.name === item.material || entry.id === item.productId);
    if (product) {
      product.stock = Math.max(0, Number(product.stock || 0) - Number(item.quantity || 0));
      await saveRecord('products', product);
      const movement = {
        id: `SM-${Date.now()}`,
        material: product.name,
        type: 'Stock Out',
        quantity: Number(item.quantity || 0),
        unit: product.unit,
        reference: invoiceNumber,
        date: new Date().toISOString().slice(0, 10),
        remarks: 'Invoice stock deduction'
      };
      stockMovements.unshift(movement);
      await saveRecord('stockMovements', movement);
    }
  }

  invoices.unshift(invoiceBase);
  await saveRecord('invoices', invoiceBase);
  res.status(201).json({ invoice: invoiceBase, message: 'Invoice saved successfully' });
});

app.get('/api/inventory', async (req, res) => {
  await refreshCollections(['products', 'stockMovements']);
  const inventory = products.map((product) => ({
    id: product.id,
    material: product.name,
    category: product.category,
    stock: product.stock,
    minStock: product.minStock,
    unit: product.unit,
    status: product.stock <= product.minStock ? 'Low Stock' : 'Healthy'
  }));
  res.json({ inventory, stockMovements });
});

app.get('/api/payments', async (req, res) => {
  await refreshCollection('payments');
  res.json(payments);
});

app.get('/api/quotations', async (req, res) => {
  await refreshCollection('quotations');
  res.json(quotations);
});

app.post('/api/quotations', async (req, res) => {
  const payload = req.body || {};
  const quotation = {
    id: randomUUID(),
    number: payload.number || `QTN-${new Date().getFullYear()}-${Date.now()}`,
    customer: payload.customer || 'New Customer',
    date: payload.date || new Date().toISOString().slice(0, 10),
    status: payload.status || 'Draft',
    subtotal: Number(payload.subtotal || 0),
    tax: Number(payload.tax || 0),
    total: Number(payload.total || 0)
  };
  quotations.unshift(quotation);
  await saveRecord('quotations', quotation);
  res.status(201).json(quotation);
});

app.get('/api/purchases', async (req, res) => {
  await refreshCollection('purchases');
  res.json(purchases);
});

app.post('/api/purchases', async (req, res) => {
  const payload = req.body || {};
  const entry = {
    id: randomUUID(),
    purchaseNumber: payload.purchaseNumber || `PO-${Date.now()}`,
    supplier: payload.supplier || 'New Supplier',
    supplierInvoiceNumber: payload.supplierInvoiceNumber || 'N/A',
    date: payload.date || new Date().toISOString().slice(0, 10),
    material: payload.material || 'Material',
    quantity: Number(payload.quantity || 0),
    unit: payload.unit || 'Nos',
    rate: Number(payload.rate || 0),
    gst: Number(payload.gst || 0),
    totalAmount: Number(payload.totalAmount || 0),
    paymentStatus: payload.paymentStatus || 'Pending'
  };
  purchases.unshift(entry);
  await saveRecord('purchases', entry);
  res.status(201).json(entry);
});

app.get('/api/reports', async (req, res) => {
  await refreshCollections(['products', 'invoices', 'payments']);
  const dashboard = getDashboardData();
  const taxTotals = invoices.reduce((totals, invoice) => ({
    cgst: totals.cgst + Number(invoice.cgst || 0),
    sgst: totals.sgst + Number(invoice.sgst || 0),
    igst: totals.igst + Number(invoice.igst || 0)
  }), { cgst: 0, sgst: 0, igst: 0 });
  const reportCards = [
    { label: 'Daily Sales', value: dashboard.summary[0].value },
    { label: 'Monthly Sales', value: dashboard.summary[1].value },
    { label: 'Outstanding Receivables', value: formatCurrency(invoices.reduce((sum, item) => sum + Number(item.balanceDue || 0), 0)) },
    { label: 'Current Inventory Value', value: formatCurrency(products.reduce((sum, item) => sum + Number(item.stock || 0) * Number(item.sellingPrice || 0), 0)) }
  ];

  res.json({
    reportCards,
    salesTrend: dashboard.monthlySales.map(({ name, sales }) => ({ month: name, sales })),
    gstSummary: [
      { label: 'CGST', amount: taxTotals.cgst },
      { label: 'SGST', amount: taxTotals.sgst },
      { label: 'IGST', amount: taxTotals.igst }
    ]
  });
});

app.get('/api/settings', async (req, res) => {
  await refreshSettings();
  res.json(settings);
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Engineering materials billing API running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Unable to initialize MongoDB:', error.message);
    process.exitCode = 1;
  });
