// seed.js - Populate MongoDB with demonstration data for ARTLOOM
// Run: npm run seed  (from the server/ directory)

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Artisan = require('./models/Artisan');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Review = require('./models/Review');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');
const Enquiry = require('./models/Enquiry');
const ContactMessage = require('./models/ContactMessage');

async function seedDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Artisan.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Review.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Enquiry.deleteMany({}),
    ContactMessage.deleteMany({}),
  ]);

  // ── 1. Seed Traditional Indian Craft Categories ────────────────────────────
  const categoriesData = [
    { name: 'Madhubani Paintings', icon: '🎨', regionHighlight: 'Mithila, Bihar', description: 'Intricate natural-dye paintings depicting folklore and mythology.' },
    { name: 'Warli Art', icon: '🖌️', regionHighlight: 'Palghar, Maharashtra', description: 'Tribal white-pigment geometric wall and canvas art.' },
    { name: 'Pattachitra', icon: '📜', regionHighlight: 'Raghurajpur, Odisha', description: 'Classical cloth-based scroll paintings with fine brushwork.' },
    { name: 'Blue Pottery', icon: '🏺', regionHighlight: 'Jaipur, Rajasthan', description: 'Turquoise and cobalt glazed quartzware ceramics.' },
    { name: 'Handmade Pottery', icon: '🫖', regionHighlight: 'Pan-India', description: 'Wheel-thrown functional and decorative clay vessels.' },
    { name: 'Traditional Textiles', icon: '🧵', regionHighlight: 'Kanchipuram & Gujarat', description: 'Hand-block printed, embroidered, and zari-woven heritage fabrics.' },
    { name: 'Handwoven Products', icon: '🧶', regionHighlight: 'Varanasi & Ilkal', description: 'Artisan handloom sarees, dupattas, and home linens.' },
    { name: 'Wooden Handicrafts', icon: '🪵', regionHighlight: 'Channapatna & Mysore', description: 'Lacquerware toys, rosewood carvings, and turned wood decor.' },
    { name: 'Jewellery', icon: '💍', regionHighlight: 'Bastar & South India', description: 'Dhokra lost-wax brass and traditional temple ornaments.' },
    { name: 'Bamboo Crafts', icon: '🎋', regionHighlight: 'Assam & Tripura', description: 'Eco-friendly handwoven bamboo baskets, chimes, and decor.' },
    { name: 'Terracotta Art', icon: '🪴', regionHighlight: 'Bankura & Molela', description: 'Kiln-fired earthy clay figurines, planters, and wall plaques.' },
  ];

  const categories = await Category.insertMany(
    categoriesData.map((c) => ({
      ...c,
      slug: c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }))
  );
  const categoryMap = new Map(categories.map((c) => [c.name, c._id]));

  // ── 2. Seed Admin ──────────────────────────────────────────────────────────
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@artloom.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await User.create({
    name: process.env.ADMIN_NAME || 'ARTLOOM Administrator',
    email: adminEmail,
    phone: '9999999999',
    isPhoneVerified: true,
    passwordHash: adminHash,
    role: 'admin',
    artisanStatus: 'approved',
    location: 'Bengaluru, Karnataka',
  });

  // ── 3. Seed Artisans (Diverse Indian Regions) ──────────────────────────────
  const artisanPassword = await bcrypt.hash('Artisan@123', 12);

  const artisansSeed = [
    {
      name: 'Ramesh Kumhar',
      email: 'ramesh@artloom.com',
      phone: '9876543210',
      location: 'Jaipur, Rajasthan',
      state: 'Rajasthan',
      craftType: 'Blue Pottery',
      experienceYears: 25,
      languages: ['Hindi', 'English'],
      bio: 'Third-generation potter from Jaipur preserving Mughal-inspired cobalt and turquoise quartz pottery using traditional mineral pigments. (Demo Artisan)',
    },
    {
      name: 'Lakshmi Narayanan',
      email: 'lakshmi@artloom.com',
      phone: '9876543211',
      location: 'Kanchipuram, Tamil Nadu',
      state: 'Tamil Nadu',
      craftType: 'Traditional Textiles',
      experienceYears: 18,
      languages: ['Tamil', 'English'],
      bio: 'Master handloom weaver crafting pure mulberry silk sarees and natural-dye textiles with temple borders on pit looms. (Demo Artisan)',
    },
    {
      name: 'Basavaraju Gowda',
      email: 'basavaraju@artloom.com',
      phone: '9876543212',
      location: 'Channapatna, Karnataka',
      state: 'Karnataka',
      craftType: 'Wooden Handicrafts',
      experienceYears: 22,
      languages: ['Kannada', 'English'],
      bio: 'GI-tagged Channapatna lacquerware craftsman creating child-safe wooden toys and Mysore rosewood decor with natural vegetable dyes. (Demo Artisan)',
    },
    {
      name: 'Savitri Baghel',
      email: 'savitri@artloom.com',
      phone: '9876543213',
      location: 'Kondagaon, Chhattisgarh',
      state: 'Chhattisgarh',
      craftType: 'Jewellery',
      experienceYears: 15,
      languages: ['Hindi', 'English'],
      bio: 'Dhokra lost-wax metal casting artist crafting tribal brass jewellery and heirloom figurines rooted in Bastar heritage. (Demo Artisan)',
    },
    {
      name: 'Bharti Jha',
      email: 'bharti@artloom.com',
      phone: '9876543214',
      location: 'Madhubani, Bihar',
      state: 'Bihar',
      craftType: 'Madhubani Paintings',
      experienceYears: 20,
      languages: ['Hindi', 'Maithili', 'English'],
      bio: 'Mithila folk artist painting mythological stories and nature motifs using turmeric, indigo, and handmade paper. (Demo Artisan)',
    },
    {
      name: 'Pradip Kalita',
      email: 'pradip@artloom.com',
      phone: '9876543215',
      location: 'Barpeta, Assam',
      state: 'Assam',
      craftType: 'Bamboo Crafts',
      experienceYears: 14,
      languages: ['Assamese', 'Hindi', 'English'],
      bio: 'Eco-conscious bamboo and cane artisan weaving sustainable kitchenware, baskets, and musical wind chimes from Assam. (Demo Artisan)',
    },
  ];

  const createdArtisans = [];
  for (let i = 0; i < artisansSeed.length; i += 1) {
    const data = artisansSeed[i];
    const user = await User.create({
      name: data.name,
      email: data.email,
      phone: data.phone,
      isPhoneVerified: true,
      passwordHash: artisanPassword,
      role: 'artisan_verified',
      artisanStatus: 'approved',
      location: data.location,
      craftType: data.craftType,
      bio: data.bio,
    });

    const profile = await Artisan.create({
      userId: user._id,
      craftSpecialisation: data.craftType,
      region: data.location,
      state: data.state,
      experienceYears: data.experienceYears,
      bio: data.bio,
      languages: data.languages,
      aadhaarLast4: String(4321 + i),
      aadhaarConsentTimestamp: new Date(),
      isAadhaarVerified: true,
      craftProofUrl: '/images/hero-craft.jpg',
      craftProofType: 'Pehchan Card',
      verificationStatus: 'APPROVED',
      status: 'approved',
      featured: true,
    });

    createdArtisans.push({ user, profile });
  }

  // Seed 1 pending unverified artisan for Admin Verification Queue demo
  const pendingArtisanUser = await User.create({
    name: 'Kaveri Solanki',
    email: 'kaveri@artloom.com',
    phone: '9876543219',
    isPhoneVerified: true,
    passwordHash: artisanPassword,
    role: 'artisan_unverified',
    artisanStatus: 'pending',
    location: 'Bhuj, Gujarat',
    craftType: 'Traditional Textiles',
    bio: 'Kutch hand-block and bandhani textile artisan awaiting final admin verification. (Demo Artisan)',
  });
  await Artisan.create({
    userId: pendingArtisanUser._id,
    craftSpecialisation: 'Traditional Textiles',
    region: 'Bhuj, Gujarat',
    state: 'Gujarat',
    experienceYears: 9,
    bio: pendingArtisanUser.bio,
    aadhaarLast4: '8742',
    aadhaarConsentTimestamp: new Date(),
    isAadhaarVerified: true,
    craftProofUrl: '/images/textile-bagru.jpg',
    craftProofType: 'Pehchan Card',
    verificationStatus: 'PENDING',
    status: 'pending',
  });

  // ── 4. Seed Demo Customers ─────────────────────────────────────────────────
  const customerHash = await bcrypt.hash('Customer@123', 12);
  const customer = await User.create({
    name: 'Priya Sharma',
    email: 'customer@artloom.com',
    phone: '9876543299',
    isPhoneVerified: true,
    passwordHash: customerHash,
    role: 'customer',
    location: 'Bengaluru, Karnataka',
  });

  // ── 5. Seed Realistic Products (Demo Data) ─────────────────────────────────
  const [ramesh, lakshmi, basavaraju, savitri, bharti, pradip] = createdArtisans;

  const productsSeed = [
    {
      name: 'Jaipur Blue Pottery Floral Vase',
      description: 'Handcrafted blue pottery vase featuring traditional Rajasthani floral motifs made with quartz and glass powder. Kiln-fired with vibrant cobalt glaze. (Demo Product)',
      price: 1850,
      category: 'Blue Pottery',
      images: ['/images/pottery-jaipur.jpg'],
      artisan: ramesh,
      location: 'Jaipur, Rajasthan',
      stock: 15,
      featured: true,
    },
    {
      name: 'Bankura Terracotta Planter Trio',
      description: 'Set of 3 wheel-thrown terracotta planters hand-painted in earthy geometric motifs using natural mineral pigments. Ideal for indoor greens. (Demo Product)',
      price: 1200,
      category: 'Terracotta Art',
      images: ['/images/pottery-terracotta.jpg'],
      artisan: ramesh,
      location: 'Jaipur, Rajasthan',
      stock: 20,
      featured: false,
    },
    {
      name: 'Jaipur Blue Pottery Tea Set',
      description: 'Complete hand-painted blue pottery tea set including 1 teapot, 6 cups, and 6 saucers glazed in royal cobalt motifs. (Demo Product)',
      price: 3800,
      category: 'Handmade Pottery',
      images: ['/images/pottery-jaipur.jpg'],
      artisan: ramesh,
      location: 'Jaipur, Rajasthan',
      stock: 10,
      featured: false,
    },
    {
      name: 'Kanchipuram Pure Mulberry Silk Saree',
      description: 'Heirloom Kanchipuram handloom saree featuring temple borders and peacock zari pallu woven over 18 days by master weavers. (Demo Product)',
      price: 18500,
      category: 'Handwoven Products',
      images: ['/images/textile-kanchipuram.jpg'],
      artisan: lakshmi,
      location: 'Kanchipuram, Tamil Nadu',
      stock: 5,
      featured: true,
    },
    {
      name: 'Bagru Natural-Dye Block Print Dupatta',
      description: 'Hand block-printed organic cotton dupatta crafted using carved teakwood blocks and natural indigo and madder root dyes. (Demo Product)',
      price: 950,
      category: 'Traditional Textiles',
      images: ['/images/textile-bagru.jpg'],
      artisan: lakshmi,
      location: 'Kanchipuram, Tamil Nadu',
      stock: 30,
      featured: false,
    },
    {
      name: 'Kutch Ahir Mirror-Work Shoulder Bag',
      description: 'Vibrant Kutch embroidered cotton shoulder bag featuring handstitched mirror work and folk motifs by rural women artisans. (Demo Product)',
      price: 1650,
      category: 'Traditional Textiles',
      images: ['/images/acc-kutch-bag.jpg'],
      artisan: lakshmi,
      location: 'Kanchipuram, Tamil Nadu',
      stock: 14,
      featured: true,
    },
    {
      name: 'Channapatna Lacquerware Heritage Toy Set',
      description: 'GI-tagged set of 6 lathe-turned ivory wood toys coloured with non-toxic vegetable dyes. Safe for children and cherished as decor. (Demo Product)',
      price: 850,
      category: 'Wooden Handicrafts',
      images: ['/images/woodcraft-channapatna.jpg'],
      artisan: basavaraju,
      location: 'Channapatna, Karnataka',
      stock: 25,
      featured: true,
    },
    {
      name: 'Mysore Hand-Carved Rosewood Elephant',
      description: 'Intricately carved Indian rosewood elephant figurine crafted in classic Mysore royal court woodcraft tradition. (Demo Product)',
      price: 3200,
      category: 'Wooden Handicrafts',
      images: ['/images/woodcraft-mysore.jpg'],
      artisan: basavaraju,
      location: 'Mysore, Karnataka',
      stock: 8,
      featured: false,
    },
    {
      name: 'Bidriware Silver-Inlay Decorative Bowl',
      description: 'UNESCO-recognised Bidriware alloy bowl from Karnataka inlaid with delicate pure silver floral patterns on matte black metal. (Demo Product)',
      price: 6500,
      category: 'Wooden Handicrafts',
      images: ['/images/decor-bidriware.jpg'],
      artisan: basavaraju,
      location: 'Bidar, Karnataka',
      stock: 5,
      featured: true,
    },
    {
      name: 'Dhokra Lost-Wax Tribal Brass Necklace',
      description: '4,000-year-old lost-wax cast brass necklace crafted by Bastar tribal artisans with peacock and geometric symbols. (Demo Product)',
      price: 2400,
      category: 'Jewellery',
      images: ['/images/jewellery-dokra.jpg'],
      artisan: savitri,
      location: 'Kondagaon, Chhattisgarh',
      stock: 12,
      featured: true,
    },
    {
      name: 'South Indian Temple Kemp Jewellery Set',
      description: 'Classical temple jewellery set with gold-plated copper and red-green semi-precious kemp stones inspired by Bharatanatyam heritage. (Demo Product)',
      price: 4800,
      category: 'Jewellery',
      images: ['/images/jewellery-temple.jpg'],
      artisan: savitri,
      location: 'Kondagaon, Chhattisgarh',
      stock: 7,
      featured: false,
    },
    {
      name: 'Kolhapuri Vegetable-Tanned Leather Chappal',
      description: 'Hand-stitched Kolhapuri leather footwear crafted with eco-friendly vegetable tanning and braided straps. (Demo Product)',
      price: 1100,
      category: 'Handwoven Products',
      images: ['/images/acc-kolhapuri.jpg'],
      artisan: savitri,
      location: 'Kolhapur, Maharashtra',
      stock: 18,
      featured: false,
    },
    {
      name: 'Madhubani Painting – Krishna Leela',
      description: 'Authentic Mithila painting on handmade cotton paper using natural turmeric, indigo, and soot pigments. Size: 24 x 36 inches. (Demo Product)',
      price: 5500,
      category: 'Madhubani Paintings',
      images: ['/images/painting-madhubani.jpg'],
      artisan: bharti,
      location: 'Madhubani, Bihar',
      stock: 6,
      featured: true,
    },
    {
      name: 'Pattachitra & Mysore Gold-Leaf Ganesha',
      description: 'Traditional classical scroll & gold-leaf painting prepared on natural chalk-gesso canvas with mineral colours. (Demo Product)',
      price: 7200,
      category: 'Pattachitra',
      images: ['/images/painting-mysore.jpg'],
      artisan: bharti,
      location: 'Raghurajpur, Odisha',
      stock: 4,
      featured: false,
    },
    {
      name: 'Warli Tribal Harvest Wall Canvas',
      description: 'Hand-painted Warli tribal canvas featuring rhythmic white rice-paste human & harvest motifs on earthy terracotta-ochre backdrop. (Demo Product)',
      price: 2900,
      category: 'Warli Art',
      images: ['/images/painting-madhubani.jpg'],
      artisan: bharti,
      location: 'Palghar, Maharashtra',
      stock: 9,
      featured: false,
    },
    {
      name: 'Assam Handwoven Bamboo Fruit Basket',
      description: 'Eco-friendly bamboo serving and fruit basket woven in Assam using cured mountain bamboo and traditional Saptari patterns. (Demo Product)',
      price: 650,
      category: 'Bamboo Crafts',
      images: ['/images/bamboo-assam.jpg'],
      artisan: pradip,
      location: 'Barpeta, Assam',
      stock: 40,
      featured: false,
    },
    {
      name: 'Tripura Tuned Bamboo Wind Chime',
      description: 'Melodious hand-tuned bamboo wind chime crafted by Tripuri artisans with natural-dye tribal engravings. (Demo Product)',
      price: 480,
      category: 'Bamboo Crafts',
      images: ['/images/bamboo-tripura.jpg'],
      artisan: pradip,
      location: 'Barpeta, Assam',
      stock: 35,
      featured: false,
    },
  ];

  const products = await Product.insertMany(
    productsSeed.map((p) => ({
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category,
      categoryId: categoryMap.get(p.category) || null,
      images: p.images,
      artisanId: p.artisan.user._id,
      artisanProfileId: p.artisan.profile._id,
      location: p.location,
      stock: p.stock,
      featured: p.featured,
      isDemo: true,
      averageRating: 4.8,
      reviewCount: 1,
    }))
  );

  // ── 6. Seed Sample Reviews ─────────────────────────────────────────────────
  const sampleReviews = products.slice(0, 6).map((prod, idx) => ({
    productId: prod._id,
    userId: customer._id,
    rating: idx % 2 === 0 ? 5 : 4,
    comment: 'Exceptional handmade craftsmanship and authentic finish! Truly proud to support local Indian artisans through Artloom.',
  }));
  await Review.insertMany(sampleReviews);

  // ── 7. Seed Sample Wishlist & Demo Order ───────────────────────────────────
  await Wishlist.create({
    userId: customer._id,
    productIds: [products[0]._id, products[6]._id, products[12]._id],
  });

  await Order.create({
    customerId: customer._id,
    items: [
      {
        productId: products[6]._id,
        artisanId: basavaraju.user._id,
        name: products[6].name,
        price: products[6].price,
        quantity: 2,
        image: products[6].images[0],
      },
    ],
    totalAmount: products[6].price * 2,
    shippingAddress: {
      fullName: customer.name,
      phone: customer.phone,
      street: '42 Indiranagar 100ft Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
    },
    paymentMode: 'Demo Checkout (Academic Demonstration - No Real Payment)',
    orderStatus: 'confirmed',
  });

  return {
    adminEmail,
    adminPassword,
    categoriesCount: categories.length,
    artisansCount: createdArtisans.length,
    productsCount: products.length,
  };
}

if (require.main === module) {
  connectDB()
    .then(async () => {
      console.log('🌱 Seeding ARTLOOM database...\n');
      const summary = await seedDatabase();
      console.log(`✅ Categories: ${summary.categoriesCount}`);
      console.log(`🧑‍🎨 Artisans:   ${summary.artisansCount}`);
      console.log(`🛍️  Products:   ${summary.productsCount}`);
      console.log('\n══════════════════════════════════════════════════');
      console.log('📋 Demo Credentials:');
      console.log(`   Admin:    ${summary.adminEmail} / ${summary.adminPassword}`);
      console.log('   Artisan:  ramesh@artloom.com / Artisan@123');
      console.log('   Customer: customer@artloom.com / Customer@123');
      console.log('══════════════════════════════════════════════════\n');
      await mongoose.connection.close();
    })
    .catch((err) => {
      console.error('❌ Seed error:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
