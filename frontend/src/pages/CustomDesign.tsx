import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  Check,
  ClipboardList,
  Eye,
  FileText,
  ImagePlus,
  Palette,
  PartyPopper,
  Sparkles,
  Trash2,
  User,
  Wand2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { Spinner } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';
import { postForm } from '@/lib/api';
import type { CustomRequest } from '@/types';

const giftTypes = [
  { value: 'custom_gift', label: 'هدية مخصصة', icon: Sparkles, desc: 'فكرة هدية مصممة من الصفر' },
  { value: 'surprise_box', label: 'صندوق مفاجآت', icon: Wand2, desc: 'صندوق متعدد الطبقات والمراحل' },
  { value: 'event_favors', label: 'توزيعات مناسبة', icon: PartyPopper, desc: 'توزيعات موحّدة للضيوف' },
  { value: 'engraving', label: 'نقش وطباعة', icon: Palette, desc: 'نقش اسم أو نص على قطعة' },
  { value: 'event_decor', label: 'ديكور مناسبة', icon: Calendar, desc: 'تنسيق وتجهيز لمناسبة كاملة' },
  { value: 'other', label: 'أخرى', icon: Sparkles, desc: 'عندك فكرة مختلفة؟' },
];

const occasions = ['عيد ميلاد', 'زفاف', 'خطوبة', 'تخرج', 'مولود جديد', 'مناسبة شركة', 'رمضان / عيد', 'هدية وداع', 'مناسبة أخرى'];

const steps = [
  { id: 0, label: 'نوع الطلب', icon: ClipboardList },
  { id: 1, label: 'المناسبة', icon: PartyPopper },
  { id: 2, label: 'فكرة الهدية', icon: Sparkles },
  { id: 3, label: 'التفاصيل', icon: Palette },
  { id: 4, label: 'الملفات والبيانات', icon: FileText },
  { id: 5, label: 'مراجعة الطلب', icon: Eye },
];

interface WizardData {
  giftType: string;
  occasion: string;
  idea: string;
  recipientName: string;
  colors: string;
  inscriptionText: string;
  budget: string;
  quantity: string;
  deadline: string;
  notes: string;
  customerName: string;
  phone: string;
  email: string;
}

const initial: WizardData = {
  giftType: '',
  occasion: '',
  idea: '',
  recipientName: '',
  colors: '',
  inscriptionText: '',
  budget: '',
  quantity: '1',
  deadline: '',
  notes: '',
  customerName: '',
  phone: '',
  email: '',
};

export default function CustomDesign() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(initial);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<CustomRequest | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const set = (k: keyof WizardData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setData((d) => ({ ...d, [k]: e.target.value }));

  const setInputValue = (k: keyof WizardData, v: string) => setData((d) => ({ ...d, [k]: v }));

  const validateStep = (s: number): string | null => {
    if (s === 0 && !data.giftType) return 'اختر نوع الطلب للمتابعة';
    if (s === 1 && !data.occasion) return 'اختر المناسبة للمتابعة';
    if (s === 2 && data.idea.trim().length < 5) return 'اكتب وصفاً أوضح لفكرتك (5 أحرف على الأقل)';
    if (s === 4) {
      if (data.customerName.trim().length < 2) return 'أدخل اسمك الكامل';
      if (!/^[0-9+\s]{8,}$/.test(data.phone.trim())) return 'أدخل رقم جوال صحيح';
    }
    return null;
  };

  const next = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const canReview = useMemo(() => {
    return (
      data.giftType && data.occasion && data.idea.trim().length >= 5 &&
      data.customerName.trim().length >= 2 && /^[0-9+\s]{8,}$/.test(data.phone.trim())
    );
  }, [data]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    Array.from(list).forEach((f) => {
      if (next.length >= 5) return;
      if (f.size > 10 * 1024 * 1024) {
        setError('حجم الملف يجب ألا يتجاوز 10 ميجابايت');
        return;
      }
      next.push(f);
    });
    setFiles(next);
  };

  const submit = async () => {
    if (!canReview) {
      setError('يرجى مراجعة البيانات والتأكد من اكتمالها');
      return;
    }
    setSending(true);
    setError(null);
    try {
      const form = new FormData();
      Object.entries(data).forEach(([k, v]) => form.append(k, v));
      files.forEach((f) => form.append('files', f));
      const res = await postForm<{ request: CustomRequest }>('/custom-requests', form);
      toast('تم إرسال طلبك بنجاح');
      setDone(res.request);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="container-x flex min-h-[70vh] items-center justify-center py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg rounded-[2rem] border border-emerald-200 bg-white p-8 text-center shadow-card sm:p-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
          >
            <BadgeCheck className="h-10 w-10" />
          </motion.div>
          <h1 className="mt-6 font-display text-3xl font-bold text-brand-900">تم استلام طلبك!</h1>
          <p className="mt-3 text-muted leading-relaxed">
            رقم طلبك المخصص هو
            <span className="mx-2 font-bold text-gold-600" dir="ltr">{done.request_number}</span>
            <br />
            سنراجع التفاصيل ونتواصل معك قريباً جداً. يمكنك متابعة حالته في أي وقت.
          </p>
          <div className="mt-6 rounded-xl bg-cream-100 p-4 text-sm text-brand-900">
            <p>للمتابعة استخدم رقم الطلب مع رقم جوالك في صفحة التتبع.</p>
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to={`/track?number=${done.request_number}&type=request`} className="btn-primary">
              تتبع طلبك
            </Link>
            <Link to="/" className="btn-outline">العودة للرئيسية</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-14">
      <div className="container-x max-w-4xl">
        <div className="text-center">
          <p className="eyebrow justify-center !inline-flex">صمّم هديتك</p>
          <h1 className="section-title mt-3">لنصنع معاً شيئاً لا يُنسى</h1>
          <p className="section-sub mx-auto">
            سبع خطوات قصيرة تفصلك عن هدية تُروى قصتها. لا يوجد طلب صغير أو كبير في الأتيليه.
          </p>
        </div>

        {/* Progress */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={s.id} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm transition-all duration-300 sm:h-11 sm:w-11 ${
                      i < step
                        ? 'border-brand-700 bg-brand-700 text-cream-50'
                        : i === step
                          ? 'border-gold-400 bg-gold-400 text-brand-900 shadow-glow'
                          : 'border-line bg-white text-muted'
                    }`}
                  >
                    {i < step ? <Check className="h-4 w-4 sm:h-5 sm:w-5" /> : <s.icon className="h-4 w-4 sm:h-5 sm:w-5" />}
                  </div>
                  <span className={`hidden text-[11px] font-medium sm:block ${i <= step ? 'text-brand-900' : 'text-muted'}`}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`mx-1 h-0.5 flex-1 rounded transition-colors duration-500 sm:mx-2 ${i < step ? 'bg-brand-700' : 'bg-line'}`} />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 text-center text-sm text-muted sm:hidden">
            الخطوة {step + 1} من {steps.length} — {steps[step].label}
          </div>
        </div>

        <div className="mt-8">
          <ErrorBanner message={error} />

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="rounded-[2rem] border border-line/70 bg-white p-6 shadow-card sm:p-10"
            >
              {step === 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-brand-900">ما الذي تريد تصميمه؟</h2>
                  <p className="mt-1 text-sm text-muted">اختر نوع الطلب الأقرب لفكرتك</p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {giftTypes.map((g) => {
                      const active = data.giftType === g.value;
                      return (
                        <button
                          key={g.value}
                          onClick={() => setInputValue('giftType', g.value)}
                          className={`group rounded-2xl border-2 p-5 text-right transition-all duration-300 ${
                            active ? 'border-gold-400 bg-gold-50 shadow-gold' : 'border-line bg-white hover:border-gold-300 hover:bg-cream-50'
                          }`}
                        >
                          <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${active ? 'bg-gold-400 text-brand-900' : 'bg-cream-100 text-brand-700'}`}>
                            <g.icon className="h-5 w-5" />
                          </span>
                          <h3 className="mt-3 font-bold text-brand-900">{g.label}</h3>
                          <p className="mt-0.5 text-xs text-muted">{g.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-brand-900">ما المناسبة؟</h2>
                  <p className="mt-1 text-sm text-muted">اختر المناسبة أو حددها بنفسك</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {occasions.map((o) => (
                      <button
                        key={o}
                        onClick={() => setInputValue('occasion', o)}
                        className={`chip transition-all !px-5 !py-2.5 text-sm ${
                          data.occasion === o ? 'bg-brand-700 text-cream-50 shadow-soft' : 'bg-white border border-line text-muted hover:border-gold-400'
                        }`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-brand-900">أخبرنا عن فكرتك</h2>
                    <p className="mt-1 text-sm text-muted">صف الهدية التي تتخيلها بأكبر قدر من التفاصيل</p>
                  </div>
                  <div>
                    <label className="label" htmlFor="w-idea">وصف الفكرة *</label>
                    <textarea
                      id="w-idea"
                      className="input min-h-32 resize-none"
                      value={data.idea}
                      onChange={set('idea')}
                      placeholder="مثال: أريد صندوق هدايا خشبي للخالة، بداخله شمعتان برائحة الفانيليا ومذكرة جلدية محفورة باسمها ورسالة…"
                    />
                    <p className="mt-1 text-xs text-muted">كلما كانت أوضح، كان التنفيذ أقرب لخيالك</p>
                  </div>
                  <div>
                    <label className="label" htmlFor="w-recipient">من الذي سيتلقى الهدية؟</label>
                    <div className="relative">
                      <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                      <input id="w-recipient" className="input pr-10" value={data.recipientName} onChange={set('recipientName')} placeholder="اسم الشخص أو الجهة" />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-brand-900">التفاصيل واللمسات</h2>
                    <p className="mt-1 text-sm text-muted">حدد ما يهمك ليصبح التنفيذ دقيقاً</p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="w-colors">الألوان المفضلة</label>
                      <input id="w-colors" className="input" value={data.colors} onChange={set('colors')} placeholder="ذهبي، أبيض، أزرق داكن…" />
                    </div>
                    <div>
                      <label className="label" htmlFor="w-inscription">النص الذي تريد كتابته</label>
                      <input id="w-inscription" className="input" value={data.inscriptionText} onChange={set('inscriptionText')} placeholder="اسم، عبارة، أو رسالة قصيرة" />
                    </div>
                    <div>
                      <label className="label" htmlFor="w-budget">الميزانية التقريبية (ر.س)</label>
                      <input id="w-budget" type="number" min="0" className="input" value={data.budget} onChange={set('budget')} placeholder="500" />
                    </div>
                    <div>
                      <label className="label" htmlFor="w-qty">الكمية</label>
                      <input id="w-qty" type="number" min="1" className="input" value={data.quantity} onChange={set('quantity')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="w-deadline">الموعد المطلوب</label>
                      <input id="w-deadline" type="date" className="input" value={data.deadline} onChange={set('deadline')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="w-notes">ملاحظات إضافية</label>
                      <input id="w-notes" className="input" value={data.notes} onChange={set('notes')} placeholder="وقت التوصيل، طريقة التسليم…" />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-brand-900">معلومات التواصل</h2>
                    <p className="mt-1 text-sm text-muted">ليتمكّن فريقنا من الوصول إليك</p>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="w-name">الاسم الكامل *</label>
                      <input id="w-name" className="input" value={data.customerName} onChange={set('customerName')} defaultValue={user?.name || ''} />
                    </div>
                    <div>
                      <label className="label" htmlFor="w-phone">رقم الجوال *</label>
                      <input id="w-phone" className="input" value={data.phone} onChange={set('phone')} dir="ltr" placeholder="05xxxxxxxx" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="w-email">البريد الإلكتروني (اختياري)</label>
                      <input id="w-email" type="email" className="input" value={data.email} onChange={set('email')} dir="ltr" />
                    </div>
                  </div>

                  <div className="border-t border-line pt-6">
                    <h3 className="font-display text-xl font-bold text-brand-900">ملفات مرجعية (اختياري)</h3>
                    <p className="mt-1 text-sm text-muted">ارفع صورة تصميم، لقطة إلهام، أو أي ملف يوضّح الفكرة (حتى 5 ملفات، 10 ميجابايت لكل ملف)</p>
                    <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-cream-50 p-8 text-center transition-colors hover:border-gold-400 hover:bg-gold-50">
                      <ImagePlus className="h-8 w-8 text-gold-500" />
                      <span className="text-sm font-semibold text-brand-900">اضغط لرفع الملفات</span>
                      <span className="text-xs text-muted">JPG, PNG, PDF, ZIP…</span>
                      <input type="file" multiple accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.zip" className="hidden" onChange={(e) => addFiles(e.target.files)} />
                    </label>
                    {files.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {files.map((f, i) => (
                          <li key={i} className="flex items-center justify-between rounded-xl border border-line bg-white p-3 text-sm">
                            <span className="flex min-w-0 items-center gap-2">
                              <FileText className="h-4 w-4 shrink-0 text-gold-500" />
                              <span className="truncate text-brand-900">{f.name}</span>
                              <span className="text-xs text-muted">({Math.round(f.size / 1024)}KB)</span>
                            </span>
                            <button onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))} className="text-red-500 hover:text-red-700" aria-label="حذف الملف">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-brand-900">راجع طلبك قبل الإرسال</h2>
                  <p className="mt-1 text-sm text-muted">تأكد من صحة جميع التفاصيل</p>

                  <div className="mt-6 space-y-4">
                    {[
                      { label: 'نوع الطلب', value: giftTypes.find((g) => g.value === data.giftType)?.label || data.giftType },
                      { label: 'المناسبة', value: data.occasion },
                      { label: 'فكرة الهدية', value: data.idea },
                      data.recipientName && { label: 'مستلم الهدية', value: data.recipientName },
                      data.colors && { label: 'الألوان', value: data.colors },
                      data.inscriptionText && { label: 'النص المكتوب', value: data.inscriptionText },
                      data.budget && { label: 'الميزانية', value: `${data.budget} ر.س` },
                      { label: 'الكمية', value: data.quantity },
                      data.deadline && { label: 'الموعد المطلوب', value: data.deadline },
                      data.notes && { label: 'ملاحظات', value: data.notes },
                      { label: 'الاسم', value: data.customerName },
                      { label: 'الجوال', value: data.phone },
                      data.email && { label: 'البريد', value: data.email },
                    ]
                      .filter((row): row is { label: string; value: string } => Boolean(row))
                      .map((row, i) => (
                        <div key={i} className="grid grid-cols-1 gap-1 rounded-xl bg-cream-100/70 p-4 sm:grid-cols-[160px_1fr] sm:gap-4">
                          <dt className="text-sm font-bold text-brand-900">{row.label}</dt>
                          <dd className="text-sm text-muted leading-relaxed">{row.value}</dd>
                        </div>
                      ))}
                    {files.length > 0 && (
                      <div className="rounded-xl bg-cream-100/70 p-4">
                        <dt className="text-sm font-bold text-brand-900">الملفات المرفوعة</dt>
                        <ul className="mt-2 space-y-1">
                          {files.map((f, i) => (
                            <li key={i} className="text-sm text-muted">• {f.name}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {!canReview && (
                    <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
                      بعض البيانات الأساسية غير مكتملة. عدّ إلى الخطوات السابقة وأكملها.
                    </div>
                  )}
                </div>
              )}

              {/* Nav buttons */}
              <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
                <button
                  onClick={() => (step === 0 ? navigate(-1) : setStep((s) => s - 1))}
                  className="btn-outline"
                  disabled={sending}
                >
                  <ArrowRight className="h-4 w-4" />
                  {step === 0 ? 'رجوع' : 'السابق'}
                </button>
                {step < steps.length - 1 ? (
                  <button onClick={next} className="btn-primary">
                    التالي
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                ) : (
                  <button onClick={submit} disabled={sending || !canReview} className="btn-gold">
                    {sending ? (
                      <span className="flex items-center gap-2">
                        <Spinner className="h-4 w-4" /> جارٍ الإرسال…
                      </span>
                    ) : (
                      <>
                        أرسل طلبك
                        <ArrowLeft className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
