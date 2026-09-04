import { useQuery } from '@tanstack/react-query';
import { Bell, ClipboardList, History, Package, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, PageLoader } from '@/components/ui/Feedback';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/api';
import { formatDateTime, formatSAR, timeAgo } from '@/lib/format';
import { ORDER_STATUS_META, REQUEST_STATUS_META, type CustomRequest, type Notification, type Order } from '@/types';
import { ProfileTab } from './ProfileTab';

type Tab = 'orders' | 'requests' | 'notifications' | 'profile';

export default function Account() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('orders');

  const ordersQuery = useQuery({
    queryKey: ['account-orders'],
    queryFn: () => api<{ orders: Order[] }>('/account/orders').then((r) => r.orders),
  });
  const requestsQuery = useQuery({
    queryKey: ['account-requests'],
    queryFn: () => api<{ requests: CustomRequest[] }>('/account/requests').then((r) => r.requests),
  });
  const notifQuery = useQuery({
    queryKey: ['account-notifications'],
    queryFn: () => api<{ notifications: Notification[]; unread: number }>('/account/notifications').then((r) => r),
  });

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'orders', label: 'طلباتي', icon: Package, count: ordersQuery.data?.length },
    { id: 'requests', label: 'الطلبات المخصصة', icon: ClipboardList, count: requestsQuery.data?.length },
    { id: 'notifications', label: 'الإشعارات', icon: Bell, count: notifQuery.data?.unread },
    { id: 'profile', label: 'بياناتي', icon: User },
  ];

  return (
    <div className="py-8 sm:py-12">
      <div className="container-x">
        <div className="flex flex-col gap-1">
          <p className="eyebrow">حسابي</p>
          <h1 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl">مرحباً، {user?.name}</h1>
          <p className="text-muted">تابع طلباتك وبياناتك من مكان واحد.</p>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto no-scrollbar border-b border-line pb-px">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-t-xl border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                tab === t.id ? 'border-brand-700 bg-cream-100 text-brand-900' : 'border-transparent text-muted hover:text-brand-900'
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              {t.count !== undefined && t.count > 0 && (
                <span className="rounded-full bg-gold-400 px-1.5 py-0.5 text-[10px] font-bold text-brand-900">{t.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === 'orders' &&
            (ordersQuery.isLoading ? (
              <PageLoader />
            ) : ordersQuery.data!.length === 0 ? (
              <EmptyState
                icon="package"
                title="لا توجد طلبات بعد"
                description="عندما تطلب منتجاً من المتجر سيظهر هنا لتتابع حالته."
                action={<Link to="/shop" className="btn-gold">تصفح المتجر</Link>}
              />
            ) : (
              <div className="space-y-4">
                {ordersQuery.data!.map((o) => (
                  <Link key={o.id} to={`/account/orders/${o.order_number}`} className="block rounded-2xl border border-line/70 bg-white p-5 shadow-soft transition-all hover:shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream-100 text-brand-700">
                          <History className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-bold text-brand-900" dir="ltr">{o.order_number}</p>
                          <p className="text-xs text-muted">{formatDateTime(o.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`chip ${ORDER_STATUS_META[o.status].color}`}>{ORDER_STATUS_META[o.status].label}</span>
                        <span className="font-bold text-gold-600">{formatSAR(o.total)}</span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-muted">{o.items.map((i) => `${i.product_name} ×${i.quantity}`).join('، ')}</p>
                  </Link>
                ))}
              </div>
            ))}

          {tab === 'requests' &&
            (requestsQuery.isLoading ? (
              <PageLoader />
            ) : requestsQuery.data!.length === 0 ? (
              <EmptyState
                icon="inbox"
                title="لا توجد طلبات مخصصة"
                description="ابدأ بتصميم هديتك المخصصة وستجدها هنا."
                action={<Link to="/custom" className="btn-gold">صمّم هديتك</Link>}
              />
            ) : (
              <div className="space-y-4">
                {requestsQuery.data!.map((r) => (
                  <Link key={r.id} to={`/account/requests/${r.request_number}`} className="block rounded-2xl border border-line/70 bg-white p-5 shadow-soft transition-all hover:shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream-100 text-brand-700">
                          <ClipboardList className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="font-bold text-brand-900" dir="ltr">{r.request_number}</p>
                          <p className="text-xs text-muted">{formatDateTime(r.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`chip ${REQUEST_STATUS_META[r.status].color}`}>{REQUEST_STATUS_META[r.status].label}</span>
                        {r.budget && <span className="text-sm font-bold text-gold-600">{formatSAR(r.budget)}</span>}
                      </div>
                    </div>
                    <p className="mt-3 line-clamp-1 text-sm text-muted">{r.idea}</p>
                  </Link>
                ))}
              </div>
            ))}

          {tab === 'notifications' && (
            <NotificationsList notifications={notifQuery.data?.notifications || []} loading={notifQuery.isLoading} />
          )}

          {tab === 'profile' && <ProfileTab />}
        </div>
      </div>
    </div>
  );
}

export function NotificationsList({ notifications, loading }: { notifications: Notification[]; loading: boolean }) {
  if (loading) return <PageLoader />;
  if (notifications.length === 0)
    return <EmptyState icon="inbox" title="لا توجد إشعارات" description="ستصلك هنا التحديثات الخاصة بطلباتك." />;
  return (
    <div className="space-y-3">
      {notifications.map((n) => (
        <div key={n.id} className={`flex items-start gap-3 rounded-2xl border p-4 ${n.is_read ? 'border-line/70 bg-white' : 'border-gold-300 bg-gold-50'}`}>
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gold-600 shadow-soft">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-brand-900">{n.title}</p>
            {n.message && <p className="mt-0.5 text-sm text-muted">{n.message}</p>}
            <p className="mt-1 text-xs text-muted/70">{timeAgo(n.created_at)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
