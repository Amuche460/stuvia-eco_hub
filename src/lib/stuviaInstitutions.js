export const UNIVERSITIES = [
  {
    id: 'covenant',
    name: 'Covenant University',
    domain: '@covenantuniversity.edu.ng',
    active: true,
    badge: '3 Departments Active',
  },
  {
    id: 'achievers',
    name: 'Achievers University',
    domain: '@achievers.edu.ng',
    active: false,
  },
  {
    id: 'abuad',
    name: 'Afe Babalola University',
    domain: '@abuad.edu.ng',
    active: false,
  },
  {
    id: 'abu',
    name: 'Ahmadu Bello University',
    domain: '@abu.edu.ng',
    active: false,
  },
  {
    id: 'babcock',
    name: 'Babcock University',
    domain: '@babcock.edu.ng',
    active: false,
  },
  {
    id: 'bowen',
    name: 'Bowen University',
    domain: '@bowen.edu.ng',
    active: false,
  },
  {
    id: 'landmark',
    name: 'Landmark University',
    domain: '@lmu.edu.ng',
    active: false,
  },
  {
    id: 'pau',
    name: 'Pan-Atlantic University',
    domain: '@pau.edu.ng',
    active: false,
  },
  {
    id: 'redeemers',
    name: "Redeemer's University",
    domain: '@run.edu.ng',
    active: false,
  },
  {
    id: 'unilag',
    name: 'University of Lagos',
    domain: '@unilag.edu.ng',
    active: false,
  },
];

// Brand palettes (RGB channels) that recolour every "emerald" class in the app.
const PALETTES = {
  emerald: { 50: '236 253 245', 100: '209 250 229', 200: '167 243 208', 300: '110 231 183', 400: '52 211 153', 500: '16 185 129', 600: '5 150 105', 700: '4 120 87', 800: '6 95 70', 900: '6 78 59', 950: '2 44 34' },
  // NUASA logo navy (#0e2a52)
  navy: { 50: '240 244 250', 100: '219 228 241', 200: '184 201 226', 300: '138 163 204', 400: '87 118 168', 500: '52 84 138', 600: '33 64 115', 700: '22 52 98', 800: '14 42 82', 900: '10 31 62', 950: '6 19 40' },
  // CUPSA logo sage green (#a2be8a)
  sage: { 50: '244 249 238', 100: '228 241 214', 200: '204 228 180', 300: '178 214 142', 400: '162 190 138', 500: '122 176 82', 600: '96 148 58', 700: '74 120 44', 800: '58 96 36', 900: '45 74 30', 950: '25 42 16' },
};

// Bright accent palettes ("spark" classes) that pair with each main colour
const ACCENTS = {
  amber: { 100: '254 243 199', 300: '252 211 77', 400: '251 191 36', 500: '245 158 11', 600: '217 119 6' },
  // Gold that pops against NUASA navy
  gold: { 100: '255 246 204', 300: '255 219 102', 400: '255 200 40', 500: '247 178 0', 600: '214 145 0' },
  // Coral that complements CUPSA sage green
  coral: { 100: '255 228 220', 300: '255 166 140', 400: '255 128 98', 500: '250 96 70', 600: '226 70 48' },
};

// matricCodes: allowed 3rd & 4th characters of the matric number for this department.
// An empty list means the restriction is not enforced yet (codes still to be confirmed).
export const COVENANT_DEPARTMENTS = [
  {
    id: 'nesa',
    name: 'Economics (NESA)',
    shortCode: 'NESA',
    courseName: 'Economics',
    associationName: 'Nigerian Economic Students Association',
    hubName: 'STUVIA Eco Hub',
    hubTagline: 'eco hub',
    description: 'Pay NESA dues, download verified receipts, donate to Love Foundation & share feedback.',
    color: 'emerald',
    palette: PALETTES.emerald,
    accent: ACCENTS.amber,
    logoUrl: 'https://media.base44.com/images/public/6998637834968a098c6b2721/84f11a8f1_ChatGPTImageSep17202612_24_39PM.png',
    matricCodes: ['AF'],
    execSecretCode: 'STUVIA_ECOHUB',
    isReady: true,
  },
  {
    id: 'nuasa',
    name: 'Accounting (NUASA)',
    shortCode: 'NUASA',
    courseName: 'Accounting',
    associationName: 'Nigerian Universities Accounting Students Association',
    hubName: 'STUVIA NUASA Hub',
    hubTagline: 'nuasa hub',
    description: 'Departmental dues collection, automated receipts, and executive portal for Accounting students.',
    color: 'blue',
    palette: PALETTES.navy,
    accent: ACCENTS.gold,
    logoUrl: 'https://base44.app/api/apps/6998637834968a098c6b2721/files/mp/public/6998637834968a098c6b2721/46651c6c907862e24c8c37281083fbdc_nuasa-logo.jpg',
    matricCodes: ['AA'],
    execSecretCode: 'STUVIA_NUASA',
    isReady: true,
  },
  {
    id: 'cupsa',
    name: 'Psychology (CUPSA)',
    shortCode: 'CUPSA',
    courseName: 'Psychology',
    associationName: 'Covenant University Psychology Students Association',
    hubName: 'STUVIA CUPSA Hub',
    hubTagline: 'cupsa hub',
    description: 'Departmental dues collection, automated receipts, and welfare hub for Psychology students.',
    color: 'emerald',
    palette: PALETTES.sage,
    accent: ACCENTS.coral,
    logoUrl: 'https://media.base44.com/images/public/6998637834968a098c6b2721/e05127455e45091a832a6b12256bdf32_IMG-20261103-WA0000.jpg',
    matricCodes: ['BB'],
    execSecretCode: 'STUVIA_CUPSA',
    isReady: true,
  },
];

export const STORAGE_KEYS = {
  USER: 'stuvia_gateway_user',
  UNIVERSITY: 'stuvia_selected_university',
  DEPARTMENT: 'stuvia_selected_department',
  ACCOUNTS: 'stuvia_registered_accounts',
};