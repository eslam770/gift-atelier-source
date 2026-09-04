import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Truck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ErrorBanner, useToast } from '@/components/ui/Toast';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Feedback';
import { post } from '@/lib/api';
import { formatSAR } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import type { Order, Product } from '@/types';

export function CheckoutModal({
  open,
  onClose,
  product,
  quantity,
}: {
  open: boolean;
  onClose: () => void;
  product: Product;
  quantity: number;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.name || '',
    customerPhone: '',
    customerEmail: user?.email || '',
    address: '',
    notes: '',
  });
  const [error, setError] = useState<string | null>(null);

  const total = product.price * quantity;
  const shipping = total > 300 ? 0 : 25;

  const mutation = useMutation({
    mutationFn: () =>
      post<{ order: Order }>('/orders', {
        ...form,
        items: [{ productId: product.id, quantity }],
      }).then((r) => r.order),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast('تم إرسال طلبك بنجاح');
      onClose();
      navigate(`/track?number=${order.order_number}`);
    },
    onError: (err: Error) => setError(err.message),
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.customerName.trim() || !form.customerPhone.trim() || !form.address.trim()) {
      setError('يرجى إكمال الحقول المطلوبة');
      return;
    }
    mutation.mutate();
  };

  return (
    <Modal open={open} onClose={onClose} title="إتمام الطلب" size="lg">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex items-center gap-4 rounded-xl bg-cream-100 p-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-brand-900">{product.name}</p>
            <p className="text-sm text-muted">
              الكمية: {quantity} × {formatSAR(product.price)}
            </p>
          </div>
          <p className="font-display text-lg font-bold text-gold-600">{formatSAR(total)}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="ck-name">الاسم الكامل *</label>
            <input id="ck-name" className="input" value={form.customerName} onChange={set('customerName')} required />
          </div>
          <div>
            <label className="label" htmlFor="ck-phone">رقم الجوال *</label>
            <input id="ck-phone" className="input" value={form.customerPhone} onChange={set('customerPhone')} dir="ltr" placeholder="05xxxxxxxx" required />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="ck-email">البريد الإلكتروني (اختياري)</label>
            <input id="ck-email" type="email" className="input" value={form.customerEmail} onChange={set('customerEmail')} dir="ltr" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="ck-address">عنوان التوصيل *</label>
            <input id="ck-address" className="input" value={form.address} onChange={set('address')} placeholder="المدينة، الحي، تفاصيل العنوان" required />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="ck-notes">ملاحظات (اختياري)</label>
            <textarea id="ck-notes" className="input min-h-20 resize-none" value={form.notes} onChange={set('notes')} placeholder="بطاقة إهداء، وقت مناسب، إلخ…" />
          </div>
        </div>

        <ErrorBanner message={error} />

        <div className="rounded-xl border border-line bg-white p-4 text-sm">
          <div className="flex justify-between py-1 text-muted">
            <span>المجموع الفرعي</span>
            <span>{formatSAR(total)}</span>
          </div>
          <div className="flex justify-between py-1 text-muted">
            <span>التوصيل</span>
            <span>{shipping === 0 ? 'مجاني' : formatSAR(shipping)}</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-line pt-2 font-bold text-brand-900">
            <span>الإجمالي</span>
            <span className="text-gold-600">{formatSAR(total + shipping)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <Truck className="h-4 w-4 text-gold-500" />
          توصيل مجاني للطلبات فوق 300 ر.س
        </div>

        <button type="submit" className="btn-gold w-full !py-3" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <span className="flex items-center gap-2">
              <Spinner className="h-4 w-4" /> جارٍ إرسال الطلب…
            </span>
          ) : (
            `أكّد الطلب — ${formatSAR(total + shipping)}`
          )}
        </button>
      </form>
    </Modal>
  );
}
