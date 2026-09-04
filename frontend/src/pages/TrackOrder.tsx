import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { StatusTimeline } from '@/components/StatusTimeline';
import { ErrorState, PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { ErrorBanner } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { formatDate, formatDateTime, formatSAR } from '@/lib/format';
import { ORDER_FLOW, ORDER_STATUS_META, REQUEST_FLOW, REQUEST_STATUS_META, type CustomRequest, type Order } from '@/types';

export default function TrackOrder() {
  const [params] = useSearchParams();
  const [type, setType] = useState<'order' | 'request'>(() => (params.get('type') === 'request' ? 'request' : 'order'));
  const [number, setNumber] = useState(params.get('number') || '');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState<{ number: string; type: typeof type } | null>(() => {
    const n = params.get('number');
    return n ? { number: n, type: params.get('type') === 'request' ? 'request' : 'order' } : null;
  });
  const [error, setError] = useState<string | null>(null);

  const query = useQuery<{ kind: 'order'; order: Order } | { kind: 'request'; request: CustomRequest }>({
    queryKey: ['track', submitted?.number, submitted?.type],
    queryFn: async () => {
      const s = submitted;
      if (!s) throw new Error('أدخل رقم الطلب أولاً');
      if (s.type === 'order') {
        const r = await api<{ order: Order }>(`/orders/track?number=${s.number}&phone=${encodeURIComponent(phone)}`);
        return { kind: 'order' as const, order: r.order };
      }
      const r = await api<{ request: CustomRequest }>(`/custom-requests/track?number=${s.number}&phone=${encodeURIComponent(phone)}`);
      return { kind: 'request' as const, request: r.request };
    },
    enabled: !!submitted,
    retry: false,
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!number.trim()) {
      setError('أدخل رقم الطلب');
      return;
    }
    setError(null);
    setSubmitted({ number: number.trim(), type });
  };

  return (
    <div className="py-10 sm:py-14">
      <div className="container-x max-w-3xl">
        <div className="text-center">
          <p className="eyebrow justify-center !inline-flex">تتبع الطلب</p>
          <h1 className="section-title mt-3">أين وصل طلبك؟</h1>
          <p className="section-sub mx-auto">أدخل رقم الطلب ورقم الجوال المستخدم عند الطلب لمتابعة الحالة لحظة بلحظة.</p>
        </div>

        <div className="mt-10 rounded-[2rem] border border-line/70 bg-white p-6 shadow-card sm:p-10">
          {/* Type toggle */}
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-cream-100 p-1">
            <button
              onClick={() => setType('order')}
              className={`rounded-lg py-2.5 text-sm font-bold transition-all ${type === 'order' ? 'bg-white text-brand-900 shadow-soft' : 'text-muted'}`}
            >
              طلب منتج
            </button>
            <button
              onClick={() => setType('request')}
              className={`rounded-lg py-2.5 text-sm font-bold transition-all ${type === 'request' ? 'bg-white text-brand-900 shadow-soft' : 'text-muted'}`}
            >
              طلب هدية مخصصة
            </button>
          </div>

          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <div>
              <label className="label" htmlFor="t-number">رقم الطلب</label>
              <input id="t-number" className="input" value={number} onChange={(e) => setNumber(e.target.value)} placeholder={type === 'order' ? 'ORD-XXXXXXXX' : 'REQ-XXXXXXXX'} dir="ltr" />
            </div>
            <div>
              <label className="label" htmlFor="t-phone">رقم الجوال</label>
              <input id="t-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xxxxxxxx" dir="ltr" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn-primary w-full !py-2.5">
                <Search className="h-4 w-4" />
                تتبع
              </button>
            </div>
          </form>

          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>

          {query.isLoading && submitted && <div className="mt-6"><PageLoader label="جارٍ جلب حالة الطلب…" /></div>}
          {query.isError && submitted && (
            <div className="mt-6">
              <ErrorState message={(query.error as Error | null)?.message} onRetry={() => query.refetch()} />
            </div>
          )}

          {query.data && (
            <div className="mt-8 space-y-8">
              {query.data.kind === 'order' ? (
                <OrderTrackView order={query.data.order} />
              ) : (
                <RequestTrackView request={query.data.request} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function OrderTrackView({ order }: { order: Order }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-bold text-brand-900">الطلب <span dir="ltr">{order.order_number}</span></p>
          <p className="text-sm text-muted">تم إرساله في {formatDateTime(order.created_at)}</p>
        </div>
        <span className={`chip ${ORDER_STATUS_META[order.status].color}`}>{ORDER_STATUS_META[order.status].label}</span>
      </div>

      <div className="mt-6 overflow-x-auto no-scrollbar">
        <StatusTimeline current={order.status} flow={ORDER_FLOW} labels={Object.fromEntries(Object.entries(ORDER_STATUS_META).map(([k, v]) => [k, v.label]))} />
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-line/70">
        <table className="w-full text-sm">
          <thead className="bg-cream-100 text-brand-900">
            <tr>
              <th className="px-4 py-3 text-right font-semibold">المنتج</th>
              <th className="px-4 py-3 text-center font-semibold">الكمية</th>
              <th className="px-4 py-3 text-left font-semibold">السعر</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70 bg-white">
            {order.items.map((it) => (
              <tr key={it.id}>
                <td className="px-4 py-3 text-brand-900">{it.product_name}</td>
                <td className="px-4 py-3 text-center text-muted">{it.quantity}</td>
                <td className="px-4 py-3 text-left font-semibold text-brand-900">{formatSAR(it.price * it.quantity)}</td>
              </tr>
            ))}
            <tr className="bg-cream-50">
              <td colSpan={2} className="px-4 py-3 text-left font-semibold text-brand-900">الإجمالي</td>
              <td className="px-4 py-3 text-left font-bold text-gold-600">{formatSAR(order.total)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-cream-100/70 p-4 text-sm">
          <p className="font-bold text-brand-900">عنوان التوصيل</p>
          <p className="mt-1 text-muted">{order.address}</p>
        </div>
        {order.notes && (
          <div className="rounded-xl bg-cream-100/70 p-4 text-sm">
            <p className="font-bold text-brand-900">ملاحظات</p>
            <p className="mt-1 text-muted">{order.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function RequestTrackView({ request }: { request: CustomRequest }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xl font-bold text-brand-900">الطلب المخصص <span dir="ltr">{request.request_number}</span></p>
          <p className="text-sm text-muted">أُرسل في {formatDateTime(request.created_at)}</p>
        </div>
        <span className={`chip ${REQUEST_STATUS_META[request.status].color}`}>{REQUEST_STATUS_META[request.status].label}</span>
      </div>

      <div className="mt-6 overflow-x-auto no-scrollbar">
        <StatusTimeline current={request.status} flow={REQUEST_FLOW} labels={Object.fromEntries(Object.entries(REQUEST_STATUS_META).map(([k, v]) => [k, v.label]))} />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-cream-100/70 p-4 text-sm">
          <p className="font-bold text-brand-900">فكرة الهدية</p>
          <p className="mt-1 leading-relaxed text-muted">{request.idea}</p>
        </div>
        <div className="space-y-3 text-sm">
          {request.occasion && (
            <p className="text-muted"><span className="font-bold text-brand-900">المناسبة:</span> {request.occasion}</p>
          )}
          {request.gift_type && (
            <p className="text-muted"><span className="font-bold text-brand-900">النوع:</span> {request.gift_type}</p>
          )}
          {request.budget && (
            <p className="text-muted"><span className="font-bold text-brand-900">الميزانية:</span> {formatSAR(request.budget)}</p>
          )}
          {request.deadline && (
            <p className="text-muted"><span className="font-bold text-brand-900">الموعد المطلوب:</span> {formatDate(request.deadline)}</p>
          )}
          {request.colors && (
            <p className="text-muted"><span className="font-bold text-brand-900">الألوان:</span> {request.colors}</p>
          )}
        </div>
      </div>

      {request.files.length > 0 && (
        <div className="mt-6">
          <p className="mb-3 text-sm font-bold text-brand-900">الملفات المرفوعة</p>
          <div className="flex flex-wrap gap-3">
            {request.files.map((f) =>
              f.mime_type?.startsWith('image/') ? (
                <a key={f.id} href={f.path} target="_blank" rel="noreferrer" className="h-20 w-20 overflow-hidden rounded-xl border border-line">
                  <SmartImage src={f.path} alt={f.filename} ratio="1/1" />
                </a>
              ) : (
                <a key={f.id} href={f.path} target="_blank" rel="noreferrer" className="chip bg-white border border-line text-brand-900">
                  {f.filename}
                </a>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
