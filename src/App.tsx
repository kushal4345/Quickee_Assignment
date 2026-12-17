import { MotionConfig } from 'framer-motion';
import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ToastViewport } from './components/ui/ToastViewport';

const Listing = lazy(() => import('./pages/Listing'));
const Bag = lazy(() => import('./pages/Bag'));
const Coupons = lazy(() => import('./pages/Coupons'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Success = lazy(() => import('./pages/Success'));

function AppShell() {
  const { pathname } = useLocation();
  const isCalm = pathname.startsWith('/checkout');

  return (
    <div className={isCalm ? 'calm-backdrop' : 'editorial-backdrop'} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="app-main">
        <Suspense
          fallback={
            <div className="mono" style={{ padding: '48px 0', textAlign: 'center' }}>
              LOADING TELEMETRY...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Listing />} />
            <Route path="/bag" element={<Bag />} />
            <Route path="/coupons" element={<Coupons />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/success" element={<Success />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <ToastViewport />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}
