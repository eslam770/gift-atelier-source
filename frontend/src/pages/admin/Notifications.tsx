import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BellRing, CheckCheck, MailOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback';
import { api, patch } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import type { Notification } from '@/types';

export default function Notifications() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: () => api<{ notifications: Notification[]; unread: number }>('/admin/notifications').then((r) => r),
    refetchInterval: 30000,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-notifications'] });

  const markRead = useMutation({
    mutationFn: (id: number) => patch(`/admin/notifications/${id}/read`, {}),
    onSuccess: () => invalidate(),
  });

  const markAllRead = useMutation({
    mutationFn: () => patch('/admin/notifications/read-all', {}),
    onSuccess: () => invalidate(),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900">الإشعارات</h2>
          <p className="text-sm text-muted">{query.data?.unread ? `${query.data.unread} غير مقروء` : 'كل الإشعارات مقروءة'}</p>
        </div>
        <button
          className="btn-outline text-sm"
          onClick={() => markAllRead.mutate()}
          disabled={markAllRead.isPending || !query.data?.unread}
        >
          <CheckCheck className="h-4 w-4" />
          تحديد الكل كمقروء
        </button>
      </div>

      {query.isLoading ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState message={query.error?.message} onRetry={() => query.refetch()} />
      ) : query.data!.notifications.length === 0 ? (
        <EmptyState icon="inbox" title="لا توجد إشعارات" description="ستظهر هنا إشعارات الطلبات والرسائل الجديدة." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/70 bg-white shadow-soft">
          {query.data!.notifications.map((n) => {
            const inner = (
              <>
                <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.is_read ? 'bg-cream-100 text-muted' : 'bg-gold-100 text-gold-700'}`}>
                  <BellRing className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm ${n.is_read ? 'font-medium text-brand-900' : 'font-bold text-brand-900'}`}>{n.title}</p>
                  {n.message && <p className="mt-0.5 text-sm text-muted">{n.message}</p>}
                  <p className="mt-1 text-xs text-muted/70">{timeAgo(n.created_at)}</p>
                </div>
                {!n.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-gold-500" aria-label="غير مقروء" />}
              </>
            );
            return (
              <div key={n.id} className={`flex items-start gap-3 border-b border-line/50 px-4 py-3.5 transition-colors last:border-b-0 hover:bg-cream-50 ${n.is_read ? 'bg-white' : 'bg-gold-50/50'}`}>
                {n.link ? (
                  <Link to={n.link} className="flex min-w-0 flex-1 items-start gap-3" onClick={() => !n.is_read && markRead.mutate(n.id)}>
                    {inner}
                  </Link>
                ) : (
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    {inner}
                    {!n.is_read && (
                      <button onClick={() => markRead.mutate(n.id)} className="mt-0.5 rounded-lg p-1.5 text-muted hover:bg-cream-200 hover:text-brand-900" aria-label="تحديد كمقروء">
                        <MailOpen className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
