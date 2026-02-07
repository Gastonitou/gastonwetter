import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Heart, ShieldCheck, Languages, MapPin } from "lucide-react";
import { useState, useEffect } from "react";

const translations = {
  de: {
    login: "Login",
    headline: "Finde dein",
    mektoub: "Mektoub",
    inEurope: "in Europa",
    subtitle: "Die exklusive Gemeinschaft für Tunesier. Respektvoll, werteorientiert und auf eine ernsthafte Zukunft fokussiert.",
    joinNow: "Jetzt Mitglied werden",
    privacy: "Privatsphäre zuerst",
    privacyDesc: "Streng verifizierte Profile und höchste Diskretion für deine Sicherheit.",
    multilingual: "Multilingual",
    multilingualDesc: "Vollständige Unterstützung für Arabisch, Französisch und Deutsch.",
    europeWide: "Europaweit",
    europeWideDesc: "Verbinde dich mit Tunesiern in ganz Europa.",
    footer: "© 2026 Maktoub — Dein Schicksal wartet. Mit Liebe für unsere Community gebaut."
  },
  nl: {
    login: "Inloggen",
    headline: "Vind je",
    mektoub: "Mektoub",
    inEurope: "in Europa",
    subtitle: "De exclusieve gemeenschap voor Tunesiërs. Respectvol, waardengericht en gericht op een serieuze toekomst.",
    joinNow: "Word nu lid",
    privacy: "Privacy eerst",
    privacyDesc: "Streng geverifieerde profielen en maximale discretie voor jouw veiligheid.",
    multilingual: "Meertalig",
    multilingualDesc: "Volledige ondersteuning voor Arabisch, Frans en Duits.",
    europeWide: "Heel Europa",
    europeWideDesc: "Maak contact met Tunesiërs in heel Europa.",
    footer: "© 2026 Maktoub — Je lot wacht. Met liefde gebouwd voor onze gemeenschap."
  },
  en: {
    login: "Login",
    headline: "Find your",
    mektoub: "Mektoub",
    inEurope: "in Europe",
    subtitle: "The exclusive community for Tunisians. Respectful, values-driven and focused on a serious future.",
    joinNow: "Join now",
    privacy: "Privacy first",
    privacyDesc: "Strictly verified profiles and highest discretion for your safety.",
    multilingual: "Multilingual",
    multilingualDesc: "Full support for Arabic, French and German.",
    europeWide: "Europe-wide",
    europeWideDesc: "Connect with Tunisians across Europe.",
    footer: "© 2026 Maktoub — Your destiny awaits. Built with love for our community."
  },
  fr: {
    login: "Connexion",
    headline: "Trouve ton",
    mektoub: "Mektoub",
    inEurope: "en Europe",
    subtitle: "La communauté exclusive pour les Tunisiens. Respectueuse, axée sur les valeurs et focalisée sur un avenir sérieux.",
    joinNow: "Rejoins-nous",
    privacy: "Confidentialité d'abord",
    privacyDesc: "Profils strictement vérifiés et discrétion maximale pour ta sécurité.",
    multilingual: "Multilingue",
    multilingualDesc: "Support complet pour l'arabe, le français et l'allemand.",
    europeWide: "Toute l'Europe",
    europeWideDesc: "Connecte-toi avec des Tunisiens dans toute l'Europe.",
    footer: "© 2026 Maktoub — Ton destin t'attend. Construit avec amour pour notre communauté."
  },
  ar: {
    login: "تسجيل الدخول",
    headline: "اعثر على",
    mektoub: "مكتوبك",
    inEurope: "في أوروبا",
    subtitle: "المجتمع الحصري للتونسيين. محترم، قائم على القيم ومركّز على مستقبل جدي.",
    joinNow: "انضم الآن",
    privacy: "الخصوصية أولاً",
    privacyDesc: "ملفات شخصية موثقة بدقة وأعلى مستوى من السرية لأمانك.",
    multilingual: "متعدد اللغات",
    multilingualDesc: "دعم كامل للعربية والفرنسية والألمانية.",
    europeWide: "عبر أوروبا",
    europeWideDesc: "تواصل مع التونسيين في جميع أنحاء أوروبا.",
    footer: "© 2026 مكتوب — قدرك ينتظرك. صُنع بحب لمجتمعنا."
  }
};

type Language = keyof typeof translations;

export default function Home() {
  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('maktoub_language') as Language;
      if (saved && ['de', 'en', 'fr', 'nl', 'ar'].includes(saved)) {
        return saved;
      }
    }
    return 'de';
  });
  
  useEffect(() => {
    localStorage.setItem('maktoub_language', language);
  }, [language]);
  
  const t = translations[language];
  
  return (
    <div className={`min-h-screen grid-fade flex flex-col font-sans ${language === 'ar' ? 'rtl' : 'ltr'}`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className="p-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-white shadow-2xl shadow-primary/20 transition-transform group-hover:rotate-6 group-hover:scale-110">
            <Heart className="w-7 h-7 fill-current" />
          </div>
          <span className="text-3xl font-serif font-black tracking-tight text-primary">Maktoub</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-1 bg-white/80 backdrop-blur rounded-xl p-1 shadow-sm border border-primary/10">
            {(['de', 'en', 'fr', 'nl', 'ar'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all ${
                  language === lang 
                    ? 'bg-primary text-white shadow-md' 
                    : 'text-slate-600 hover:bg-primary/10'
                }`}
                data-testid={`lang-${lang}`}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
          <Link href="/auth">
            <Button variant="ghost" className="rounded-2xl px-8 h-12 text-base font-black hover:bg-primary/5 text-primary border border-primary/10 transition-all hover:scale-105" data-testid="link-login">{t.login}</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center max-w-5xl mx-auto space-y-20">
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">
          <h1 className="text-6xl md:text-8xl font-serif font-black tracking-tighter leading-[0.9] text-slate-900">
            {t.headline} <span className="text-primary italic underline decoration-primary/20 underline-offset-8">{t.mektoub}</span> {t.inEurope}
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto font-medium leading-relaxed">
            {t.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center pt-8">
            <Link href="/auth">
              <Button size="lg" className="h-20 px-12 text-xl font-black rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(15,118,110,0.4)] bg-primary hover:bg-primary/90 transition-all hover:scale-105 active:scale-95 group" data-testid="button-get-started">
                {t.joinNow}
                <Heart className="ml-3 w-6 h-6 fill-current transition-transform group-hover:scale-125" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full pt-20 animate-in fade-in slide-in-from-bottom-16 duration-1000 delay-300">
          <div className="p-10 rounded-[3rem] bg-white shadow-2xl shadow-slate-200/50 border border-primary/5 space-y-6 hover:translate-y-[-8px] transition-all duration-500 text-left group">
            <div className="w-16 h-16 rounded-3xl bg-amber-50 flex items-center justify-center text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="font-serif font-black text-2xl text-slate-900">{t.privacy}</h3>
            <p className="text-slate-600 font-medium leading-relaxed">{t.privacyDesc}</p>
          </div>
          <div className="p-10 rounded-[3rem] bg-white shadow-2xl shadow-slate-200/50 border border-primary/5 space-y-6 hover:translate-y-[-8px] transition-all duration-500 text-left group">
            <div className="w-16 h-16 rounded-3xl bg-primary/5 flex items-center justify-center text-primary shadow-inner group-hover:scale-110 transition-transform">
              <Languages className="w-8 h-8" />
            </div>
            <h3 className="font-serif font-black text-2xl text-slate-900">{t.multilingual}</h3>
            <p className="text-slate-600 font-medium leading-relaxed">{t.multilingualDesc}</p>
          </div>
          <div className="p-10 rounded-[3rem] bg-white shadow-2xl shadow-slate-200/50 border border-primary/5 space-y-6 hover:translate-y-[-8px] transition-all duration-500 text-left group">
            <div className="w-16 h-16 rounded-3xl bg-teal-50 flex items-center justify-center text-teal-600 shadow-inner group-hover:scale-110 transition-transform">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="font-serif font-black text-2xl text-slate-900">{t.europeWide}</h3>
            <p className="text-slate-600 font-medium leading-relaxed">{t.europeWideDesc}</p>
          </div>
        </div>
      </main>

      <footer className="p-12 text-center text-slate-400 font-medium space-y-4">
        <p className="max-w-md mx-auto">{t.footer}</p>
        <div className="flex items-center justify-center gap-4 text-sm">
          <Link href="/privacy" className="hover:text-primary transition-colors" data-testid="link-privacy">
            Datenschutz
          </Link>
          <span>•</span>
          <Link href="/impressum" className="hover:text-primary transition-colors" data-testid="link-impressum">
            Impressum
          </Link>
        </div>
      </footer>
    </div>
  );
}
