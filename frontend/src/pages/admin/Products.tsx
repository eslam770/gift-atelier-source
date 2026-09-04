import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ui/Modal';
import { EmptyState, ErrorState, Pagination, PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { useToast } from '@/components/ui/Toast';
import { api, del, patch } from '@/lib/api';
import { formatSAR } from '@/lib/format';
import type { Product } from '@/types';

export default function Products() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['admin-products', { search, page }],
    queryFn: () => api<{ products: Product[]; total: number; pages: number }>(`/admin/products?search=${encodeURIComponent(search)}&page=${page}&limit=12`).then((r) => r),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active, is_featured }: { id: number; is_active?: boolean; is_featured?: boolean }) =>
      patch(`/admin/products/${id}`, { is_active, is_featured }),
    onSuccess: () => {
      toast('تم التحديث');
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => del(`/admin/products/${id}`),
    onSuccess: () => {
      toast('تم حذف المنتج');
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setToDelete(null);
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900">المنتجات</h2>
          <p className="text-sm text-muted">{query.data ? `${query.data.total} منتج` : ''}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="input !w-full sm:!w-56 !pl-3 pr-9"
              placeholder="بحث باسم المنتج"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Link to="/admin/products/new" className="btn-gold">
            <Plus className="h-4 w-4" /> منتج جديد
          </Link>
        </div>
      </div>

      {query.isLoading ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState message={query.error?.message} onRetry={() => query.refetch()} />
      ) : query.data!.products.length === 0 ? (
        <EmptyState icon="box" title="لا توجد منتجات" action={<Link to="/admin/products/new" className="btn-gold">أضف منتجاً</Link>} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-soft">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-cream-100 text-brand-900">
                <tr>
                  <th className="px-4 py-3 text-right font-semibold">المنتج</th>
                  <th className="px-4 py-3 text-right font-semibold">التصنيف</th>
                  <th className="px-4 py-3 text-center font-semibold">المخزون</th>
                  <th className="px-4 py-3 text-left font-semibold">السعر</th>
                  <th className="px-4 py-3 text-center font-semibold">مميز</th>
                  <th className="px-4 py-3 text-center font-semibold">الظهور</th>
                  <th className="px-4 py-3 text-left font-semibold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {query.data!.products.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-cream-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                          <SmartImage src={p.images[0] || ''} alt={p.name} ratio="1/1" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-brand-900">{p.name}</p>
                          <p className="text-xs text-muted" dir="ltr">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.category_name || '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-semibold ${p.stock <= 0 ? 'text-red-600' : 'text-brand-900'}`}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3 text-left font-bold text-gold-600">{formatSAR(p.price)}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleMutation.mutate({ id: p.id, is_featured: p.is_featured === 1 ? false : true })}
                        className={`rounded-lg p-1.5 transition-colors ${p.is_featured === 1 ? 'text-gold-500' : 'text-muted hover:text-gold-500'}`}
                        aria-label="تمييز المنتج"
                      >
                        <Star className="h-4 w-4 fill-current" />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleMutation.mutate({ id: p.id, is_active: p.is_active === 1 ? false : true })}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${p.is_active === 1 ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                      >
                        {p.is_active === 1 ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        {p.is_active === 1 ? 'ظاهر' : 'مخفي'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/admin/products/${p.id}/edit`} className="rounded-lg p-1.5 text-muted hover:bg-cream-100 hover:text-brand-900" aria-label="تعديل">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button onClick={() => setToDelete(p)} className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600" aria-label="حذف">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={query.data!.pages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete.id)}
        title="حذف المنتج"
        message={`هل أنت متأكد من حذف «${toDelete?.name}»؟ لا يمكن التراجع عن هذا الإجراء.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
