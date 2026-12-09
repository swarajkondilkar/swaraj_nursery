/* catalogue.js - search, category chips, filters and sorting */
const state = {q: '', cat: 'All', light: '', pet: false, max: 1000, sort: 'popular'};

function initPage() {
  state.q = param('q') || '';
  state.cat = CATEGORIES.some(c => c.name === param('cat')) ? param('cat') : 'All';
  $('#q').value = state.q;

  // Category chips
  const names = ['All', ...CATEGORIES.map(c => c.name)];
  $('#chips').innerHTML = names.map(n => `<button class="chip-btn" data-cat="${n}">${n}</button>`).join('');
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.dataset.cat; render();
  });

  $('#q').addEventListener('input', e => { state.q = e.target.value; render(); });
  $('#light').addEventListener('change', e => { state.light = e.target.value; render(); });
  $('#pet').addEventListener('change', e => { state.pet = e.target.checked; render(); });
  $('#max').addEventListener('input', e => { state.max = Number(e.target.value); render(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('#reset').addEventListener('click', () => {
    Object.assign(state, {q:'', cat:'All', light:'', pet:false, max:1000, sort:'popular'});
    $('#q').value = ''; $('#light').value = ''; $('#pet').checked = false; $('#max').value = 1000; $('#sort').value = 'popular';
    render();
  });
  render();
}

function render() {
  const q = state.q.trim().toLowerCase();
  let list = PRODUCTS.filter(p =>
    (state.cat === 'All' || p.cat === state.cat) &&
    (!state.light || p.light === state.light) &&
    (!state.pet || p.pet) &&
    priceOf(p) <= state.max &&
    (!q || (p.name + ' ' + p.cat + ' ' + p.desc).toLowerCase().includes(q)));

  const sorters = {
    popular: (a, b) => b.rating - a.rating,
    low: (a, b) => priceOf(a) - priceOf(b),
    high: (a, b) => priceOf(b) - priceOf(a),
    name: (a, b) => a.name.localeCompare(b.name)
  };
  list.sort(sorters[state.sort]);

  $$('#chips .chip-btn').forEach(b => b.classList.toggle('on', b.dataset.cat === state.cat));
  $('#maxLabel').textContent = state.max >= 1000 ? 'Any price' : 'Up to ' + money(state.max);
  $('#count').textContent = `${list.length} plant${list.length === 1 ? '' : 's'} found`;
  $('#results').innerHTML = list.length
    ? list.map(productCard).join('')
    : `<div class="empty" style="grid-column:1/-1"><h3>No plants match your filters</h3><p class="muted">Try a different search or clear the filters.</p></div>`;
}
