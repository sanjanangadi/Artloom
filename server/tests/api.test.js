const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const { seedDatabase } = require('../seed');

let mongod;
let server;
let baseUrl;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await seedDatabase();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

async function apiFetch(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('Health check and seeded public endpoints work', async () => {
  const health = await apiFetch('/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.success, true);

  const cats = await apiFetch('/categories');
  assert.equal(cats.status, 200);
  assert.ok(cats.data.categories.length >= 11);

  const prods = await apiFetch('/products?search=Madhubani');
  assert.equal(prods.status, 200);
  assert.ok(prods.data.products.length >= 1);

  const artisans = await apiFetch('/artisans');
  assert.equal(artisans.status, 200);
  assert.equal(artisans.data.artisans.length, 6);
});

test('Customer registration, login, cart, wishlist, review, and demo order flow', async () => {
  // Register new customer
  const reg = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Kiran Rao',
      email: 'kiran@example.com',
      phone: '9876500001',
      password: 'Password123',
      role: 'customer',
      location: 'Mysuru, Karnataka',
    }),
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);

  // Login with seeded customer
  const login = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'customer@artloom.com', password: 'Customer@123' }),
  });
  assert.equal(login.status, 200);
  const token = login.data.token;
  assert.ok(token);

  // Pick a product
  const prods = await apiFetch('/products?limit=1');
  const product = prods.data.products[0];
  const initialStock = product.stock;

  // Add to MongoDB cart
  const cartAdd = await apiFetch('/cart', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: product._id, quantity: 2 }),
  });
  assert.equal(cartAdd.status, 200);
  assert.equal(cartAdd.data.items.length, 1);
  assert.equal(cartAdd.data.items[0].quantity, 2);

  // Toggle wishlist
  const wish = await apiFetch('/wishlist/toggle', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: product._id }),
  });
  assert.equal(wish.status, 200);

  // Post review
  const review = await apiFetch('/reviews', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ productId: product._id, rating: 5, comment: 'Beautiful authentic handmade piece!' }),
  });
  assert.equal(review.status, 201);

  // Place demo order
  const order = await apiFetch('/orders', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      items: [{ productId: product._id, quantity: 1 }],
      shippingAddress: {
        fullName: 'Priya Sharma',
        phone: '9876543299',
        street: '12 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
      },
    }),
  });
  assert.equal(order.status, 201);
  assert.equal(order.data.order.items[0].name, product.name);

  // Verify stock decremented and cart cleared
  const updatedProd = await apiFetch(`/products/${product._id}`);
  assert.equal(updatedProd.data.product.stock, initialStock - 1);

  const cartAfter = await apiFetch('/cart', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(cartAfter.data.items.length, 0);
});

test('Artisan & Admin workflows: onboarding verification, product CRUD, category CRUD, contact form', async () => {
  // Register pending artisan (starts as artisan_unverified)
  const artReg = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Meena Devi',
      email: 'meena@example.com',
      phone: '9876500002',
      password: 'Password123',
      role: 'artisan_unverified',
      location: 'Palghar, Maharashtra',
      craftType: 'Warli Art',
    }),
  });
  assert.equal(artReg.status, 201);
  assert.equal(artReg.data.user.role, 'artisan_unverified');
  const artisanId = artReg.data.user.id;
  const pendingToken = artReg.data.token;

  // Unverified artisan receives 403 Forbidden on product creation
  const blockedProd = await apiFetch('/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${pendingToken}` },
    body: JSON.stringify({
      name: 'Warli Art Frame',
      description: 'Traditional hand-painted Warli tribal canvas.',
      price: 1500,
      category: 'Warli Art',
    }),
  });
  assert.equal(blockedProd.status, 403);

  // Step B: Aadhaar Sandbox Verification with Verhoeff Checksum
  const badAadhaar = await apiFetch('/send-aadhaar-otp', {
    method: 'POST',
    headers: { Authorization: `Bearer ${pendingToken}` },
    body: JSON.stringify({ aadhaarNumber: '234567891230', consent: true }),
  });
  assert.equal(badAadhaar.status, 400);

  const verifyAadhaar = await apiFetch('/verify-aadhaar-otp', {
    method: 'POST',
    headers: { Authorization: `Bearer ${pendingToken}` },
    body: JSON.stringify({ aadhaarNumber: '234567891234', consent: true, otp: '123456' }),
  });
  assert.equal(verifyAadhaar.status, 200);
  assert.equal(verifyAadhaar.data.isAadhaarVerified, true);
  assert.equal(verifyAadhaar.data.aadhaarLast4, '1234');

  // Step C: Craft Proof Submission
  const craftProof = await apiFetch('/artisan/craft-proof', {
    method: 'POST',
    headers: { Authorization: `Bearer ${pendingToken}` },
    body: JSON.stringify({
      craftProofUrl: '/images/painting-madhubani.jpg',
      craftProofType: 'Pehchan Card',
    }),
  });
  assert.equal(craftProof.status, 200);

  // Admin login, inspect pending-artisans, and verify artisan
  const adminLogin = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@artloom.com', password: 'Admin@123' }),
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const pendingList = await apiFetch('/admin/pending-artisans', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(pendingList.status, 200);
  assert.ok(pendingList.data.artisans.some((a) => String(a._id) === String(artisanId)));

  const approve = await apiFetch(`/admin/verify-artisan/${artisanId}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ action: 'APPROVE' }),
  });
  assert.equal(approve.status, 200);
  assert.equal(approve.data.artisan.role, 'artisan_verified');

  // Seeded approved artisan creates, updates, and deletes product
  const artLogin = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'ramesh@artloom.com', password: 'Artisan@123' }),
  });
  assert.equal(artLogin.status, 200);
  const artToken = artLogin.data.token;

  const created = await apiFetch('/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${artToken}` },
    body: JSON.stringify({
      name: 'Test Blue Pottery Lamp',
      description: 'Handmade ceramic table lamp from Jaipur.',
      price: 2200,
      category: 'Blue Pottery',
      stock: 5,
      location: 'Jaipur, Rajasthan',
    }),
  });
  assert.equal(created.status, 201);
  const prodId = created.data.product._id;

  const updated = await apiFetch(`/products/${prodId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${artToken}` },
    body: JSON.stringify({ price: 2400 }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.product.price, 2400);

  const deleted = await apiFetch(`/products/${prodId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${artToken}` },
  });
  assert.equal(deleted.status, 200);

  // Admin creates and deletes a category
  const catCreate = await apiFetch('/categories', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ name: 'Bidriware Metalwork', icon: '⚱️', regionHighlight: 'Bidar, Karnataka' }),
  });
  assert.equal(catCreate.status, 201);

  const catDelete = await apiFetch(`/categories/${catCreate.data.category._id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(catDelete.status, 200);

  // Public contact form validation & submission
  const badContact = await apiFetch('/contact', {
    method: 'POST',
    body: JSON.stringify({ name: 'A', email: 'bad', subject: 'Hi', message: 'short' }),
  });
  assert.equal(badContact.status, 400);

  const goodContact = await apiFetch('/contact', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Prof. Kumar',
      email: 'kumar@vtu.ac.in',
      subject: 'VTU CBP Review',
      message: 'Great initiative supporting Karnataka and Indian artisans.',
    }),
  });
  assert.equal(goodContact.status, 201);
});
