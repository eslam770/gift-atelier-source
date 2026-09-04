import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  Package,
  ShoppingCart,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageLoader, Skeleton } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatSAR, shortNumber } from '@/lib/format';
import { ORDER_STATUS_META, REQUEST_STATUS_META } from '@/types';

interface OverviewData {
  overview: {
    orders: number; ordersPending: number; ordersInProgress: number; ordersCompleted: number;
    revenue: number; requests: number; requestsNew: number; requestsInProgress: number; requestsCompleted: number;
    products: number; productsActive: number; customers: number; portfolio: number;
  };
  salesByDay: Array<{ date: string; orders: number; revenue: number }>;
  ordersByStatus: Array<{ status: string; c: number }>;
  requestsByStatus: Array<{ status: string; c: number }>;
  recentOrders: Array<{ id: number; order_number: string; customer_name: string; total: number; status: string; created_at: string }>;
  recentRequests: Array<{ id: number; request_number: string; customer_name: string; occasion: string | null; status: string; created_at: string }>;
}

const barColors = ['#2c5446', '#c6a15b', '#5f8575', '#8aa99b', '#d9bd78', '#b03a3a'];

export default function Overview() {
  const query = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => api<OverviewData>('/admin/overview').then((r) => r),
  });

  if (query.isLoading) return <OverviewSkeleton />;
  if (query.isError)
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
        تعذر تحميل البيانات — {query.error?.message}
      </div>
    );

  const d = query.data!;
  const stats = [
    { label: 'إجمالي الطلبات', value: d.overview.orders, icon: ShoppingCart, color: 'bg-emerald-100 text-emerald-700', link: '/admin/orders' },
    { label: 'طلبات جديدة', value: d.overview.ordersPending, icon: Sparkles, color: 'bg-amber-100 text-amber-700', link: '/admin/orders' },
    { label: 'طلبات مخصصة', value: d.overview.requests, icon: ClipboardList, color: 'bg-sky-100 text-sky-700', link: '/admin/requests' },
    { label: 'مخصصة جديدة', value: d.overview.requestsNew, icon: Sparkles, color: 'bg-violet-100 text-violet-700', link: '/admin/requests' },
    { label: 'المنتجات', value: d.overview.products, icon: Boxes, color: 'bg-teal-100 text-teal-700', link: '/admin/products' },
    { label: 'العملاء', value: d.overview.customers, icon: Users, color: 'bg-indigo-100 text-indigo-700', link: '/admin/orders' },
  ];

  const chartData = d.salesByDay.map((s) => ({ ...s, label: s.date.slice(5) }));

  return (
    <div className="space-y-6">
      {/* Revenue banner */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-6 text-cream-50 shadow-card lg:col-span-2">
          <div className="absolute -top-10 -left-10 h-40 w-40 rounded-full bg-gold-400/15 blur-2xl" />
          <p className="text-sm text-cream-100/70">إجمالي الإيرادات (طلبات مُسلّمة)</p>
          <p className="mt-1 font-display text-4xl font-bold text-gold-300">{formatSAR(d.overview.revenue)}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="chip bg-white/10 text-cream-100">في تقدم: {d.overview.ordersInProgress} طلب</span>
            <span className="chip bg-white/10 text-cream-100">مكتمل: {d.overview.ordersCompleted}</span>
            <span className="chip bg-white/10 text-cream-100">مخصص في تقدم: {d.overview.requestsInProgress}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col justify-center rounded-2xl bg-white p-5 shadow-soft border border-line/70">
            <CircleDollarSign className="h-5 w-5 text-gold-500" />
            <p className="mt-2 text-2xl font-bold text-brand-900">{shortNumber(d.overview.orders)}</p>
            <p className="text-xs text-muted">طلب منتجات</p>
          </div>
          <div className="flex flex-col justify-center rounded-2xl bg-white p-5 shadow-soft border border-line/70">
            <Package className="h-5 w-5 text-brand-600" />
            <p className="mt-2 text-2xl font-bold text-brand-900">{shortNumber(d.overview.requests)}</p>
            <p className="text-xs text-muted">طلب مخصص</p>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <Link key={s.label} to={s.link} className="group rounded-2xl bg-white p-5 shadow-soft border border-line/70 transition-all hover:-translate-y-0.5 hover:shadow-card">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-2xl font-bold text-brand-900">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
          <h3 className="font-display text-lg font-bold text-brand-900">المبيعات — آخر 14 يوماً</h3>
          <p className="text-xs text-muted">عدد الطلبات والإيرادات اليومية</p>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c6a15b" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#c6a15b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd1" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6b7268' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6b7268' }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e5dfd1', fontSize: 12 }}
                  labelFormatter={(l) => `اليوم ${l}`}
                />
                <Area type="monotone" dataKey="revenue" stroke="#c6a15b" strokeWidth={2} fill="url(#rev)" name="الإيراد (ر.س)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
          <h3 className="font-display text-lg font-bold text-brand-900">توزيع حالات الطلبات</h3>
          <p className="text-xs text-muted">حسب الحالة الحالية</p>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.ordersByStatus} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd1" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 10, fill: '#6b7268' }} tickLine={false} axisLine={false} tickFormatter={(v) => ORDER_STATUS_META[v as keyof typeof ORDER_STATUS_META]?.label?.slice(0, 8) || v} />
                <YAxis tick={{ fontSize: 11, fill: '#6b7268' }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e5dfd1', fontSize: 12 }}
                  labelFormatter={(v) => ORDER_STATUS_META[v as keyof typeof ORDER_STATUS_META]?.label || String(v)}
                />
                <Bar dataKey="c" radius={[8, 8, 0, 0]} name="العدد">
                  {d.ordersByStatus.map((_, i) => (
                    <Cell key={i} fill={barColors[i % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentPanel title="أحدث الطلبات" link="/admin/orders">
          {d.recentOrders.map((o) => (
            <Link key={o.id} to={`/admin/orders/${o.id}`} className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-cream-50">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${ORDER_STATUS_META[o.status as keyof typeof ORDER_STATUS_META]?.dot || 'bg-muted'}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-brand-900" dir="ltr">{o.order_number}</p>
                <p className="truncate text-xs text-muted">{o.customer_name}</p>
              </div>
              <span className="text-sm font-bold text-gold-600">{formatSAR(o.total)}</span>
              <ArrowUpRight className="h-4 w-4 text-muted" />
            </Link>
          ))}
        </RecentPanel>

        <RecentPanel title="أحدث الطلبات المخصصة" link="/admin/requests">
          {d.recentRequests.map((r) => (
            <Link key={r.id} to={`/admin/requests/${r.id}`} className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-cream-50">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${REQUEST_STATUS_META[r.status as keyof typeof REQUEST_STATUS_META]?.dot || 'bg-muted'}`} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-brand-900" dir="ltr">{r.request_number}</p>
                <p className="truncate text-xs text-muted">{r.customer_name} {r.occasion ? `— ${r.occasion}` : ''}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted" />
            </Link>
          ))}
        </RecentPanel>
      </div>
    </div>
  );
}

function RecentPanel({ title, link, children }: { title: string; link: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft border border-line/70">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-display text-lg font-bold text-brand-900">{title}</h3>
        <Link to={link} className="text-xs font-semibold text-gold-600 hover:text-gold-500">عرض الكل</Link>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-44 lg:col-span-2" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-44" />
          <Skeleton className="h-44" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}
