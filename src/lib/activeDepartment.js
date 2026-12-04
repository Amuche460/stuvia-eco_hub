import { COVENANT_DEPARTMENTS, STORAGE_KEYS } from '@/lib/stuviaInstitutions';

const DEFAULT_ID = 'nesa';

export function getDepartmentById(id) {
  return COVENANT_DEPARTMENTS.find(d => d.id === id) || COVENANT_DEPARTMENTS.find(d => d.id === DEFAULT_ID);
}

// The department portal the visitor is currently in (defaults to NESA).
export function getActiveDepartment() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.DEPARTMENT) || 'null');
    return getDepartmentById(stored?.id);
  } catch {
    return getDepartmentById(DEFAULT_ID);
  }
}

// Recolours the app's brand ("emerald") classes to the department palette.
export function applyDepartmentTheme(id) {
  const { palette, accent } = getDepartmentById(id);
  const root = document.documentElement;
  Object.entries(palette).forEach(([shade, rgb]) => root.style.setProperty(`--brand-${shade}`, rgb));
  Object.entries(accent).forEach(([shade, rgb]) => root.style.setProperty(`--spark-${shade}`, rgb));
}

// Query fragment that keeps records within one association. Legacy records without
// an association belong to NESA.
export function associationScope(id = getActiveDepartment().id) {
  return { association: id === DEFAULT_ID ? { $in: [null, '', DEFAULT_ID] } : id };
}

export function recordAssociation(record) {
  return record?.association || DEFAULT_ID;
}

// Checks the 3rd & 4th characters of the matric number against the department codes.
export function isMatricAllowed(department, matricNo) {
  if (!department.matricCodes.length) return true;
  return department.matricCodes.includes(matricNo.trim().toUpperCase().slice(2, 4));
}

export function matricRuleText(department) {
  if (!department.matricCodes.length) return '';
  return `Your matric number must have ${department.matricCodes.map(c => `"${c}"`).join(' or ')} as the 3rd and 4th characters.`;
}