import { motion } from 'framer-motion';
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { FadeIn } from '@/components/FadeIn';
import { Spinner } from '@/components/ui/Feedback';
import { useSettings } from '@/hooks/useSettings';
import { post } from '@/lib/api';

export default function Contact() {
  const { settings } = useSettings();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim() || form.message.trim().length < 5) {
      setError('أدخل اسمك ورسالة لا تقل عن 5 أحرف');
      return;
    }
    setSending(true);
    try {
      await post('/contact', form);
      setSent(true);
      toast('تم إرسال رسالتك، سنرد عليك قريباً');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  const cards = [
    { icon: Phone, label: 'اتصل بنا', value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, '')}`, ltr: true },
    { icon: MessageCircle, label: 'واتساب', value: 'محادثة مباشرة', href: settings.whatsapp ? `https://wa.me/${settings.whatsapp}` : undefined, ltr: true },
    { icon: Mail, label: 'البريد الإلكتروني', value: settings.email, href: `mailto:${settings.email}`, ltr: true },
    { icon: MapPin, label: 'الموقع', value: settings.address },
    { icon: Clock, label: 'ساعات العمل', value: settings.hours },
  ];

  return (
    <div className="py-10 sm:py-14">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">تواصل معنا</p>
          <h1 className="section-title mt-3">نسعد بسماعك</h1>
          <p className="section-sub">
            سواء كانت استفساراً بسيطاً أو مشروع هدية كبير، فريقنا جاهز للرد. اختر الطريقة الأنسب لك.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-5">
          {/* Info */}
          <div className="space-y-4 lg:col-span-2">
            {cards.map((c, i) => (
              <FadeIn key={c.label} delay={i * 0.06}>
                <a
                  href={c.href}
                  className="flex items-center gap-4 rounded-2xl border border-line/70 bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
                  target={c.href?.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-gold-300">
                    <c.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-muted">{c.label}</p>
                    <p className="truncate font-bold text-brand-900" dir={c.ltr ? 'ltr' : 'rtl'}>{c.value}</p>
                  </div>
                </a>
              </FadeIn>
            ))}

            <FadeIn delay={0.3}>
              <div className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-cream-50">
                <h3 className="font-display text-xl font-bold">معلومة مهمة</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream-100/80">
                  للطلبات المخصصة أو مشاريع المناسبات، ننصح باستخدام نموذج «صمّم هديتك» لتسريع مراجعة طلبك، أو تواصل معنا مباشرة عبر واتساب.
                </p>
              </div>
            </FadeIn>
          </div>

          {/* Form */}
          <FadeIn delay={0.1} className="lg:col-span-3">
            <div className="rounded-[2rem] border border-line/70 bg-white p-6 shadow-card sm:p-10">
              {sent ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-16 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <Send className="h-7 w-7" />
                  </span>
                  <h2 className="mt-5 font-display text-2xl font-bold text-brand-900">وصلتنا رسالتك</h2>
                  <p className="mt-2 text-muted">شكراً لتواصلك معنا، سنرد عليك في أقرب وقت.</p>
                  <button className="btn-outline mt-6" onClick={() => setSent(false)}>إرسال رسالة أخرى</button>
                </motion.div>
              ) : (
                <form onSubmit={submit} className="space-y-5">
                  <h2 className="font-display text-2xl font-bold text-brand-900">أرسل رسالة مباشرة</h2>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="c-name">الاسم *</label>
                      <input id="c-name" className="input" value={form.name} onChange={set('name')} required />
                    </div>
                    <div>
                      <label className="label" htmlFor="c-phone">رقم الجوال</label>
                      <input id="c-phone" className="input" value={form.phone} onChange={set('phone')} dir="ltr" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="c-email">البريد الإلكتروني</label>
                      <input id="c-email" type="email" className="input" value={form.email} onChange={set('email')} dir="ltr" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="c-message">رسالتك *</label>
                      <textarea id="c-message" className="input min-h-32 resize-none" value={form.message} onChange={set('message')} required />
                    </div>
                  </div>
                  <ErrorBanner message={error} />
                  <button type="submit" className="btn-gold w-full !py-3" disabled={sending}>
                    {sending ? (
                      <span className="flex items-center gap-2"><Spinner className="h-4 w-4" /> جارٍ الإرسال…</span>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> إرسال الرسالة
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
