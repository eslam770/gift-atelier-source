import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, ClipboardList, Download, Phone, Save, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StatusTimeline } from '@/components/StatusTimeline';
import { PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { useToast } from '@/components/ui/Toast';
import { api, patch } from '@/lib/api';
import { formatDate, formatDateTime, formatSAR } from '@/lib/format';
import { REQUEST_FLOW, REQUEST_STATUS_META, type CustomRequest, type RequestStatus } from '@/types';

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');

  const query = useQuery({
    queryKey: ['admin-request', id],
    queryFn: () => api<{ request: CustomRequest }>(`/admin/custom-requests/${id}`).then((r) => r.request),
  });

  const request: CustomRequest | undefined = query.data;
  const currentNote = note !== '' ? note : request?.internal_note || '';

  const statusMutation = useMutation({
    mutationFn: (status: RequestStatus) => patch(`/admin/custom-requests/${id}/status`, { status }),
    onSuccess: () => {
      toast('تم تحديث حالة الطلب');
      queryClient.invalidateQueries({ queryKey: ['admin-request', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (e: Error) => toast(e.message, 'error'),
  });

  const noteMutation = useMutation({
    mutationFn: () => patch(`/admin/custom-requests/${id}/note`, { internalNote: currentNote }),
    onSuccess: () => {
      toast('تم حفظ الملاحظة الداخلية');
      queryClient.invalidateQueries({ queryKey: ['admin-request', id] });
    },
    onError: (e: Error) => toast(e.message, 'error'),
  });

  if (query.isLoading) return <PageLoader />;
  if (!request)
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
        الطلب غير موجود — {query.error?.message}
      </div>
    );

  return (
    <div className="space-y-6">
      <Link to="/admin/requests" className="btn-ghost text-sm">
        <ArrowRight className="h-4 w-4" /> كل الطلبات المخصصة
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-soft border border-line/70">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-gold-300">
            <ClipboardList className="h-6 w-6" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-bold text-brand-900" dir="ltr">{request.request_number}</h2>
            <p className="text-sm text-muted">أُرسل في {formatDateTime(request.created_at)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`chip ${REQUEST_STATUS_META[request.status].color}`}>{REQUEST_STATUS_META[request.status].label}</span>
          <select
            className="input !w-auto !py-2 text-sm"
            value={request.status}
            onChange={(e) => statusMutation.mutate(e.target.value as RequestStatus)}
            aria-label="تغيير الحالة"
          >
            {Object.entries(REQUEST_STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-soft border border-line/70">
        <StatusTimeline current={request.status} flow={REQUEST_FLOW} labels={Object.fromEntries(Object.entries(REQUEST_STATUS_META).map(([k, v]) => [k, v.label]))} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-line/70 bg-white p-6 shadow-soft">
            <h3 className="font-display text-lg font-bold text-brand-900">فكرة الهدية</h3>
            <p className="mt-3 leading-relaxed text-muted">{request.idea}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {request.occasion && <Info label="المناسبة" value={request.occasion} />}
              {request.gift_type && <Info label="نوع الطلب" value={request.gift_type} />}
              {request.budget && <Info label="الميزانية" value={formatSAR(request.budget)} />}
              {request.quantity > 1 && <Info label="الكمية" value={`${request.quantity}`} />}
              {request.deadline && <Info label="الموعد المطلوب" value={formatDate(request.deadline)} />}
              {request.colors && <Info label="الألوان" value={request.colors} />}
              {request.recipient_name && <Info label="مستلم الهدية" value={request.recipient_name} />}
            </div>
            {request.inscription_text && (
              <div className="mt-4 rounded-xl bg-gold-50 p-4">
                <p className="text-xs font-semibold text-gold-700">النص المكتوب</p>
                <p className="mt-1 font-display text-xl text-gold-700">«{request.inscription_text}»</p>
              </div>
            )}
          </div>

          {request.files.length > 0 && (
            <div className="rounded-2xl border border-line/70 bg-white p-6 shadow-soft">
              <h3 className="font-display text-lg font-bold text-brand-900">الملفات المرفوعة ({request.files.length})</h3>
              <div className="mt-4 flex flex-wrap gap-4">
                {request.files.map((f) =>
                  f.mime_type?.startsWith('image/') ? (
                    <div key={f.id}>
                      <a href={f.path} target="_blank" rel="noreferrer" className="block h-28 w-28 overflow-hidden rounded-xl border border-line shadow-soft transition-transform hover:scale-105">
                        <SmartImage src={f.path} alt={f.filename} ratio="1/1" />
                      </a>
                      <a href={f.path} download={f.filename} className="mt-1 flex items-center gap-1 text-xs text-gold-600 hover:text-gold-500" dir="ltr">
                        <Download className="h-3 w-3" /> تحميل
                      </a>
                    </div>
                  ) : (
                    <a key={f.id} href={f.path} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl border border-line bg-cream-50 p-3 text-sm text-brand-900 hover:border-gold-400">
                      <Download className="h-4 w-4 text-gold-500" />
                      <span dir="ltr">{f.filename}</span>
                    </a>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
            <h3 className="mb-3 font-display text-lg font-bold text-brand-900">بيانات العميل</h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2 font-semibold text-brand-900"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream-100 text-brand-700"><User className="h-4 w-4" /></span>{request.customer_name}</p>
              <p className="flex items-center gap-2 text-muted"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cream-100 text-brand-700"><Phone className="h-4 w-4" /></span><span dir="ltr">{request.phone}</span></p>
              {request.email && <p className="text-muted" dir="ltr">{request.email}</p>}
              {request.notes && (
                <div className="rounded-xl bg-cream-100 p-3 text-muted">
                  <p className="text-xs font-semibold text-brand-900">ملاحظات العميل</p>
                  <p className="mt-1">{request.notes}</p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
            <h3 className="mb-3 font-display text-lg font-bold text-brand-900">ملاحظة داخلية</h3>
            <textarea
              className="input min-h-24 resize-none"
              value={currentNote}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ملاحظات خاصة بك لا تظهر للعميل…"
            />
            <button className="btn-primary mt-3 w-full !py-2 text-xs" onClick={() => noteMutation.mutate()} disabled={noteMutation.isPending}>
              <Save className="h-4 w-4" /> حفظ الملاحظة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-0.5 font-semibold text-brand-900">{value}</p>
    </div>
  );
}
