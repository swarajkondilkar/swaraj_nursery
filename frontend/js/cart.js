/* cart.js - shows the cart, quantity controls and totals */
function initPage() { render(); }

function render() {
  const lines = Cart.lines(), box = $('#cartBox');
  if (!lines.length) {
    box.innerHTML = `<div class="empty"><h2>Your cart is empty</h2><p class="muted">Add a plant you like and it will appear here.</p><a class="btn" href="catalogue.html">Browse plants</a></div>`;
    return;
  }
  const t = Cart.totals();
  box.innerHTML = `<div class="cart-layout"><div>
    ${lines.map(l => `<div class="cart-row">
      <a href="product.html?id=${l.p.id}"><img src="${plantArt(l.p)}" alt="${esc(l.p.name)}"></a>
      <div><h3 style="margin:0"><a href="product.html?id=${l.p.id}">${esc(l.p.name)}</a></h3>
        <small class="muted">${money(priceOf(l.p))} each, ${l.p.stock} in stock</small><br>
        <button class="link-btn" data-remove="${l.p.id}">Remove</button></div>
      ${qtyControl(l.p.id, l.qty, l.p.stock)}
      <strong class="line-total">${money(priceOf(l.p) * l.qty)}</strong></div>`).join('')}
    <button class="btn btn-outline btn-sm" id="clearCart">Clear cart</button></div>
    <aside class="summary"><h3>Order summary</h3>
      <div class="sum-row"><span>Subtotal</span><span>${money(t.sub)}</span></div>
      <div class="sum-row"><span>Delivery</span><span>${t.delivery ? money(t.delivery) : 'Free'}</span></div>
      ${t.delivery ? `<small class="muted">Add ${money(999 - t.sub)} more for free delivery.</small>` : ''}
      <div class="sum-row total"><span>Total</span><span>${money(t.total)}</span></div>
      <p class="muted" style="font-size:.9rem">Estimated delivery by ${fmtDate(estimateDelivery())}</p>
      <a class="btn btn-block" href="checkout.html">Proceed to checkout</a></aside></div>`;

  bindQty(box, (id, q) => { Cart.setQty(id, q); render(); });
  $$('[data-remove]', box).forEach(b => b.addEventListener('click', () => { Cart.remove(b.dataset.remove); render(); }));
  $('#clearCart').addEventListener('click', () => { Cart.clear(); render(); });
}
