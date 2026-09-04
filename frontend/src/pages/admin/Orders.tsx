import { useQuery } from '@tanstack/react-query';
import { Eye, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, Pagination, PageLoader } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatDateTime, formatSAR } from '@/lib/format';
import { ORDER_STATUS_META, type Order, type OrderStatus } from '@/types';

const statusOptions: Array<{ value: string; label: string }> = [
  { value: '', label: 'كل الحالات' },
  ...Object.entries(ORDER_STATUS_META).map(([k, v]) => ({ value: k, label: v.label })),
];

export default function Orders() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin-orders', { search, status, page }],
    queryFn: () =>
      api<{ orders: Order[]; total: number; pages: number }>(
        `/admin/orders?search=${encodeURIComponent(search)}&status=${status}&page=${page}&limit=12`
      ).then((r) => r),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900">إدارة الطلبات</h2>
          <p className="text-sm text-muted">{query.data ? `${query.data.total} طلب` : ''}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="input !w-full sm:!w-56 !pl-3 pr-9"
              placeholder="بحث بالرقم، الاسم، الجوال"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="حالة الطلب">
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {query.isLoading ? (
        <PageLoader />
      ) : query.isError ? (
        <ErrorState message={query.error?.message} onRetry={() => query.refetch()} />
      ) : query.data!.orders.length === 0 ? (
        <EmptyState icon="package" title="لا توجد طلبات" description="جرّب تغيير الفلاتر أو انتظر وصول الطلبات الجديدة." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-soft">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-cream-100 text-brand-900">
                <tr>
                  <th className="px-4 py-3 text-right font-semibold">رقم الطلب</th>
                  <th className="px-4 py-3 text-right font-semibold">العميل</th>
                  <th className="px-4 py-3 text-right font-semibold">التاريخ</th>
                  <th className="px-4 py-3 text-center font-semibold">العناصر</th>
                  <th className="px-4 py-3 text-left font-semibold">الإجمالي</th>
                  <th className="px-4 py-3 text-center font-semibold">الحالة</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {query.data!.orders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-cream-50/60">
                    <td className="px-4 py-3 font-bold text-brand-900" dir="ltr">{o.order_number}</td>
                    <td className="px-4 py-3 text-muted">{o.customer_name}<br /><span dir="ltr" className="text-xs">{o.customer_phone}</span></td>
                    <td className="px-4 py-3 text-xs text-muted">{formatDateTime(o.created_at)}</td>
                    <td className="px-4 py-3 text-center text-muted">{(o as Order & { item_count?: number }).item_count ?? '-'}</td>
                    <td className="px-4 py-3 text-left font-bold text-gold-600">{formatSAR(o.total)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`chip ${ORDER_STATUS_META[o.status as OrderStatus].color}`}>{ORDER_STATUS_META[o.status as OrderStatus].label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/admin/orders/${o.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-gold-500">
                        <Eye className="h-4 w-4" /> عرض
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={query.data!.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
