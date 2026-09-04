import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <motion.span
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-700 text-gold-300 shadow-card"
      >
        <Compass className="h-10 w-10" />
      </motion.span>
      <h1 className="mt-6 font-display text-6xl font-bold text-brand-900">404</h1>
      <p className="mt-2 text-lg text-muted">يبدو أن هذه الصفحة ضاعت مثل هدية لم تُهدَ بعد.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-primary">العودة للرئيسية</Link>
        <Link to="/shop" className="btn-outline">تصفح المتجر</Link>
      </div>
    </div>
  );
}
