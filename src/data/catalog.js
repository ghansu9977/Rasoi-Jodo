import productsData from './products.json';

export const DELIVERY_ZONES = [
  {
    id: 'indore-central',
    label: 'Indore, Madhya Pradesh',
    slot: 'Tomorrow 5:30 AM – 7:00 AM',
    hub: 'Choithram Sabzi Mandi Hub',
  },
  {
    id: 'vijay-nagar',
    label: 'Vijay Nagar, Indore',
    slot: 'Tomorrow 5:45 AM – 7:15 AM',
    hub: 'Choithram Sabzi Mandi Hub',
  },
  {
    id: 'palasia',
    label: 'Palasia, Indore',
    slot: 'Tomorrow 6:00 AM – 7:30 AM',
    hub: 'Choithram Sabzi Mandi Hub',
  },
  {
    id: 'bhawarkuan',
    label: 'Bhawarkuan, Indore',
    slot: 'Tomorrow 6:15 AM – 7:45 AM',
    hub: 'Choithram Sabzi Mandi Hub',
  },
];

function getTickerPrice(slug) {
  const found = productsData.products.find((p) => p.slug === slug);
  return typeof found?.sellingPrice === 'number' && found.sellingPrice > 0
    ? `₹${found.sellingPrice}/kg`
    : 'Mandi Live';
}

export const MANDI_TICKER = [
  { item: 'Potato (आलू)', price: getTickerPrice('potato'), change: '25kg Pack', trend: 'flat' },
  { item: 'Red Onion (प्याज)', price: getTickerPrice('red-onion'), change: '25kg Pack', trend: 'flat' },
  { item: 'Tomato (टमाटर)', price: getTickerPrice('tomato'), change: '25kg Pack', trend: 'flat' },
  { item: 'Green Chilli (हरी मिर्च)', price: getTickerPrice('green-chilli'), change: '5kg Pack', trend: 'flat' },
  { item: 'Coriander (हरा धनिया)', price: getTickerPrice('coriander'), change: '250g+', trend: 'flat' },
  { item: 'Button Mushroom (बटन मशरूम)', price: getTickerPrice('button-mushroom'), change: 'Fresh', trend: 'flat' },
  { item: 'Garlic (लहसुन)', price: getTickerPrice('garlic'), change: 'Wholesale', trend: 'flat' },
];

export const CATEGORY_META = {
  'daily-essentials': { icon: 'kitchen', accent: '#B45309' },
  'regular-vegetables': { icon: 'eco', accent: '#176D14' },
  'leafy-vegetables': { icon: 'spa', accent: '#0A4A1C' },
  'root-vegetables': { icon: 'grass', accent: '#8A6D3B' },
  'exotic-vegetables': { icon: 'local_florist', accent: '#00320E' },
  'asian-vegetables': { icon: 'ramen_dining', accent: '#93000A' },
  mushrooms: { icon: 'forest', accent: '#5D4037' },
  'premium-herbs': { icon: 'psychiatry', accent: '#1D7219' },
  'cut-and-peeled': { icon: 'content_cut', accent: '#F77F00' },
};

export const CATEGORIES = [
  { id: 'all', label: `All (${productsData.totalProducts})`, icon: 'apps' },
  ...productsData.categories.map((cat) => ({
    id: cat.id,
    label: cat.name,
    icon: CATEGORY_META[cat.id]?.icon || 'eco',
  })),
];

export const PRODUCTS = productsData.products;

export const HINGLISH_ALIASES = {
  potato: ['aloo', 'alu', 'batata'],
  'red-onion': ['pyaz', 'pyaj', 'piaaz', 'kanda', 'lal pyaz'],
  tomato: ['tamatar', 'tamaatar'],
  'green-chilli': ['hari mirch', 'hari mirchi', 'mirchi', 'mirch', 'teekhi mirch'],
  ginger: ['adrak', 'adarak'],
  garlic: ['lahsun', 'lehsun', 'lasun', 'lahsoon'],
  lemon: ['nimbu', 'neembu', 'limbu'],
  coriander: ['hara dhaniya', 'dhaniya', 'dhania', 'kothmir'],
  cucumber: ['kheera', 'khira', 'kakdi'],
  'green-capsicum': ['shimla mirch', 'shimla mirchi', 'simla mirch', 'simla mirchi', 'capsicum'],
  cabbage: ['patta gobhi', 'pattagobhi', 'patta gobi', 'band gobhi', 'bandgobi'],
  cauliflower: ['phool gobhi', 'phoolgobhi', 'phool gobi', 'gobhi', 'gobi'],
  'green-peas': ['hari matar', 'matar', 'mattar', 'hare matar'],
  carrot: ['gajar', 'gaajar', 'lal gajar'],
  'lady-finger': ['bhindi', 'bhendi', 'okra'],
  brinjal: ['baingan', 'baigan', 'bengan', 'bhanta', 'eggplant'],
  'bottle-gourd': ['lauki', 'louki', 'ghiya', 'doodhi', 'dudhi'],
  'ridge-gourd': ['turai', 'torai', 'tori', 'dodka'],
  'bitter-gourd': ['karela', 'karele'],
  pumpkin: ['kaddu', 'kaddoo', 'kumhda', 'sitaphal', 'bhopla'],
  'french-beans': ['french beans', 'beans', 'fansi', 'farasbi'],
  'cluster-beans': ['gwar phali', 'gawar phali', 'gwar fali', 'gawar', 'guvar'],
  'pointed-gourd': ['parwal', 'parmal', 'potol'],
  'round-gourd': ['tinda', 'tinde', 'dilpasand'],
  drumstick: ['sahjan', 'sahjan phali', 'munga', 'shevga', 'surjana', 'moringa'],
  'raw-banana': ['kachcha kela', 'kacha kela', 'kaccha kela', 'kela'],
  'raw-papaya': ['kachcha papita', 'kacha papita', 'kaccha papita', 'papita'],
  'broad-beans': ['sem phali', 'sem fali', 'sem', 'papdi', 'vaalur', 'valor'],
  'sponge-gourd': ['gilki', 'nenua', 'ghosala'],
  spinach: ['palak', 'paalak'],
  fenugreek: ['methi', 'meethi', 'hari methi'],
  mint: ['pudina', 'podeena', 'phudina'],
  'curry-leaves': ['kari patta', 'kadi patta', 'curry patta', 'meetha neem'],
  'mustard-leaves': ['sarson ka saag', 'sarson', 'sarso', 'saag'],
  bathua: ['bathua', 'bathuwa', 'chil'],
  'spring-onion': ['hara pyaz', 'hara pyaj', 'spring onion', 'pyaz patta'],
  'dill-leaves': ['soya bhaji', 'soya', 'suva', 'sowa', 'shepu'],
  'green-chickpeas': ['hara chana', 'hora', 'chholia', 'chana'],
  radish: ['mooli', 'muli'],
  beetroot: ['chukandar', 'chukander', 'beet'],
  'sweet-potato': ['shakarkand', 'shakarkandi', 'ratalu'],
  colocasia: ['arbi', 'arvi', 'ghuiya', 'kachalu'],
  'garadu-yam': ['garadu', 'garaadu', 'garadu yam'],
  'raw-turmeric': ['kachchi haldi', 'kachi haldi', 'kacchi haldi', 'haldi'],
  'button-mushroom': ['mushroom', 'khumb', 'button mushroom'],
  'sweet-corn': ['sweet corn', 'bhutta', 'makka', 'makai', 'corn'],
  'baby-corn': ['baby corn', 'chota bhutta'],
  broccoli: ['broccoli', 'brokoli', 'hari gobhi'],
  'red-bell-pepper': ['lal shimla mirch', 'lal shimla mirchi', 'red capsicum', 'lal mirchi'],
  'yellow-bell-pepper': ['pili shimla mirch', 'peeli shimla mirch', 'pili shimla mirchi', 'yellow capsicum'],
};

/**
 * Matches a product against a user search query across English, Devanagari Hindi,
 * category/slug, and Hinglish aliases (including multi-word queries like "hari mirchi").
 */
export function matchesProductSearch(product, rawQuery) {
  const normalized = rawQuery.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalized) return true;

  const aliases = HINGLISH_ALIASES[product.slug] || [];
  const fields = [
    product.name,
    product.nameHi,
    product.slug?.replace(/-/g, ' '),
    product.category?.replace(/-/g, ' '),
    ...aliases,
  ]
    .filter(Boolean)
    .map((v) => v.toLowerCase());

  if (fields.some((field) => field.includes(normalized))) {
    return true;
  }

  const tokens = normalized.split(' ').filter(Boolean);
  if (tokens.length > 1) {
    const combined = fields.join(' ');
    return tokens.every((token) => combined.includes(token));
  }

  return false;
}

export function formatPackSize(size, unit = 'kg') {
  if (size < 1) {
    return `${Math.round(size * 1000)} g`;
  }
  return `${size} ${unit}`;
}
