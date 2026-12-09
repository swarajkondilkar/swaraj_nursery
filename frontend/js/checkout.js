/* checkout.js - address, payment choice and placing the order */
let user;
function initPage() {
  user = Auth.require(); if (!user) return;
  if (!Cart.lines().length) { location.href = 'cart.html'; return; }

  // Prefill with the saved address if there is one
  const a = user.address || {name: user.name, phone: user.phone};
  const f = $('#checkoutForm');
  ['name','phone','line1','city','state','pincode'].forEach(k => { if (a[k]) f.elements[k].value = a[k]; });

  const t = Cart.totals();
  $('#miniLines').innerHTML = Cart.lines().map(l =>
    `<div class="mini-line"><span>${esc(l.p.name)} × ${l.qty}</span><span>${money(priceOf(l.p) * l.qty)}</span></div>`).join('');
  $('#sSub').textContent = money(t.sub);
  $('#sDel').textContent = t.delivery ? money(t.delivery) : 'Free';
  $('#sTotal').textContent = money(t.total);
  $('#eta').textContent = fmtDate(estimateDelivery());
  f.addEventListener('submit', onSubmit);
}

function readAddress(f) {
  const v = n => f.elements[n].value.trim(), err = {};
  if (v('name').length < 2) err.name = 'Enter the receiver\'s name.';
  if (!/^[6-9]\d{9}$/.test(v('phone'))) err.phone = 'Enter a 10-digit mobile number.';
  if (v('line1').length < 5) err.line1 = 'Enter your house number and street.';
  if (v('city').length < 2) err.city = 'Enter your city.';
  if (!v('state')) err.state = 'Choose your state.';
  if (!/^[1-9]\d{5}$/.test(v('pincode'))) err.pincode = 'Enter a valid 6-digit pincode.';
  if (!showErrors(f, err)) return null;
  return {name: v('name'), phone: v('phone'), line1: v('line1'), city: v('city'), state: v('state'), pincode: v('pincode')};
}

function onSubmit(e) {
  e.preventDefault();
  const f = e.target, address = readAddress(f);
  if (!address) return;
  const method = f.elements.method.value;
  if (f.elements.saveAddr.checked) Auth.update(user.email, {address});
  if (method === 'COD') finish(address, 'COD');
  else payPopup(address);
}

function finish(address, method) {
  const order = Orders.create({address, method});
  location.href = 'tracking.html?id=' + order.id + '&new=1';
}

// Stand-in for the Razorpay window. Real Razorpay Checkout is added in Module 6.
function payPopup(address) {
  const t = Cart.totals(), o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Online payment"><h3>Online payment (demo)</h3>
    <p class="muted">This is a practice screen. No money is charged. The real Razorpay window replaces it later.</p>
    <p class="price" style="font-size:1.4rem">${money(t.total)}</p>
    <button class="btn btn-block" id="payOk">Pay ${money(t.total)}</button>
    <button class="btn btn-outline btn-block" id="payNo" style="margin-top:.6rem">Cancel</button></div>`;
  document.body.appendChild(o);
  $('#payOk').focus();
  $('#payNo').addEventListener('click', () => { o.remove(); toast('Payment cancelled. Your cart is safe.', 'error'); });
  $('#payOk').addEventListener('click', () => { o.remove(); finish(address, 'ONLINE'); });
}
