// client/src/utils/verhoeff.js
// Frontend Verhoeff Checksum validation & Aadhaar masking helpers

const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

const VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];

export function sanitizeDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

export function validateVerhoeff(numStr) {
  const digits = sanitizeDigits(numStr);
  if (!digits) return false;

  let c = 0;
  const reversed = digits.split('').reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    const digit = Number(reversed[i]);
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digit]];
  }
  return c === 0;
}

export function generateVerhoeffCheckDigit(partialNumStr) {
  const digits = sanitizeDigits(partialNumStr);
  let c = 0;
  const reversed = digits.split('').reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    const digit = Number(reversed[i]);
    c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][digit]];
  }
  return String(VERHOEFF_INV[c]);
}

export function validateAadhaarNumber(input) {
  const digits = sanitizeDigits(input);
  if (!/^\d{12}$/.test(digits)) {
    return { valid: false, digits, error: 'Aadhaar number must be exactly 12 digits.' };
  }
  if (/^[01]/.test(digits)) {
    return { valid: false, digits, error: 'Aadhaar number cannot start with 0 or 1.' };
  }
  if (/^(\d)\1{11}$/.test(digits)) {
    return { valid: false, digits, error: 'Invalid Aadhaar number pattern.' };
  }
  if (!validateVerhoeff(digits)) {
    return { valid: false, digits, error: 'Invalid Aadhaar number (Verhoeff checksum failed).' };
  }
  return { valid: true, digits, last4: digits.slice(-4), error: null };
}

export function formatAadhaarGrouped(digits) {
  const clean = sanitizeDigits(digits).slice(0, 12);
  return clean.replace(/(\d{4})(?=\d)/g, '$1-');
}

export function maskAadhaarDisplay(value) {
  const clean = sanitizeDigits(value);
  if (clean.length < 4) return clean;
  if (clean.length <= 4) return `XXXX-XXXX-${clean}`;
  return `XXXX-XXXX-${clean.slice(-4)}`;
}

// Generate a valid 12-digit Verhoeff sample number for sandbox demos
export function generateSandboxAadhaar() {
  const base11 = '23456789123';
  return `${base11}${generateVerhoeffCheckDigit(base11)}`;
}
