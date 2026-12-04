# ARTLOOM – Traditional Artisans & Handicrafts Marketplace

> **Tagline:** *Where Tradition Meets Creativity.*  
> **Academic Context:** VTU Community-Based Project (CBP) — Full-Stack MERN Web Application

ARTLOOM is a community-based digital marketplace connecting rural and local Indian artisans with customers who value authentic handmade crafts. It provides direct artisan discovery, multilingual browsing (English, ಕನ್ನಡ, हिंदी), role-based dashboards (Customer, Artisan, Admin), MongoDB persistence, and a safe academic demo checkout workflow.

---

## 1. VTU CBP Academic Documentation

### 1.1 Problem Identification & Community Problem
Traditional Indian craftspeople—such as Madhubani painters, Warli artists, Jaipur blue pottery makers, Channapatna lacquerware artisans, and Assam bamboo weavers—possess generational artistic skill yet face severe market barriers:
- Heavy dependence on intermediaries/middlemen reduces artisan profit margins.
- Limited digital visibility outside local melas and exhibitions.
- Language barriers and lack of technical tools prevent rural makers from managing online stores.
- Younger generations leave traditional crafts due to unstable income, risking cultural heritage loss.

### 1.2 Proposed Solution
ARTLOOM provides a unified, accessible web platform where:
- **Artisans** register, gain admin verification, manage their craft catalog & stock, respond to enquiries, and track customer orders.
- **Customers** discover crafts by category/region, switch interface languages (English, Kannada, Hindi), manage wishlists and MongoDB-backed shopping carts, place demo orders, and post reviews.
- **Administrators** moderate artisan onboarding, curate craft categories, monitor orders, and oversee platform health.

### 1.3 Project Objectives
1. Empower local and rural Indian artisans with a direct-to-customer digital storefront.
2. Promote and preserve traditional Indian arts (`Madhubani`, `Warli`, `Pattachitra`, `Blue Pottery`, `Handwoven Textiles`, `Wooden Handicrafts`, `Dhokra Jewellery`, `Bamboo Crafts`, `Terracotta Art`).
3. Offer affordable access to genuine handmade crafts without middleman markups.
4. Support multilingual accessibility (English & Kannada, with extensible Hindi and regional dictionary architecture).
5. Implement secure role-based authentication (`bcrypt` + `JWT`) and complete MongoDB CRUD operations.

### 1.4 Requirement Analysis
- **Functional Requirements:** User registration/login with role selection, JWT RBAC (`customer`, `artisan`, `admin`), product search/category filtering/sorting, artisan directory, MongoDB cart & wishlist, product reviews, customer-to-artisan enquiries, validated Contact Us form, demo order checkout, and full CRUD dashboards.
- **Non-Functional Requirements:** Responsive mobile/tablet/desktop UI, password hashing (`bcrypt` cost 12), API rate limiting, CORS configuration, clean error/loading feedback, and cloud-ready deployment (Vercel + Render + MongoDB Atlas).

### 1.5 System Architecture
```
[ React + Vite + Tailwind Client (Vercel) ]
                  │  HTTPS / REST JSON + Bearer JWT
                  ▼
[ Express.js + Node.js REST API (Render) ]
                  │  Mongoose ODM
                  ▼
[ MongoDB Atlas Cloud Database ]  (+ Optional Cloudinary / Local Uploads)
```

### 1.6 Database Design (MongoDB Collections & Relationships)
1. **Users (`users`)**: `name`, `email`, `phone`, `passwordHash`, `role` (`customer` | `artisan` | `admin`), `artisanStatus`, `location`, `craftType`, `bio`.
2. **Artisans (`artisans`)**: `userId` (`ObjectId -> User`), `craftSpecialisation`, `region`, `state`, `experienceYears`, `bio`, `languages`, `status`.
3. **Categories (`categories`)**: `name`, `slug`, `description`, `icon`, `regionHighlight`, `isActive`.
4. **Products (`products`)**: `name`, `description`, `price`, `category`, `categoryId` (`ObjectId -> Category`), `images`, `artisanId` (`ObjectId -> User`), `artisanProfileId` (`ObjectId -> Artisan`), `location`, `stock`, `featured`, `averageRating`, `reviewCount`, `isDemo`.
5. **Cart (`carts`)**: `userId` (`ObjectId -> User`), `items: [{ productId -> Product, quantity }]`.
6. **Wishlist (`wishlists`)**: `userId` (`ObjectId -> User`), `productIds: [ObjectId -> Product]`.
7. **Orders (`orders`)**: `customerId` (`ObjectId -> User`), `items: [{ productId, artisanId, name, price, quantity, image }]`, `totalAmount`, `shippingAddress`, `paymentMode`, `orderStatus`.
8. **Reviews (`reviews`)**: `productId` (`ObjectId -> Product`), `userId` (`ObjectId -> User`), `rating` (1–5), `comment`.
9. **Enquiries (`enquiries`)** & **ContactMessages (`contactmessages`)**: Product enquiries and public Contact Us messages.

### 1.7 Software Testing & Expected Outcomes
- Automated integration test suite (`server/tests/api.test.js`) running against an isolated MongoDB instance verifies registration, `bcrypt` password login, RBAC enforcement, category/product CRUD, cart persistence, wishlist toggling, demo order placement & stock deduction, reviews, enquiries, contact validation, and admin moderation.
- **Community Impact:** Increases artisan visibility, sustains rural craftsmanship, and educates consumers on cultural heritage.
- **Future Enhancements:** Additional regional Indian languages (Tamil, Telugu, Marathi), live UPI/Razorpay payment gateway integration, artisan voice-assisted listing upload, and shipment tracking webhooks.

---

## 2. Folder Structure

```
ARtloom/
├── client/                     # React + Vite + Tailwind CSS frontend
│   ├── public/
│   │   ├── favicon.svg         # Circular ARTLOOM emblem
│   │   └── images/             # Curated craft photography & SVG placeholder
│   ├── src/
│   │   ├── components/         # ArtloomLogo, Navbar, Footer, ProductCard, CartSidebar, ProtectedRoute
│   │   ├── context/            # AuthContext, CartContext (MongoDB), WishlistContext, LangContext
│   │   ├── pages/              # Home, Explore, ProductDetail, Artisans, ArtisanDetail, About, Contact,
│   │   │                       # Checkout, Login, Register, Customer/Artisan/Admin Dashboards
│   │   ├── services/api.js     # Axios client with JWT interceptor
│   │   ├── i18n.js             # English, Kannada & Hindi translations
│   │   └── App.jsx
│   ├── .env.example
│   ├── vercel.json             # SPA rewrite config for Vercel
│   └── package.json
├── server/                     # Node.js + Express + Mongoose backend
│   ├── config/                 # db.js, cloudinary.js
│   ├── controllers/            # auth, artisan, category, product, cart, order, review, enquiry, contact, admin
│   ├── middleware/             # auth.js (JWT + RBAC), upload.js (Multer)
│   ├── models/                 # User, Artisan, Category, Product, Cart, Wishlist, Order, Review, Enquiry, ContactMessage
│   ├── routes/                 # REST API route modules
│   ├── tests/api.test.js       # End-to-end API + MongoDB integration test suite
│   ├── seed.js                 # Database seeder (demonstration crafts & users)
│   ├── server.js               # Express entry point
│   ├── .env.example
│   └── package.json
├── render.yaml                 # Render deployment blueprint
├── .gitignore
└── README.md
```

---

## 3. REST API Documentation

| Resource | Endpoint | Access | Description |
| --- | --- | --- | --- |
| Health | `GET /api/health` | Public | API status check |
| Auth | `POST /api/auth/register` | Public | Register Customer or Artisan |
| Auth | `POST /api/auth/login` | Public | Login & receive JWT |
| Auth | `GET /api/auth/me` | Protected | Current user profile |
| Auth | `PUT /api/auth/profile` | Protected | Update profile |
| Categories | `GET /api/categories` | Public | List craft categories |
| Categories | `POST / PUT / DELETE /api/categories/:id` | Admin | Manage categories |
| Products | `GET /api/products` | Public | Search, filter, sort & paginate |
| Products | `GET /api/products/:id` | Public | Single product details |
| Products | `POST / PUT / DELETE /api/products/:id` | Artisan/Admin | Create, edit & delete crafts |
| Artisans | `GET /api/artisans` & `GET /api/artisans/:id` | Public | Artisan directory & profile |
| Artisans | `PUT /api/artisans/profile` | Artisan | Update artisan details |
| Cart | `GET / POST / PUT / DELETE /api/cart` | Customer | Persistent MongoDB cart |
| Wishlist | `GET /api/wishlist`, `POST /api/wishlist/toggle` | Customer | Persistent wishlist |
| Orders | `POST /api/orders` | Customer | Place demo order & update stock |
| Orders | `GET /api/orders/my-orders`, `PUT /api/orders/:id/cancel` | Customer | Order history & cancel pending |
| Orders | `GET /api/orders/artisan-orders`, `PUT /api/orders/:id/artisan-status` | Artisan | Manage incoming craft orders |
| Reviews | `GET /api/reviews/product/:productId`, `POST /api/reviews` | Public/Customer | Ratings & reviews |
| Enquiries | `POST /api/enquiries`, `GET /api/enquiries/my-enquiries` | Authenticated | Customer-artisan messages |
| Contact | `POST /api/contact` | Public | Validated Contact Us form |
| Admin | `GET /api/admin/dashboard`, `/users`, `/artisans`, `/orders`, `/products` | Admin | Full platform moderation |

---

## 4. Local Setup & Running Instructions

### Step 1: Configure MongoDB Atlas & Environment Variables
1. Create a free MongoDB Atlas cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas), create a database user, and copy the connection URI.
2. Create `server/.env` from `server/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/artloom?retryWrites=true&w=majority
   JWT_SECRET=your_long_random_jwt_secret
   CLIENT_URL=http://localhost:5173
   ADMIN_NAME=ARTLOOM Administrator
   ADMIN_EMAIL=admin@artloom.com
   ADMIN_PASSWORD=Admin@123
   ```
3. (Optional) Create `client/.env` from `client/.env.example`:
   ```env
   VITE_API_URL=/api
   ```

### Step 2: Install Dependencies & Seed Database
```bash
# Backend
cd server
npm install
npm run seed
npm run dev

# Frontend (in a new terminal)
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Step 3: Run Automated Tests
```bash
cd server
npm test
```

---

## 5. Seeded Demo Accounts

> **Note:** Sample products and artisan profiles are clearly marked as demonstration data for academic presentation.

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@artloom.com` | `Admin@123` |
| **Artisan (Blue Pottery)** | `ramesh@artloom.com` | `Artisan@123` |
| **Customer** | `customer@artloom.com` | `Customer@123` |

---

## 6. Deployment Guide (Free Tier)

### Backend on Render
1. Push this repository to GitHub.
2. On [Render](https://render.com), create a **New Web Service** connected to your GitHub repo.
3. Set **Root Directory** to `server`, **Build Command** to `npm install`, **Start Command** to `npm start`.
4. Add Environment Variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `NODE_ENV=production`.
5. Deploy and copy your Render URL (e.g., `https://artloom-api.onrender.com`).

### Frontend on Vercel
1. On [Vercel](https://vercel.com), import the same GitHub repo.
2. Set **Root Directory** to `client`, Framework Preset to **Vite**.
3. Add Environment Variable: `VITE_API_URL=https://artloom-api.onrender.com/api`.
4. Deploy. `client/vercel.json` automatically handles React Router client-side routes.
