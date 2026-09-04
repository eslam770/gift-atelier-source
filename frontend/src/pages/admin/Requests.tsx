import { useQuery } from '@tanstack/react-query';
import { Eye, Search, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, Pagination, PageLoader } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import { formatDateTime, formatSAR } from '@/lib/format';
import { REQUEST_STATUS_META, type CustomRequest, type RequestStatus } from '@/types';

const statusOptions: Array<{ value: string; label: string }> = [
  { value: '', label: 'كل الحالات' },
  ...Object.entries(REQUEST_STATUS_META).map(([k, v]) => ({ value: k, label: v.label })),
];

export default function Requests() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['admin-requests', { search, status, page }],
    queryFn: () =>
      api<{ requests: CustomRequest[]; total: number; pages: number }>(
        `/admin/custom-requests?search=${encodeURIComponent(search)}&status=${status}&page=${page}&limit=12`
      ).then((r) => r),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-brand-900">الطلبات المخصصة</h2>
          <p className="text-sm text-muted">{query.data ? `${query.data.total} طلب تصميم` : ''}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              className="input !w-full sm:!w-60 !pl-3 pr-9"
              placeholder="بحث بالرقم، الاسم، الفكرة…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="input !w-auto" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="الحالة">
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
      ) : query.data!.requests.length === 0 ? (
        <EmptyState icon="inbox" title="لا توجد طلبات مخصصة" description="ستظهر هنا طلبات العملاء لتصميم هدايا خاصة." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-line/70 bg-white shadow-soft">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-cream-100 text-brand-900">
                <tr>
                  <th className="px-4 py-3 text-right font-semibold">الرقم</th>
                  <th className="px-4 py-3 text-right font-semibold">العميل</th>
                  <th className="px-4 py-3 text-right font-semibold">المناسبة</th>
                  <th className="px-4 py-3 text-right font-semibold">الفكرة</th>
                  <th className="px-4 py-3 text-left font-semibold">الميزانية</th>
                  <th className="px-4 py-3 text-center font-semibold">الحالة</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {query.data!.requests.map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-cream-50/60">
                    <td className="px-4 py-3 font-bold text-brand-900" dir="ltr">{r.request_number}</td>
                    <td className="px-4 py-3 text-muted">{r.customer_name}<br /><span dir="ltr" className="text-xs">{r.phone}</span></td>
                    <td className="px-4 py-3 text-muted">{r.occasion || '—'}</td>
                    <td className="max-w-[220px] px-4 py-3">
                      <p className="line-clamp-1 text-muted">{r.idea}</p>
                      <p className="text-xs text-muted/70">{formatDateTime(r.created_at)}</p>
                    </td>
                    <td className="px-4 py-3 text-left font-semibold text-gold-600">{r.budget ? formatSAR(r.budget) : '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`chip ${REQUEST_STATUS_META[r.status as RequestStatus].color}`}>{REQUEST_STATUS_META[r.status as RequestStatus].label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/admin/requests/${r.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:text-gold-500">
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
