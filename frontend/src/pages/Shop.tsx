import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, ErrorState, GridSkeleton, Pagination } from '@/components/ui/Feedback';
import { api } from '@/lib/api';
import type { Category, Product } from '@/types';

const sortOptions = [
  { value: 'newest', label: 'الأحدث' },
  { value: 'price_asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price_desc', label: 'السعر: من الأعلى للأقل' },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [mobileFilters, setMobileFilters] = useState(false);

  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page') || 1);
  const max = params.get('max') || '';

  const catsQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => api<{ categories: Category[] }>('/categories').then((r) => r.categories),
  });

  const productsQuery = useQuery({
    queryKey: ['products', { category, q, sort, page, max }],
    queryFn: () =>
      api<{ products: Product[]; total: number; pages: number }>(
        `/products?category=${category || ''}&q=${encodeURIComponent(q)}&sort=${sort}&page=${page}&limit=12&max=${max}`
      ).then((r) => r),
  });

  const activeCategory = catsQuery.data?.find((c) => c.slug === category);

  useEffect(() => {
    setMobileFilters(false);
  }, [category, q, sort]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setParams(next, { replace: true });
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    next.set('sort', 'newest');
    setParams(next, { replace: true });
  };

  const hasFilters = Boolean(category || q || max);

  const filtersPanel = useMemo(
    () => (
      <div className="space-y-6">
        <div>
          <h3 className="mb-3 text-sm font-bold text-brand-900">التصنيفات</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => updateParam('category', '')}
              className={`chip transition-colors ${!category ? 'bg-brand-700 text-cream-50' : 'bg-white border border-line text-muted hover:border-gold-400'}`}
            >
              الكل
            </button>
            {catsQuery.data?.map((c) => (
              <button
                key={c.id}
                onClick={() => updateParam('category', c.slug)}
                className={`chip transition-colors ${category === c.slug ? 'bg-brand-700 text-cream-50' : 'bg-white border border-line text-muted hover:border-gold-400'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold text-brand-900">السعر</h3>
          <div className="space-y-2">
            {['', '150', '300', '500'].map((v) => (
              <label key={v || 'all'} className="flex cursor-pointer items-center gap-2.5 text-sm text-muted">
                <input
                  type="radio"
                  name="price"
                  checked={max === v}
                  onChange={() => updateParam('max', v)}
                  className="h-4 w-4 accent-brand-700"
                />
                {v ? `حتى ${v} ر.س` : 'جميع الأسعار'}
              </label>
            ))}
          </div>
        </div>

        {hasFilters && (
          <button onClick={clearFilters} className="btn-outline w-full text-xs">
            <X className="h-4 w-4" />
            مسح الفلاتر
          </button>
        )}
      </div>
    ),
    [category, catsQuery.data, hasFilters, max]
  );

  return (
    <div className="py-10 sm:py-14">
      <div className="container-x">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">المتجر</p>
            <h1 className="section-title mt-3">
              {activeCategory ? activeCategory.name : q ? `نتائج البحث عن «${q}»` : 'كل الهدايا'}
            </h1>
            <p className="section-sub">
              {activeCategory?.description ||
                'تصفح مجموعتنا المختارة بعناية، أو صمّم هديتك الخاصة التي لا تجدها في أي مكان.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="input w-auto !py-2 pr-8 text-sm cursor-pointer"
                aria-label="ترتيب النتائج"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </div>
            <button
              className="btn-outline lg:hidden"
              onClick={() => setMobileFilters(true)}
              aria-label="فلاتر"
            >
              <SlidersHorizontal className="h-4 w-4" />
              فلاتر
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
          {/* Sidebar filters - desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-32 rounded-2xl border border-line/70 bg-white p-5 shadow-soft">
              {filtersPanel}
            </div>
          </aside>

          {/* Content */}
          <div>
            {productsQuery.isLoading ? (
              <GridSkeleton count={8} />
            ) : productsQuery.isError ? (
              <ErrorState message={productsQuery.error?.message} onRetry={() => productsQuery.refetch()} />
            ) : productsQuery.data!.products.length === 0 ? (
              <EmptyState
                icon="search"
                title="لا توجد نتائج مطابقة"
                description="جرّب تعديل البحث أو الفلاتر، أو تصفح منتجاتنا المميزة."
                action={
                  <div className="flex gap-3">
                    <button onClick={clearFilters} className="btn-outline">
                      مسح الفلاتر
                    </button>
                    <Link to="/custom" className="btn-gold">
                      صمّم هديتك بدلاً منها
                    </Link>
                  </div>
                }
              />
            ) : (
              <>
                <p className="mb-4 text-sm text-muted">
                  عرض {productsQuery.data!.products.length} من {productsQuery.data!.total} منتج
                </p>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
                  {productsQuery.data!.products.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
                <div className="mt-10">
                  <Pagination page={page} pages={productsQuery.data!.pages} onChange={(p) => updateParam('page', String(p))} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filters drawer */}
      {mobileFilters && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="absolute inset-0 bg-brand-900/50 backdrop-blur-sm" onClick={() => setMobileFilters(false)} />
          <div className="absolute inset-y-0 right-0 w-[85%] max-w-sm overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-brand-900">الفلاتر</h3>
              <button onClick={() => setMobileFilters(false)} className="rounded-full p-2 text-muted hover:bg-cream-100" aria-label="إغلاق">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filtersPanel}
          </div>
        </div>
      )}
    </div>
  );
}
