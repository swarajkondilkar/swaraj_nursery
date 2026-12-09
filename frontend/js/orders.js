/* orders.js - works for BOTH orders.html (list) and tracking.html (timeline) */
function initPage() {
  if (!Auth.require()) return;
  if ($('#ordersList')) listOrders();
  if ($('#trackBox')) trackOrder();
}

const statusLabel = s => s === 'CANCELLED' ? 'Cancelled' : STATUSES.find(x => x[0] === s)[1];

function listOrders() {
  const draw = () => {
    const f = $('#statusFilter').value;
    const list = Orders.mine().filter(o => !f || o.status === f);
    $('#ordersList').innerHTML = list.length ? list.map(o => `<article class="order-card">
      <div class="order-top"><div><h3 style="margin:0">Order ${o.id}</h3><small class="muted">Placed ${fmtDateTime(o.placedAt)}</small></div>
        <div><span class="pill ${o.status}">${statusLabel(o.status)}</span></div></div>
      <div class="thumbs">${o.items.map(i => `<img src="${plantArt(findProduct(i.id))}" alt="${esc(i.name)}" title="${esc(i.name)}">`).join('')}</div>
      <p style="margin:0">${o.items.map(i => esc(i.name) + ' × ' + i.qty).join(', ')}</p>
      <p style="margin:.4rem 0 0"><b>${money(o.total)}</b> <span class="muted">${o.method === 'COD' ? 'Cash on delivery' : 'Paid online'}</span></p>
      <div class="order-actions"><a class="btn btn-sm" href="tracking.html?id=${o.id}">Track order</a>
        <button class="btn btn-outline btn-sm" data-reorder="${o.id}">Order again</button></div></article>`).join('')
      : `<div class="empty"><h3>No orders here yet</h3><p class="muted">When you place an order it will show up here.</p><a class="btn" href="catalogue.html">Shop plants</a></div>`;
    $$('[data-reorder]').forEach(b => b.addEventListener('click', () => {
      const o = Orders.get(b.dataset.reorder); let added = 0;
      o.items.forEach(i => { if (Cart.add(i.id, i.qty)) added++; });
      if (added) location.href = 'cart.html';
    }));
  };
  $('#statusFilter').innerHTML = '<option value="">All orders</option>' + STATUSES.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('') + '<option value="CANCELLED">Cancelled</option>';
  $('#statusFilter').addEventListener('change', draw);
  draw();
}

function trackOrder() {
  const mine = Orders.mine(), box = $('#trackBox');
  const o = mine.find(x => x.id === param('id')) || (param('id') ? null : mine[0]);
  if (!o) {
    box.innerHTML = `<div class="empty"><h2>Order not found</h2><p class="muted">Check the order number or open it from your orders.</p><a class="btn" href="orders.html">Go to my orders</a></div>`;
    return;
  }
  const cur = STATUSES.findIndex(s => s[0] === o.status), cancelled = o.status === 'CANCELLED';
  const steps = STATUSES.map((s, i) => {
    const ev = o.timeline.find(t => t.status === s[0]);
    const cls = !cancelled && i < cur ? 'done' : !cancelled && i === cur ? 'done current' : ev ? 'done' : '';
    return `<li class="step ${cls}"><span class="dot"></span><b>${s[1]}</b>${ev ? `<small>${fmtDateTime(ev.at)}. ${esc(ev.note)}</small>` : '<small>Waiting</small>'}</li>`;
  }).join('');
  const a = o.address;

  box.innerHTML = `${param('new') ? `<div class="alert">Thank you! Your order ${o.id} is placed.${o.payStatus === 'Paid' ? ' Payment received.' : ' Please keep cash ready on delivery.'}</div>` : ''}
    <div class="checkout-layout"><div class="card">
      <div class="order-top"><div><h2 style="margin:0">Order ${o.id}</h2><small class="muted">Placed ${fmtDateTime(o.placedAt)}</small></div>
        <div><span class="pill ${o.status}">${statusLabel(o.status)}</span></div></div>
      ${cancelled ? '<div class="alert error">This order was cancelled.</div>' : o.status !== 'DELIVERED' ? `<p>Expected delivery by <b>${fmtDate(o.eta)}</b></p>` : ''}
      <ol class="timeline">${steps}</ol>
      ${cancelled ? `<p class="muted">${fmtDateTime(o.timeline[o.timeline.length - 1].at)}. Cancelled by customer.</p>` : ''}
      ${['PLACED','CONFIRMED'].includes(o.status) ? '<button class="btn btn-outline btn-sm" id="cancelBtn">Cancel order</button>' : ''}
    </div>
    <aside class="summary"><h3>Order details</h3>
      ${o.items.map(i => `<div class="mini-line"><span>${esc(i.name)} × ${i.qty}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}
      <div class="sum-row"><span>Delivery</span><span>${o.delivery ? money(o.delivery) : 'Free'}</span></div>
      <div class="sum-row total"><span>Total</span><span>${money(o.total)}</span></div>
      <p class="muted" style="margin:.5rem 0">${o.method === 'COD' ? 'Cash on delivery' : 'Paid online'}. Payment: ${o.payStatus}</p>
      <h3 style="margin-top:1rem">Delivering to</h3>
      <p class="muted" style="margin:0">${esc(a.name)}, ${esc(a.phone)}<br>${esc(a.line1)}, ${esc(a.city)}, ${esc(a.state)} ${esc(a.pincode)}</p>
      <a class="btn btn-outline btn-block" style="margin-top:1rem" href="orders.html">All my orders</a></aside></div>`;

  const cb = $('#cancelBtn');
  if (cb) cb.addEventListener('click', () => {
    if (!confirm('Cancel this order?')) return;
    if (Orders.cancel(o.id)) { toast('Order cancelled'); trackOrder(); }
  });
}
