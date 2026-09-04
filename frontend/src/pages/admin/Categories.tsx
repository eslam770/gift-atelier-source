import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, FolderTree, Loader2, Plus, Pencil, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog, Modal } from '@/components/ui/Modal';
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { useToast } from '@/components/ui/Toast';
import { api, del, patch, post, put } from '@/lib/api';
import type { Category } from '@/types';

const defaultForm = { name: '', description: '', image: '', icon: 'gift', sort_order: 0, is_active: true };

export default function Categories() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [toDelete, setToDelete] = useState<Category | null>(null);

  const query = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => api<{ categories: Category[] }>('/admin/categories').then((r) => r.categories),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    queryClient.invalidateQueries({ queryKey: ['categories'] });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editing === 'new') return post('/admin/categories', form);
      return put(`/admin/categories/${(editing as Category).id}`, form);
    },
    onSuccess: () => {
      toast(editing === 'new' ? 'تم إضافة التصنيف' : 'تم تحديث التصنيف');
      setEditing(null);
      setForm(defaultForm);
      invalidate();
    },
    onError: (e: Error) => toast(e.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => del(`/admin/categories/${id}`),
    onSuccess: () => {
      toast('تم حذف التصنيف');
      setToDelete(null);
      invalidate();
    },
  });

  const sortMutation = useMutation({
    mutationFn: ({ id, sort_order }: { id: number; sort_order: number }) => patch(`/admin/categories/${id}`, { sort_order }),
    onSuccess: () => invalidate(),
  });

  const openNew = () => {
    setForm(defaultForm);
    setEditing('new');
  };
  const openEdit = (c: Category) => {
    setForm({ name: c.name, description: c.description || '', image: c.image || '', icon: c.icon || 'gift', sort_order: c.sort_order, is_active: c.is_active === 1 });
    setEditing(c);
  };

  const move = (index: number, dir: -1 | 1) => {
    const list = query.data!;
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const a = list[index];
    const b = list[target];
    sortMutation.mutate({ id: a.id, sort_order: b.sort_order });
    sortMutation.mutate({ id: b.id, sort_order: a.sort_order });
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900">التصنيفات</h2>
          <p className="text-sm text-muted">{query.data ? `${query.data.length} تصنيف` : ''}</p>
        </div>
        <button className="btn-gold" onClick={openNew}>
          <Plus className="h-4 w-4" /> تصنيف جديد
        </button>
      </div>

      {query.isLoading ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState message={query.error?.message} onRetry={() => query.refetch()} />
      ) : query.data!.length === 0 ? (
        <EmptyState icon="box" title="لا توجد تصنيفات" action={<button className="btn-gold" onClick={openNew}>أضف تصنيفاً</button>} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/70 bg-white shadow-soft">
          <ul className="divide-y divide-line/70">
            {query.data!.map((c, i) => (
              <li key={c.id} className="flex items-center gap-4 px-4 py-3">
                <div className="flex flex-col">
                  <button onClick={() => move(i, -1)} className="text-muted hover:text-brand-900 disabled:opacity-30" disabled={i === 0} aria-label="رفع">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button onClick={() => move(i, 1)} className="text-muted hover:text-brand-900 disabled:opacity-30" disabled={i === query.data!.length - 1} aria-label="خفض">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                  {c.image ? <SmartImage src={c.image} alt={c.name} ratio="1/1" /> : <div className="flex h-full w-full items-center justify-center bg-cream-100 text-brand-700"><FolderTree className="h-5 w-5" /></div>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-brand-900">{c.name}</p>
                  <p className="text-xs text-muted">{c.product_count || 0} منتج · <span dir="ltr">{c.slug}</span></p>
                </div>
                <span className={`chip ${c.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                  {c.is_active ? 'ظاهر' : 'مخفي'}
                </span>
                <button onClick={() => openEdit(c)} className="rounded-lg p-2 text-muted hover:bg-cream-100 hover:text-brand-900" aria-label="تعديل">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => setToDelete(c)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label="حذف">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'تصنيف جديد' : 'تعديل التصنيف'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="c-name">اسم التصنيف *</label>
            <input id="c-name" className="input" value={form.name} onChange={set('name')} />
          </div>
          <div>
            <label className="label" htmlFor="c-desc">الوصف</label>
            <textarea id="c-desc" className="input min-h-20 resize-none" value={form.description} onChange={set('description')} />
          </div>
          <div>
            <label className="label" htmlFor="c-img">رابط الصورة</label>
            <input id="c-img" className="input" value={form.image} onChange={set('image')} dir="ltr" placeholder="https://…" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="c-icon">الأيقونة</label>
              <select id="c-icon" className="input" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}>
                {['gift', 'book-open', 'pen-tool', 'home', 'star', 'palette'].map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="c-order">الترتيب</label>
              <input id="c-order" type="number" className="input" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))} />
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-900">
            <input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="h-4 w-4 accent-brand-700" />
            ظاهر في المتجر
          </label>
          <button
            className="btn-gold w-full"
            onClick={() => {
              if (form.name.trim().length < 2) return toast('اسم التصنيف مطلوب', 'error');
              saveMutation.mutate();
            }}
            disabled={saveMutation.isPending}
          >
            {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} حفظ
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete.id)}
        title="حذف التصنيف"
        message={`سيتم حذف «${toDelete?.name}» وستبقى منتجاته بدون تصنيف. متابعة؟`}
      />
    </div>
  );
}
