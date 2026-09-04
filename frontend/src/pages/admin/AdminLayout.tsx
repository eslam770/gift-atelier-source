import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Boxes,
  ClipboardList,
  ExternalLink,
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings as SettingsIcon,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/layout/Logo';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { timeAgo } from '@/lib/format';

const navItems = [
  { to: '/admin', label: 'نظرة عامة', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'الطلبات', icon: Package },
  { to: '/admin/requests', label: 'الطلبات المخصصة', icon: ClipboardList },
  { to: '/admin/products', label: 'المنتجات', icon: Boxes },
  { to: '/admin/categories', label: 'التصنيفات', icon: FolderTree },
  { to: '/admin/portfolio', label: 'الأعمال', icon: ImageIcon },
  { to: '/admin/settings', label: 'الإعدادات', icon: SettingsIcon },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const notifQuery = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: () => api<{ notifications: Array<{ id: number; title: string; message: string | null; is_read: number; created_at: string; link: string | null }>; unread: number }>('/admin/notifications').then((r) => r),
    refetchInterval: 30000,
  });

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  const SidebarContent = (
    <>
      <div className="flex items-center justify-between px-5 py-5">
        <Logo />
        <button className="rounded-lg p-1.5 text-muted hover:bg-cream-100 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="إغلاق">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-brand-700 text-cream-50 shadow-soft' : 'text-muted hover:bg-cream-100 hover:text-brand-900'
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-line px-3 py-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-cream-100 hover:text-brand-900">
          <ExternalLink className="h-5 w-5" />
          عرض المتجر
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" />
          تسجيل الخروج
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#f4f5f2]">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 right-0 z-40 hidden w-64 flex-col border-l border-line bg-white lg:flex">
        {SidebarContent}
      </aside>

      {/* Sidebar mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-brand-900/40 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-72 flex-col bg-white shadow-2xl lg:hidden"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 lg:mr-64">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/85 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-muted hover:bg-cream-100 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="القائمة">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-brand-900 sm:text-xl">لوحة التحكم</h1>
              <p className="hidden text-xs text-muted sm:block">إدارة المتجر والطلبات والمناسبات</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative rounded-full p-2.5 text-muted hover:bg-cream-100"
                aria-label="الإشعارات"
              >
                <Bell className="h-5 w-5" />
                {(notifQuery.data?.unread || 0) > 0 && (
                  <span className="absolute top-1 left-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {notifQuery.data!.unread}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute left-0 top-full z-50 mt-2 w-80 max-w-[85vw] overflow-hidden rounded-2xl border border-line bg-white shadow-card"
                  >
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                      <p className="text-sm font-bold text-brand-900">الإشعارات</p>
                      <Link to="/admin/notifications" className="text-xs font-semibold text-gold-600 hover:text-gold-500">
                        عرض الكل
                      </Link>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {(notifQuery.data?.notifications || []).slice(0, 8).map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || '/admin/notifications'}
                          className={`block border-b border-line/50 px-4 py-3 transition-colors hover:bg-cream-50 ${n.is_read ? '' : 'bg-gold-50/60'}`}
                        >
                          <p className="text-sm font-semibold text-brand-900">{n.title}</p>
                          {n.message && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.message}</p>}
                          <p className="mt-1 text-[11px] text-muted/70">{timeAgo(n.created_at)}</p>
                        </Link>
                      ))}
                      {(notifQuery.data?.notifications || []).length === 0 && (
                        <p className="px-4 py-8 text-center text-sm text-muted">لا توجد إشعارات</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
