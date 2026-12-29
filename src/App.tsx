import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Toaster } from 'sonner';
import { AppProvider, useApp } from '@/contexts/AppContext';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CommandPalette } from '@/components/CommandPalette';
import { FeedbackWidget } from '@/components/FeedbackWidget';
import { LegalAcceptanceGate } from '@/components/LegalConsent';
import { HomePage } from '@/pages/HomePage';

// Route-level code splitting for faster initial load
const PricingPage = lazy(() => import('@/pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const CheckoutStatusPage = lazy(() => import('@/pages/CheckoutPage').then((m) => ({ default: m.CheckoutStatusPage })));
const CoursesPage = lazy(() => import('@/pages/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const CourseDetailPage = lazy(() => import('@/pages/CoursesPage').then((m) => ({ default: m.CourseDetailPage })));
const CertificatesPage = lazy(() => import('@/pages/CertificatePages').then((m) => ({ default: m.CertificatesPage })));
const VerifyCertificatePage = lazy(() => import('@/pages/CertificatePages').then((m) => ({ default: m.VerifyCertificatePage })));
const ProductsIndexPage = lazy(() => import('@/pages/ProductsPage').then((m) => ({ default: m.ProductsIndexPage })));
const ProductDetailPage = lazy(() => import('@/pages/ProductsPage').then((m) => ({ default: m.ProductDetailPage })));
const AboutPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.AboutPage })));
const BrandPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.BrandPage })));
const ContactPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.ContactPage })));
const DocsPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.DocsPage })));
const LegalPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.NotFoundPage })));
const ResearchPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.ResearchPage })));
const StatusPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.StatusPage })));
const SupportPage = lazy(() => import('@/pages/TrustPages').then((m) => ({ default: m.SupportPage })));
const BlogPage = lazy(() => import('@/pages/ContentPages').then((m) => ({ default: m.BlogPage })));
const ChangelogPage = lazy(() => import('@/pages/ContentPages').then((m) => ({ default: m.ChangelogPage })));
const CareersPage = lazy(() => import('@/pages/ContentPages').then((m) => ({ default: m.CareersPage })));
const SecurityPage = lazy(() => import('@/pages/ContentPages').then((m) => ({ default: m.SecurityPage })));
const LoginPage = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.SignupPage })));
const ResetPasswordPage = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyPage = lazy(() => import('@/pages/AuthPages').then((m) => ({ default: m.VerifyPage })));
const PublicOrgPage = lazy(() => import('@/pages/PublicProfilePage').then((m) => ({ default: m.PublicOrgPage })));
const PublicProfilePage = lazy(() => import('@/pages/PublicProfilePage').then((m) => ({ default: m.PublicProfilePage })));
const DashboardOverviewPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardOverviewPage })));
const DashboardPreferencesPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardPreferencesPage })));
const DashboardProfilePage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardProfilePage })));
const DashboardSecurityPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardSecurityPage })));
const DashboardDeveloperPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardDeveloperPage })));
const DashboardBillingPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardBillingPage })));
const DashboardTeamPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardTeamPage })));
const DashboardSupportPage = lazy(() => import('@/pages/DashboardPages').then((m) => ({ default: m.DashboardSupportPage })));

function RouteFallback() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center bg-white">
      <LatticeLoader label="Loading…" showTimer={false} color="#09090B" />
    </div>
  );
}

function HashScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white pt-12">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
      <FeedbackWidget />
    </div>
  );
}

function RequireAuth() {
  const { isAuthenticated, authLoading } = useApp();
  const location = useLocation();
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA]">
        <LatticeLoader label="Checking session…" showTimer={false} color="#2563EB" />
      </div>
    );
  }
  return isAuthenticated ? (
    <LegalAcceptanceGate>
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    </LegalAcceptanceGate>
  ) : (
    <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  );
}

function AppRoutes() {
  const { reducedMotion } = useApp();
  const location = useLocation();
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <SmoothScrollProvider>
        <HashScrollManager />
        <CommandPalette />
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            <Routes location={location}>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsIndexPage />} />
                <Route path="/products/:slug" element={<ProductDetailPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/checkout" element={<LegalAcceptanceGate><CheckoutPage /></LegalAcceptanceGate>} />
                <Route path="/checkout/status" element={<CheckoutStatusPage />} />
                <Route path="/research" element={<ResearchPage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/courses/:slug" element={<CourseDetailPage />} />
                <Route path="/certificates" element={<LegalAcceptanceGate><CertificatesPage /></LegalAcceptanceGate>} />
                <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
                <Route path="/verify-certificate/:code" element={<VerifyCertificatePage />} />
                <Route path="/docs" element={<DocsPage />} />
                <Route path="/status" element={<StatusPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/brand" element={<BrandPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/security" element={<SecurityPage />} />
                <Route path="/changelog" element={<ChangelogPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/legal/:doc" element={<LegalPage />} />
                <Route path="/u/:handle" element={<PublicProfilePage />} />
                <Route path="/org/:slug" element={<PublicOrgPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/verifypage" element={<VerifyPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
              <Route element={<RequireAuth />}>
                <Route path="/dashboard" element={<DashboardOverviewPage />} />
                <Route path="/dashboard/preferences" element={<DashboardPreferencesPage />} />
                <Route path="/dashboard/profile" element={<DashboardProfilePage />} />
                <Route path="/dashboard/security" element={<DashboardSecurityPage />} />
                <Route path="/dashboard/developer" element={<DashboardDeveloperPage />} />
                <Route path="/dashboard/billing" element={<DashboardBillingPage />} />
                <Route path="/dashboard/team" element={<DashboardTeamPage />} />
                <Route path="/dashboard/support" element={<DashboardSupportPage />} />
              </Route>
            </Routes>
          </motion.div>
        </AnimatePresence>
        <Toaster position="bottom-right" />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider><AppRoutes /></AppProvider>
    </BrowserRouter>
  );
}
