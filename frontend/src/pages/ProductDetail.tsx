import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckoutModal } from '@/components/CheckoutModal';
import { PageFade } from '@/components/FadeIn';
import { ProductCard } from '@/components/ProductCard';
import { EmptyState, ErrorState, GridSkeleton, Spinner } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { api } from '@/lib/api';
import { formatSAR } from '@/lib/format';
import type { Product } from '@/types';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(true);

  const query = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api<{ product: Product }>(`/products/${slug}`).then((r) => r.product),
    enabled: !!slug,
  });

  const relatedQuery = useQuery({
    queryKey: ['product-related', slug],
    queryFn: () => api<{ products: Product[] }>(`/products/${slug}/related`).then((r) => r.products),
    enabled: !!slug,
  });

  const product = query.data;
  if (query.isLoading) return <PageFade><div className="container-x py-10"><GridSkeleton count={2} /></div></PageFade>;
  if (query.isError || !product)
    return (
      <div className="container-x py-10">
        <ErrorState message={query.error?.message} onRetry={() => query.refetch()} />
      </div>
    );

  const sale = product.old_price && product.old_price > product.price;
  const outOfStock = product.stock <= 0;

  return (
    <PageFade>
      <div className="py-8 sm:py-12">
        <div className="container-x">
          {/* Breadcrumb */}
          <nav className="mb-6 flex items-center gap-1.5 text-sm text-muted" aria-label="مسار">
            <Link to="/" className="hover:text-brand-900">الرئيسية</Link>
            <ChevronLeft className="h-4 w-4" />
            <Link to="/shop" className="hover:text-brand-900">المتجر</Link>
            {product.category_name && (
              <>
                <ChevronLeft className="h-4 w-4" />
                <Link to={`/shop?category=${product.category_slug}`} className="hover:text-brand-900">
                  {product.category_name}
                </Link>
              </>
            )}
            <ChevronLeft className="h-4 w-4" />
            <span className="text-brand-900 font-medium">{product.name}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Gallery */}
            <div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line/70 shadow-soft">
                <SmartImage src={product.images[activeImg] || ''} alt={product.name} ratio="4/5" />
                {sale && (
                  <span className="absolute top-4 left-4 chip bg-red-600 text-white shadow-soft">
                    خصم {Math.round(((product.old_price! - product.price) / product.old_price!) * 100)}%
                  </span>
                )}
                {product.is_featured === 1 && (
                  <span className="absolute top-4 right-4 chip bg-gold-400 text-brand-900">
                    <Star className="h-3 w-3" /> منتج مميز
                  </span>
                )}
              </div>
              {product.images.length > 1 && (
                <div className="mt-4 flex gap-3">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`h-20 w-20 overflow-hidden rounded-xl border-2 transition-all ${
                        i === activeImg ? 'border-gold-400 ring-2 ring-gold-400/20' : 'border-line opacity-70 hover:opacity-100'
                      }`}
                      aria-label={`صورة ${i + 1}`}
                    >
                      <SmartImage src={img} alt={`${product.name} ${i + 1}`} ratio="1/1" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              {product.category_name && (
                <Link to={`/shop?category=${product.category_slug}`} className="eyebrow">
                  {product.category_name}
                </Link>
              )}
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 font-display text-3xl font-bold leading-tight text-brand-900 sm:text-4xl"
              >
                {product.name}
              </motion.h1>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-3xl font-bold text-gold-600">{formatSAR(product.price)}</span>
                {sale && <span className="text-lg text-muted line-through">{formatSAR(product.old_price!)}</span>}
              </div>

              <p className="mt-5 text-base leading-relaxed text-muted">{product.description}</p>

              <div className="mt-5 flex items-center gap-2 text-sm">
                {outOfStock ? (
                  <span className="chip bg-red-100 text-red-700">نفدت الكمية حالياً</span>
                ) : product.stock < 10 ? (
                  <span className="chip bg-amber-100 text-amber-800">بقي {product.stock} فقط — اطلب الآن</span>
                ) : (
                  <span className="chip bg-emerald-100 text-emerald-800">متوفر</span>
                )}
              </div>

              {/* Quantity + CTA */}
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center rounded-full border border-line bg-white p-1">
                  <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))} className="flex h-10 w-10 items-center justify-center rounded-full text-brand-900 hover:bg-cream-100" aria-label="زيادة">
                    <Plus className="h-4 w-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-brand-900">{qty}</span>
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-10 w-10 items-center justify-center rounded-full text-brand-900 hover:bg-cream-100" aria-label="إنقاص">
                    <Minus className="h-4 w-4" />
                  </button>
                </div>
                <button onClick={() => setCheckoutOpen(true)} disabled={outOfStock} className="btn-gold flex-1 !py-3.5 text-base">
                  <ShoppingBag className="h-5 w-5" />
                  اطلب الآن
                </button>
                <Link to="/custom" className="btn-outline !py-3.5">
                  <Wand2 className="h-5 w-5" />
                  صمّم بديلاً مخصصاً
                </Link>
              </div>

              {/* Trust */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-6">
                {[
                  { icon: Truck, t: 'توصيل سريع', d: 'خلال 24-48 ساعة' },
                  { icon: ShieldCheck, t: 'دفع عند الاستلام', d: 'أو عبر الحوالة' },
                  { icon: Star, t: 'جودة مضمونة', d: 'تغليف فاخر يدوي' },
                ].map((b) => (
                  <div key={b.t} className="text-center">
                    <b.icon className="mx-auto h-5 w-5 text-gold-500" />
                    <p className="mt-1.5 text-sm font-bold text-brand-900">{b.t}</p>
                    <p className="text-xs text-muted">{b.d}</p>
                  </div>
                ))}
              </div>

              {product.details && (
                <div className="mt-8 rounded-2xl border border-line/70 bg-white shadow-soft overflow-hidden">
                  <button
                    onClick={() => setShowDetails((v) => !v)}
                    className="flex w-full items-center justify-between px-5 py-4 font-semibold text-brand-900"
                  >
                    تفاصيل إضافية
                    <ChevronDown className={`h-4 w-4 transition-transform ${showDetails ? 'rotate-180' : ''}`} />
                  </button>
                  {showDetails && (
                    <div className="border-t border-line px-5 py-4 text-sm leading-relaxed text-muted">{product.details}</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Related */}
          <section className="mt-16 sm:mt-20">
            <h2 className="font-display text-2xl font-bold text-brand-900 sm:text-3xl">قد يعجبك أيضاً</h2>
            {relatedQuery.isLoading ? (
              <div className="mt-8"><GridSkeleton count={4} /></div>
            ) : relatedQuery.data?.length ? (
              <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                {relatedQuery.data.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="mt-8"><EmptyState icon="box" title="لا توجد منتجات مشابهة" /></div>
            )}
          </section>
        </div>
      </div>

      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} product={product} quantity={qty} />
    </PageFade>
  );
}
