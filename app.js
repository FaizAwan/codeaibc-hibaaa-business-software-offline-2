/* app.js — screens for the offline Business Software Suite.
   All data goes through data.js (DB.*). No server, no fetch, no modules. */
(function () {
  'use strict';
  var root = document.getElementById('app');
  var settings = Object.assign({ business: 'My Business', theme: 'dark', lang: 'en', role: 'Admin' }, DB.settings());
  var cart = [], lastInvoice = null, listState = {};

  var L = {
    en: { launcher: 'All Apps', dashboard: 'Dashboard', pos: 'POS Billing', products: 'Products / Inventory',
      customers: 'Customers', suppliers: 'Suppliers', accounting: 'Accounting', employees: 'Employees',
      invoices: 'Invoices', reports: 'Reports', settings: 'Settings', backup: 'Backup / Restore',
      audit: 'Audit Log', dynamic: 'Do you want to make this DYNAMIC?', search: 'Search apps...',
      todaySales: "Today's Sales", totalSales: 'Total Sales', profit: 'Profit (Sales - Expenses)',
      lowStock: 'Low Stock Items', recent: 'Recent Invoices', add: 'Add New', save: 'Save', cancel: 'Cancel',
      edit: 'Edit', del: 'Delete', sample: 'Sample data — edit or delete freely.' },
    ur: { launcher: 'Tamam Apps', dashboard: 'Dashboard', pos: 'POS Billing', products: 'Products / Stock',
      customers: 'Gahak', suppliers: 'Supplier', accounting: 'Hisab Kitab', employees: 'Mulazim',
      invoices: 'Bill / Invoice', reports: 'Report', settings: 'Settings', backup: 'Backup / Restore',
      audit: 'Audit Log', dynamic: 'Do you want to make this DYNAMIC?', search: 'App talash karein...',
      todaySales: 'Aaj ki Sale', totalSales: 'Kul Sale', profit: 'Munafa (Sale - Kharcha)',
      lowStock: 'Kam Stock', recent: 'Haal ke Bill', add: 'Naya Shamil Karein', save: 'Save', cancel: 'Cancel',
      edit: 'Tabdeel', del: 'Delete', sample: 'Sample data hai — tabdeel ya delete kar sakte hain.' }
  };
  function t(k) { return (L[settings.lang] || L.en)[k] || L.en[k] || k; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pkr(n) { return 'PKR ' + Number(n || 0).toLocaleString('en-PK'); }
  function toast(msg, isErr) {
    var el = document.getElementById('toast');
    el.textContent = msg; el.className = 'show' + (isErr ? ' error' : '');
    setTimeout(function () { el.className = ''; }, 2600);
  }
  function applyTheme() { document.documentElement.setAttribute('data-theme', settings.theme); }
  function saveSettings() { DB.saveSettings(settings); applyTheme(); }

  function topbar(appId) {
    return '<header class="topbar"><div class="brand">Business <span>Software Suite</span></div>' +
      '<label class="small muted">Role <select id="roleSel">' +
      ['Admin', 'Manager', 'Employee'].map(function (r) {
        return '<option' + (settings.role === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') +
      '</select></label>' +
      '<button class="btn ghost small" id="themeBtn">' + (settings.theme === 'dark' ? 'Light' : 'Dark') + '</button>' +
      '<button class="btn ghost small" id="langBtn">' + (settings.lang === 'en' ? 'Urdu' : 'English') + '</button>' +
      '<a href="#/dynamic"><button class="btn small">' + t('dynamic') + '</button></a></header>';
  }
  function bindTopbar(appId) {
    var r = document.getElementById('roleSel');
    if (r) r.onchange = function () {
      settings.role = r.value; saveSettings();
      if (appId) DB.logAudit(appId, 'role', 'Role switched to ' + r.value);
      toast('Demo role: ' + r.value + ' (no real password)');
    };
    var th = document.getElementById('themeBtn');
    if (th) th.onclick = function () { settings.theme = settings.theme === 'dark' ? 'light' : 'dark'; saveSettings(); render(); };
    var lg = document.getElementById('langBtn');
    if (lg) lg.onclick = function () { settings.lang = settings.lang === 'en' ? 'ur' : 'en'; saveSettings(); render(); };
  }

  /* ---------- Launcher ---------- */
  var launcherFilter = 'all', launcherQuery = '';
  function viewLauncher() {
    var apps = DB.apps.filter(function (a) {
      return (launcherFilter === 'all' || a.category === launcherFilter) &&
        a.name.toLowerCase().indexOf(launcherQuery.toLowerCase()) !== -1;
    });
    var html = topbar(null) + '<main class="wrap"><section class="hero">' +
      '<img class="heroimg" src="' + BSS_IMAGES.hero + '" alt="Shopkeeper counter par POS billing kar raha hai">' +
      '<h1>78 Business Apps. One Suite. Zero Internet.</h1>' +
      '<p>Har business ke liye alag app — POS billing, inventory, accounting, employees, reports aur backup. ' +
      'Sab kuch isi computer par chalta hai, data browser mein save rehta hai. Kisi bhi app par click karein.</p>' +
      '<div class="stats"><div class="stat"><b>78</b><span>Business Apps</span></div>' +
      '<div class="stat"><b>9</b><span>Categories</span></div>' +
      '<div class="stat"><b>100%</b><span>Offline</span></div>' +
      '<div class="stat"><b>PKR</b><span>Urdu / English</span></div></div></section>' +
      '<div class="toolbar"><input type="search" id="appSearch" placeholder="' + t('search') + '" value="' + esc(launcherQuery) + '"></div>' +
      '<div class="toolbar"><button class="chip' + (launcherFilter === 'all' ? ' on' : '') + '" data-cat="all">All (78)</button>' +
      DB.categories.map(function (c) {
        return '<button class="chip' + (launcherFilter === c.id ? ' on' : '') + '" data-cat="' + c.id + '">' +
          esc(c.name) + ' (' + c.apps.length + ')</button>';
      }).join('') + '</div>';
    DB.categories.forEach(function (c) {
      var inCat = apps.filter(function (a) { return a.category === c.id; });
      if (!inCat.length) return;
      html += '<div class="catbanner"><img src="' + BSS_IMAGES.category(c.id) + '" alt="' + esc(c.name) + '" loading="lazy">' +
        '<h2 class="cathead">' + esc(c.name) + ' <span class="muted small">' + esc(c.urdu) + '</span></h2></div><div class="grid">' +
        inCat.map(function (a) {
          return '<button class="appcard" data-app="' + a.id + '"><img class="appimg" src="' + BSS_IMAGES.app(a) +
            '" alt="' + esc(a.name) + '" loading="lazy"><h3>' + esc(a.name) + '</h3><p>' + esc(c.name) +
            ' &middot; POS, Stock, Hisab</p></button>';
        }).join('') + '</div>';
    });
    if (!apps.length) html += '<p class="muted">Koi app nahi mili. Search badal kar dekhein.</p>';
    html += '</main>';
    root.innerHTML = html; bindTopbar(null);
    var s = document.getElementById('appSearch');
    s.oninput = function () { launcherQuery = s.value; var pos = s.selectionStart; viewLauncher();
      var s2 = document.getElementById('appSearch'); s2.focus(); s2.setSelectionRange(pos, pos); };
    root.querySelectorAll('[data-cat]').forEach(function (b) {
      b.onclick = function () { launcherFilter = b.getAttribute('data-cat'); viewLauncher(); }; });
    root.querySelectorAll('[data-app]').forEach(function (b) {
      b.onclick = function () { location.hash = '#/app/' + b.getAttribute('data-app') + '/dashboard'; }; });
  }

  /* ---------- App shell ---------- */
  var NAV = [['dashboard', 'dashboard'], ['pos', 'pos'], ['products', 'products'], ['customers', 'customers'],
    ['suppliers', 'suppliers'], ['accounting', 'accounting'], ['employees', 'employees'],
    ['invoices', 'invoices'], ['reports', 'reports'], ['settings', 'settings'], ['backup', 'backup'], ['audit', 'audit']];

  function shell(app, mod, body) {
    return topbar(app.id) + '<main class="wrap"><p><a href="#/">&larr; ' + t('launcher') + '</a></p>' +
      '<div class="appbanner"><img src="' + BSS_IMAGES.category(app.category) + '" alt="' + esc(app.categoryName) + '">' +
      '<div><h1 style="margin:0">' + esc(settings.business) + ' — ' + esc(app.name) + '</h1>' +
      '<p class="muted small" style="margin:4px 0 0">' + esc(app.categoryName) + '</p></div></div>' +
      '<div class="banner"><b>' + t('dynamic') + '</b><span class="small">Abhi data sirf is browser mein hai. ' +
      'Python + PostgreSQL se real login, bohat se users aur live server mil sakta hai.</span>' +
      '<a href="#/dynamic"><button class="btn small">Upgrade Plan Dekhein</button></a></div>' +
      '<div class="layout"><nav class="sidebar">' +
      NAV.map(function (n) {
        return '<a href="#/app/' + app.id + '/' + n[0] + '"' + (mod === n[0] ? ' class="on"' : '') + '>' + t(n[1]) + '</a>';
      }).join('') + '</nav><section class="panel">' + body + '</section></div></main>';
  }

  function viewDashboard(app) {
    var tot = DB.totals(app.id);
    var invs = DB.list(app.id, 'invoices').slice(0, 5);
    var body = '<h2>' + t('dashboard') + '</h2><p class="muted small">' + t('sample') + '</p>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + pkr(tot.todaySales) + '</b><span>' + t('todaySales') + '</span></div>' +
      '<div class="stat"><b>' + pkr(tot.totalSales) + '</b><span>' + t('totalSales') + '</span></div>' +
      '<div class="stat"><b>' + pkr(tot.profit) + '</b><span>' + t('profit') + '</span></div>' +
      '<div class="stat"><b>' + tot.productCount + '</b><span>Products</span></div>' +
      '<div class="stat"><b>' + pkr(tot.stockValue) + '</b><span>Stock Value (Cost)</span></div></div>' +
      '<h3>' + t('lowStock') + '</h3>' + (tot.lowStock.length
        ? '<table><tr><th>Product</th><th>Stock</th></tr>' + tot.lowStock.map(function (p) {
            return '<tr><td>' + esc(p.name) + '</td><td><span class="badge low">' + p.stock + '</span></td></tr>'; }).join('') + '</table>'
        : '<p class="muted">Sab stock theek hai.</p>') +
      '<h3>' + t('recent') + '</h3>' + invoiceTable(app, invs, false);
    root.innerHTML = shell(app, 'dashboard', body); bindTopbar(app.id);
  }

  function invoiceTable(app, invs, withActions) {
    if (!invs.length) return '<p class="muted">Abhi koi invoice nahi. POS se pehla bill banayein.</p>';
    return '<table><tr><th>Number</th><th>Date</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th>' +
      (withActions ? '<th>Action</th>' : '') + '</tr>' + invs.map(function (i) {
        return '<tr><td>' + esc(i.number) + '</td><td>' + esc(i.date) + '</td><td>' + esc(i.customer) + '</td><td>' +
          pkr(i.total) + '</td><td>' + esc(i.payment) + '</td><td><span class="badge' +
          (i.status === 'cancelled' ? ' cancelled' : '') + '">' + esc(i.status) +
          (i.cancelReason ? ' — ' + esc(i.cancelReason) : '') + '</span></td>' +
          (withActions ? '<td>' + (i.status !== 'cancelled'
            ? '<button class="btn danger small" data-cancel-inv="' + i.id + '">Cancel</button>' : '') + '</td>' : '') +
          '</tr>';
      }).join('') + '</table>';
  }

  /* ---------- POS ---------- */
  function viewPOS(app) {
    var products = DB.list(app.id, 'products');
    var customers = DB.list(app.id, 'customers');
    var subtotal = cart.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
    var body = '<h2>' + t('pos') + '</h2><div class="pos"><div>' +
      '<div class="toolbar"><input type="search" id="posSearch" placeholder="Product talash karein..."></div>' +
      '<div class="posgrid" id="posGrid">' + products.map(function (p) {
        return '<button class="positem" data-add="' + p.id + '" data-name="' + esc(p.name.toLowerCase()) + '"><b>' +
          esc(p.name) + '</b><span>' + pkr(p.price) + '</span><small>Stock: ' + p.stock + '</small></button>';
      }).join('') + '</div></div><div><h3>Cart</h3><div id="cartBox">' +
      (cart.length ? cart.map(function (l, i) {
        return '<div class="cartline"><span>' + esc(l.name) + ' x ' + l.qty + '</span><span>' + pkr(l.price * l.qty) +
          ' <button class="btn ghost small" data-dec="' + i + '">-</button>' +
          ' <button class="btn ghost small" data-inc="' + i + '">+</button></span></div>';
      }).join('') : '<p class="muted">Cart khaali hai. Product par click karein.</p>') +
      '</div><p>Subtotal: <b>' + pkr(subtotal) + '</b></p>' +
      '<label>Discount (PKR)<input type="number" id="disc" value="0" min="0"></label>' +
      '<label>Customer<select id="cust">' + customers.map(function (c) {
        return '<option>' + esc(c.name) + '</option>'; }).join('') + '</select></label>' +
      '<label>Payment<select id="pay"><option>Cash</option><option>Card</option><option>JazzCash</option><option>EasyPaisa</option></select></label>' +
      '<p class="total" id="grandTotal">' + pkr(subtotal) + '</p><p class="err" id="posErr"></p>' +
      '<button class="btn" id="checkoutBtn">Checkout — Bill Banayein</button>' +
      (lastInvoice ? receiptHtml(app, lastInvoice) + '<button class="btn ghost" onclick="window.print()">Receipt Print Karein</button>' : '') +
      '</div></div>';
    root.innerHTML = shell(app, 'pos', body); bindTopbar(app.id);
    var disc = document.getElementById('disc');
    function updTotal() {
      var d = Math.max(0, Math.min(Number(disc.value) || 0, subtotal));
      document.getElementById('grandTotal').textContent = pkr(subtotal - d);
    }
    disc.oninput = updTotal;
    document.getElementById('posSearch').oninput = function (e) {
      var q = e.target.value.toLowerCase();
      root.querySelectorAll('.positem').forEach(function (el) {
        el.style.display = el.getAttribute('data-name').indexOf(q) !== -1 ? '' : 'none'; });
    };
    root.querySelectorAll('[data-add]').forEach(function (b) {
      b.onclick = function () {
        var p = DB.get(app.id, 'products', b.getAttribute('data-add'));
        var line = cart.filter(function (l) { return l.productId === p.id; })[0];
        if (line) line.qty++; else cart.push({ productId: p.id, name: p.name, price: p.price, qty: 1 });
        viewPOS(app);
      }; });
    root.querySelectorAll('[data-inc]').forEach(function (b) {
      b.onclick = function () { cart[+b.getAttribute('data-inc')].qty++; viewPOS(app); }; });
    root.querySelectorAll('[data-dec]').forEach(function (b) {
      b.onclick = function () { var i = +b.getAttribute('data-dec'); cart[i].qty--; if (cart[i].qty <= 0) cart.splice(i, 1); viewPOS(app); }; });
    document.getElementById('checkoutBtn').onclick = function () {
      try {
        lastInvoice = DB.checkout(app.id, cart, Number(disc.value) || 0,
          document.getElementById('pay').value, document.getElementById('cust').value);
        cart = []; toast('Bill ban gaya: ' + lastInvoice.number + ' — ' + pkr(lastInvoice.total));
        viewPOS(app);
      } catch (e) { document.getElementById('posErr').textContent = e.message; toast(e.message, true); }
    };
  }
  function receiptHtml(app, inv) {
    return '<div class="receipt"><h3>' + esc(settings.business) + '</h3><p style="text-align:center">' +
      esc(app.name) + '<br>' + esc(inv.number) + ' &middot; ' + esc(inv.date) + '<br>Customer: ' + esc(inv.customer) + '</p><hr>' +
      inv.items.map(function (l) {
        return '<div style="display:flex;justify-content:space-between"><span>' + esc(l.name) + ' x ' + l.qty +
          '</span><span>' + (l.price * l.qty) + '</span></div>'; }).join('') +
      '<hr><div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>' + inv.subtotal + '</span></div>' +
      '<div style="display:flex;justify-content:space-between"><span>Discount</span><span>-' + inv.discount + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;font-weight:bold"><span>Total (PKR)</span><span>' + inv.total + '</span></div>' +
      '<p style="text-align:center">Payment: ' + esc(inv.payment) + '<br>Shukriya!</p></div>';
  }

  /* ---------- Generic CRUD ---------- */
  var SCHEMAS = {
    products: { title: 'products', fields: [['name', 'Name', 'text', 1], ['sku', 'SKU', 'text'], ['price', 'Sale Price (PKR)', 'number', 1],
      ['cost', 'Cost Price (PKR)', 'number'], ['stock', 'Stock', 'number', 1]], cols: ['name', 'sku', 'price', 'cost', 'stock'] },
    customers: { title: 'customers', fields: [['name', 'Name', 'text', 1], ['phone', 'Phone', 'text'], ['balance', 'Balance (PKR)', 'number']],
      cols: ['name', 'phone', 'balance'] },
    suppliers: { title: 'suppliers', fields: [['name', 'Name', 'text', 1], ['phone', 'Phone', 'text'], ['balance', 'Balance (PKR)', 'number']],
      cols: ['name', 'phone', 'balance'] },
    employees: { title: 'employees', fields: [['name', 'Name', 'text', 1], ['role', 'Role', 'text'], ['salary', 'Salary (PKR)', 'number'], ['phone', 'Phone', 'text']],
      cols: ['name', 'role', 'salary', 'phone'] }
  };

  function viewCRUD(app, mod) {
    var sch = SCHEMAS[mod];
    var st = listState[mod] || (listState[mod] = { q: '', page: 0, sort: 'name', editId: null });
    var rows = DB.list(app.id, mod).filter(function (r) {
      return JSON.stringify(r).toLowerCase().indexOf(st.q.toLowerCase()) !== -1; });
    rows.sort(function (a, b) { return String(a[st.sort] || '').localeCompare(String(b[st.sort] || ''), undefined, { numeric: true }); });
    var per = 8, pages = Math.max(1, Math.ceil(rows.length / per));
    if (st.page >= pages) st.page = pages - 1;
    var pageRows = rows.slice(st.page * per, st.page * per + per);
    var editing = st.editId ? DB.get(app.id, mod, st.editId) : null;
    var body = '<h2>' + t(sch.title) + '</h2><p class="muted small">' + t('sample') + '</p>' +
      '<form id="crudForm"><div class="row">' + sch.fields.map(function (f) {
        return '<label>' + f[1] + (f[3] ? ' *' : '') + '<input name="' + f[0] + '" type="' + f[2] + '"' +
          (f[2] === 'number' ? ' min="0" step="any"' : '') + ' value="' + esc(editing ? editing[f[0]] : '') + '"></label>';
      }).join('') + '</div><p class="err" id="formErr"></p>' +
      '<button class="btn" type="submit">' + (editing ? t('save') : t('add')) + '</button> ' +
      (editing ? '<button class="btn ghost" type="button" id="cancelEdit">' + t('cancel') + '</button>' : '') + '</form>' +
      '<div class="toolbar"><input type="search" id="listSearch" placeholder="Talash karein..." value="' + esc(st.q) + '">' +
      '<label class="small muted">Sort <select id="sortSel">' + sch.cols.map(function (c) {
        return '<option' + (st.sort === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label></div>' +
      (pageRows.length ? '<table><tr>' + sch.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') +
        '<th>Action</th></tr>' + pageRows.map(function (r) {
          return '<tr>' + sch.cols.map(function (c) {
            var v = r[c];
            if (c === 'stock' && Number(v) <= 5) return '<td><span class="badge low">' + esc(v) + '</span></td>';
            if (c === 'price' || c === 'cost' || c === 'balance' || c === 'salary') v = pkr(v);
            return '<td>' + esc(v) + '</td>'; }).join('') +
            '<td><button class="btn ghost small" data-edit="' + r.id + '">' + t('edit') + '</button> ' +
            '<button class="btn danger small" data-del="' + r.id + '">' + t('del') + '</button></td></tr>';
        }).join('') + '</table>' : '<p class="muted">Koi record nahi mila.</p>') +
      '<div class="pager"><button class="btn ghost small" id="prevPage">Pichla</button><span class="small muted">Page ' +
      (st.page + 1) + ' / ' + pages + ' (' + rows.length + ' records)</span>' +
      '<button class="btn ghost small" id="nextPage">Agla</button></div>';
    if (mod === 'employees') body += attendanceHtml(app);
    root.innerHTML = shell(app, mod, body); bindTopbar(app.id);
    document.getElementById('crudForm').onsubmit = function (e) {
      e.preventDefault();
      var rec = {};
      sch.fields.forEach(function (f) { rec[f[0]] = e.target.elements[f[0]].value; });
      try {
        if (st.editId) { DB.update(app.id, mod, st.editId, rec); st.editId = null; toast('Record update ho gaya'); }
        else { DB.create(app.id, mod, rec); toast('Record shamil ho gaya'); }
        viewCRUD(app, mod);
      } catch (err) { document.getElementById('formErr').textContent = err.message; }
    };
    var ce = document.getElementById('cancelEdit');
    if (ce) ce.onclick = function () { st.editId = null; viewCRUD(app, mod); };
    var ls = document.getElementById('listSearch');
    ls.oninput = function () { st.q = ls.value; st.page = 0; var pos = ls.selectionStart; viewCRUD(app, mod);
      var l2 = document.getElementById('listSearch'); l2.focus(); l2.setSelectionRange(pos, pos); };
    document.getElementById('sortSel').onchange = function (e) { st.sort = e.target.value; viewCRUD(app, mod); };
    document.getElementById('prevPage').onclick = function () { if (st.page > 0) st.page--; viewCRUD(app, mod); };
    document.getElementById('nextPage').onclick = function () { if (st.page < pages - 1) st.page++; viewCRUD(app, mod); };
    root.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () { st.editId = b.getAttribute('data-edit'); viewCRUD(app, mod); }; });
    root.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('Kya aap waqai ye record delete karna chahte hain?')) return;
        try { DB.remove(app.id, mod, b.getAttribute('data-del')); toast('Record delete ho gaya'); viewCRUD(app, mod); }
        catch (err) { toast(err.message, true); }
      }; });
    bindAttendance(app);
  }

  function attendanceHtml(app) {
    var emps = DB.list(app.id, 'employees');
    var att = DB.list(app.id, 'attendance').filter(function (a) { return a.date === DB.today(0); });
    return '<h3 style="margin-top:26px">Aaj ki Hazri (Attendance) — ' + DB.today(0) + '</h3>' +
      '<table><tr><th>Employee</th><th>Status</th><th>Mark</th></tr>' + emps.map(function (e) {
        var rec = att.filter(function (a) { return a.employeeId === e.id; })[0];
        return '<tr><td>' + esc(e.name) + '</td><td>' + (rec ? esc(rec.status) : '<span class="muted">Not marked</span>') +
          '</td><td><button class="btn ghost small" data-att="' + e.id + '|Present">Present</button> ' +
          '<button class="btn ghost small" data-att="' + e.id + '|Absent">Absent</button></td></tr>';
      }).join('') + '</table>';
  }
  function bindAttendance(app) {
    root.querySelectorAll('[data-att]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-att').split('|');
        var emp = DB.get(app.id, 'employees', parts[0]);
        var existing = DB.list(app.id, 'attendance').filter(function (a) {
          return a.employeeId === parts[0] && a.date === DB.today(0); })[0];
        if (existing) DB.update(app.id, 'attendance', existing.id, { status: parts[1] });
        else DB.create(app.id, 'attendance', { employeeId: parts[0], employee: emp.name, date: DB.today(0), status: parts[1] });
        toast(emp.name + ': ' + parts[1]); viewCRUD(app, 'employees');
      }; });
  }

  /* ---------- Accounting / Invoices / Reports ---------- */
  function viewAccounting(app) {
    var tot = DB.totals(app.id);
    var exps = DB.list(app.id, 'expenses');
    var body = '<h2>' + t('accounting') + '</h2><div class="stats">' +
      '<div class="stat"><b>' + pkr(tot.totalSales) + '</b><span>Sales Income</span></div>' +
      '<div class="stat"><b>' + pkr(tot.totalExpenses) + '</b><span>Total Expenses</span></div>' +
      '<div class="stat"><b>' + pkr(tot.profit) + '</b><span>' + t('profit') + '</span></div></div>' +
      '<form id="expForm"><div class="row">' +
      '<label>Expense Title *<input name="title" type="text"></label>' +
      '<label>Amount (PKR) *<input name="amount" type="number" min="1" step="any"></label>' +
      '<label>Category<input name="category" type="text" placeholder="Rent / Utilities / Stock"></label>' +
      '<label>Date<input name="date" type="date" value="' + DB.today(0) + '"></label></div>' +
      '<p class="err" id="expErr"></p><button class="btn" type="submit">Expense Shamil Karein</button></form>' +
      '<h3>Expenses</h3><p class="muted small">Money records delete nahi hote — cancel karein wajah ke saath, total se nikal jayega.</p>' +
      (exps.length ? '<table><tr><th>Title</th><th>Amount</th><th>Category</th><th>Date</th><th>Status</th><th>Action</th></tr>' +
        exps.map(function (e) {
          return '<tr><td>' + esc(e.title) + '</td><td>' + pkr(e.amount) + '</td><td>' + esc(e.category) + '</td><td>' +
            esc(e.date) + '</td><td><span class="badge' + (e.status === 'cancelled' ? ' cancelled' : '') + '">' +
            esc(e.status) + (e.cancelReason ? ' — ' + esc(e.cancelReason) : '') + '</span></td><td>' +
            (e.status !== 'cancelled' ? '<button class="btn danger small" data-cancel-exp="' + e.id + '">Cancel</button>' : '') +
            '</td></tr>'; }).join('') + '</table>' : '<p class="muted">Koi expense nahi.</p>');
    root.innerHTML = shell(app, 'accounting', body); bindTopbar(app.id);
    document.getElementById('expForm').onsubmit = function (e) {
      e.preventDefault();
      try {
        DB.create(app.id, 'expenses', { title: e.target.title.value, amount: e.target.amount.value,
          category: e.target.category.value, date: e.target.date.value });
        toast('Expense shamil ho gaya'); viewAccounting(app);
      } catch (err) { document.getElementById('expErr').textContent = err.message; }
    };
    root.querySelectorAll('[data-cancel-exp]').forEach(function (b) {
      b.onclick = function () {
        var reason = prompt('Cancel karne ki wajah likhein (lazmi):');
        if (reason === null) return;
        try { DB.cancelExpense(app.id, b.getAttribute('data-cancel-exp'), reason); toast('Expense cancel ho gaya'); viewAccounting(app); }
        catch (err) { toast(err.message, true); }
      }; });
  }

  function viewInvoices(app) {
    var invs = DB.list(app.id, 'invoices');
    var body = '<h2>' + t('invoices') + '</h2><p class="muted small">Invoice delete nahi hota — cancel karein wajah ke saath, stock wapas aa jayega aur total se nikal jayega.</p>' +
      invoiceTable(app, invs, true);
    root.innerHTML = shell(app, 'invoices', body); bindTopbar(app.id);
    root.querySelectorAll('[data-cancel-inv]').forEach(function (b) {
      b.onclick = function () {
        var reason = prompt('Invoice cancel karne ki wajah likhein (lazmi):');
        if (reason === null) return;
        try { DB.cancelInvoice(app.id, b.getAttribute('data-cancel-inv'), reason); toast('Invoice cancel, stock wapas'); viewInvoices(app); }
        catch (err) { toast(err.message, true); }
      }; });
  }

  function viewReports(app) {
    var tot = DB.totals(app.id);
    var invs = DB.list(app.id, 'invoices').filter(function (i) { return i.status !== 'cancelled'; });
    var byDay = {}, byProduct = {};
    invs.forEach(function (i) {
      byDay[i.date] = (byDay[i.date] || 0) + i.total;
      (i.items || []).forEach(function (l) { byProduct[l.name] = (byProduct[l.name] || 0) + l.qty; });
    });
    var top = Object.keys(byProduct).sort(function (a, b) { return byProduct[b] - byProduct[a]; }).slice(0, 5);
    var body = '<h2>' + t('reports') + '</h2><div class="stats">' +
      '<div class="stat"><b>' + pkr(tot.totalSales) + '</b><span>Sales</span></div>' +
      '<div class="stat"><b>' + pkr(tot.totalExpenses) + '</b><span>Expenses</span></div>' +
      '<div class="stat"><b>' + pkr(tot.profit) + '</b><span>Profit / Loss</span></div>' +
      '<div class="stat"><b>' + tot.invoiceCount + '</b><span>Invoices</span></div></div>' +
      '<h3>Rozana Sale</h3><table><tr><th>Date</th><th>Sales</th></tr>' +
      Object.keys(byDay).sort().reverse().map(function (d) {
        return '<tr><td>' + d + '</td><td>' + pkr(byDay[d]) + '</td></tr>'; }).join('') + '</table>' +
      '<h3>Top Products</h3>' + (top.length ? '<table><tr><th>Product</th><th>Qty Sold</th></tr>' +
        top.map(function (n) { return '<tr><td>' + esc(n) + '</td><td>' + byProduct[n] + '</td></tr>'; }).join('') + '</table>'
        : '<p class="muted">Abhi sale nahi hui.</p>') +
      '<p style="margin-top:16px"><button class="btn" id="csvBtn">Invoices CSV Download</button> ' +
      '<button class="btn ghost" onclick="window.print()">Report Print</button></p>';
    root.innerHTML = shell(app, 'reports', body); bindTopbar(app.id);
    document.getElementById('csvBtn').onclick = function () {
      var csv = 'Number,Date,Customer,Subtotal,Discount,Total,Payment,Status\n' + DB.list(app.id, 'invoices').map(function (i) {
        return [i.number, i.date, '"' + String(i.customer).replace(/"/g, '""') + '"', i.subtotal, i.discount, i.total, i.payment, i.status].join(',');
      }).join('\n');
      download(app.id + '-invoices.csv', csv, 'text/csv'); toast('CSV download ho gaya');
    };
  }
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Settings / Backup / Audit / Dynamic ---------- */
  function viewSettings(app) {
    var body = '<h2>' + t('settings') + '</h2><form id="setForm"><div class="row">' +
      '<label>Business Name<input name="business" type="text" value="' + esc(settings.business) + '"></label>' +
      '<label>Currency<input type="text" value="PKR" disabled></label>' +
      '<label>Theme<select name="theme"><option value="dark"' + (settings.theme === 'dark' ? ' selected' : '') +
      '>Dark</option><option value="light"' + (settings.theme === 'light' ? ' selected' : '') + '>Light</option></select></label>' +
      '<label>Language<select name="lang"><option value="en"' + (settings.lang === 'en' ? ' selected' : '') +
      '>English</option><option value="ur"' + (settings.lang === 'ur' ? ' selected' : '') + '>Urdu (Roman)</option></select></label>' +
      '<label>Demo Login Role<select name="role">' + ['Admin', 'Manager', 'Employee'].map(function (r) {
        return '<option' + (settings.role === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' +
      '<label>Password (demo only)<input type="text" value="Demo — real password nahi" disabled></label></div>' +
      '<button class="btn" type="submit">' + t('save') + '</button></form>' +
      '<p class="muted small">Ye demo login hai, asal password kabhi na likhein. Real login ke liye DYNAMIC version chahiye.</p>';
    root.innerHTML = shell(app, 'settings', body); bindTopbar(app.id);
    document.getElementById('setForm').onsubmit = function (e) {
      e.preventDefault();
      settings.business = e.target.business.value || 'My Business';
      settings.theme = e.target.theme.value; settings.lang = e.target.lang.value; settings.role = e.target.role.value;
      saveSettings(); toast('Settings save ho gayi'); viewSettings(app);
    };
  }

  function viewBackup(app) {
    var body = '<h2>' + t('backup') + '</h2>' +
      '<p class="muted">Poori suite (78 apps) ka data ek JSON file mein download karein, ya purani backup file wapas load karein.</p>' +
      '<p><button class="btn" id="expBtn">Backup Download (JSON)</button></p>' +
      '<label>Backup file chunein<input type="file" id="impFile" accept=".json,application/json"></label>' +
      '<p class="err" id="impErr"></p><hr style="border-color:var(--border)">' +
      '<h3>Sample Data Wapas</h3><p class="muted small">Sirf is app (' + esc(app.name) + ') ka data sample par reset ho jayega.</p>' +
      '<button class="btn danger" id="resetBtn">Is App ko Reset Karein</button>';
    root.innerHTML = shell(app, 'backup', body); bindTopbar(app.id);
    document.getElementById('expBtn').onclick = function () {
      download('business-software-backup.json', DB.exportAll(), 'application/json'); toast('Backup download ho gaya'); };
    document.getElementById('impFile').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try { DB.importAll(String(reader.result)); toast('Backup load ho gaya'); viewBackup(app); }
        catch (err) { document.getElementById('impErr').textContent = err.message; }
      };
      reader.readAsText(f);
    };
    document.getElementById('resetBtn').onclick = function () {
      if (!confirm('Is app ka sara data sample data se badal jayega. Theek hai?')) return;
      DB.resetApp(app.id); cart = []; lastInvoice = null; toast('Sample data wapas aa gaya'); viewBackup(app);
    };
  }

  function viewAudit(app) {
    var rows = DB.list(app.id, 'audit');
    var body = '<h2>' + t('audit') + '</h2><p class="muted small">Ye log khud banta hai — create, update, delete, cancel, sale aur role change par. Ise edit ya delete nahi kar sakte.</p>' +
      (rows.length ? '<table><tr><th>Time</th><th>Action</th><th>Detail</th></tr>' + rows.slice(0, 100).map(function (r) {
        return '<tr><td>' + esc(String(r.at).replace('T', ' ').slice(0, 19)) + '</td><td><span class="badge">' +
          esc(r.action) + '</span></td><td>' + esc(r.detail) + '</td></tr>'; }).join('') + '</table>'
        : '<p class="muted">Abhi koi activity nahi.</p>');
    root.innerHTML = shell(app, 'audit', body); bindTopbar(app.id);
  }

  function viewDynamic() {
    root.innerHTML = topbar(null) + '<main class="wrap"><p><a href="#/">&larr; ' + t('launcher') + '</a></p>' +
      '<section class="panel"><h1>Do you want to make this DYNAMIC?</h1>' +
      '<p>Abhi ye software <b>offline demo</b> hai: data sirf is browser ke localStorage mein rehta hai, ' +
      'ek hi computer par chalta hai, aur login sirf demo role switcher hai (asal password nahi).</p>' +
      '<h3>Dynamic version mein kya milega</h3><ul>' +
      '<li>Real login — har user ka apna username aur mehfooz password</li>' +
      '<li>Bohat se users ek saath, alag alag roles aur permissions</li>' +
      '<li>Data live server par — phone, laptop, kahin se bhi khule</li>' +
      '<li>Automatic backup aur data kabhi gum nahi</li></ul>' +
      '<h3>Upgrade steps (Python + PostgreSQL)</h3><ol>' +
      '<li>Python (FastAPI ya Django) mein server banayein — data.js ki jagah API aa jayegi, screens waisi ki waisi rahengi.</li>' +
      '<li>PostgreSQL database lagayein — har app/business ka data alag aur mehfooz.</li>' +
      '<li>Real authentication lagayein — password hashing ke saath.</li>' +
      '<li>Server ko online host karein (VPS ya cloud) taake har jagah se khule.</li>' +
      '<li>Is demo ka JSON backup import karke purana data dynamic version mein le jayein.</li></ol>' +
      '<p class="muted">Jab tayyar hon, developer se kahein: "Is offline suite ko Python + PostgreSQL par dynamic bana do."</p>' +
      '</section></main>';
    bindTopbar(null);
  }

  /* ---------- Router ---------- */
  function render() {
    applyTheme();
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/');
    if (parts[0] === 'dynamic') return viewDynamic();
    if (parts[0] === 'app' && parts[1]) {
      var app = DB.appById(parts[1]);
      if (!app) { location.hash = '#/'; return; }
      var mod = parts[2] || 'dashboard';
      if (mod === 'dashboard') return viewDashboard(app);
      if (mod === 'pos') return viewPOS(app);
      if (SCHEMAS[mod]) return viewCRUD(app, mod);
      if (mod === 'accounting') return viewAccounting(app);
      if (mod === 'invoices') return viewInvoices(app);
      if (mod === 'reports') return viewReports(app);
      if (mod === 'settings') return viewSettings(app);
      if (mod === 'backup') return viewBackup(app);
      if (mod === 'audit') return viewAudit(app);
      return viewDashboard(app);
    }
    viewLauncher();
  }
  window.addEventListener('hashchange', render);
  render();
})();
