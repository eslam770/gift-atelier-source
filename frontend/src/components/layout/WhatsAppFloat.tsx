import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';

export function WhatsAppFloat() {
  const { settings } = useSettings();
  const href = settings.whatsapp ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent('مرحباً، أود الاستفسار عن طلب هدية مخصصة')}` : '/contact';
  return (
    <motion.a
      href={href}
      target={settings.whatsapp ? '_blank' : undefined}
      rel="noreferrer"
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.4, type: 'spring' }}
      className="fixed bottom-5 left-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-gold hover:bg-emerald-600 transition-colors"
      aria-label="تواصل عبر واتساب"
    >
      <MessageCircle className="h-7 w-7" />
    </motion.a>
  );
}
