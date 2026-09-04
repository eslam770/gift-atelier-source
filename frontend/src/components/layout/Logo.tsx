import { motion } from 'framer-motion';
import { Gift } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/hooks/useSettings';

export function Logo({ dark = false, to = '/' }: { dark?: boolean; to?: string }) {
  const { settings } = useSettings();
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label="الصفحة الرئيسية">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-gold-300 shadow-soft transition-transform duration-300 group-hover:scale-105">
        <Gift className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`font-display text-lg font-bold ${dark ? 'text-cream-50' : 'text-brand-900'}`}>
          {settings.store_name}
        </span>
        <span className={`text-[10px] tracking-wide ${dark ? 'text-cream-50/60' : 'text-muted'}`}>
          هدايا · كتب · تصاميم مخصصة
        </span>
      </span>
    </Link>
  );
}

export function LogoMark({ className = 'h-5 w-5' }: { className?: string }) {
  return <Gift className={className} />;
}
