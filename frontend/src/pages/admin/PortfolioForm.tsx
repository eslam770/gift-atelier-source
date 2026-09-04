import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ImagePlus, Loader2, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { api, post, postForm, put } from '@/lib/api';
import type { PortfolioItem } from '@/types';

export default function PortfolioForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { toast } = useToast();
  const navigate = useNavigate();

  const existingQuery = useQuery({
    queryKey: ['admin-portfolio-item', id],
    queryFn: () => api<{ item: PortfolioItem }>(`/admin/portfolio/${id}`).then((r) => r.item),
    enabled: isEdit,
  });
  const [form, setForm] = useState({ title: '', description: '', category: '', is_active: true });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingQuery.data) {
      const p = existingQuery.data;
      setForm({ title: p.title, description: p.description || '', category: p.category || '', is_active: p.is_active === 1 });
      setImages(p.images);
    }
  }, [existingQuery.data]);

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await postForm<{ url: string }>('/upload', fd);
      setImages((imgs) => [...imgs, res.url]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 2) {
      setError('عنوان العمل مطلوب');
      return;
    }
    if (images.length === 0) {
      setError('ارفع صورة واحدة على الأقل');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (isEdit) {
        await put(`/admin/portfolio/${id}`, { ...form, images });
        toast('تم تحديث العمل');
      } else {
        await post('/admin/portfolio', { ...form, images });
        toast('تم إضافة العمل');
      }
      navigate('/admin/portfolio');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && existingQuery.isLoading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/admin/portfolio" className="btn-ghost text-sm">
        <ArrowRight className="h-4 w-4" /> كل الأعمال
      </Link>

      <form onSubmit={submit} className="space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
          <h2 className="font-display text-2xl font-bold text-brand-900">{isEdit ? 'تعديل العمل' : 'عمل جديد'}</h2>
          <div className="mt-6 space-y-4">
            <div>
              <label className="label" htmlFor="pf2-title">العنوان *</label>
              <input id="pf2-title" className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="pf2-desc">الوصف</label>
              <textarea id="pf2-desc" className="input min-h-24 resize-none" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </div>
            <div>
              <label className="label" htmlFor="pf2-cat">التصنيف (المناسبة)</label>
              <input id="pf2-cat" className="input" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} placeholder="زفاف، تخرج، مولود…" list="pf2-cats" />
              <datalist id="pf2-cats">
                {['زفاف', 'خطوبة', 'تخرج', 'مولود', 'عيد ميلاد', 'مناسبات', 'شركات', 'تصاميم', 'كتب'].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-900">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} className="h-4 w-4 accent-brand-700" />
              ظاهر في معرض الأعمال
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
          <h3 className="font-display text-lg font-bold text-brand-900">صور العمل</h3>
          <div className="mt-4 flex flex-wrap gap-4">
            {images.map((img, i) => (
              <div key={img + i} className="relative h-28 w-28 overflow-hidden rounded-xl border border-line shadow-soft">
                <SmartImage src={img} alt={`صورة ${i + 1}`} ratio="1/1" />
                <button
                  type="button"
                  onClick={() => setImages((imgs) => imgs.filter((_, j) => j !== i))}
                  className="absolute left-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow transition-opacity hover:opacity-100"
                  aria-label="حذف"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <label className="flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line bg-cream-50 text-muted transition-colors hover:border-gold-400 hover:text-gold-600">
              {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
              <span className="text-xs font-semibold">{uploading ? 'رفع…' : 'إضافة'}</span>
              <input type="file" accept="image/*" className="hidden" onChange={uploadImage} />
            </label>
          </div>
        </div>

        <ErrorBanner message={error} />

        <div className="flex justify-end gap-3">
          <Link to="/admin/portfolio" className="btn-outline">إلغاء</Link>
          <button type="submit" className="btn-gold" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {isEdit ? 'حفظ التعديلات' : 'إضافة العمل'}
          </button>
        </div>
      </form>
    </div>
  );
}
