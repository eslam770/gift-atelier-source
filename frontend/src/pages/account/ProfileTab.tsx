import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { PageLoader } from '@/components/ui/Feedback';
import { api, patch, post } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import type { User } from '@/types';

export function ProfileTab() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [pass, setPass] = useState({ current: '', next: '' });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await patch<{ user: User }>('/account/profile', form);
      setUser(res.user);
      toast('تم تحديث بياناتك');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await post('/account/password', pass);
      setPass({ current: '', next: '' });
      toast('تم تغيير كلمة المرور');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const readAll = useMutation({
    mutationFn: () => patch('/account/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account-notifications'] });
    },
  });

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="rounded-2xl border border-line/70 bg-white p-6 shadow-soft">
        <h3 className="font-display text-xl font-bold text-brand-900">البيانات الأساسية</h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="p-name">الاسم</label>
            <input id="p-name" className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          </div>
          <div>
            <label className="label" htmlFor="p-email">البريد الإلكتروني</label>
            <input id="p-email" type="email" className="input" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} dir="ltr" required />
          </div>
          <div>
            <label className="label" htmlFor="p-phone">رقم الجوال</label>
            <input id="p-phone" className="input" value={form.phone || ''} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} dir="ltr" />
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-4">
          <button className="btn-primary" disabled={saving}>{saving ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}</button>
          <button type="button" onClick={() => readAll.mutate()} className="btn-ghost text-xs">تحديد كل الإشعارات كمقروءة</button>
        </div>
        <div className="mt-4"><ErrorBanner message={error} /></div>
      </form>

      <form onSubmit={savePassword} className="rounded-2xl border border-line/70 bg-white p-6 shadow-soft">
        <h3 className="font-display text-xl font-bold text-brand-900">تغيير كلمة المرور</h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="p-cur">كلمة المرور الحالية</label>
            <input id="p-cur" type="password" className="input" value={pass.current} onChange={(e) => setPass((f) => ({ ...f, current: e.target.value }))} dir="ltr" required />
          </div>
          <div>
            <label className="label" htmlFor="p-next">كلمة المرور الجديدة</label>
            <input id="p-next" type="password" className="input" value={pass.next} onChange={(e) => setPass((f) => ({ ...f, next: e.target.value }))} dir="ltr" required />
          </div>
        </div>
        <button className="btn-outline mt-5" disabled={saving}>{saving ? 'جارٍ الحفظ…' : 'تغيير كلمة المرور'}</button>
      </form>
    </div>
  );
}
