import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, LogOut, Menu, Search, User as UserIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';
import { Logo } from './Logo';

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/shop', label: 'المتجر' },
  { to: '/shop?category=gifts', label: 'الهدايا', query: true },
  { to: '/shop?category=books', label: 'الكتب', query: true },
  { to: '/portfolio', label: 'أعمالنا' },
  { to: '/contact', label: 'تواصل معنا' },
];

function navClass({ isActive }: { isActive: boolean }) {
  return `relative px-1 py-2 text-sm font-medium transition-colors ${
    isActive ? 'text-brand-900' : 'text-muted hover:text-brand-900'
  }`;
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <header className="sticky top-0 z-50">
      {settings.announcement && (
        <div className="bg-brand-800 text-cream-100">
          <p className="container-x flex items-center justify-center gap-2 py-2 text-center text-xs sm:text-sm font-medium">
            <span className="hidden sm:inline text-gold-400">·</span>
            {settings.announcement}
          </p>
        </div>
      )}
      <div
        className={`transition-all duration-300 ${
          scrolled ? 'bg-cream-50/85 backdrop-blur-xl shadow-soft' : 'bg-cream-50/60 backdrop-blur-md'
        }`}
      >
        <nav className="container-x flex items-center justify-between gap-4 py-3.5" aria-label="القائمة الرئيسية">
          <button
            className="rounded-lg p-2 text-brand-900 hover:bg-cream-200/70 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="فتح القائمة"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="hidden lg:flex items-center gap-7">
            {links.slice(0, 5).map((l) => (
              <NavLink key={l.label} to={l.to} className={navClass} end={l.to === '/'}>
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="hidden lg:block">
            <Logo />
          </div>

          <div className="flex items-center gap-1.5">
            <Link to="/custom" className="btn-gold hidden md:inline-flex !py-2 !px-4 text-xs">
              صمّم هديتك
            </Link>
            <button
              className="rounded-full p-2.5 text-brand-900 hover:bg-cream-200/70 transition-colors"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث"
            >
              <Search className="h-5 w-5" />
            </button>

            <div className="relative">
              <button
                className="rounded-full p-2.5 text-brand-900 hover:bg-cream-200/70 transition-colors"
                onClick={() => setAccountOpen((v) => !v)}
                aria-label="الحساب"
                aria-expanded={accountOpen}
              >
                <UserIcon className="h-5 w-5" />
              </button>
              <AnimatePresence>
                {accountOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    className="absolute left-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-white shadow-card"
                  >
                    {user ? (
                      <div className="py-2">
                        <div className="border-b border-line/70 px-4 py-3">
                          <p className="text-sm font-bold text-brand-900">{user.name}</p>
                          <p className="truncate text-xs text-muted">{user.email}</p>
                        </div>
                        <Link to={isAdmin ? '/admin' : '/account'} className="flex items-center gap-2 px-4 py-2.5 text-sm text-ink hover:bg-cream-100">
                          <UserIcon className="h-4 w-4 text-muted" />
                          {isAdmin ? 'لوحة التحكم' : 'حسابي'}
                        </Link>
                        <button
                          onClick={() => {
                            logout();
                            navigate('/');
                          }}
                          className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="h-4 w-4" />
                          تسجيل الخروج
                        </button>
                      </div>
                    ) : (
                      <div className="p-3">
                        <p className="px-1 pb-2 text-xs text-muted">تسجيل الدخول لمتابعة طلباتك</p>
                        <Link to="/auth" className="btn-primary w-full !py-2 text-xs">
                          دخول / إنشاء حساب
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </nav>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-brand-900/50 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[85%] max-w-sm flex-col bg-cream-50 shadow-2xl"
              aria-label="قائمة الجوال"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <Logo />
                <button className="rounded-full p-2 text-muted hover:bg-cream-200" onClick={() => setOpen(false)} aria-label="إغلاق">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                <div className="flex flex-col gap-1">
                  {links.map((l, i) => (
                    <motion.div key={l.label} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                      <NavLink
                        to={l.to}
                        className="flex items-center justify-between rounded-xl px-4 py-3 text-base font-medium text-brand-900 hover:bg-cream-200/70"
                      >
                        {l.label}
                        <ArrowLeft className="h-4 w-4 text-muted" />
                      </NavLink>
                    </motion.div>
                  ))}
                </div>
                <div className="mt-4 border-t border-line pt-4 px-1">
                  <Link to="/custom" className="btn-gold w-full">
                    صمّم هديتك
                  </Link>
                  {user ? (
                    <Link to={isAdmin ? '/admin' : '/account'} className="btn-outline mt-3 w-full">
                      {isAdmin ? 'لوحة التحكم' : 'حسابي وطلباتي'}
                    </Link>
                  ) : (
                    <Link to="/auth" className="btn-outline mt-3 w-full">
                      دخول / إنشاء حساب
                    </Link>
                  )}
                </div>
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-brand-900/50 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.form
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="flex w-full max-w-xl items-center gap-3 rounded-2xl bg-white p-3 shadow-card"
              onSubmit={submitSearch}
              onClick={(e) => e.stopPropagation()}
              role="search"
            >
              <Search className="h-5 w-5 shrink-0 text-gold-600" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن هدية، كتاب، تصنيف…"
                className="w-full bg-transparent text-base text-ink placeholder:text-muted/60 focus:outline-none"
                aria-label="بحث"
              />
              <button type="submit" className="btn-primary shrink-0 !py-2">
                بحث
              </button>
              <button type="button" onClick={() => setSearchOpen(false)} className="rounded-full p-2 text-muted hover:bg-cream-100" aria-label="إغلاق">
                <X className="h-5 w-5" />
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
