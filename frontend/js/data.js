/* ==========================================================
   data.js - SAMPLE DATA ONLY (temporary)
   In later modules this data comes from the Django REST API.
   ========================================================== */

// art = which drawing to use for the placeholder image
// bg / leaf / pot = colours used in that drawing
const PRODUCTS = [
  {id:1, name:'Snake Plant', cat:'Air Purifying', price:499, sale:399, light:'Low', water:'Low', pet:false, size:'Medium, 45 cm', stock:25, rating:4.8, art:'spiky', bg:'#e8efdc', leaf:'#3f7a4a', pot:'#c9b79a',
   desc:'A tough, upright plant with sword-shaped leaves. It tolerates missed waterings and dim corners, which makes it ideal for first-time plant owners.',
   care:'Water every 2 to 3 weeks and let the soil dry fully in between. Keep away from direct afternoon sun. Wipe leaves monthly.'},
  {id:2, name:'Golden Pothos (Money Plant)', cat:'Hanging', price:299, sale:null, light:'Medium', water:'Moderate', pet:false, size:'Small, 30 cm', stock:40, rating:4.7, art:'trailing', bg:'#eef2dc', leaf:'#5f9a56', pot:'#b9a58a',
   desc:'Heart-shaped leaves with golden marbling that trail beautifully from shelves and hanging pots. Grows quickly and forgives mistakes.',
   care:'Water when the top 3 cm of soil is dry. Bright indirect light keeps the golden pattern strong. Trim long vines to keep it full.'},
  {id:3, name:'Peace Lily', cat:'Flowering', price:549, sale:null, light:'Low', water:'Moderate', pet:false, size:'Medium, 40 cm', stock:12, rating:4.6, art:'leafy', bg:'#f1ece0', leaf:'#2f6b45', pot:'#d6c7ad',
   desc:'Glossy dark leaves with elegant white blooms. It droops visibly when thirsty, so it tells you exactly when to water.',
   care:'Keep soil lightly moist, never soggy. Place in bright shade. Mist the leaves on dry days and remove faded flowers.'},
  {id:4, name:'ZZ Plant', cat:'Low Light', price:699, sale:599, light:'Low', water:'Low', pet:false, size:'Medium, 50 cm', stock:18, rating:4.9, art:'tall', bg:'#e6eedf', leaf:'#2d6a3e', pot:'#bfae92',
   desc:'Shiny, wax-like leaves on arching stems. One of the most resilient indoor plants, perfect for offices and north-facing rooms.',
   care:'Water once the soil is completely dry, usually every 2 to 3 weeks. Avoid overwatering, which is the only real way to harm it.'},
  {id:5, name:'Aloe Vera', cat:'Succulents', price:249, sale:null, light:'Bright', water:'Low', pet:false, size:'Small, 25 cm', stock:50, rating:4.7, art:'succulent', bg:'#eaf0dc', leaf:'#6fa36a', pot:'#cdb99a',
   desc:'A sun-loving succulent whose gel soothes minor skin irritation. Compact, sculptural and easy to look after.',
   care:'Give 4 or more hours of bright light. Water deeply but rarely, every 2 to 3 weeks. Use gritty, fast-draining soil.'},
  {id:6, name:'Jade Plant', cat:'Succulents', price:349, sale:null, light:'Bright', water:'Low', pet:false, size:'Small, 28 cm', stock:0, rating:4.5, art:'succulent', bg:'#e9efe0', leaf:'#4f8f58', pot:'#d1bfa2',
   desc:'Thick, rounded leaves on woody stems that look like a tiny tree. Often kept for good luck and can live for decades.',
   care:'Bright light and sparing water. Let the soil dry fully, and water less in winter.'},
  {id:7, name:'Spider Plant', cat:'Hanging', price:329, sale:279, light:'Medium', water:'Moderate', pet:true, size:'Small, 30 cm', stock:30, rating:4.6, art:'trailing', bg:'#edf1de', leaf:'#78ab63', pot:'#c4b295',
   desc:'Arching green-and-cream leaves with little baby plants on long stems. Safe for cats and dogs.',
   care:'Bright indirect light, water when the top soil dries. Brown tips usually mean tap-water minerals, so use filtered water if you can.'},
  {id:8, name:'Areca Palm', cat:'Air Purifying', price:899, sale:749, light:'Bright', water:'Moderate', pet:true, size:'Large, 80 cm', stock:9, rating:4.8, art:'tall', bg:'#e4eddb', leaf:'#4c9150', pot:'#b8a287',
   desc:'Feathery golden-green fronds that bring a tropical feel to living rooms. A natural humidifier, and pet safe.',
   care:'Bright indirect light, evenly moist soil, and a quarter turn every week so it grows straight.'},
  {id:9, name:'Rubber Plant', cat:'Low Light', price:799, sale:null, light:'Medium', water:'Moderate', pet:false, size:'Large, 70 cm', stock:14, rating:4.7, art:'leafy', bg:'#efeadd', leaf:'#35603c', pot:'#cfbea2',
   desc:'Large, deep green glossy leaves that make a bold statement in a corner. Grows into a striking floor plant.',
   care:'Water when the top 4 cm of soil is dry. Wipe the leaves to keep them shiny and place near a bright window.'},
  {id:10, name:'Boston Fern', cat:'Hanging', price:449, sale:null, light:'Medium', water:'High', pet:true, size:'Medium, 40 cm', stock:20, rating:4.4, art:'trailing', bg:'#e7efdc', leaf:'#4f9a4f', pot:'#c3b093',
   desc:'Lush, arching fronds that look wonderful in a hanging basket. Loves humidity and is safe for pets.',
   care:'Keep the soil consistently moist and mist often. Avoid heaters and strong sun.'},
  {id:11, name:'Calathea Orbifolia', cat:'Low Light', price:649, sale:null, light:'Low', water:'High', pet:true, size:'Medium, 40 cm', stock:7, rating:4.5, art:'leafy', bg:'#eef0e0', leaf:'#5b9a64', pot:'#d3c3a6',
   desc:'Broad, silver-striped leaves that gently fold at night. A showpiece for shaded rooms, and pet safe.',
   care:'Use filtered water, keep soil damp and humidity high. Keep out of direct sun, which fades the stripes.'},
  {id:12, name:'Echeveria', cat:'Succulents', price:199, sale:null, light:'Bright', water:'Low', pet:true, size:'Mini, 12 cm', stock:60, rating:4.6, art:'succulent', bg:'#e9efe3', leaf:'#8bb48a', pot:'#d8c8ac',
   desc:'A soft blue-green rosette that looks like a living flower. Perfect for desks and sunny windowsills.',
   care:'Full sun to bright light, water only when soil is bone dry. Never let water sit in the rosette.'}
];

const CATEGORIES = [
  {name:'Air Purifying', blurb:'Fresher air for bedrooms and studies'},
  {name:'Low Light',     blurb:'Thrive in dim corners and offices'},
  {name:'Succulents',    blurb:'Sun lovers that need little water'},
  {name:'Flowering',     blurb:'Blooms that brighten any room'},
  {name:'Hanging',       blurb:'Trailing plants for shelves and baskets'}
];

// Order tracking steps: [code, label]
const STATUSES = [
  ['PLACED','Order placed'], ['CONFIRMED','Confirmed'], ['PACKED','Packed'],
  ['SHIPPED','Shipped'], ['OUT_FOR_DELIVERY','Out for delivery'], ['DELIVERED','Delivered']
];

// Days with no delivery (besides Sundays). Format: YYYY-MM-DD
const HOLIDAYS = ['2026-12-25', '2027-01-01', '2027-01-26'];
