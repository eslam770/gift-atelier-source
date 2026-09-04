import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { PageLoader } from '@/components/ui/Feedback';
import { api, patch } from '@/lib/api';
import type { Settings } from '@/types';

const fields: Array<{ key: keyof Settings; label: string; hint?: string; textarea?: boolean; ltr?: boolean }> = [
  { key: 'store_name', label: 'اسم المتجر' },
  { key: 'store_tagline', label: 'الشعار / العبارة', textarea: true },
  { key: 'store_description', label: 'وصف المتجر', textarea: true },
  { key: 'announcement', label: 'شريط الإعلانات', hint: 'يظهر أعلى الصفحة (اتركه فارغاً لإخفائه)' },
  { key: 'phone', label: 'رقم الهاتف', ltr: true },
  { key: 'whatsapp', label: 'رقم الواتساب (بدون +)', ltr: true },
  { key: 'email', label: 'البريد الإلكتروني', ltr: true },
  { key: 'address', label: 'العنوان' },
  { key: 'hours', label: 'ساعات العمل' },
  { key: 'instagram', label: 'انستغرام', ltr: true },
  { key: 'twitter', label: 'تويتر / إكس', ltr: true },
  { key: 'facebook', label: 'فيسبوك', ltr: true },
  { key: 'tiktok', label: 'تيك توك', ltr: true },
];

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{ settings: Settings }>('/settings').then((r) => r.settings),
  });
  const [form, setForm] = useState<Partial<Settings>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.data) setForm(query.data);
  }, [query.data]);

  const mutation = useMutation({
    mutationFn: () => patch('/admin/settings', form),
    onSuccess: () => {
      toast('تم حفظ الإعدادات');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (e: Error) => setError(e.message),
  });

  if (query.isLoading) return <PageLoader />;

  const set = (k: keyof Settings) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-brand-900">إعدادات المتجر</h2>
        <p className="text-sm text-muted">بيانات الهوية والتواصل التي تظهر في واجهة المتجر.</p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.textarea ? 'sm:col-span-2' : ''}>
              <label className="label" htmlFor={`s-${f.key}`}>{f.label}</label>
              {f.textarea ? (
                <textarea id={`s-${f.key}`} className="input min-h-20 resize-none" value={form[f.key] || ''} onChange={set(f.key)} />
              ) : (
                <input id={`s-${f.key}`} className="input" value={form[f.key] || ''} onChange={set(f.key)} dir={f.ltr ? 'ltr' : 'rtl'} placeholder={f.ltr ? 'https://…' : ''} />
              )}
              {f.hint && <p className="mt-1 text-xs text-muted">{f.hint}</p>}
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <ErrorBanner message={error} />
          <button
            className="btn-gold"
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            حفظ الإعدادات
          </button>
        </div>
      </div>
    </div>
  );
}
