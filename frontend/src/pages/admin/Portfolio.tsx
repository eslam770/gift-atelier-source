import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '@/components/ui/Modal';
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { useToast } from '@/components/ui/Toast';
import { api, del, patch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { PortfolioItem } from '@/types';

export default function Portfolio() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [toDelete, setToDelete] = useState<PortfolioItem | null>(null);

  const query = useQuery({
    queryKey: ['admin-portfolio'],
    queryFn: () => api<{ items: PortfolioItem[] }>('/admin/portfolio?limit=50').then((r) => r.items),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-portfolio'] });
    queryClient.invalidateQueries({ queryKey: ['portfolio'] });
  };

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) => patch(`/admin/portfolio/${id}`, { is_active }),
    onSuccess: () => invalidate(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => del(`/admin/portfolio/${id}`),
    onSuccess: () => {
      toast('تم حذف العمل');
      setToDelete(null);
      invalidate();
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900">الأعمال</h2>
          <p className="text-sm text-muted">{query.data ? `${query.data.length} عمل` : ''}</p>
        </div>
        <Link to="/admin/portfolio/new" className="btn-gold">
          <Plus className="h-4 w-4" /> عمل جديد
        </Link>
      </div>

      {query.isLoading ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState message={query.error?.message} onRetry={() => query.refetch()} />
      ) : query.data!.length === 0 ? (
        <EmptyState icon="image" title="لا توجد أعمال" description="أضف أعمالك لتظهر في معرض الموقع." action={<Link to="/admin/portfolio/new" className="btn-gold">أضف عملاً</Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {query.data!.map((item) => (
            <div key={item.id} className="group overflow-hidden rounded-2xl border border-line/70 bg-white shadow-soft transition-all hover:shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden">
                <SmartImage src={item.images[0] || ''} alt={item.title} ratio="4/3" className="transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-brand-900/80 to-transparent p-3">
                  <span className="chip bg-white/90 text-brand-900 text-[11px]">{item.category || 'غير مصنف'}</span>
                  <span className="text-[11px] font-semibold text-cream-50">{formatDate(item.created_at)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-brand-900">{item.title}</p>
                  <p className="line-clamp-1 text-xs text-muted">{item.description}</p>
                </div>
                <button
                  onClick={() => toggleMutation.mutate({ id: item.id, is_active: item.is_active === 1 ? false : true })}
                  className={`rounded-lg p-2 transition-colors ${item.is_active === 1 ? 'text-emerald-600 hover:bg-emerald-50' : 'text-gray-400 hover:bg-gray-100'}`}
                  aria-label="إظهار/إخفاء"
                >
                  {item.is_active === 1 ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <Link to={`/admin/portfolio/${item.id}/edit`} className="rounded-lg p-2 text-muted hover:bg-cream-100 hover:text-brand-900" aria-label="تعديل">
                  <Pencil className="h-4 w-4" />
                </Link>
                <button onClick={() => setToDelete(item)} className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600" aria-label="حذف">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && deleteMutation.mutate(toDelete.id)}
        title="حذف العمل"
        message={`هل تريد حذف «${toDelete?.title}» نهائياً؟`}
      />
    </div>
  );
}
