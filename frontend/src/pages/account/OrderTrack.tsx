import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import { StatusTimeline } from '@/components/StatusTimeline';
import { ErrorState, PageLoader } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatDateTime, formatSAR } from '@/lib/format';
import { ORDER_FLOW, ORDER_STATUS_META, type Order } from '@/types';

export default function OrderTrack() {
  const { number } = useParams<{ number: string }>();
  const query = useQuery({
    queryKey: ['account-order', number],
    queryFn: () => api<{ order: Order }>(`/account/orders/${number}`).then((r) => r.order),
  });

  if (query.isLoading) return <PageLoader />;
  if (query.isError) return <div className="container-x py-16"><ErrorState message={query.error?.message} /></div>;
  const order = query.data!;

  return (
    <div className="container-x max-w-3xl py-10">
      <Link to="/account" className="btn-ghost mb-6 text-sm">
        <ArrowRight className="h-4 w-4" /> العودة لحسابي
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-gold-300">
            <Package className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-900" dir="ltr">{order.order_number}</h1>
            <p className="text-sm text-muted">{formatDateTime(order.created_at)}</p>
          </div>
        </div>
        <span className={`chip ${ORDER_STATUS_META[order.status].color}`}>{ORDER_STATUS_META[order.status].label}</span>
      </div>

      <div className="mt-8 rounded-2xl border border-line/70 bg-white p-6 shadow-soft">
        <StatusTimeline current={order.status} flow={ORDER_FLOW} labels={Object.fromEntries(Object.entries(ORDER_STATUS_META).map(([k, v]) => [k, v.label]))} />
      </div>

      <div className="mt-6 space-y-3">
        {order.items.map((it) => (
          <div key={it.id} className="flex items-center gap-4 rounded-2xl border border-line/70 bg-white p-4 shadow-soft">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-brand-700">
              <Package className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-brand-900">{it.product_name}</p>
              <p className="text-sm text-muted">الكمية: {it.quantity}</p>
            </div>
            <span className="font-bold text-gold-600">{formatSAR(it.price * it.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line/70 bg-white p-5 text-sm shadow-soft">
          <p className="font-bold text-brand-900">عنوان التوصيل</p>
          <p className="mt-1 text-muted">{order.address}</p>
          <p className="mt-2 text-muted">الجوال: <span dir="ltr">{order.customer_phone}</span></p>
        </div>
        <div className="rounded-2xl border border-line/70 bg-white p-5 text-sm shadow-soft">
          <div className="flex justify-between py-1 text-muted"><span>المجموع</span><span>{formatSAR(order.items_total)}</span></div>
          <div className="flex justify-between py-1 text-muted"><span>التوصيل</span><span>{order.shipping_fee === 0 ? 'مجاني' : formatSAR(order.shipping_fee)}</span></div>
          <div className="mt-1 flex justify-between border-t border-line pt-2 font-bold text-brand-900"><span>الإجمالي</span><span className="text-gold-600">{formatSAR(order.total)}</span></div>
        </div>
      </div>
    </div>
  );
}
