import { motion } from 'framer-motion';
import { Gift, Lock, Mail, Phone, User } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/hooks/useSettings';

export default function Auth() {
  const { user, isAdmin, login, register } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const { toast } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={location.state?.from || (isAdmin ? '/admin' : '/account')} replace />;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast('مرحباً بعودتك');
        navigate(location.state?.from || '/');
      } else {
        if (form.name.trim().length < 2) throw new Error('أدخل اسمك الكامل');
        await register(form.name, form.email, form.password, form.phone);
        toast('تم إنشاء حسابك بنجاح');
        navigate('/');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[80vh] py-10 sm:py-16">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
      </div>

      <div className="container-x relative grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="hidden lg:block">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-700 text-gold-300 shadow-soft">
              <Gift className="h-7 w-7" />
            </span>
            <h1 className="mt-6 font-display text-4xl font-bold leading-tight text-brand-900">
              {settings.store_name}
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{settings.store_description}</p>
            <ul className="mt-8 space-y-3 text-sm text-brand-900">
              {['متابعة طلباتك المخصصة أولاً بأول', 'الوصول السريع لتاريخ طلباتك', 'إشعارات فورية عند تغير حالة طلبك'].map((f) => (
                <li key={f} className="flex items-center gap-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto w-full max-w-md rounded-[2rem] border border-line/70 bg-white p-7 shadow-card sm:p-10"
        >
          <div className="mb-8 grid grid-cols-2 gap-2 rounded-xl bg-cream-100 p-1">
            <button
              onClick={() => setMode('login')}
              className={`rounded-lg py-2.5 text-sm font-bold transition-all ${mode === 'login' ? 'bg-white text-brand-900 shadow-soft' : 'text-muted'}`}
            >
              دخول
            </button>
            <button
              onClick={() => setMode('register')}
              className={`rounded-lg py-2.5 text-sm font-bold transition-all ${mode === 'register' ? 'bg-white text-brand-900 shadow-soft' : 'text-muted'}`}
            >
              حساب جديد
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold text-brand-900">
            {mode === 'login' ? 'مرحباً بعودتك' : 'أنشئ حسابك'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {mode === 'login' ? 'سجّل الدخول لمتابعة طلباتك' : 'احفظ بياناتك وتابع طلباتك بسهولة'}
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="label" htmlFor="a-name">الاسم الكامل</label>
                <div className="relative">
                  <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input id="a-name" className="input pr-10" value={form.name} onChange={set('name')} placeholder="اسمك كما تفضل" />
                </div>
              </div>
            )}
            <div>
              <label className="label" htmlFor="a-email">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="a-email" type="email" className="input pr-10" value={form.email} onChange={set('email')} placeholder="you@example.com" dir="ltr" required />
              </div>
            </div>
            {mode === 'register' && (
              <div>
                <label className="label" htmlFor="a-phone">رقم الجوال</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input id="a-phone" className="input pr-10" value={form.phone} onChange={set('phone')} placeholder="05xxxxxxxx" dir="ltr" />
                </div>
              </div>
            )}
            <div>
              <label className="label" htmlFor="a-pass">كلمة المرور</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input id="a-pass" type="password" className="input pr-10" value={form.password} onChange={set('password')} placeholder="••••••••" dir="ltr" required />
              </div>
              {mode === 'register' && <p className="mt-1 text-xs text-muted">6 أحرف على الأقل</p>}
            </div>

            <ErrorBanner message={error} />

            <button type="submit" className="btn-primary w-full !py-3" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2"><Spinner className="h-4 w-4" /> جارٍ التحقق…</span>
              ) : mode === 'login' ? (
                'دخول'
              ) : (
                'إنشاء الحساب'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            للاطلاع على بيانات تجريبية: المدير <span className="font-mono" dir="ltr">admin@example.com</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
