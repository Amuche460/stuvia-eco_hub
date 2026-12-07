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
  navy: { 50: '239 246 255', 100: '219 234 254', 200: '191 219 254', 300: '147 197 253', 400: '96 165 250', 500: '37 117 220', 600: '26 95 190', 700: '18 72 156', 800: '14 55 122', 900: '12 42 92', 950: '8 26 58' },
  // CUPSA muted sage green (calm, minimal take on the logo's green)
  sage: { 50: '246 248 243', 100: '234 239 227', 200: '214 223 202', 300: '186 201 168', 400: '152 172 128', 500: '122 145 98', 600: '98 120 78', 700: '79 98 64', 800: '64 79 53', 900: '52 64 44', 950: '28 35 24' },
};

// Bright accent palettes ("spark" classes) that pair with each main colour
const ACCENTS = {
  amber: { 100: '254 243 199', 300: '252 211 77', 400: '251 191 36', 500: '245 158 11', 600: '217 119 6' },
  // Gold that pops against NUASA navy
  gold: { 100: '255 246 204', 300: '255 219 102', 400: '255 200 40', 500: '247 178 0', 600: '214 145 0' },
  // Coral that complements CUPSA sage green
  coral: { 100: '247 236 228', 300: '228 196 172', 400: '212 168 138', 500: '190 138 106', 600: '160 110 82' },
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
    bankName: 'Covenant MFB',
    accountNumber: '0520003964',
    accountName: 'NIGERIAN ECONOMIC STUDENT ASSOSIATI',
    // Every keyword must appear in the receipt's beneficiary name (lowercase)
    beneficiaryKeywords: ['nigerian', 'economic', 'student', 'asso'],
    minDues: 6000,
    tagline: 'Download your NESA receipts, donate to the Love Foundation, and share feedback — all in one secure portal.',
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
    bankName: 'Covenant MFB',
    accountNumber: '0520004739',
    accountName: 'CU ACCOUNTING STUDENT NUASA',
    beneficiaryKeywords: ['accounting', 'student'],
    minDues: 7000,
    tagline: 'Download your NUASA receipts, pay departmental dues, and share feedback — all in one secure portal.',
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
    bankName: 'Covenant MFB',
    accountNumber: '0520024047',
    accountName: 'CUPSA ACCOUNT',
    beneficiaryKeywords: ['cupsa'],
    minDues: 6000,
    tagline: 'Download your CUPSA receipts, pay departmental dues, and share feedback — all in one secure portal.',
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