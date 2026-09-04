import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { PublicLayout, ScrollToTop } from '@/components/layout/PublicLayout';
import { PageLoader } from '@/components/ui/Feedback';
import { RequireAdmin, RequireAuth } from '@/components/RequireRole';

const Home = lazy(() => import('@/pages/Home'));
const Shop = lazy(() => import('@/pages/Shop'));
const ProductDetail = lazy(() => import('@/pages/ProductDetail'));
const Portfolio = lazy(() => import('@/pages/Portfolio'));
const CustomDesign = lazy(() => import('@/pages/CustomDesign'));
const Contact = lazy(() => import('@/pages/Contact'));
const TrackOrder = lazy(() => import('@/pages/TrackOrder'));
const AuthPage = lazy(() => import('@/pages/Auth'));
const Account = lazy(() => import('@/pages/account/Account'));
const OrderTrackPage = lazy(() => import('@/pages/account/OrderTrack'));
const RequestTrackPage = lazy(() => import('@/pages/account/RequestTrack'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminOverview = lazy(() => import('@/pages/admin/Overview'));
const AdminOrders = lazy(() => import('@/pages/admin/Orders'));
const AdminOrderDetail = lazy(() => import('@/pages/admin/OrderDetail'));
const AdminProducts = lazy(() => import('@/pages/admin/Products'));
const AdminProductForm = lazy(() => import('@/pages/admin/ProductForm'));
const AdminCategories = lazy(() => import('@/pages/admin/Categories'));
const AdminPortfolio = lazy(() => import('@/pages/admin/Portfolio'));
const AdminPortfolioForm = lazy(() => import('@/pages/admin/PortfolioForm'));
const AdminRequests = lazy(() => import('@/pages/admin/Requests'));
const AdminRequestDetail = lazy(() => import('@/pages/admin/RequestDetail'));
const AdminSettings = lazy(() => import('@/pages/admin/Settings'));
const AdminNotifications = lazy(() => import('@/pages/admin/Notifications'));

function SuspensePage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}

export default function App() {
  const location = useLocation();
  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route
            element={
              <PublicLayout>
                <SuspensePage />
              </PublicLayout>
            }
          >
            <Route index element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:slug" element={<ProductDetail />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/custom" element={<CustomDesign />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/track" element={<TrackOrder />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
            <Route path="/account/orders/:number" element={<RequireAuth><OrderTrackPage /></RequireAuth>} />
            <Route path="/account/requests/:number" element={<RequireAuth><RequestTrackPage /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<AdminOverview />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
            <Route path="requests" element={<AdminRequests />} />
            <Route path="requests/:id" element={<AdminRequestDetail />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/:id/edit" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="portfolio" element={<AdminPortfolio />} />
            <Route path="portfolio/new" element={<AdminPortfolioForm />} />
            <Route path="portfolio/:id/edit" element={<AdminPortfolioForm />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="notifications" element={<AdminNotifications />} />
          </Route>
        </Routes>
      </AnimatePresence>
    </>
  );
}
