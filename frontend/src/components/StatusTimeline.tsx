import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export function StatusTimeline({
  current,
  flow,
  labels,
}: {
  current: string;
  flow: string[];
  labels: Record<string, string>;
}) {
  const currentIndex = flow.indexOf(current);
  const active = currentIndex === -1 ? flow.length : currentIndex;
  const isTerminal = ['cancelled', 'rejected'].includes(current);

  if (isTerminal) {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700 border border-red-200">
        هذا الطلب {current === 'cancelled' ? 'تم إلغاؤه' : 'لم يُقبل'}.
      </div>
    );
  }

  return (
    <div className="flex items-center">
      {flow.map((s, i) => {
        const done = i < active;
        const isCurrent = i === active;
        return (
          <div key={s} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.1 }}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors ${
                  done
                    ? 'border-brand-700 bg-brand-700 text-cream-50'
                    : isCurrent
                      ? 'border-gold-400 bg-gold-400 text-brand-900 shadow-glow'
                      : 'border-line bg-white text-muted'
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </motion.div>
              <span className={`whitespace-nowrap text-[11px] sm:text-xs font-medium ${i <= active ? 'text-brand-900' : 'text-muted'}`}>
                {labels[s]}
              </span>
            </div>
            {i < flow.length - 1 && (
              <div className={`mx-1 h-0.5 flex-1 rounded sm:mx-2 ${i < active ? 'bg-brand-700' : 'bg-line'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
