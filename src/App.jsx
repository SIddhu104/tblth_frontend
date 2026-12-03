import React, { useEffect, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import SiteLayout from "./components/SiteLayout.jsx";
import GlobalLoadingBar from "./components/GlobalLoadingBar.jsx";
import RequireLogin from "./components/RequireLogin.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx"));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx"));
const VideosPage = lazy(() => import("./pages/VideosPage.jsx"));
const LecturesPage = lazy(() => import("./pages/LecturesPage.jsx"));
const LectureDetailPage = lazy(() => import("./pages/LectureDetailPage.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const LegalPage = lazy(() => import("./pages/LegalPage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage.jsx"));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage.jsx"));

function RouteLoadingFallback() {
  return <div className="route-loading-fallback" role="status" aria-live="polite"><span className="route-loading-spinner"/><span>Loading page…</span></div>;
}
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (pathname === "/dashboard" && hash === "#membership-plans") return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);
  return null;
}
function Transition({ children }) {
  return (
    <motion.div
      className="route-transition"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22 }}
    >
      {children}
    </motion.div>
  );
}
export default function App() {
  const location = useLocation();
  const authPaths = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
  ];
  const legalPaths = [
    "/terms",
    "/privacy-policy",
    "/refund-policy",
    "/risk-disclaimer",
  ];
  return (
    <>
      <GlobalLoadingBar />
      <ScrollToTop />
      <Suspense fallback={<RouteLoadingFallback />}>
      <AnimatePresence mode="wait" initial={false}>
        <ErrorBoundary>
        <Routes location={location} key={location.pathname}>
          <Route element={<SiteLayout />}>
            <Route
              path="/"
              element={
                <Transition>
                  <HomePage />
                </Transition>
              }
            />
            <Route
              path="/lectures"
              element={
                <Transition>
                  <RequireLogin>
                    <LecturesPage />
                  </RequireLogin>
                </Transition>
              }
            />
            <Route
              path="/lectures/:slug"
              element={
                <Transition>
                  <RequireLogin>
                    <LectureDetailPage />
                  </RequireLogin>
                </Transition>
              }
            />
            <Route
              path="/courses/:slug"
              element={
                <Transition>
                  <RequireLogin>
                    <CourseDetailPage />
                  </RequireLogin>
                </Transition>
              }
            />
            <Route
              path="/videos"
              element={
                <Transition>
                  <RequireLogin>
                    <VideosPage />
                  </RequireLogin>
                </Transition>
              }
            />
            <Route
              path="/contact"
              element={
                <Transition>
                  <ContactPage />
                </Transition>
              }
            />
            <Route
              path="/checkout/:planId"
              element={
                <Transition>
                  <CheckoutPage />
                </Transition>
              }
            />
            {legalPaths.map((p) => (
              <Route
                key={p}
                path={p}
                element={
                  <Transition>
                    <LegalPage />
                  </Transition>
                }
              />
            ))}
          </Route>
          {authPaths.map((p) => (
            <Route
              key={p}
              path={p}
              element={
                <Transition>
                  <AuthPage
                    mode={
                      {
                        "/login": "login",
                        "/signup": "signup",
                        "/forgot-password": "forgot",
                        "/reset-password": "reset",
                        "/verify-email": "verify",
                      }[p]
                    }
                  />
                </Transition>
              }
            />
          ))}
          <Route
            path="/dashboard"
            element={
              <Transition>
                <DashboardPage />
              </Transition>
            }
          />
          <Route
            path="/about"
            element={
              <Transition>
                <AboutPage />
              </Transition>
            }
          />
          <Route
            path="/admin/*"
            element={
              <Transition>
                <AdminPage />
              </Transition>
            }
          />
          <Route path="*" element={<SiteLayout />} />
        </Routes>
      </ErrorBoundary>
      </AnimatePresence>
      </Suspense>
    </>
  );
}
