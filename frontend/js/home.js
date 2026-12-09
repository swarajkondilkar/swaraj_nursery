/* home.js - fills categories and featured plants on the homepage */
function initPage() {
  $('#categoryGrid').innerHTML = CATEGORIES.map(c => {
    const sample = PRODUCTS.find(p => p.cat === c.name);
    const n = PRODUCTS.filter(p => p.cat === c.name).length;
    return `<a class="cat-card" href="catalogue.html?cat=${encodeURIComponent(c.name)}">
      <img src="${plantArt(sample)}" alt="" loading="lazy"><div><h3>${c.name}</h3><small>${c.blurb} (${n})</small></div></a>`;
  }).join('');

  // Featured = highest rated plants that are in stock
  const featured = PRODUCTS.filter(p => p.stock > 0).sort((a, b) => b.rating - a.rating).slice(0, 4);
  $('#featuredGrid').innerHTML = featured.map(productCard).join('');
  $('#heroImg').src = plantArt(PRODUCTS[2]);
}
