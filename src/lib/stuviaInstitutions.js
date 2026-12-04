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
// NUASA and CUPSA palettes are provisional until their official logo colours are confirmed.
const PALETTES = {
  emerald: { 50: '236 253 245', 100: '209 250 229', 200: '167 243 208', 300: '110 231 183', 400: '52 211 153', 500: '16 185 129', 600: '5 150 105', 700: '4 120 87', 800: '6 95 70', 900: '6 78 59', 950: '2 44 34' },
  blue: { 50: '239 246 255', 100: '219 234 254', 200: '191 219 254', 300: '147 197 253', 400: '96 165 250', 500: '59 130 246', 600: '37 99 235', 700: '29 78 216', 800: '30 64 175', 900: '30 58 138', 950: '23 37 84' },
  purple: { 50: '250 245 255', 100: '243 232 255', 200: '233 213 255', 300: '216 180 254', 400: '192 132 252', 500: '168 85 247', 600: '147 51 234', 700: '126 34 206', 800: '107 33 168', 900: '88 28 135', 950: '59 7 100' },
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
    palette: PALETTES.blue,
    logoUrl: null,
    matricCodes: [],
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
    color: 'purple',
    palette: PALETTES.purple,
    logoUrl: null,
    matricCodes: [],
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