// utils/verhoeff.js
// Verhoeff Checksum Algorithm for 12-digit Aadhaar validation & masking.
// Never persists or logs the full 12-digit Aadhaar number.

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

function sanitizeDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

/**
 * Validates any numeric string against the Verhoeff checksum.
 */
function validateVerhoeff(numStr) {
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

/**
 * Generates a Verhoeff check digit for an 11-digit base string (useful for sandbox test numbers).
 */
function generateVerhoeffCheckDigit(partialNumStr) {
  const digits = sanitizeDigits(partialNumStr);
  let c = 0;
  const reversed = digits.split('').reverse();
  for (let i = 0; i < reversed.length; i += 1) {
    const digit = Number(reversed[i]);
    c = VERHOEFF_D[c][VERHOEFF_P[(i + 1) % 8][digit]];
  }
  return String(VERHOEFF_INV[c]);
}

/**
 * Validates a 12-digit Aadhaar number:
 * - Exactly 12 digits
 * - Cannot start with 0 or 1 (UIDAI specification)
 * - Cannot be all identical digits
 * - Must pass the Verhoeff checksum
 */
function validateAadhaarNumber(input) {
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

function maskAadhaarLast4(last4) {
  const clean = sanitizeDigits(last4).slice(-4);
  if (clean.length !== 4) return 'XXXX-XXXX-XXXX';
  return `XXXX-XXXX-${clean}`;
}

module.exports = {
  sanitizeDigits,
  validateVerhoeff,
  generateVerhoeffCheckDigit,
  validateAadhaarNumber,
  maskAadhaarLast4,
};
