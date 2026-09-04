import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Settings } from '@/types';

const DEFAULTS: Settings = {
  store_name: 'أتيليه الهدية',
  store_tagline: 'هديتك تبدأ من فكرة… ونحن نحوّلها إلى شيء يُحتفَظ به.',
  store_description: '',
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  hours: '',
  instagram: '',
  twitter: '',
  facebook: '',
  tiktok: '',
  announcement: '',
};

export function useSettings() {
  const query = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{ settings: Settings }>('/settings').then((r) => r.settings),
    staleTime: 5 * 60 * 1000,
  });
  return { settings: { ...DEFAULTS, ...(query.data || {}) }, ...query };
}
