import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSettings } from '@/hooks/useSettings';
import { Logo } from './Logo';

export function Footer() {
  const { settings } = useSettings();
  const year = new Date().getFullYear();

  const socials = [
    { href: settings.instagram, icon: Instagram, label: 'انستغرام' },
    { href: settings.twitter, icon: Twitter, label: 'تويتر' },
    { href: settings.facebook, icon: Facebook, label: 'فيسبوك' },
    { href: `https://wa.me/${settings.whatsapp}`, icon: MessageCircle, label: 'واتساب' },
  ].filter((s) => s.href);

  return (
    <footer className="mt-20 bg-brand-900 text-cream-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-100/70">
            {settings.store_description}
          </p>
          <div className="mt-5 flex gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-cream-50 transition-colors hover:bg-gold-400 hover:text-brand-900"
                aria-label={s.label}
              >
                <s.icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-display text-lg font-bold text-gold-300">روابط مهمة</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
            <li><Link to="/shop" className="hover:text-gold-300 transition-colors">جميع المنتجات</Link></li>
            <li><Link to="/shop?category=gifts" className="hover:text-gold-300 transition-colors">الهدايا</Link></li>
            <li><Link to="/shop?category=books" className="hover:text-gold-300 transition-colors">الكتب</Link></li>
            <li><Link to="/portfolio" className="hover:text-gold-300 transition-colors">أعمالنا</Link></li>
            <li><Link to="/track" className="hover:text-gold-300 transition-colors">تتبع طلبك</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg font-bold text-gold-300">خدماتنا</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
            <li><Link to="/custom" className="hover:text-gold-300 transition-colors">صمّم هديتك</Link></li>
            <li><Link to="/custom" className="hover:text-gold-300 transition-colors">هدايا مخصصة</Link></li>
            <li><Link to="/portfolio" className="hover:text-gold-300 transition-colors">تجهيز المناسبات</Link></li>
            <li><Link to="/portfolio" className="hover:text-gold-300 transition-colors">تصاميم وتغليف</Link></li>
            <li><Link to="/contact" className="hover:text-gold-300 transition-colors">تواصل معنا</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg font-bold text-gold-300">تواصل معنا</h4>
          <ul className="mt-4 space-y-3 text-sm text-cream-100/75">
            {settings.phone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold-400" />
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} dir="ltr" className="hover:text-gold-300">{settings.phone}</a>
              </li>
            )}
            {settings.whatsapp && (
              <li className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 text-gold-400" />
                <a href={`https://wa.me/${settings.whatsapp}`} dir="ltr" className="hover:text-gold-300">واتساب</a>
              </li>
            )}
            {settings.email && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold-400" />
                <a href={`mailto:${settings.email}`} className="hover:text-gold-300" dir="ltr">{settings.email}</a>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
                <span>{settings.address}</span>
              </li>
            )}
            {settings.hours && (
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span>{settings.hours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-cream-100/60 sm:flex-row">
          <p>© {year} {settings.store_name} — جميع الحقوق محفوظة</p>
          <p>صُنع بشغف في الرياض</p>
        </div>
      </div>
    </footer>
  );
}
