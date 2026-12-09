// tests/verification.test.js
// Fast unit & middleware verification tests (no external DB binary required)

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateVerhoeff,
  generateVerhoeffCheckDigit,
  validateAadhaarNumber,
  maskAadhaarLast4,
} = require('../utils/verhoeff');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const { requireRole, requireVerifiedArtisan } = require('../middleware/auth');

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('Verhoeff Checksum Algorithm validates legitimate Aadhaar numbers and rejects invalid ones', () => {
  const base11 = '23456789123';
  const check = generateVerhoeffCheckDigit(base11);
  const valid12 = `${base11}${check}`;

  assert.equal(validateVerhoeff(valid12), true);
  assert.deepEqual(validateAadhaarNumber(valid12), {
    valid: true,
    digits: valid12,
    last4: valid12.slice(-4),
    error: null,
  });

  // Flip last digit -> checksum must fail
  const tamperedDigit = String((Number(check) + 1) % 10);
  const invalid12 = `${base11}${tamperedDigit}`;
  assert.equal(validateVerhoeff(invalid12), false);
  assert.equal(validateAadhaarNumber(invalid12).valid, false);

  // Rejects starting with 0 or 1, repeated digits, or wrong length
  assert.equal(validateAadhaarNumber('000000000000').valid, false);
  assert.equal(validateAadhaarNumber('111111111111').valid, false);
  assert.equal(validateAadhaarNumber('999999999999').valid, false);
  assert.equal(validateAadhaarNumber('23456789').valid, false);

  // Masking formats strictly as XXXX-XXXX-1234
  assert.equal(maskAadhaarLast4(valid12.slice(-4)), `XXXX-XXXX-${valid12.slice(-4)}`);
});

test('User & ArtisanProfile schemas enforce 4 strict roles and last-4 Aadhaar storage', () => {
  assert.deepEqual(User.ROLES, ['customer', 'artisan_unverified', 'artisan_verified', 'admin']);
  assert.deepEqual(ArtisanProfile.VERIFICATION_STATUSES, ['PENDING', 'APPROVED', 'REJECTED']);

  const invalidProfile = new ArtisanProfile({
    userId: '507f1f77bcf86cd799439011',
    aadhaarLast4: '123456789012', // Must reject full 12-digit storage
  });
  const err = invalidProfile.validateSync();
  assert.ok(err.errors.aadhaarLast4, 'Full 12-digit Aadhaar must fail schema validation');

  const validProfile = new ArtisanProfile({
    userId: '507f1f77bcf86cd799439011',
    aadhaarLast4: '1234',
    aadhaarConsentTimestamp: new Date(),
    isAadhaarVerified: true,
    craftProofUrl: '/uploads/proofs/pehchan.jpg',
    verificationStatus: 'PENDING',
  });
  assert.equal(validProfile.validateSync(), undefined);
});

test('RBAC middleware blocks artisan_unverified with 403 Forbidden', async () => {
  const unverifiedReq = { user: { id: 'u1', role: 'artisan_unverified', artisanStatus: 'pending' } };
  const customerReq = { user: { id: 'u2', role: 'customer', artisanStatus: 'approved' } };

  // requireVerifiedArtisan rejects artisan_unverified with 403
  const res1 = createMockRes();
  let nextCalled1 = false;
  await requireVerifiedArtisan(unverifiedReq, res1, () => {
    nextCalled1 = true;
  });
  assert.equal(nextCalled1, false);
  assert.equal(res1.statusCode, 403);
  assert.equal(res1.body.code, 'ARTISAN_UNVERIFIED');

  // requireVerifiedArtisan rejects customer with 403
  const res2 = createMockRes();
  let nextCalled2 = false;
  await requireVerifiedArtisan(customerReq, res2, () => {
    nextCalled2 = true;
  });
  assert.equal(nextCalled2, false);
  assert.equal(res2.statusCode, 403);

  // requireRole('admin') blocks artisan_verified with 403
  const res3 = createMockRes();
  let nextCalled3 = false;
  requireRole('admin')({ user: { id: 'u3', role: 'artisan_verified' } }, res3, () => {
    nextCalled3 = true;
  });
  assert.equal(nextCalled3, false);
  assert.equal(res3.statusCode, 403);
});
