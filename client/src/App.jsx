import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Boxes,
  Building2,
  CreditCard,
  FileText,
  LayoutDashboard,
  Package2,
  Plus,
  ReceiptText,
  Search,
  Settings,
  ShoppingCart,
  TrendingUp,
  Truck,
  UserRound,
  Wallet,
  Warehouse,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { format } from 'date-fns';

const API_BASE = '/api';

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'New Billing', path: '/billing', icon: ReceiptText },
  { label: 'Sales / Invoices', path: '/invoices', icon: FileText },
  { label: 'Products / Materials', path: '/products', icon: Package2 },
  { label: 'Inventory / Stock', path: '/inventory', icon: Warehouse },
  { label: 'Customers', path: '/customers', icon: UserRound },
  { label: 'Suppliers', path: '/suppliers', icon: Truck },
  { label: 'Purchase Management', path: '/purchases', icon: ShoppingCart },
  { label: 'Payments', path: '/payments', icon: CreditCard },
  { label: 'Reports', path: '/reports', icon: TrendingUp },
  { label: 'Settings', path: '/settings', icon: Settings },
];

const currency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDate = (value) => (value ? format(new Date(value), 'dd MMM yyyy') : '—');

async function fetchJson(endpoint) {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) {
    throw new Error(`Request failed for ${endpoint}`);
  }
  return response.json();
}

function AppLayout() {
  const [search, setSearch] = useState('');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-box">
          <div className="brand-mark">V</div>
          <div>
            <div className="brand-name">Vikram Steel</div>
            <div className="brand-tag">ERP Billing</div>
          </div>
        </div>

        <nav className="nav-menu">
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={label}
              to={path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb-wrap">
            <span>Dashboard</span>
            <span className="crumb-separator">/</span>
            <span className="current-page">Overview</span>
          </div>

          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Global search"
                aria-label="Global search"
              />
            </div>
            <button className="top-icon" type="button" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <div className="profile-pill">
              <div className="profile-avatar">AS</div>
              <div>
                <strong>Admin</strong>
                <small>Billing Manager</small>
              </div>
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/suppliers" element={<SuppliersPage />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

function DashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchJson('/dashboard')
      .then((response) => setData(response))
      .catch(() => setData(null));
  }, []);

  if (!data) {
    return <div className="page-card">Loading dashboard…</div>;
  }

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Operations Overview</small>
          <h1>Business Dashboard</h1>
        </div>
        <div className="action-row">
          <button type="button" className="primary-btn"><Plus size={16} /> New Invoice</button>
          <button type="button" className="secondary-btn">Export</button>
        </div>
      </div>

      <div className="summary-grid">
        {data.summary.map((item) => (
          <div key={item.label} className="summary-card">
            <div className="summary-icon">
              {item.icon === 'Receipt' ? <ReceiptText size={18} /> : null}
              {item.icon === 'TrendingUp' ? <TrendingUp size={18} /> : null}
              {item.icon === 'Wallet' ? <Wallet size={18} /> : null}
              {item.icon === 'CreditCard' ? <CreditCard size={18} /> : null}
              {item.icon === 'Box' ? <Boxes size={18} /> : null}
              {item.icon === 'TriangleAlert' ? <AlertTriangle size={18} /> : null}
            </div>
            <div>
              <p>{item.label}</p>
              <h3>{item.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <section className="panel wide-panel">
          <div className="section-header">
            <h3>Monthly sales trend</h3>
            <span>FY 2026-27</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={data.monthlySales}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#7566d8" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#72baf1" stopOpacity={0.06} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2eaf2" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => currency(value)} />
                <Area type="monotone" dataKey="sales" stroke="#7566d8" fill="url(#salesGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <div className="section-header">
            <h3>Payment status</h3>
            <span>Distribution</span>
          </div>
          <div className="chart-wrap small">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={data.paymentMix} dataKey="value" nameKey="name" innerRadius={40} outerRadius={72} paddingAngle={4}>
                  {data.paymentMix.map((entry, index) => (
                    <Cell key={entry.name} fill={['#ef6d77', '#438fda', '#a16be0', '#f3ad3d'][index % 4]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="bottom-grid">
        <section className="panel">
          <div className="section-header">
            <h3>Top material categories</h3>
            <span>Sales value</span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.categorySales}>
                <CartesianGrid vertical={false} stroke="#e2eaf2" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => currency(value)} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {data.categorySales.map((entry, index) => (
                    <Cell key={entry.name} fill={['#438fda', '#f3ad3d', '#24b7a5', '#a16be0', '#ef6d77'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel activity-panel">
          <div className="section-header">
            <h3>Recent activity</h3>
            <span>Live</span>
          </div>
          <ul className="activity-list">
            {data.recentInvoices.map((invoice) => (
              <li key={invoice.id}>
                <div className="activity-dot" />
                <div>
                  <strong>{invoice.customerName}</strong>
                  <small>{invoice.invoiceNumber}</small>
                </div>
                <span>{currency(invoice.grandTotal)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [draft, setDraft] = useState({
    sku: '', name: '', category: 'MS Pipes', brand: '', sellingPrice: 0, stock: 0, minStock: 0, unit: 'Nos', hsn: '7207', gstRate: 18,
  });

  useEffect(() => {
    fetchJson('/products').then((response) => setProducts(response));
  }, []);

  const categories = useMemo(() => ['All', ...new Set(products.map((product) => product.category))], [products]);
  const filtered = categoryFilter === 'All' ? products : products.filter((product) => product.category === categoryFilter);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const response = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    if (response.ok) {
      const created = await response.json();
      setProducts((items) => [created, ...items]);
      setDraft({ sku: '', name: '', category: 'MS Pipes', brand: '', sellingPrice: 0, stock: 0, minStock: 0, unit: 'Nos', hsn: '7207', gstRate: 18 });
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Catalog</small>
          <h1>Products and Materials</h1>
        </div>
        <button type="button" className="primary-btn">Import Excel</button>
      </div>

      <div className="card-split">
        <section className="panel">
          <div className="section-header">
            <h3>Add material</h3>
          </div>
          <form onSubmit={handleSubmit} className="form-grid">
            <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Material name" />
            <input value={draft.sku} onChange={(event) => setDraft({ ...draft, sku: event.target.value })} placeholder="SKU" />
            <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
              {['MS Pipes', 'GI Pipes', 'Steel Sheets', 'TMT Rods', 'Angles', 'Channels', 'Beams', 'Flats', 'Custom Materials'].map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <input value={draft.brand} onChange={(event) => setDraft({ ...draft, brand: event.target.value })} placeholder="Brand" />
            <input type="number" value={draft.sellingPrice} onChange={(event) => setDraft({ ...draft, sellingPrice: Number(event.target.value) })} placeholder="Selling price" />
            <input type="number" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: Number(event.target.value) })} placeholder="Available stock" />
            <input type="number" value={draft.minStock} onChange={(event) => setDraft({ ...draft, minStock: Number(event.target.value) })} placeholder="Min stock" />
            <input value={draft.unit} onChange={(event) => setDraft({ ...draft, unit: event.target.value })} placeholder="Unit" />
            <button type="submit" className="primary-btn full-width">Save Material</button>
          </form>
        </section>

        <section className="panel">
          <div className="section-header">
            <h3>Catalog</h3>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Rate</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{product.stock}</td>
                    <td>{currency(product.sellingPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function BillingPage() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoice, setInvoice] = useState({
    customerName: 'Apex Constructions',
    customerGSTIN: '29ABCDE1234F1Z5',
    customerAddress: '12 MG Road, Bengaluru',
    customerPhone: '+91 9876543210',
    placeOfSupply: 'Karnataka',
    paymentTerms: 'Net 15',
    additionalCharges: 0,
    amountReceived: 0,
  });
  const [rows, setRows] = useState([
    { id: 1, material: '', quantity: 1, unit: 'Nos', rate: 0, discount: 0, gstRate: 18 },
  ]);

  useEffect(() => {
    Promise.all([fetchJson('/products'), fetchJson('/customers')]).then(([productData, customerData]) => {
      setProducts(productData);
      setCustomers(customerData);
    });
  }, []);

  const totals = useMemo(() => {
    const subtotal = rows.reduce((sum, row) => sum + Number(row.quantity || 0) * Number(row.rate || 0), 0);
    const discount = rows.reduce((sum, row) => sum + ((Number(row.quantity || 0) * Number(row.rate || 0) * Number(row.discount || 0)) / 100), 0);
    const taxable = Math.max(subtotal - discount, 0);
    const gst = taxable * 0.18;
    const grandTotal = taxable + gst + Number(invoice.additionalCharges || 0);
    return { subtotal, discount, taxable, gst, grandTotal };
  }, [rows, invoice.additionalCharges]);

  const addRow = () => setRows((current) => [...current, { id: Date.now(), material: '', quantity: 1, unit: 'Nos', rate: 0, discount: 0, gstRate: 18 }]);

  const updateRow = (id, field, value) => {
    setRows((current) =>
      current.map((row) => {
        if (row.id !== id) return row;
        const next = { ...row, [field]: value };
        if (field === 'material') {
          const selected = products.find((product) => product.name === value);
          if (selected) {
            next.unit = selected.unit;
            next.rate = selected.sellingPrice;
            next.gstRate = selected.gstRate;
          }
        }
        return next;
      }),
    );
  };

  const saveInvoice = async () => {
    const payload = {
      ...invoice,
      items: rows.map((row) => ({
        material: row.material,
        specification: row.material,
        unit: row.unit,
        quantity: Number(row.quantity || 0),
        rate: Number(row.rate || 0),
        discount: Number(row.discount || 0),
        gstRate: Number(row.gstRate || 18),
        taxableValue: Number((Number(row.quantity || 0) * Number(row.rate || 0)).toFixed(2)),
        gst: Number(((Number(row.quantity || 0) * Number(row.rate || 0) * Number(row.gstRate || 18)) / 100).toFixed(2)),
        amount: Number((Number(row.quantity || 0) * Number(row.rate || 0) * (1 + Number(row.gstRate || 18) / 100)).toFixed(2)),
      })),
      amountReceived: Number(invoice.amountReceived || 0),
      additionalCharges: Number(invoice.additionalCharges || 0),
    };

    const response = await fetch(`${API_BASE}/invoices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (response.ok) {
      alert(`Invoice ${result.invoice.invoiceNumber} saved successfully.`);
    }
  };

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Billing</small>
          <h1>New Invoice</h1>
        </div>
        <div className="action-row">
          <button type="button" className="secondary-btn">Preview</button>
          <button type="button" className="primary-btn" onClick={saveInvoice}>Save Invoice</button>
        </div>
      </div>

      <section className="panel billing-panel">
        <div className="invoice-header-grid">
          <div>
            <label>Customer</label>
            <select value={invoice.customerName} onChange={(event) => setInvoice({ ...invoice, customerName: event.target.value })}>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.name}>{customer.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Invoice Number</label>
            <input value="INV-2026-0004" readOnly />
          </div>
          <div>
            <label>Invoice Date</label>
            <input type="date" value={format(new Date(), 'yyyy-MM-dd')} readOnly />
          </div>
          <div>
            <label>Due Date</label>
            <input type="date" value={format(new Date(Date.now() + 14 * 86400000), 'yyyy-MM-dd')} />
          </div>
        </div>

        <div className="billing-form-grid">
          <input value={invoice.customerGSTIN} onChange={(event) => setInvoice({ ...invoice, customerGSTIN: event.target.value })} placeholder="Customer GSTIN" />
          <input value={invoice.customerPhone} onChange={(event) => setInvoice({ ...invoice, customerPhone: event.target.value })} placeholder="Phone number" />
          <input value={invoice.placeOfSupply} onChange={(event) => setInvoice({ ...invoice, placeOfSupply: event.target.value })} placeholder="Place of supply" />
          <input value={invoice.paymentTerms} onChange={(event) => setInvoice({ ...invoice, paymentTerms: event.target.value })} placeholder="Payment terms" />
          <input value={invoice.customerAddress} onChange={(event) => setInvoice({ ...invoice, customerAddress: event.target.value })} placeholder="Billing address" className="span-2" />
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <h3>Material lines</h3>
          <button type="button" className="secondary-btn" onClick={addRow}>Add row</button>
        </div>

        <div className="table-wrap bard-table">
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th>Qty</th>
                <th>Unit</th>
                <th>Rate</th>
                <th>Discount</th>
                <th>GST</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <select value={row.material} onChange={(event) => updateRow(row.id, 'material', event.target.value)}>
                      <option value="">Select material</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.name}>{product.name}</option>
                      ))}
                    </select>
                  </td>
                  <td><input type="number" value={row.quantity} onChange={(event) => updateRow(row.id, 'quantity', Number(event.target.value))} /></td>
                  <td><input value={row.unit} onChange={(event) => updateRow(row.id, 'unit', event.target.value)} /></td>
                  <td><input type="number" value={row.rate} onChange={(event) => updateRow(row.id, 'rate', Number(event.target.value))} /></td>
                  <td><input type="number" value={row.discount} onChange={(event) => updateRow(row.id, 'discount', Number(event.target.value))} /></td>
                  <td><input type="number" value={row.gstRate} onChange={(event) => updateRow(row.id, 'gstRate', Number(event.target.value))} /></td>
                  <td>{currency(Number(row.quantity || 0) * Number(row.rate || 0) * (1 + Number(row.gstRate || 18) / 100))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel invoice-summary">
        <div className="summary-price-stack">
          <div><span>Subtotal</span><strong>{currency(totals.subtotal)}</strong></div>
          <div><span>Discount</span><strong>{currency(totals.discount)}</strong></div>
          <div><span>Taxable</span><strong>{currency(totals.taxable)}</strong></div>
          <div><span>GST</span><strong>{currency(totals.gst)}</strong></div>
          <div><span>Additional Charges</span><strong>{currency(invoice.additionalCharges || 0)}</strong></div>
          <div><span>Grand total</span><strong>{currency(totals.grandTotal + Number(invoice.additionalCharges || 0))}</strong></div>
        </div>
      </section>
    </div>
  );
}

function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    fetchJson('/invoices').then((response) => setInvoices(response));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Transactions</small>
          <h1>Sales and Invoices</h1>
        </div>
      </div>

      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.invoiceNumber}</td>
                  <td>{invoice.customerName}</td>
                  <td>{formatDate(invoice.invoiceDate)}</td>
                  <td>{currency(invoice.grandTotal)}</td>
                  <td>{currency(invoice.amountReceived)}</td>
                  <td><span className="status-badge">{invoice.paymentStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function CustomersPage() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    fetchJson('/customers').then((response) => setCustomers(response));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Accounts</small>
          <h1>Customers</h1>
        </div>
        <button type="button" className="primary-btn">Add Customer</button>
      </div>
      <div className="data-grid">
        {customers.map((customer) => (
          <div key={customer.id} className="panel info-card">
            <div className="section-header">
              <h3>{customer.name}</h3>
              <span>{customer.businessName}</span>
            </div>
            <p>{customer.phone}</p>
            <p>{customer.email}</p>
            <p>{customer.billingAddress}</p>
            <div className="meta-row">
              <strong>GSTIN</strong>
              <span>{customer.gstin}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    fetchJson('/suppliers').then((response) => setSuppliers(response));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Procurement</small>
          <h1>Suppliers</h1>
        </div>
      </div>
      <div className="data-grid">
        {suppliers.map((supplier) => (
          <div key={supplier.id} className="panel info-card">
            <h3>{supplier.name}</h3>
            <p>{supplier.contactPerson}</p>
            <p>{supplier.phone}</p>
            <p>{supplier.address}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    fetchJson('/purchases').then((response) => setPurchases(response));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Procurement</small>
          <h1>Purchase Management</h1>
        </div>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Purchase</th>
                <th>Supplier</th>
                <th>Material</th>
                <th>Qty</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((purchase) => (
                <tr key={purchase.id}>
                  <td>{purchase.purchaseNumber}</td>
                  <td>{purchase.supplier}</td>
                  <td>{purchase.material}</td>
                  <td>{purchase.quantity} {purchase.unit}</td>
                  <td>{currency(purchase.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function InventoryPage() {
  const [inventory, setInventory] = useState({ inventory: [], stockMovements: [] });

  useEffect(() => {
    fetchJson('/inventory').then((response) => setInventory(response));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Stock control</small>
          <h1>Inventory / Stock</h1>
        </div>
      </div>

      <div className="card-split">
        <section className="panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.inventory?.map((item) => (
                  <tr key={item.id}>
                    <td>{item.material}</td>
                    <td>{item.stock}</td>
                    <td><span className="status-badge low">{item.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="section-header">
            <h3>Stock movements</h3>
          </div>
          <ul className="activity-list compact">
            {inventory.stockMovements?.map((movement) => (
              <li key={movement.id}>
                <div className="activity-dot" />
                <div>
                  <strong>{movement.material}</strong>
                  <small>{movement.type}</small>
                </div>
                <span>{movement.quantity} {movement.unit}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function PaymentsPage() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchJson('/payments').then((response) => setPayments(response));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Cash flow</small>
          <h1>Payments</h1>
        </div>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{formatDate(payment.date)}</td>
                  <td>{payment.customer}</td>
                  <td>{payment.paymentMethod}</td>
                  <td>{currency(payment.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ReportsPage() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetchJson('/reports').then((response) => setReport(response));
  }, []);

  if (!report) return <div className="page-card">Loading reports…</div>;

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">Analytics</small>
          <h1>Reports and Analytics</h1>
        </div>
      </div>
      <div className="summary-grid compact-grid">
        {report.reportCards.map((card) => (
          <div key={card.label} className="summary-card tiny-card">
            <p>{card.label}</p>
            <h3>{card.value}</h3>
          </div>
        ))}
      </div>
      <section className="panel">
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={report.salesTrend}>
              <CartesianGrid stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => currency(value)} />
              <Area type="monotone" dataKey="sales" stroke="#0f766e" fill="#99f6e4" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function SettingsPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    fetchJson('/settings').then((response) => setSettings(response));
  }, []);

  if (!settings) return <div className="page-card">Loading settings…</div>;

  return (
    <div className="page-stack">
      <div className="page-header-row">
        <div>
          <small className="eyebrow">System</small>
          <h1>Settings</h1>
        </div>
      </div>
      <div className="card-split">
        <section className="panel">
          <h3>Company profile</h3>
          <p>{settings.company.name}</p>
          <p>{settings.company.address}</p>
          <p>{settings.company.phone}</p>
          <p>{settings.company.email}</p>
        </section>
        <section className="panel">
          <h3>Billing config</h3>
          <p>Invoice format: {settings.billing.invoiceFormat}</p>
          <p>Financial year: {settings.billing.financialYear}</p>
          <p>Default GST: {settings.billing.defaultGst}%</p>
          <p>Payment Terms: {settings.billing.paymentTerms}</p>
        </section>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
