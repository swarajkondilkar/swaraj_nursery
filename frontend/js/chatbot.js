/* chatbot.js - chat screen. Replies are simple keyword rules for now.
   In Module 9 sendToBot() calls our Django API, which calls the real AI. */
const KB = [
  {k:['yellow'], a:'Yellow leaves most often mean overwatering. Check that the pot drains well, let the top 3 to 4 cm of soil dry, then water again. If the soil smells sour or the roots are mushy, trim the damaged roots and repot in fresh soil.'},
  {k:['brown tip','brown edge','crispy','dry tip'], a:'Brown, crispy tips usually come from dry air, uneven watering or minerals in tap water. Water evenly, try filtered water, and keep the plant away from heaters and fans.'},
  {k:['droop','wilt','limp'], a:'Drooping can mean thirst or too much water. Push a finger into the soil. If it is dry 4 cm down, water deeply. If it is wet, stop watering and let it dry out.'},
  {k:['mealy','white cotton','pest','bug','mite','aphid','scale'], a:'Wipe the leaves with a cotton pad dipped in diluted neem oil or mild soapy water, including the undersides. Isolate the plant and repeat every 5 to 7 days for a few weeks.'},
  {k:['gnat','tiny flies','fungus'], a:'Fungus gnats breed in constantly wet soil. Let the top layer dry out between waterings, add a thin layer of sand on top, and use yellow sticky traps.'},
  {k:['root rot','mushy','rot'], a:'Take the plant out of the pot, cut away black or mushy roots with clean scissors, and repot in dry, fast-draining mix. Water lightly for the next two weeks.'},
  {k:['low light','no sunlight','dark','north'], a:'For dim rooms, try Snake Plant, ZZ Plant, Peace Lily or Calathea. They cope with low light but still need some brightness, so keep them within a few metres of a window.'},
  {k:['how often','water','watering'], a:'There is no fixed schedule. Check the soil first. Succulents and snake plants like to dry fully, while ferns and calatheas prefer evenly moist soil. Tell me the plant name and I can be more specific.'},
  {k:['fertili','feed','manure'], a:'Feed during the growing season (spring to monsoon) with a diluted liquid fertiliser once a month. Skip it in winter and never feed a dry or stressed plant.'},
  {k:['pet','cat','dog','toxic','safe'], a:'Pet-safe options in our shop include Spider Plant, Areca Palm, Boston Fern, Calathea and Echeveria. Peace Lily, Pothos, Snake Plant and ZZ Plant can upset pets if chewed. You can filter by "Pet safe" on the plants page.'},
  {k:['repot','bigger pot','root bound'], a:'Repot when roots circle the pot or poke out of the drainage holes, usually every 1 to 2 years. Choose a pot only 2 to 4 cm wider and repot in spring or early monsoon.'},
  {k:['hello','hi ','hey','namaste'], a:'Hello! I am the Swaraj plant doctor. Tell me the plant name and what you see, such as yellow leaves, drooping or pests.'}
];
const FALLBACK = 'I need a little more detail. Which plant is it, and what do you see (leaf colour, soil moisture, light, any insects)? You can also try one of the suggestions above.';

function initPage() {
  const log = $('#chatLog'), form = $('#chatForm'), input = $('#chatInput');
  const add = (who, text) => { const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  add('bot', 'Hello! I am the Swaraj plant doctor. Ask me about plant care or describe a problem, for example "my snake plant has yellow leaves".');

  const ask = text => {
    text = text.trim(); if (!text) return;
    add('user', text); input.value = '';
    const typing = add('bot', 'Thinking...');
    setTimeout(() => { typing.remove(); add('bot', sendToBot(text)); }, 600);
  };
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
  $$('[data-ask]').forEach(b => b.addEventListener('click', () => ask(b.dataset.ask)));
}

function sendToBot(text) {
  const t = ' ' + text.toLowerCase() + ' ';
  const hit = KB.find(e => e.k.some(w => t.includes(w)));
  return hit ? hit.a : FALLBACK;
}
