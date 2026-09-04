import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Boxes, ChevronLeft, ChevronRight, ImageIcon, Inbox, PackageSearch, SearchX } from 'lucide-react';
import type { ReactNode } from 'react';

export function Spinner({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className} text-gold-500`} viewBox="0 0 24 24" fill="none" aria-label="جارٍ التحميل">
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export function PageLoader({ label = 'جارٍ التحميل…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-muted">
      <Spinner className="h-9 w-9" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton rounded-xl ${className}`} aria-hidden="true" />;
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-5 w-1/3" />
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  icon?: 'search' | 'box' | 'inbox' | 'package' | 'image';
  title: string;
  description?: string;
  action?: ReactNode;
}

const iconMap = {
  search: SearchX,
  box: Boxes,
  inbox: Inbox,
  package: PackageSearch,
  image: ImageIcon,
};

export function EmptyState({ icon = 'box', title, description, action }: EmptyStateProps) {
  const Icon = iconMap[icon];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/60 px-6 py-16 text-center"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cream-100 text-gold-600">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="font-display text-xl font-bold text-brand-900">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-muted leading-relaxed">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
        <SearchX className="h-7 w-7" />
      </div>
      <h3 className="font-display text-xl font-bold text-brand-900">تعذر تحميل البيانات</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{message || 'حدث خطأ، حاول مرة أخرى'}</p>
      {onRetry && (
        <button className="btn-primary mt-5" onClick={onRetry}>
          إعادة المحاولة
        </button>
      )}
    </div>
  );
}

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
}) {
  const items = useMemo(() => {
    if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
    const set = new Set<number>([1, 2, page - 1, page, page + 1, pages - 1, pages]);
    return [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  }, [page, pages]);

  if (pages <= 1) return null;

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label="التنقل بين الصفحات">
      <button className="btn-outline !px-3 !py-2" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="السابق">
        <ChevronRight className="h-4 w-4" />
      </button>
      {items.map((p, idx) => {
        const gap = idx > 0 && p - items[idx - 1] > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {gap && <span className="px-1 text-muted">…</span>}
            <button
              onClick={() => onChange(p)}
              className={`h-9 min-w-9 rounded-full px-3 text-sm font-medium transition-all ${
                p === page
                  ? 'bg-brand-700 text-cream-50 shadow-soft'
                  : 'bg-white text-muted hover:bg-cream-100 hover:text-brand-900 border border-line'
              }`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          </span>
        );
      })}
      <button className="btn-outline !px-3 !py-2" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="التالي">
        <ChevronLeft className="h-4 w-4" />
      </button>
    </nav>
  );
}
