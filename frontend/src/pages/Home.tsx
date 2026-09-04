import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Gift,
  MessageCircle,
  Palette,
  PenTool,
  Sparkles,
  Star,
  Truck,
  Wand2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { FadeIn } from '@/components/FadeIn';
import { ProductCard, ProductCardSimple } from '@/components/ProductCard';
import { EmptyState, ErrorState, GridSkeleton } from '@/components/ui/Feedback';
import { SmartImage } from '@/components/ui/SmartImage';
import { api } from '@/lib/api';
import { useSettings } from '@/hooks/useSettings';
import type { Category, PortfolioItem, Product } from '@/types';

const heroImage =
  'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1400&q=80';
const heroImage2 =
  'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80';
const heroImage3 =
  'https://images.unsplash.com/photo-1526243741027-444d633d7365?auto=format&fit=crop&w=600&q=80';

const steps = [
  { icon: MessageCircle, title: 'أخبرنا بفكرتك', desc: 'شاركنا المناسبة، الذوق، والأفكار التي تدور في بالك.' },
  { icon: PenTool, title: 'نصمّمها معك', desc: 'فريقنا يحوّل فكرتك إلى تصميم حقيقي مع مراجعات مفتوحة.' },
  { icon: Palette, title: 'ننفّذ ونغلف', desc: 'ننتقي الخامات وننفّذ الهدية بلمسة فنية وتغليف راقٍ.' },
  { icon: Truck, title: 'تصلك في الموعد', desc: 'نوصلها أينما كنت في الوقت الذي يناسبك.' },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  gift: Gift,
  'book-open': Star,
  'pen-tool': PenTool,
  home: Star,
  star: Star,
  palette: Palette,
};

export default function Home() {
  const { settings } = useSettings();

  const catsQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => api<{ categories: Category[] }>('/categories').then((r) => r.categories),
  });

  const featuredQuery = useQuery({
    queryKey: ['products-featured'],
    queryFn: () => api<{ products: Product[] }>('/products/featured').then((r) => r.products),
  });

  const portfolioQuery = useQuery({
    queryKey: ['portfolio-home'],
    queryFn: () => api<{ items: PortfolioItem[] }>('/portfolio?limit=3').then((r) => r.items),
  });

  return (
    <div>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-brand-800">
        <div className="absolute inset-0">
          <SmartImage src={heroImage} alt="" className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-900/80 via-brand-800/70 to-brand-800" />
        </div>
        <div className="absolute inset-0 bg-grid opacity-[0.06]" />

        <div className="container-x relative grid gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:items-center lg:py-32">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-4 py-1.5 text-xs font-bold text-gold-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              هدايا · كتب · تصاميم مخصصة
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7 }}
              className="mt-6 font-display text-4xl font-bold leading-tight text-cream-50 sm:text-5xl lg:text-6xl text-balance"
            >
              هديتك تبدأ من فكرة…
              <span className="block text-gold-300">ونحوّلها إلى شيء يُحتفَظ به.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.7 }}
              className="mt-5 max-w-lg text-base leading-relaxed text-cream-100/80 sm:text-lg"
            >
              {settings.store_description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link to="/shop" className="btn-gold !px-7 !py-3.5 text-base">
                اكتشف الهدايا
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link to="/custom" className="btn !px-7 !py-3.5 text-base border border-cream-50/30 bg-white/5 text-cream-50 backdrop-blur hover:bg-white/15">
                صمّم هديتك
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-cream-50/15 pt-6"
            >
              {[
                { v: '+500', l: 'هدية نُفّذت' },
                { v: '+1200', l: 'عميل سعيد' },
                { v: '4.9', l: 'تقييم المتجر' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-2xl font-bold text-gold-300">{s.v}</p>
                  <p className="mt-1 text-xs text-cream-100/60">{s.l}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero composition */}
          <div className="relative hidden lg:block">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="relative ml-auto aspect-[4/5] w-[78%] overflow-hidden rounded-[2rem] shadow-2xl"
            >
              <SmartImage src={heroImage} alt="هدايا فاخرة من الأتيليه" ratio="4/5" className="animate-slow-zoom" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/20 rounded-[2rem]" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="absolute -left-2 top-10 w-44 overflow-hidden rounded-2xl border-4 border-brand-800 shadow-card"
            >
              <SmartImage src={heroImage2} alt="تغليف هدية" ratio="1/1" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="absolute -right-4 bottom-12 w-40 overflow-hidden rounded-2xl border-4 border-brand-800 shadow-card"
            >
              <SmartImage src={heroImage3} alt="مذكرة مخصصة" ratio="4/5" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.7 }}
              className="absolute left-8 top-1/2 flex -translate-y-1/2 items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 shadow-card backdrop-blur"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-gold-300">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-brand-900">صناعة يدوية</p>
                <p className="text-xs text-muted">بأجود الخامات</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <FadeIn className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">تصفح المتجر</p>
              <h2 className="section-title mt-3">ماذا تبحث عنه اليوم؟</h2>
            </div>
            <Link to="/shop" className="btn-outline shrink-0">
              جميع المنتجات
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </FadeIn>

          {catsQuery.isLoading ? (
            <GridSkeleton count={4} />
          ) : catsQuery.isError ? (
            <ErrorState onRetry={() => catsQuery.refetch()} />
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 sm:gap-6">
              {catsQuery.data!.map((cat, i) => {
                const Icon = iconMap[cat.icon || 'gift'] || Gift;
                return (
                  <FadeIn key={cat.id} delay={i * 0.08}>
                    <Link
                      to={`/shop?category=${cat.slug}`}
                      className="group relative block overflow-hidden rounded-2xl shadow-soft transition-all duration-500 hover:shadow-card hover:-translate-y-1.5"
                    >
                      <div className="aspect-[4/5] overflow-hidden">
                        <SmartImage
                          src={cat.image || ''}
                          alt={cat.name}
                          ratio="4/5"
                          className="transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 via-brand-900/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                        <div className="flex items-center gap-2">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400/90 text-brand-900">
                            <Icon className="h-4 w-4" />
                          </span>
                          <h3 className="font-display text-lg font-bold text-cream-50 sm:text-xl">{cat.name}</h3>
                        </div>
                        {cat.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs text-cream-100/70 sm:text-sm">{cat.description}</p>
                        )}
                      </div>
                    </Link>
                  </FadeIn>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ================= FEATURED ================= */}
      <section className="bg-cream-100/70 py-16 sm:py-24">
        <div className="container-x">
          <FadeIn className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">مختاراتنا</p>
              <h2 className="section-title mt-3">الأكثر طلباً</h2>
              <p className="section-sub">هدايا اختارها عملاؤنا مراراً، وكل واحدة منها تحمل لمسة من الأتيليه.</p>
            </div>
            <Link to="/shop" className="btn-ghost shrink-0">
              عرض الكل
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </FadeIn>

          {featuredQuery.isLoading ? (
            <div className="mt-10">
              <GridSkeleton count={4} />
            </div>
          ) : featuredQuery.isError ? (
            <div className="mt-10">
              <ErrorState onRetry={() => featuredQuery.refetch()} />
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {featuredQuery.data!.slice(0, 4).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= CUSTOM GIFT BANNER ================= */}
      <section className="relative overflow-hidden py-16 sm:py-24">
        <div className="container-x">
          <FadeIn>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 shadow-card">
              <div className="absolute inset-0">
                <SmartImage src={heroImage2} alt="" className="h-full w-full object-cover opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-l from-brand-800/95 via-brand-800/80 to-brand-800/40" />
              </div>
              <div className="relative grid gap-10 p-8 sm:p-14 lg:grid-cols-2 lg:items-center">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-gold-400/20 px-4 py-1.5 text-xs font-bold text-gold-300">
                    <Wand2 className="h-3.5 w-3.5" />
                    الميزة المفضلة لدى عملائنا
                  </span>
                  <h2 className="mt-5 font-display text-3xl font-bold leading-snug text-cream-50 sm:text-4xl lg:text-5xl text-balance">
                    عندك فكرة هدية؟
                    <span className="block text-gold-300">نصمّمها لك من الصفر.</span>
                  </h2>
                  <p className="mt-4 max-w-lg text-base leading-relaxed text-cream-100/80">
                    املأ طلباً بسيطاً متعدد الخطوات، واترك الباقي لنا: من الفكرة الأولى حتى التغليف والتوصيل.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link to="/custom" className="btn-gold !px-7 !py-3.5">
                      ابدأ بتصميم هديتك
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                    <Link to="/portfolio" className="btn !px-7 !py-3.5 border border-cream-50/30 bg-white/5 text-cream-50 hover:bg-white/15">
                      استعرض أعمالنا
                    </Link>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {steps.map((s, i) => (
                    <motion.div
                      key={s.title}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                      className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm hover:bg-white/10 transition-colors"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400 text-brand-900">
                        <s.icon className="h-5 w-5" />
                      </span>
                      <h3 className="mt-3 font-display text-lg font-bold text-cream-50">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-cream-100/70">{s.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ================= PORTFOLIO PREVIEW ================= */}
      <section className="pb-16 sm:pb-24">
        <div className="container-x">
          <FadeIn className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">من دفاترنا</p>
              <h2 className="section-title mt-3">أعمال صُنعت بشغف</h2>
              <p className="section-sub">لمحات من هدايا ومناسبات صمّمناها ونفّذناها لعملائنا.</p>
            </div>
            <Link to="/portfolio" className="btn-outline shrink-0">
              معرض الأعمال كاملاً
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </FadeIn>

          {portfolioQuery.data?.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {portfolioQuery.data.map((item, i) => (
                <FadeIn key={item.id} delay={i * 0.08}>
                  <Link
                    to="/portfolio"
                    className="group relative block aspect-[4/3] overflow-hidden rounded-2xl shadow-soft"
                  >
                    <SmartImage
                      src={item.images[0] || ''}
                      alt={item.title}
                      ratio="4/3"
                      className="transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-900/85 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      {item.category && <span className="chip bg-gold-400/90 text-brand-900">{item.category}</span>}
                      <h3 className="mt-2 font-display text-xl font-bold text-cream-50">{item.title}</h3>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          ) : (
            <div className="mt-10">
              <EmptyState title="لا توجد أعمال بعد" icon="box" />
            </div>
          )}
        </div>
      </section>

      {/* ================= VALUES / TESTIMONIAL ================= */}
      <section className="border-t border-line bg-cream-100/50 py-16 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-3">
          <FadeIn className="lg:col-span-1">
            <p className="eyebrow">لماذا أتيليه الهدية؟</p>
            <h2 className="section-title mt-3">نحن لا نبيع هدية… نصنع ذكرى.</h2>
            <p className="section-sub">
              كل طلب في أتيليه الهدية يعامل على أنه مشروع خاص: نستمع، نصمّم، وننفّذ بدقة حتى يكون التسليم لحظة تُروى.
            </p>
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white p-5 shadow-soft border border-line/70">
              <div className="flex -space-x-2 space-x-reverse">
                {['س', 'ن', 'م', 'ر'].map((c, i) => (
                  <span
                    key={i}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-cream-50"
                  >
                    {c}
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5 text-gold-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-0.5 text-xs text-muted">تقييم +1200 عميل عبر منصات التواصل</p>
              </div>
            </div>
          </FadeIn>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
            {[
              {
                icon: Gift,
                title: 'تشكيلة مميزة',
                desc: 'هدايا وكتب منتقاة بعناية، بعيداً عن النمطية.',
              },
              {
                icon: Wand2,
                title: 'تخصيص كامل',
                desc: 'نقش، ألوان، رسائل، وتصاميم تعبّر عنك حرفياً.',
              },
              {
                icon: Calendar,
                title: 'التزام بالموعد',
                desc: 'نراعي المناسبات ونلتزم بأوقات التسليم.',
              },
              {
                icon: BadgeCheck,
                title: 'جودة مضمونة',
                desc: 'خامات مختارة وتغليف يليق بما تحمل يديك.',
              },
            ].map((v, i) => (
              <FadeIn key={v.title} delay={i * 0.08}>
                <div className="h-full rounded-2xl border border-line/70 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-700 text-gold-300">
                    <v.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-brand-900">{v.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="py-16 sm:py-20">
        <div className="container-x">
          <FadeIn>
            <div className="relative overflow-hidden rounded-[2rem] border border-gold-300/50 bg-gradient-to-br from-cream-100 to-cream-50 p-8 text-center sm:p-16">
              <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gold-400/15 blur-2xl" />
              <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-brand-500/10 blur-2xl" />
              <div className="relative">
                <h2 className="font-display text-3xl font-bold text-brand-900 sm:text-4xl lg:text-5xl text-balance">
                  جاهز تهدي لحظة لا تُنسى؟
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                  تواصل معنا مباشرة أو ابدأ بتصميم هديتك المخصصة، وفريقنا سيتكفل بالباقي من الفكرة حتى التسليم.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link to="/custom" className="btn-gold !px-8 !py-3.5 text-base">
                    صمّم هديتك الآن
                  </Link>
                  <Link to="/contact" className="btn-outline !px-8 !py-3.5 text-base">
                    تواصل معنا
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
