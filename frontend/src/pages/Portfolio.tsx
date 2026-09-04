import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Expand, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { api } from '@/lib/api';
import type { PortfolioItem } from '@/types';

export default function Portfolio() {
  const [category, setCategory] = useState('all');
  const [lightbox, setLightbox] = useState<{ item: PortfolioItem; index: number } | null>(null);

  const query = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => api<{ items: PortfolioItem[] }>('/portfolio?limit=50').then((r) => r.items),
  });

  const catsQuery = useQuery({
    queryKey: ['portfolio-cats'],
    queryFn: () => api<{ categories: string[] }>('/portfolio/categories').then((r) => r.categories),
  });

  const items = useMemo(
    () => (category === 'all' ? query.data || [] : (query.data || []).filter((i) => i.category === category)),
    [query.data, category]
  );

  if (query.isLoading) return <PageLoader />;
  if (query.isError) return <div className="container-x py-16"><ErrorState message={query.error?.message} onRetry={() => query.refetch()} /></div>;

  return (
    <div className="py-10 sm:py-14">
      <div className="container-x">
        <div className="max-w-2xl">
          <p className="eyebrow">معرض أعمالنا</p>
          <h1 className="section-title mt-3">أعمال صُنعت بشغف</h1>
          <p className="section-sub">
            لمحات من الهدايا والمناسبات والتصاميم التي نفّذناها. كل عمل هنا بدأ بفكرة، وتحوّل إلى لحظة لا تُنسى.
          </p>
        </div>

        {/* Filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          <button
            onClick={() => setCategory('all')}
            className={`chip transition-colors !px-4 !py-2 text-sm ${category === 'all' ? 'bg-brand-700 text-cream-50' : 'bg-white border border-line text-muted hover:border-gold-400'}`}
          >
            الكل
          </button>
          {(catsQuery.data || []).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`chip transition-colors !px-4 !py-2 text-sm ${category === c ? 'bg-brand-700 text-cream-50' : 'bg-white border border-line text-muted hover:border-gold-400'}`}
            >
              {c}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState icon="box" title="لا توجد أعمال في هذا التصنيف" />
          </div>
        ) : (
          <motion.div layout className="mt-10 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35 }}
                  className="group relative break-inside-avoid overflow-hidden rounded-2xl shadow-soft"
                >
                  <SmartImage src={item.images[0] || ''} alt={item.title} className="w-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <div className="absolute inset-x-0 bottom-0 translate-y-4 p-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    {item.category && <span className="chip bg-gold-400 text-brand-900">{item.category}</span>}
                    <h3 className="mt-2 font-display text-xl font-bold text-cream-50">{item.title}</h3>
                    {item.description && <p className="mt-1 line-clamp-2 text-sm text-cream-100/80">{item.description}</p>}
                    <button
                      onClick={() => setLightbox({ item, index: 0 })}
                      className="btn-white mt-3 !py-1.5 text-xs"
                    >
                      <Expand className="h-3.5 w-3.5" />
                      تكبير
                    </button>
                  </div>
                  {item.images.length > 1 && (
                    <span className="absolute top-3 left-3 chip bg-brand-900/60 text-cream-50 backdrop-blur">
                      +{item.images.length - 1} صور
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* CTA */}
        <div className="mt-16 rounded-[2rem] bg-gradient-to-br from-brand-700 to-brand-900 p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold text-cream-50 sm:text-3xl">عندك مناسبة أو فكرة مشابهة؟</h2>
          <p className="mx-auto mt-3 max-w-lg text-cream-100/75">دعنا نصمّم لك شيئاً يحكي قصتك، تماماً كما فعلنا مع عملائنا.</p>
          <Link to="/custom" className="btn-gold mt-6">
            ابدأ بتصميم هديتك
          </Link>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-brand-900/90 p-4 backdrop-blur-sm">
            <button
              className="absolute top-5 right-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
              onClick={() => setLightbox(null)}
              aria-label="إغلاق"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-h-[88vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-full max-h-[60vh] items-center justify-center bg-black/5">
                <SmartImage src={lightbox.item.images[lightbox.index] || ''} alt={lightbox.item.title} className="max-h-[60vh] w-full" />
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl font-bold text-brand-900">{lightbox.item.title}</h3>
                {lightbox.item.description && <p className="mt-1 text-sm text-muted">{lightbox.item.description}</p>}
                {lightbox.item.images.length > 1 && (
                  <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar">
                    {lightbox.item.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setLightbox({ item: lightbox.item, index: i })}
                        className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 ${i === lightbox.index ? 'border-gold-400' : 'border-transparent opacity-70'}`}
                      >
                        <SmartImage src={img} alt="" ratio="1/1" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
