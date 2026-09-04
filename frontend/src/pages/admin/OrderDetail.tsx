import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, MapPin, Package, Phone } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StatusTimeline } from '@/components/StatusTimeline';
import { PageLoader } from '@/components/ui/Feedback';
import { useToast } from '@/components/ui/Toast';
import { api, patch } from '@/lib/api';
import { formatDateTime, formatSAR } from '@/lib/format';
import { ORDER_FLOW, ORDER_STATUS_META, type Order, type OrderStatus } from '@/types';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['admin-order', id],
    queryFn: () => api<{ order: Order }>(`/admin/orders/${id}`).then((r) => r.order),
  });

  const statusMutation = useMutation({
    mutationFn: (status: OrderStatus) => patch(`/admin/orders/${id}/status`, { status }),
    onSuccess: () => {
      toast('تم تحديث حالة الطلب');
      queryClient.invalidateQueries({ queryKey: ['admin-order', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (e: Error) => toast(e.message, 'error'),
  });

  if (query.isLoading) return <PageLoader />;
  const order = query.data!;

  return (
    <div className="space-y-6">
      <Link to="/admin/orders" className="btn-ghost text-sm">
        <ArrowRight className="h-4 w-4" /> كل الطلبات
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-soft border border-line/70">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900" dir="ltr">{order.order_number}</h2>
          <p className="text-sm text-muted">أنشئ في {formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`chip ${ORDER_STATUS_META[order.status].color}`}>{ORDER_STATUS_META[order.status].label}</span>
          <select
            className="input !w-auto !py-2 text-sm"
            value={order.status}
            onChange={(e) => statusMutation.mutate(e.target.value as OrderStatus)}
            aria-label="تغيير حالة الطلب"
          >
            {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
        <StatusTimeline current={order.status} flow={ORDER_FLOW} labels={Object.fromEntries(Object.entries(ORDER_STATUS_META).map(([k, v]) => [k, v.label]))} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 overflow-hidden rounded-2xl border border-line/70 bg-white shadow-soft">
          <h3 className="border-b border-line px-5 py-4 font-display text-lg font-bold text-brand-900">العناصر</h3>
          <div className="divide-y divide-line/70">
            {order.items.map((it) => (
              <div key={it.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-semibold text-brand-900">{it.product_name}</p>
                  <p className="text-sm text-muted">الكمية: {it.quantity} × {formatSAR(it.price)}</p>
                </div>
                <span className="font-bold text-gold-600">{formatSAR(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-line bg-cream-50 px-5 py-4">
            <div className="flex justify-between py-1 text-sm text-muted"><span>المجموع الفرعي</span><span>{formatSAR(order.items_total)}</span></div>
            <div className="flex justify-between py-1 text-sm text-muted"><span>التوصيل</span><span>{order.shipping_fee === 0 ? 'مجاني' : formatSAR(order.shipping_fee)}</span></div>
            <div className="flex justify-between pt-2 text-lg font-bold text-brand-900"><span>الإجمالي</span><span className="text-gold-600">{formatSAR(order.total)}</span></div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
            <h3 className="mb-3 font-display text-lg font-bold text-brand-900">بيانات العميل</h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2 text-brand-900 font-semibold"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream-100 text-brand-700"><Package className="h-4 w-4" /></span>{order.customer_name}</p>
              <p className="flex items-center gap-2 text-muted"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream-100 text-brand-700"><Phone className="h-4 w-4" /></span><span dir="ltr">{order.customer_phone}</span></p>
              {order.customer_email && <p className="text-muted" dir="ltr">{order.customer_email}</p>}
            </div>
          </div>
          <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-brand-900"><MapPin className="h-4 w-4 text-gold-500" /> التوصيل</h3>
            <p className="text-sm text-muted">{order.address}</p>
            {order.notes && <p className="mt-3 rounded-xl bg-cream-100 p-3 text-sm text-brand-900"><span className="font-semibold">ملاحظات:</span> {order.notes}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
