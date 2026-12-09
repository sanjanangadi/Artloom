// App.jsx - Main application component with routing & glassmorphism shell
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { LangProvider } from './context/LangContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartSidebar from './components/CartSidebar';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import ProductDetailPage from './pages/ProductDetailPage';
import ArtisansPage from './pages/ArtisansPage';
import ArtisanDetailPage from './pages/ArtisanDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ArtisanDashboard from './pages/ArtisanDashboard';
import ArtisanOnboardingPage from './pages/ArtisanOnboardingPage';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CheckoutPage from './pages/CheckoutPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Router>
      <LangProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <div className="min-h-screen flex flex-col relative overflow-x-hidden text-slate-100">
                {/* Ambient floating glow orbs */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -top-32 -left-32 w-96 h-96 rounded-full bg-orange-500/10 blur-3xl animate-float-orb"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-indigo-500/15 blur-3xl animate-float-orb"
                />

                <Navbar />
                <CartSidebar />
                <main className="flex-1 relative z-10">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/explore" element={<MarketplacePage />} />
                    <Route path="/products/:id" element={<ProductDetailPage />} />
                    <Route path="/artisans" element={<ArtisansPage />} />
                    <Route path="/artisans/:id" element={<ArtisanDetailPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute role="customer">
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/onboarding/artisan"
                      element={
                        <ProtectedRoute roles={['artisan_unverified', 'artisan_verified']}>
                          <ArtisanOnboardingPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/artisan"
                      element={
                        <ProtectedRoute roles={['artisan_unverified', 'artisan_verified']}>
                          <ArtisanDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/customer"
                      element={
                        <ProtectedRoute role="customer">
                          <CustomerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/dashboard/admin"
                      element={
                        <ProtectedRoute role="admin">
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </main>
                <Footer />
              </div>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: 'rgba(11, 18, 46, 0.92)',
                    color: '#F8FAFC',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                    backdropFilter: 'blur(16px)',
                    borderRadius: '14px',
                  },
                  success: { iconTheme: { primary: '#F97316', secondary: '#FFFFFF' } },
                }}
              />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </LangProvider>
    </Router>
  );
}
