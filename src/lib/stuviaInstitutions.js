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
  sage: { 50: '244 248 240', 100: '230 239 222', 200: '208 225 193', 300: '182 208 160', 400: '162 190 138', 500: '134 165 108', 600: '106 136 82', 700: '83 108 64', 800: '66 86 52', 900: '52 68 42', 950: '29 39 23' },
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
    logoUrl: 'https://media.base44.com/images/public/6998637834968a098c6b2721/0094f2d737f4fb0a4f27c692e05ed3d1_IMG_20261104_094920_038.jpg',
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