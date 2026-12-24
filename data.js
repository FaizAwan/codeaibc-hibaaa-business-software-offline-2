/* data.js — Complete Business Software Suite (offline demo)
   All data lives in localStorage, isolated per app.
   Screens call only: DB.list / DB.get / DB.create / DB.update / DB.remove
   plus DB.checkout, DB.cancelInvoice, DB.cancelExpense, DB.totals,
   DB.exportAll / DB.importAll / DB.resetApp.
   Later, replace this one file with API calls to make it dynamic. */
(function (global) {
  'use strict';

  var CATEGORIES = [
    { id: 'food', name: 'Food & Hospitality', urdu: 'Khana aur Mehman Nawazi', color: '#f59e0b', apps: [
      'Restaurant POS', 'Cafe Manager', 'Bakery Manager', 'Fast Food Counter', 'Dhaba Manager',
      'Hotel Manager', 'Guest House', 'Catering Manager', 'Juice Bar', 'Sweet Shop'] },
    { id: 'fashion', name: 'Fashion & Lifestyle', urdu: 'Fashion aur Lifestyle', color: '#ec4899', apps: [
      'Clothing Store', 'Boutique Manager', 'Salon Manager', 'Barber Shop', 'Shoe Store',
      'Jewellery Shop', 'Cosmetics Store', 'Tailor Manager', 'Bridal Studio'] },
    { id: 'health', name: 'Health & Medical', urdu: 'Sehat aur Tibbi', color: '#22c55e', apps: [
      'Pharmacy', 'Clinic Manager', 'Dental Clinic', 'Hospital Manager', 'Laboratory',
      'Optical Store', 'Physiotherapy Centre', 'Veterinary Clinic', 'Medical Store'] },
    { id: 'education', name: 'Education', urdu: 'Taleem', color: '#38bdf8', apps: [
      'School Manager', 'College Manager', 'Academy Manager', 'Coaching Centre',
      'Book Shop', 'Stationery Store', 'Library Manager', 'Driving School'] },
    { id: 'property', name: 'Property & Construction', urdu: 'Jaidada aur Tameer', color: '#a78bfa', apps: [
      'Real Estate Agency', 'Construction Manager', 'Building Material Store', 'Hardware Store',
      'Paint Shop', 'Furniture Store', 'Interior Studio', 'Plumbing Supply'] },
    { id: 'repair', name: 'Repair & Services', urdu: 'Marammat aur Khidmat', color: '#fb7185', apps: [
      'Mobile Repair Shop', 'Auto Workshop', 'Electronics Repair', 'AC Service Centre',
      'Car Wash', 'Laundry Manager', 'Computer Shop', 'Bike Workshop'] },
    { id: 'retail', name: 'Retail & Trade', urdu: 'Parchoon aur Tijarat', color: '#34d399', apps: [
      'Kiryana Store', 'General Store', 'Supermarket', 'Mobile Shop', 'Electronics Store',
      'Wholesale Trader', 'Garments Wholesale', 'Crockery Store', 'Toy Shop', 'Gift Shop'] },
    { id: 'travel', name: 'Travel & Events', urdu: 'Safar aur Taqreebat', color: '#facc15', apps: [
      'Travel Agency', 'Tour Operator', 'Rent a Car', 'Event Manager',
      'Wedding Hall', 'Ticket Booking', 'Umrah Travels', 'Photography Studio'] },
    { id: 'other', name: 'Other Businesses', urdu: 'Deegar Karobar', color: '#94a3b8', apps: [
      'Gym Manager', 'Pet Shop', 'Agriculture Store', 'Printing Press',
      'Courier Service', 'Security Agency', 'Cleaning Service', 'Co-working Space'] }
  ];

  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  var APPS = [];
  CATEGORIES.forEach(function (c) {
    c.apps.forEach(function (name) {
      APPS.push({ id: slug(name), name: name, category: c.id, categoryName: c.name, color: c.color });
    });
  });

  /* Sample products per category: [name, salePrice, costPrice, stock] (PKR) */
  var SAMPLE_PRODUCTS = {
    food: [['Chicken Biryani', 350, 220, 40], ['Chicken Karahi', 1450, 980, 15], ['Naan', 40, 20, 200], ['Mint Raita', 80, 40, 60], ['Cold Drink 345ml', 80, 55, 120], ['Kheer', 180, 100, 25]],
    fashion: [['Kurta (Medium)', 2499, 1500, 30], ['Shalwar Kameez', 3999, 2400, 20], ['Haircut Service', 500, 100, 999], ['Beard Trim', 300, 60, 999], ['Lawn Suit 3pc', 5499, 3400, 12], ['Perfume 100ml', 1899, 1100, 18]],
    health: [['Paracetamol 500mg', 120, 70, 150], ['Vitamin D Capsules', 850, 520, 40], ['Blood Test (CBC)', 600, 250, 999], ['Consultation Fee', 1500, 0, 999], ['Cough Syrup', 320, 190, 45], ['BP Monitor', 4500, 3200, 8]],
    education: [['Monthly Fee (Class 5)', 3500, 0, 999], ['Admission Fee', 5000, 0, 999], ['Notebook A4', 250, 150, 200], ['School Bag', 2200, 1300, 25], ['Geometry Box', 450, 260, 60], ['Exam Fee', 1000, 0, 999]],
    property: [['Cement Bag 50kg', 1350, 1180, 300], ['Steel Rod 1 Ton', 285000, 268000, 5], ['Paint 4L', 4200, 3100, 35], ['Bricks (1000)', 18000, 14500, 20], ['Site Visit Fee', 2000, 0, 999], ['Sofa Set 5 Seater', 85000, 62000, 4]],
    repair: [['Screen Replacement', 6500, 4200, 10], ['Battery Change', 2800, 1700, 25], ['Oil Change Service', 3500, 2100, 999], ['AC Gas Refill', 8000, 4500, 999], ['Brake Pads', 4200, 2600, 16], ['General Service', 2500, 900, 999]],
    retail: [['Atta 10kg', 1450, 1280, 24], ['Sugar 1kg', 160, 140, 80], ['Cooking Oil 5L', 2650, 2380, 18], ['Tea 950g', 1450, 1210, 30], ['Rice Basmati 5kg', 2100, 1750, 22], ['Milk 1L', 220, 185, 50]],
    travel: [['Karachi-Lahore Ticket', 8500, 7200, 999], ['Umrah Package', 285000, 255000, 10], ['Car Rental (Per Day)', 6000, 3500, 6], ['Hall Booking', 75000, 40000, 999], ['Tour Package Hunza', 45000, 36000, 12], ['Visa Processing Fee', 15000, 9000, 999]],
    other: [['Monthly Membership', 3000, 0, 999], ['Dog Food 3kg', 4200, 2900, 14], ['Fertilizer Bag', 5800, 4900, 60], ['Printing (100 Cards)', 1200, 600, 999], ['Courier Parcel', 350, 180, 999], ['Personal Training', 8000, 0, 999]]
  };

  var MODULES = ['products', 'customers', 'suppliers', 'employees', 'expenses', 'invoices', 'attendance', 'audit'];
  var MONEY_MODULES = { invoices: true, expenses: true };
  var PREFIX = 'bss1_';

  function store() {
    if (typeof localStorage !== 'undefined') return localStorage;
    if (!global.__bssMem) global.__bssMem = {};
    var m = global.__bssMem;
    return {
      getItem: function (k) { return k in m ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; }
    };
  }
  function key(appId, mod) { return PREFIX + appId + '_' + mod; }
  function read(appId, mod) {
    try { var raw = store().getItem(key(appId, mod)); return raw ? JSON.parse(raw) : null; }
    catch (e) { return null; }
  }
  function write(appId, mod, rows) { store().setItem(key(appId, mod), JSON.stringify(rows)); }
  function today(offset) {
    var d = new Date(); d.setDate(d.getDate() + (offset || 0));
    return d.toISOString().slice(0, 10);
  }
  function uid() { return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function num(v) { var n = Number(v); return isNaN(n) ? 0 : n; }

  function appById(appId) {
    for (var i = 0; i < APPS.length; i++) if (APPS[i].id === appId) return APPS[i];
    return null;
  }

  function seed(appId) {
    var app = appById(appId); if (!app) return;
    if (read(appId, 'products') !== null) return;
    var items = SAMPLE_PRODUCTS[app.category] || SAMPLE_PRODUCTS.retail;
    var products = items.map(function (p, i) {
      return { id: 'p' + (i + 1), name: p[0], sku: 'SKU-' + (1001 + i), price: p[1], cost: p[2], stock: p[3], sample: true };
    });
    write(appId, 'products', products);
    write(appId, 'customers', [
      { id: 'c1', name: 'Ahmed Raza', phone: '0300-1234567', balance: 0, sample: true },
      { id: 'c2', name: 'Fatima Noor', phone: '0321-7654321', balance: 1500, sample: true },
      { id: 'c3', name: 'Walk-in Customer', phone: '', balance: 0, sample: true }
    ]);
    write(appId, 'suppliers', [
      { id: 's1', name: 'Karachi Wholesale Traders', phone: '021-34567890', balance: 25000, sample: true },
      { id: 's2', name: 'City Distributors', phone: '0301-9876543', balance: 0, sample: true }
    ]);
    write(appId, 'employees', [
      { id: 'e1', name: 'Ali Hassan', role: 'Manager', salary: 80000, phone: '0333-1112233', sample: true },
      { id: 'e2', name: 'Usman Tariq', role: 'Salesman', salary: 45000, phone: '0345-4445566', sample: true },
      { id: 'e3', name: 'Ayesha Khan', role: 'Cashier', salary: 50000, phone: '0312-7778899', sample: true }
    ]);
    write(appId, 'expenses', [
      { id: 'x1', title: 'Shop Rent', amount: 60000, category: 'Rent', date: today(-2), status: 'active', sample: true },
      { id: 'x2', title: 'Electricity Bill', amount: 12500, category: 'Utilities', date: today(-1), status: 'active', sample: true }
    ]);
    var inv = function (n, off, lines, disc, pay) {
      var sub = lines.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
      return { id: 'inv' + n, number: 'INV-' + (1000 + n), date: today(off), customer: 'Ahmed Raza',
        items: lines, subtotal: sub, discount: disc, total: sub - disc, payment: pay, status: 'active', sample: true };
    };
    write(appId, 'invoices', [
      inv(1, 0, [{ productId: 'p1', name: products[0].name, price: products[0].price, qty: 2 }], 0, 'Cash'),
      inv(2, 0, [{ productId: 'p2', name: products[1].name, price: products[1].price, qty: 1 }], 100, 'JazzCash'),
      inv(3, -1, [{ productId: 'p3', name: products[2].name, price: products[2].price, qty: 5 }], 0, 'Card')
    ]);
    write(appId, 'attendance', [
      { id: 'a1', employeeId: 'e1', employee: 'Ali Hassan', date: today(0), status: 'Present', sample: true },
      { id: 'a2', employeeId: 'e2', employee: 'Usman Tariq', date: today(0), status: 'Present', sample: true }
    ]);
    write(appId, 'audit', [{ id: uid(), at: new Date().toISOString(), action: 'seed', detail: 'Sample data loaded for ' + app.name }]);
  }

  function audit(appId, action, detail) {
    var rows = read(appId, 'audit') || [];
    rows.unshift({ id: uid(), at: new Date().toISOString(), action: action, detail: detail });
    write(appId, 'audit', rows.slice(0, 500));
  }

  function validate(mod, rec) {
    if (mod === 'products') {
      if (!rec.name || !String(rec.name).trim()) throw new Error('Product name is required');
      if (num(rec.price) < 0) throw new Error('Price cannot be negative');
      if (num(rec.stock) < 0) throw new Error('Stock cannot be negative');
    }
    if ((mod === 'customers' || mod === 'suppliers' || mod === 'employees') && (!rec.name || !String(rec.name).trim()))
      throw new Error('Name is required');
    if (mod === 'expenses') {
      if (!rec.title || !String(rec.title).trim()) throw new Error('Expense title is required');
      if (num(rec.amount) <= 0) throw new Error('Expense amount must be more than 0');
    }
  }

  var DB = {
    categories: CATEGORIES, apps: APPS, modules: MODULES, appById: appById, today: today,

    list: function (appId, mod) {
      seed(appId);
      return (read(appId, mod) || []).slice();
    },
    get: function (appId, mod, id) {
      var rows = DB.list(appId, mod);
      for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i];
      return null;
    },
    create: function (appId, mod, rec) {
      if (mod === 'audit') throw new Error('Audit log is read-only');
      seed(appId); validate(mod, rec);
      var rows = read(appId, mod) || [];
      rec = Object.assign({}, rec, { id: uid() });
      if (mod === 'expenses') { rec.status = 'active'; rec.date = rec.date || today(0); rec.amount = num(rec.amount); }
      if (mod === 'products') { rec.price = num(rec.price); rec.cost = num(rec.cost); rec.stock = num(rec.stock); }
      rows.unshift(rec); write(appId, mod, rows);
      audit(appId, 'create', mod + ': ' + (rec.name || rec.title || rec.id));
      return rec;
    },
    update: function (appId, mod, id, patch) {
      if (mod === 'audit') throw new Error('Audit log is read-only');
      seed(appId);
      var rows = read(appId, mod) || [], found = null;
      rows = rows.map(function (r) {
        if (r.id !== id) return r;
        found = Object.assign({}, r, patch, { id: id }); return found;
      });
      if (!found) throw new Error('Record not found');
      validate(mod, found);
      write(appId, mod, rows);
      audit(appId, 'update', mod + ': ' + (found.name || found.title || id));
      return found;
    },
    remove: function (appId, mod, id) {
      if (mod === 'audit') throw new Error('Audit log is read-only');
      if (MONEY_MODULES[mod]) throw new Error('Money records cannot be deleted. Cancel with a reason instead.');
      seed(appId);
      var rows = read(appId, mod) || [];
      var target = null;
      rows = rows.filter(function (r) { if (r.id === id) { target = r; return false; } return true; });
      if (!target) throw new Error('Record not found');
      write(appId, mod, rows);
      audit(appId, 'delete', mod + ': ' + (target.name || target.title || id));
      return true;
    },

    checkout: function (appId, cart, discount, payment, customerName) {
      seed(appId);
      if (!cart || !cart.length) throw new Error('Cart is empty');
      var products = read(appId, 'products') || [];
      var lines = cart.map(function (line) {
        var p = null;
        products.forEach(function (x) { if (x.id === line.productId) p = x; });
        if (!p) throw new Error('Product not found: ' + line.productId);
        var qty = num(line.qty);
        if (qty <= 0) throw new Error('Quantity must be more than 0');
        if (qty > num(p.stock)) throw new Error('Not enough stock for ' + p.name + ' (only ' + p.stock + ' left)');
        return { productId: p.id, name: p.name, price: num(p.price), qty: qty };
      });
      var subtotal = lines.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
      discount = Math.max(0, Math.min(num(discount), subtotal));
      lines.forEach(function (l) {
        products.forEach(function (p) { if (p.id === l.productId) p.stock = num(p.stock) - l.qty; });
      });
      write(appId, 'products', products);
      var invoices = read(appId, 'invoices') || [];
      var inv = { id: uid(), number: 'INV-' + (1001 + invoices.length), date: today(0),
        customer: customerName || 'Walk-in Customer', items: lines, subtotal: subtotal,
        discount: discount, total: subtotal - discount, payment: payment || 'Cash', status: 'active' };
      invoices.unshift(inv); write(appId, 'invoices', invoices);
      audit(appId, 'sale', inv.number + ' total PKR ' + inv.total + ' (' + inv.payment + ')');
      return inv;
    },

    cancelInvoice: function (appId, id, reason) {
      if (!reason || !String(reason).trim()) throw new Error('Cancel reason is required');
      seed(appId);
      var invoices = read(appId, 'invoices') || [], inv = null;
      invoices.forEach(function (r) { if (r.id === id) inv = r; });
      if (!inv) throw new Error('Invoice not found');
      if (inv.status === 'cancelled') throw new Error('Invoice already cancelled');
      var products = read(appId, 'products') || [];
      (inv.items || []).forEach(function (l) {
        products.forEach(function (p) { if (p.id === l.productId) p.stock = num(p.stock) + num(l.qty); });
      });
      write(appId, 'products', products);
      inv.status = 'cancelled'; inv.cancelReason = String(reason).trim();
      write(appId, 'invoices', invoices);
      audit(appId, 'cancel', 'Invoice ' + inv.number + ' cancelled: ' + inv.cancelReason);
      return inv;
    },

    cancelExpense: function (appId, id, reason) {
      if (!reason || !String(reason).trim()) throw new Error('Cancel reason is required');
      seed(appId);
      var rows = read(appId, 'expenses') || [], exp = null;
      rows.forEach(function (r) { if (r.id === id) exp = r; });
      if (!exp) throw new Error('Expense not found');
      if (exp.status === 'cancelled') throw new Error('Expense already cancelled');
      exp.status = 'cancelled'; exp.cancelReason = String(reason).trim();
      write(appId, 'expenses', rows);
      audit(appId, 'cancel', 'Expense "' + exp.title + '" cancelled: ' + exp.cancelReason);
      return exp;
    },

    totals: function (appId) {
      seed(appId);
      var invoices = (read(appId, 'invoices') || []).filter(function (i) { return i.status !== 'cancelled'; });
      var expenses = (read(appId, 'expenses') || []).filter(function (e) { return e.status !== 'cancelled'; });
      var products = read(appId, 'products') || [];
      var t = today(0);
      var sum = function (rows, f) { return rows.reduce(function (a, r) { return a + num(f(r)); }, 0); };
      var todaySales = sum(invoices.filter(function (i) { return i.date === t; }), function (i) { return i.total; });
      var totalSales = sum(invoices, function (i) { return i.total; });
      var totalExpenses = sum(expenses, function (e) { return e.amount; });
      return {
        todaySales: todaySales, totalSales: totalSales, totalExpenses: totalExpenses,
        profit: totalSales - totalExpenses,
        invoiceCount: invoices.length,
        productCount: products.length,
        lowStock: products.filter(function (p) { return num(p.stock) <= 5; }),
        stockValue: sum(products, function (p) { return num(p.cost) * num(p.stock); })
      };
    },

    settings: function () {
      try { return JSON.parse(store().getItem(PREFIX + 'settings') || '{}'); } catch (e) { return {}; }
    },
    saveSettings: function (s) { store().setItem(PREFIX + 'settings', JSON.stringify(s)); return s; },
    logAudit: function (appId, action, detail) { seed(appId); audit(appId, action, detail); },

    exportAll: function () {
      var out = { app: 'business-software-suite-offline', version: 1, exportedAt: new Date().toISOString(), data: {} };
      APPS.forEach(function (a) {
        MODULES.forEach(function (m) {
          var rows = read(a.id, m);
          if (rows !== null) { out.data[a.id] = out.data[a.id] || {}; out.data[a.id][m] = rows; }
        });
      });
      out.settings = DB.settings();
      return JSON.stringify(out, null, 2);
    },
    importAll: function (text) {
      var parsed;
      try { parsed = JSON.parse(text); } catch (e) { throw new Error('Invalid backup file (not JSON)'); }
      if (!parsed || parsed.app !== 'business-software-suite-offline' || typeof parsed.data !== 'object' || !parsed.data)
        throw new Error('Invalid backup file (wrong format)');
      Object.keys(parsed.data).forEach(function (appId) {
        if (!appById(appId)) return;
        MODULES.forEach(function (m) {
          if (Array.isArray(parsed.data[appId][m])) write(appId, m, parsed.data[appId][m]);
        });
      });
      if (parsed.settings) DB.saveSettings(parsed.settings);
      return true;
    },
    resetApp: function (appId) {
      MODULES.forEach(function (m) { store().removeItem(key(appId, m)); });
      seed(appId);
      audit(appId, 'reset', 'Sample data restored');
      return true;
    }
  };

  global.DB = DB;
  if (typeof module !== 'undefined' && module.exports) module.exports = DB;
})(typeof window !== 'undefined' ? window : globalThis);
