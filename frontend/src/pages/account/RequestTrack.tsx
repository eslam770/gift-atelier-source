import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { StatusTimeline } from '@/components/StatusTimeline';
import { ErrorState, PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { api } from '@/lib/api';
import { formatDate, formatDateTime, formatSAR } from '@/lib/format';
import { REQUEST_FLOW, REQUEST_STATUS_META, type CustomRequest } from '@/types';

export default function RequestTrack() {
  const { number } = useParams<{ number: string }>();
  const query = useQuery({
    queryKey: ['account-request', number],
    queryFn: () => api<{ request: CustomRequest }>(`/account/requests/${number}`).then((r) => r.request),
  });

  if (query.isLoading) return <PageLoader />;
  if (query.isError) return <div className="container-x py-16"><ErrorState message={query.error?.message} /></div>;
  const request = query.data!;

  return (
    <div className="container-x max-w-3xl py-10">
      <Link to="/account" className="btn-ghost mb-6 text-sm">
        <ArrowRight className="h-4 w-4" /> العودة لحسابي
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-gold-300">
            <ClipboardList className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-brand-900" dir="ltr">{request.request_number}</h1>
            <p className="text-sm text-muted">{formatDateTime(request.created_at)}</p>
          </div>
        </div>
        <span className={`chip ${REQUEST_STATUS_META[request.status].color}`}>{REQUEST_STATUS_META[request.status].label}</span>
      </div>

      <div className="mt-8 rounded-2xl border border-line/70 bg-white p-6 shadow-soft">
        <StatusTimeline current={request.status} flow={REQUEST_FLOW} labels={Object.fromEntries(Object.entries(REQUEST_STATUS_META).map(([k, v]) => [k, v.label]))} />
      </div>

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
          <p className="font-bold text-brand-900">فكرة الهدية</p>
          <p className="mt-1 leading-relaxed text-muted">{request.idea}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-line/70 bg-white p-5 text-sm shadow-soft">
            <p className="font-bold text-brand-900">تفاصيل</p>
            <ul className="mt-2 space-y-1.5 text-muted">
              {request.occasion && <li><span className="font-semibold text-brand-900">المناسبة:</span> {request.occasion}</li>}
              {request.gift_type && <li><span className="font-semibold text-brand-900">النوع:</span> {request.gift_type}</li>}
              {request.budget && <li><span className="font-semibold text-brand-900">الميزانية:</span> {formatSAR(request.budget)}</li>}
              {request.deadline && <li><span className="font-semibold text-brand-900">الموعد:</span> {formatDate(request.deadline)}</li>}
              {request.colors && <li><span className="font-semibold text-brand-900">الألوان:</span> {request.colors}</li>}
              {request.recipient_name && <li><span className="font-semibold text-brand-900">مستلم الهدية:</span> {request.recipient_name}</li>}
            </ul>
          </div>
          {request.inscription_text && (
            <div className="rounded-2xl border border-line/70 bg-white p-5 text-sm shadow-soft">
              <p className="font-bold text-brand-900">النص المكتوب</p>
              <p className="mt-1 font-display text-lg text-gold-600">«{request.inscription_text}»</p>
            </div>
          )}
        </div>

        {request.files.length > 0 && (
          <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
            <p className="mb-3 font-bold text-brand-900">الملفات المرفوعة</p>
            <div className="flex flex-wrap gap-3">
              {request.files.map((f) =>
                f.mime_type?.startsWith('image/') ? (
                  <a key={f.id} href={f.path} target="_blank" rel="noreferrer" className="h-20 w-20 overflow-hidden rounded-xl border border-line">
                    <SmartImage src={f.path} alt={f.filename} ratio="1/1" />
                  </a>
                ) : (
                  <a key={f.id} href={f.path} target="_blank" rel="noreferrer" className="chip bg-cream-100 text-brand-900">
                    {f.filename}
                  </a>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
