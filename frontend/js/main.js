/* ==========================================================
   main.js - loaded on EVERY page.
   Contains helpers, cart, login (demo), orders (demo),
   the navbar, the footer and product cards.
   All data is saved in the browser (localStorage) for now.
   ========================================================== */

/* ---------- Small helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
};
const money = n => '₹' + Number(n).toLocaleString('en-IN');
// esc() makes user text safe before putting it into HTML
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const param = k => new URLSearchParams(location.search).get(k);
const findProduct = id => PRODUCTS.find(p => p.id === Number(id));
const priceOf = p => p.sale || p.price;
const fmtDate = d => new Date(d).toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short'});
const fmtDateTime = d => new Date(d).toLocaleString('en-IN', {day:'numeric', month:'short', hour:'numeric', minute:'2-digit'});
const ymd = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');

function toast(msg, type = '') {
  let box = $('.toast-box');
  if (!box) { box = document.createElement('div'); box.className = 'toast-box'; box.setAttribute('aria-live','polite'); document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast ' + type; t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// Shows messages under form fields. errors = {fieldName: 'message'}
function showErrors(form, errors) {
  $$('[data-err]', form).forEach(el => el.textContent = errors[el.dataset.err] || '');
  $$('input,select,textarea', form).forEach(el => el.classList.toggle('invalid', !!errors[el.name]));
  const first = Object.keys(errors)[0];
  if (first && form.elements[first]) form.elements[first].focus();
  return Object.keys(errors).length === 0;
}

/* ---------- Placeholder plant pictures (drawn with SVG, no files needed) ---------- */
function plantArt(p) {
  const l = p.leaf;
  const shapes = {
    spiky: [-24,-12,0,12,24].map((a,i) => `<path d="M100 150 Q${92+a*.2} ${90-(i%2)*14} ${100+a*1.4} ${40+(i%2)*18} Q${112+a*.2} 95 108 150Z" fill="${l}" opacity="${i%2?.85:1}"/>`).join(''),
    leafy: [-60,-30,0,30,60].map(a => `<ellipse cx="100" cy="106" rx="17" ry="42" fill="${l}" transform="rotate(${a} 100 150)"/>`).join(''),
    tall: [-55,-28,0,28,55].map(a => `<path d="M100 150 Q${100+a*.9} 70 ${100+a*1.8} ${60+Math.abs(a)*.9}" stroke="${l}" stroke-width="7" fill="none" stroke-linecap="round"/>`).join(''),
    trailing: [-40,-18,8,34].map((x,i) => `<path d="M${100+x*.4} 148 Q${100+x*1.6} ${95-i*4} ${100+x*1.9} ${150+i*8}" stroke="${l}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${100+x*1.9}" cy="${150+i*8}" r="11" fill="${l}"/><circle cx="${100+x*1.1}" cy="${112-i*3}" r="9" fill="${l}"/>`).join(''),
    succulent: [0,45,90,135,180,225,270,315].map(a => `<ellipse cx="100" cy="124" rx="10" ry="26" fill="${l}" transform="rotate(${a} 100 142)"/>`).join('') + `<circle cx="100" cy="142" r="9" fill="${l}"/>`
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${p.bg}"/><circle cx="100" cy="110" r="78" fill="#fff" opacity=".45"/>${shapes[p.art]}<path d="M68 152H132L124 190H76Z" fill="${p.pot}"/><rect x="63" y="144" width="74" height="11" rx="4" fill="${p.pot}"/></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* ---------- Delivery date: skips Sundays and holidays ----------
   The real calculation moves to Django in Module 4. */
function estimateDelivery(from = new Date(), workingDays = 4) {
  const d = new Date(from);
  if (d.getHours() >= 16) d.setDate(d.getDate() + 1);     // after 4 pm counts as next day
  let left = workingDays;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && !HOLIDAYS.includes(ymd(d))) left--;
  }
  return d;
}

/* ---------- Cart ---------- */
const Cart = {
  get() { return store.get('sn_cart', []); },
  save(c) { store.set('sn_cart', c); updateBadge(); },
  count() { return this.get().reduce((n, i) => n + i.qty, 0); },
  add(id, qty = 1) {
    const p = findProduct(id);
    if (!p || p.stock < 1) { toast('Sorry, this plant is out of stock', 'error'); return false; }
    const c = this.get(), row = c.find(i => i.id === p.id), next = (row ? row.qty : 0) + qty;
    if (next > p.stock) { toast(`Only ${p.stock} available in stock`, 'error'); return false; }
    if (row) row.qty = next; else c.push({id: p.id, qty});
    this.save(c); toast(`${p.name} added to cart`); return true;
  },
  setQty(id, qty) {
    const p = findProduct(id), c = this.get(), row = c.find(i => i.id === Number(id));
    if (!row || !p) return;
    row.qty = Math.max(1, Math.min(qty, p.stock)); this.save(c);
  },
  remove(id) { this.save(this.get().filter(i => i.id !== Number(id))); },
  clear() { this.save([]); },
  lines() { return this.get().map(i => ({p: findProduct(i.id), qty: i.qty})).filter(l => l.p); },
  totals() {
    const sub = this.lines().reduce((s, l) => s + priceOf(l.p) * l.qty, 0);
    const delivery = sub === 0 || sub >= 999 ? 0 : 79;   // free delivery from ₹999
    return {sub, delivery, total: sub + delivery};
  }
};
function updateBadge() { const b = $('#cartBadge'); if (b) b.textContent = Cart.count(); }

/* Builds a quantity control. Use bindQty() to make it work. */
function qtyControl(id, qty, max) {
  return `<div class="qty" data-id="${id}" data-max="${max}"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><input type="number" value="${qty}" min="1" max="${max}" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase quantity">+</button></div>`;
}
function bindQty(root, onChange) {
  $$('.qty', root).forEach(box => {
    const input = $('input', box), max = Number(box.dataset.max);
    const set = v => {
      v = Math.max(1, Math.min(max, parseInt(v) || 1));
      if (v === max && Number(input.value) >= max) toast(`Only ${max} available in stock`);
      input.value = v; onChange(box.dataset.id, v);
    };
    $$('button', box).forEach(b => b.addEventListener('click', () => set(Number(input.value) + Number(b.dataset.q))));
    input.addEventListener('change', () => set(input.value));
  });
}

/* ---------- Login (DEMO ONLY: saved in the browser) ----------
   Real, secure login with hashed passwords comes from Django in Module 1. */
const Auth = {
  users() { return store.get('sn_users', []); },
  current() { const e = store.get('sn_session', null); return this.users().find(u => u.email === e) || null; },
  login(email, pw) {
    const u = this.users().find(u => u.email === email.toLowerCase() && u.password === pw);
    if (u) store.set('sn_session', u.email);
    return !!u;
  },
  logout() { localStorage.removeItem('sn_session'); location.href = 'index.html'; },
  // Call on pages that need login. Returns the user, or sends the visitor to the login page.
  require() {
    const u = this.current();
    if (!u) location.href = 'login.html?next=' + encodeURIComponent((location.pathname.split('/').pop() || 'index.html') + location.search);
    return u;
  },
  update(email, changes) {
    const users = this.users(), u = users.find(x => x.email === email);
    Object.assign(u, changes); store.set('sn_users', users);
  }
};

/* ---------- Orders (DEMO ONLY: saved in the browser) ---------- */
const Orders = {
  all() { return store.get('sn_orders', []); },
  mine() { const u = Auth.current(); return u ? this.all().filter(o => o.email === u.email).sort((a, b) => b.placedAt.localeCompare(a.placedAt)) : []; },
  get(id) { return this.all().find(o => o.id === id); },
  create({address, method}) {
    const u = Auth.current(), t = Cart.totals(), all = this.all(), now = new Date().toISOString();
    const o = {
      id: 'SN' + (1001 + all.length), email: u.email, address, method,
      items: Cart.lines().map(l => ({id: l.p.id, name: l.p.name, price: priceOf(l.p), qty: l.qty})),
      payStatus: method === 'ONLINE' ? 'Paid' : 'Pending',
      subtotal: t.sub, delivery: t.delivery, total: t.total,
      placedAt: now, eta: estimateDelivery().toISOString(), status: 'PLACED',
      timeline: [{status: 'PLACED', at: now, note: 'We received your order.'}]
    };
    all.push(o); store.set('sn_orders', all); Cart.clear(); return o;
  },
  cancel(id) {
    const all = this.all(), o = all.find(x => x.id === id);
    if (!o || !['PLACED','CONFIRMED'].includes(o.status)) return false;
    o.status = 'CANCELLED'; o.timeline.push({status: 'CANCELLED', at: new Date().toISOString(), note: 'Cancelled by customer.'});
    store.set('sn_orders', all); return true;
  }
};

// Adds a demo account and two sample orders the first time the site opens
function seedDemo() {
  if (store.get('sn_seeded')) return;
  const ago = (days, h = 11) => { const d = new Date(); d.setDate(d.getDate() - days); d.setHours(h, 0, 0, 0); return d.toISOString(); };
  const addr = {name:'Demo Customer', phone:'9876543210', line1:'12, Laxmi Nagar', city:'Nagpur', state:'Maharashtra', pincode:'440022'};
  store.set('sn_users', [{name:'Demo Customer', email:'demo@swaraj.in', phone:'9876543210', password:'Demo@1234', address:addr}]);
  const mk = (id, days, steps, items, status) => {
    const sub = items.reduce((s, i) => s + i.price * i.qty, 0), notes = ['We received your order.','Your order is confirmed.','Plants packed with care.','Handed to the courier.','Courier is on the way to you.','Delivered. Enjoy your plants!'];
    return {id, email:'demo@swaraj.in', address:addr, method: status === 'DELIVERED' ? 'ONLINE' : 'COD', payStatus: status === 'DELIVERED' ? 'Paid' : 'Pending',
      items, subtotal:sub, delivery: sub >= 999 ? 0 : 79, total: sub + (sub >= 999 ? 0 : 79), placedAt: ago(days), eta: ago(days - 4), status,
      timeline: STATUSES.slice(0, steps).map((s, i) => ({status:s[0], at: ago(Math.max(0, days - i), 10 + i), note: notes[i]}))};
  };
  store.set('sn_orders', [
    mk('SN0998', 12, 6, [{id:1,name:'Snake Plant',price:399,qty:1},{id:4,name:'ZZ Plant',price:599,qty:1}], 'DELIVERED'),
    mk('SN0999', 2, 4, [{id:8,name:'Areca Palm',price:749,qty:1},{id:12,name:'Echeveria',price:199,qty:2}], 'SHIPPED')
  ]);
  store.set('sn_seeded', true);
}

/* ---------- Product card (used on home, catalogue, product page) ---------- */
function productCard(p) {
  const out = p.stock < 1, link = `product.html?id=${p.id}`;
  return `<article class="product-card">
    <a class="pc-img" href="${link}"><img src="${plantArt(p)}" alt="${esc(p.name)}" loading="lazy">
      ${p.sale ? `<span class="tag tag-sale">Save ${Math.round((1 - p.sale / p.price) * 100)}%</span>` : ''}
      ${out ? '<span class="tag tag-out">Out of stock</span>' : ''}</a>
    <div class="pc-body">
      <span class="pc-cat">${p.cat}</span>
      <h3><a href="${link}">${esc(p.name)}</a></h3>
      <p class="pc-meta">${p.light} light, ${p.water.toLowerCase()} water${p.pet ? ', pet safe' : ''}</p>
      <div class="pc-foot">
        <span class="price">${money(priceOf(p))}${p.sale ? `<span class="price-old">${money(p.price)}</span>` : ''}</span>
        <button class="btn btn-sm" data-add="${p.id}" ${out ? 'disabled' : ''}>${out ? 'Unavailable' : 'Add to cart'}</button>
      </div>
    </div></article>`;
}

/* ---------- Navbar and footer ---------- */
function renderChrome() {
  const u = Auth.current(), page = location.pathname.split('/').pop() || 'index.html';
  const a = (href, label) => `<a href="${href}" class="${page === href ? 'active' : ''}">${label}</a>`;
  $('#site-header').innerHTML = `<header class="nav"><div class="container nav-inner">
    <a class="brand" href="index.html"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29V15M16 15C16 8 11 4 4 4c0 7 4 11 12 11zM16 19c0-6 4-10 12-10 0 7-4 10-12 10z" fill="none" stroke="#2f5d3a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Swaraj Nursery</a>
    <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="navLinks">☰</button>
    <nav class="nav-links" id="navLinks" aria-label="Main">
      ${a('index.html','Home')}${a('catalogue.html','Plants')}${a('chatbot.html','Plant doctor')}
      <form class="nav-search" action="catalogue.html" role="search"><input name="q" type="search" placeholder="Search plants" aria-label="Search plants"></form>
      ${u ? `<span class="hello">Hi, ${esc(u.name.split(' ')[0])}</span>${a('orders.html','My orders')}${a('profile.html','Profile')}<a href="#" id="logoutLink">Log out</a>`
          : `${a('login.html','Log in')}<a class="btn btn-sm" href="register.html">Sign up</a>`}
      <a href="cart.html" class="cart-link">Cart <span class="badge" id="cartBadge">0</span></a>
    </nav></div></header>`;
  $('#site-footer').innerHTML = `<footer class="footer"><div class="container"><div class="footer-grid">
    <div><h4>Swaraj Nursery</h4><p>Healthy indoor plants, delivered across Maharashtra with care. Ask our plant doctor anything.</p></div>
    <div><h4>Shop</h4><a href="catalogue.html">All plants</a>${CATEGORIES.slice(0,3).map(c => `<a href="catalogue.html?cat=${encodeURIComponent(c.name)}">${c.name}</a>`).join('')}</div>
    <div><h4>Account</h4><a href="login.html">Log in</a><a href="register.html">Create account</a><a href="orders.html">My orders</a><a href="cart.html">Cart</a></div>
    <div><h4>Help</h4><a href="chatbot.html">Plant doctor</a><a href="orders.html">Track an order</a></div>
  </div><small>© ${new Date().getFullYear()} Swaraj Nursery. Delivery Monday to Saturday, excluding holidays.</small></div></footer>`;

  $('#navToggle').addEventListener('click', e => {
    const open = $('#navLinks').classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', open);
  });
  const lo = $('#logoutLink'); if (lo) lo.addEventListener('click', e => { e.preventDefault(); Auth.logout(); });
  updateBadge();
}

/* ---------- Start-up ---------- */
document.addEventListener('DOMContentLoaded', () => {
  seedDemo();
  renderChrome();
  // One listener handles every "Add to cart" button on every page
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) Cart.add(b.dataset.add, 1);
  });
  if (typeof initPage === 'function') initPage();   // each page defines initPage()
});
