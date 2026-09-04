import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ImagePlus, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { api, post, postForm, put } from '@/lib/api';
import type { Category, Product } from '@/types';

export default function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { toast } = useToast();
  const navigate = useNavigate();

  const catsQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => api<{ categories: Category[] }>('/admin/categories').then((r) => r.categories),
  });

  const existingQuery = useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => api<{ product: Product }>(`/admin/products/${id}`).then((r) => r.product),
    enabled: isEdit,
  });

  const [form, setForm] = useState({
    name: '',
    description: '',
    details: '',
    price: '',
    old_price: '',
    category_id: '',
    stock: '0',
    is_active: true,
    is_featured: false,
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingQuery.data) {
      const p = existingQuery.data;
      setForm({
        name: p.name,
        description: p.description,
        details: p.details || '',
        price: String(p.price),
        old_price: p.old_price ? String(p.old_price) : '',
        category_id: p.category_id ? String(p.category_id) : '',
        stock: String(p.stock),
        is_active: p.is_active === 1,
        is_featured: p.is_featured === 1,
      });
      setImages(p.images);
    }
  }, [existingQuery.data]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await postForm<{ url: string }>('/upload', formData);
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
    setError(null);
    if (form.name.trim().length < 2) {
      setError('اسم المنتج مطلوب');
      return;
    }
    if (!Number(form.price)) {
      setError('أدخل سعراً صحيحاً');
      return;
    }
    setSaving(true);
    try {
      const body = {
        ...form,
        price: Number(form.price),
        old_price: form.old_price ? Number(form.old_price) : null,
        category_id: form.category_id ? Number(form.category_id) : null,
        stock: Number(form.stock),
        images,
      };
      if (isEdit) {
        await put(`/admin/products/${id}`, body);
        toast('تم تحديث المنتج');
      } else {
        await post('/admin/products', body);
        toast('تم إضافة المنتج');
      }
      navigate('/admin/products');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && existingQuery.isLoading) return <PageLoader />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/admin/products" className="btn-ghost text-sm">
        <ArrowRight className="h-4 w-4" /> كل المنتجات
      </Link>

      <form onSubmit={submit} className="space-y-6">
        <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
          <h2 className="font-display text-2xl font-bold text-brand-900">{isEdit ? 'تعديل المنتج' : 'منتج جديد'}</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-name">اسم المنتج *</label>
              <input id="pf-name" className="input" value={form.name} onChange={set('name')} placeholder="مثال: صندوق الهدايا الفاخر" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-desc">الوصف</label>
              <textarea id="pf-desc" className="input min-h-24 resize-none" value={form.description} onChange={set('description')} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-details">تفاصيل إضافية</label>
              <textarea id="pf-details" className="input min-h-20 resize-none" value={form.details} onChange={set('details')} placeholder="ماذا يتضمن المنتج؟" />
            </div>
            <div>
              <label className="label" htmlFor="pf-price">السعر (ر.س) *</label>
              <input id="pf-price" type="number" min="0" className="input" value={form.price} onChange={set('price')} />
            </div>
            <div>
              <label className="label" htmlFor="pf-old">السعر قبل الخصم (اختياري)</label>
              <input id="pf-old" type="number" min="0" className="input" value={form.old_price} onChange={set('old_price')} />
            </div>
            <div>
              <label className="label" htmlFor="pf-cat">التصنيف</label>
              <select id="pf-cat" className="input" value={form.category_id} onChange={set('category_id')}>
                <option value="">بدون تصنيف</option>
                {catsQuery.data?.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="pf-stock">المخزون</label>
              <input id="pf-stock" type="number" min="0" className="input" value={form.stock} onChange={set('stock')} />
            </div>
          </div>

          <div className="mt-5 flex gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-900">
              <input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="h-4 w-4 accent-brand-700" />
              ظاهر في المتجر
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-900">
              <input type="checkbox" checked={form.is_featured} onChange={set('is_featured')} className="h-4 w-4 accent-gold-500" />
              منتج مميز
            </label>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
          <h3 className="font-display text-lg font-bold text-brand-900">صور المنتج</h3>
          <p className="mt-1 text-xs text-muted">ارفع صوراً واضحة بجودة عالية. الصورة الأولى هي الرئيسية.</p>

          <div className="mt-4 flex flex-wrap gap-4">
            {images.map((img, i) => (
              <div key={img + i} className="group relative h-28 w-28 overflow-hidden rounded-xl border border-line shadow-soft">
                <SmartImage src={img} alt={`صورة ${i + 1}`} ratio="1/1" />
                {i === 0 && <span className="absolute top-1 right-1 chip bg-brand-700 text-cream-50 text-[10px]">رئيسية</span>}
                <button
                  type="button"
                  onClick={() => setImages((imgs) => imgs.filter((_, j) => j !== i))}
                  className="absolute left-1 top-1 rounded-full bg-white/90 p-1 text-red-600 opacity-0 shadow transition-opacity group-hover:opacity-100"
                  aria-label="حذف الصورة"
                >
                  <Trash2 className="h-3.5 w-3.5" />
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
          <Link to="/admin/products" className="btn-outline">إلغاء</Link>
          <button type="submit" className="btn-gold" disabled={saving}>
            {saving ? (
              <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> جارٍ الحفظ…</span>
            ) : (
              <>
                <Save className="h-4 w-4" /> {isEdit ? 'حفظ التعديلات' : 'إضافة المنتج'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
