import { motion } from 'framer-motion';
import { ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatSAR } from '@/lib/format';
import type { Product } from '@/types';
import { SmartImage } from './ui/SmartImage';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const sale = product.old_price && product.old_price > product.price;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: (index % 4) * 0.06 }}
      className="group"
    >
      <Link
        to={`/product/${product.slug}`}
        className="block overflow-hidden rounded-2xl bg-white border border-line/70 shadow-soft transition-all duration-500 hover:shadow-card hover:-translate-y-1"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <SmartImage
            src={product.images[0] || ''}
            alt={product.name}
            className="transition-transform duration-700 group-hover:scale-105"
            ratio="4/5"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900/30 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          {product.is_featured === 1 && (
            <span className="absolute top-3 right-3 chip bg-gold-400 text-brand-900 shadow-soft">
              <Star className="h-3 w-3" /> مميز
            </span>
          )}
          {sale && (
            <span className="absolute top-3 left-3 chip bg-red-600 text-white shadow-soft">
              خصم {Math.round(((product.old_price! - product.price) / product.old_price!) * 100)}%
            </span>
          )}
          {product.stock <= 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-brand-900/50 backdrop-blur-[2px]">
              <span className="chip bg-white text-brand-900">نفدت الكمية</span>
            </div>
          )}
          <div className="absolute bottom-3 right-3 left-3 translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <span className="btn-gold w-full !py-2 text-xs">شاهد التفاصيل</span>
          </div>
        </div>
        <div className="p-4">
          {product.category_name && (
            <p className="text-[11px] font-medium text-gold-600">{product.category_name}</p>
          )}
          <h3 className="mt-1 line-clamp-1 font-semibold text-brand-900 transition-colors group-hover:text-brand-600">
            {product.name}
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-lg font-bold text-brand-900">{formatSAR(product.price)}</span>
            {sale && <span className="text-sm text-muted line-through">{formatSAR(product.old_price!)}</span>}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function ProductCardSimple({ product }: { product: Product }) {
  return (
    <Link
      to={`/product/${product.slug}`}
      className="group flex items-center gap-3 rounded-xl border border-line/70 bg-white p-2.5 shadow-soft transition-all hover:shadow-card hover:border-gold-300"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
        <SmartImage src={product.images[0] || ''} alt={product.name} ratio="1/1" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-brand-900">{product.name}</p>
        <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-gold-600">
          <ShoppingBag className="h-3.5 w-3.5" />
          {formatSAR(product.price)}
        </p>
      </div>
    </Link>
  );
}
