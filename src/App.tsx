import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Toaster } from 'sonner';
import { AppProvider, useApp } from '@/contexts/AppContext';
import LatticeLoader from '@/components/reactbits/LatticeLoader';
import { SmoothScrollProvider } from '@/components/SmoothScrollProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CommandPalette } from '@/components/CommandPalette';
import { HomePage } from '@/pages/HomePage';
import { PricingPage } from '@/pages/PricingPage';
import { CheckoutPage, CheckoutStatusPage } from '@/pages/CheckoutPage';
import { CoursesPage, CourseDetailPage } from '@/pages/CoursesPage';
import { CertificatesPage, VerifyCertificatePage } from '@/pages/CertificatePages';
import { ProductsIndexPage, ProductDetailPage } from '@/pages/ProductsPage';
import { AboutPage, BrandPage, ContactPage, DocsPage, LegalPage, NotFoundPage, ResearchPage, SimplePage, StatusPage, SupportPage } from '@/pages/TrustPages';
import { LoginPage, ResetPasswordPage, SignupPage, VerifyPage } from '@/pages/AuthPages';
import { PublicOrgPage, PublicProfilePage } from '@/pages/PublicProfilePage';
import { DashboardBillingPage, DashboardDeveloperPage, DashboardOverviewPage, DashboardPreferencesPage, DashboardProfilePage, DashboardSecurityPage, DashboardSupportPage, DashboardTeamPage } from '@/pages/DashboardPages';

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white pt-12">
      <SiteHeader />
      <main className="flex-1"><Outlet /></main>
      <SiteFooter />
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
    <Outlet />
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
        <CommandPalette />
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <Routes location={location}>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsIndexPage />} />
                <Route path="/products/:slug" element={<ProductDetailPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/checkout/status" element={<CheckoutStatusPage />} />
                <Route path="/research" element={<ResearchPage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/courses/:slug" element={<CourseDetailPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/verify-certificate" element={<VerifyCertificatePage />} />
                <Route path="/verify-certificate/:code" element={<VerifyCertificatePage />} />
                <Route path="/docs" element={<DocsPage />} />
                <Route path="/status" element={<StatusPage />} />
                <Route path="/support" element={<SupportPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/brand" element={<BrandPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/security" element={<SimplePage badge="SECURITY" title="Security & Disclosure" body={['Postgres RLS enforces plan_tier entitlements server-side.', 'API keys are generated with 256-bit entropy and stored strictly as SHA-256 hashes.', 'Report vulnerabilities via /support.']} />} />
                <Route path="/changelog" element={<SimplePage badge="CHANGELOG" title="v2.0.0 — Real React Bits & Vengeance UI Rebuild" body={['Rebuilt the platform directly around the 20 authentic React Bits components and 13 Vengeance UI registry components.', 'Unified BrainCells ID across Cliance, Kestrel-126M, Nexora, and Owl.']} />} />
                <Route path="/blog" element={<SimplePage badge="BLOG" title="Engineering Notes" body={['Why we trained Kestrel-126M from scratch.', 'Enforcing tier entitlements directly inside Postgres RLS.']} />} />
                <Route path="/careers" element={<SimplePage badge="CAREERS" title="Join BrainCells" body={['Remote-first roles in Systems/ML Engineering and Full-Stack TypeScript. Reach out via /contact.']} />} />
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
