/* product.js - one plant's details page (?id=1) */
function initPage() {
  const p = findProduct(param('id'));
  const box = $('#product');
  if (!p) {
    box.innerHTML = `<div class="empty"><h2>Plant not found</h2><p>This plant may have been removed.</p><a class="btn" href="catalogue.html">Browse all plants</a></div>`;
    return;
  }
  document.title = p.name + ' | Swaraj Nursery';
  const out = p.stock < 1;
  const stockMsg = out ? '<span class="stock-out">Out of stock</span>'
    : p.stock <= 5 ? `<span class="stock-low">Only ${p.stock} left</span>` : '<span class="stock-ok">In stock</span>';

  box.innerHTML = `
    <p class="breadcrumb"><a href="catalogue.html">Plants</a> / <a href="catalogue.html?cat=${encodeURIComponent(p.cat)}">${p.cat}</a> / ${esc(p.name)}</p>
    <div class="pdp">
      <div class="pdp-img"><img src="${plantArt(p)}" alt="${esc(p.name)}"></div>
      <div>
        <h1 style="font-size:2.2rem">${esc(p.name)}</h1>
        <p class="muted">Rated ${p.rating} out of 5</p>
        <p class="price" style="font-size:1.6rem">${money(priceOf(p))}${p.sale ? `<span class="price-old">${money(p.price)}</span>` : ''}</p>
        <p>${esc(p.desc)}</p>
        <div class="facts">
          <div class="fact"><b>Light</b>${p.light}</div><div class="fact"><b>Water</b>${p.water}</div>
          <div class="fact"><b>Pet safe</b>${p.pet ? 'Yes' : 'No, keep away from pets'}</div><div class="fact"><b>Size</b>${p.size}</div>
        </div>
        <p>${stockMsg}</p>
        <div class="buy-row">
          ${out ? '' : qtyControl(p.id, 1, p.stock)}
          <button class="btn" id="addBtn" ${out ? 'disabled' : ''}>${out ? 'Unavailable' : 'Add to cart'}</button>
          <button class="btn btn-outline" id="buyBtn" ${out ? 'disabled' : ''}>Buy now</button>
        </div>
        <p class="muted" id="eta">Estimated delivery by <b>${fmtDate(estimateDelivery())}</b> (Sundays and holidays excluded)</p>
        <div class="care-box"><h3>How to care for it</h3><p style="margin:0">${esc(p.care)}</p></div>
      </div>
    </div>
    <section class="section"><h2>You may also like</h2><div class="grid grid-4" id="related"></div></section>`;

  if (!out) {
    bindQty(box, () => {});
    const getQty = () => Number($('.qty input', box).value);
    $('#addBtn').addEventListener('click', () => Cart.add(p.id, getQty()));
    $('#buyBtn').addEventListener('click', () => { if (Cart.add(p.id, getQty())) location.href = 'cart.html'; });
  }
  const related = PRODUCTS.filter(x => x.id !== p.id && x.cat === p.cat).concat(PRODUCTS.filter(x => x.id !== p.id && x.cat !== p.cat)).slice(0, 4);
  $('#related').innerHTML = related.map(productCard).join('');
}
