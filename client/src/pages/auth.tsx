import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Heart, Loader2, ChevronLeft, ChevronRight, Globe } from "lucide-react";
import { auth } from "@/lib/api";

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(false);
  const [lang, setLang] = useState<"de" | "en" | "fr" | "ar" | "nl">(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('maktoub_language');
      if (saved === 'de' || saved === 'en' || saved === 'fr' || saved === 'ar' || saved === 'nl') {
        return saved;
      }
    }
    return 'de';
  });
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    name: "",
    gender: "Mann",
    age: "",
    city: "",
    country: "DE",
    email: "",
    password: "",
    intent: "Ernsthaft",
    religiosity: "Moderat",
    bio: "",
    occupation: "",
    education: "",
    height: "",
    livingAlone: false,
    aboutMe: "",
    idealPartner: "",
    hasChildren: false,
    wantsChildren: "Vielleicht",
    smoking: "Nie",
  });

  useEffect(() => {
    if (auth.isLoggedIn()) {
      setLocation("/dashboard");
    }
  }, []);

  const t = {
    de: {
      title: "Willkommen bei Maktoub",
      subtitle: "Die respektvolle Gemeinschaft für Tunesier in Europa",
      login: "Anmelden",
      signup: "Registrieren",
      email: "E-Mail",
      password: "Passwort",
      name: "Vollständiger Name",
      gender: "Geschlecht",
      age: "Alter",
      city: "Stadt",
      country: "Land",
      intent: "Beziehungsabsicht",
      serious: "Ernsthafte Beziehung",
      marriage: "Heirat",
      religiosity: "Religiosität",
      occupation: "Beruf",
      education: "Bildung",
      height: "Größe (cm)",
      livingAlone: "Ich wohne alleine",
      aboutMe: "Was macht dich besonders?",
      idealPartner: "Beschreibe dein Traumpartner",
      hasChildren: "Ich habe Kinder",
      wantsChildren: "Kinderwunsch",
      smoking: "Rauchverhalten",
      consent: "Ich bin über 18 Jahre alt und akzeptiere die Datenschutzbestimmungen",
      switch: isLogin ? "Noch kein Konto? Registrieren" : "Bereits ein Konto? Anmelden",
      success: isLogin ? "Anmeldung erfolgreich" : "Registrierung erfolgreich",
      error: "Ein Fehler ist aufgetreten",
      next: "Weiter",
      back: "Zurück",
      step1: "Grunddaten",
      step2: "Über dich",
      step3: "Partnersuche"
    },
    en: {
      title: "Welcome to Maktoub",
      subtitle: "The respectful community for Tunisians in Europe",
      login: "Login",
      signup: "Sign up",
      email: "Email",
      password: "Password",
      name: "Full name",
      gender: "Gender",
      age: "Age",
      city: "City",
      country: "Country",
      intent: "Relationship intention",
      serious: "Serious relationship",
      marriage: "Marriage",
      religiosity: "Religiosity",
      occupation: "Occupation",
      education: "Education",
      height: "Height (cm)",
      livingAlone: "I live alone",
      aboutMe: "What makes you special?",
      idealPartner: "Describe your ideal partner",
      hasChildren: "I have children",
      wantsChildren: "Desire for children",
      smoking: "Smoking habits",
      consent: "I am over 18 years old and accept the privacy policy",
      switch: isLogin ? "No account? Sign up" : "Already have an account? Login",
      success: isLogin ? "Login successful" : "Registration successful",
      error: "An error occurred",
      next: "Next",
      back: "Back",
      step1: "Basic info",
      step2: "About you",
      step3: "Partner search"
    },
    fr: {
      title: "Bienvenue sur Maktoub",
      subtitle: "La communauté respectueuse pour les Tunisiens en Europe",
      login: "Se connecter",
      signup: "S'inscrire",
      email: "E-mail",
      password: "Mot de passe",
      name: "Nom complet",
      gender: "Genre",
      age: "Âge",
      city: "Ville",
      country: "Pays",
      intent: "Intention de relation",
      serious: "Relation sérieuse",
      marriage: "Mariage",
      religiosity: "Religiosité",
      occupation: "Profession",
      education: "Éducation",
      height: "Taille (cm)",
      livingAlone: "Je vis seul(e)",
      aboutMe: "Qu'est-ce qui te rend spécial(e)?",
      idealPartner: "Décris ton partenaire idéal",
      hasChildren: "J'ai des enfants",
      wantsChildren: "Désir d'enfants",
      smoking: "Tabagisme",
      consent: "J'ai plus de 18 ans et j'accepte la politique de confidentialité",
      switch: isLogin ? "Pas de compte ? S'inscrire" : "Déjà un compte ? Se connecter",
      success: isLogin ? "Connexion réussie" : "Inscription réussie",
      error: "Une erreur est survenue",
      next: "Suivant",
      back: "Retour",
      step1: "Informations de base",
      step2: "À propos de toi",
      step3: "Recherche de partenaire"
    },
    ar: {
      title: "مرحباً بكم في مكتوب",
      subtitle: "المجتمع المحترم للتونسيين في أوروبا",
      login: "تسجيل الدخول",
      signup: "إنشاء حساب",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      name: "الاسم الكامل",
      gender: "الجنس",
      age: "العمر",
      city: "المدينة",
      country: "البلد",
      intent: "نية العلاقة",
      serious: "علاقة جادة",
      marriage: "زواج",
      religiosity: "التدين",
      occupation: "المهنة",
      education: "التعليم",
      height: "الطول (سم)",
      livingAlone: "أعيش بمفردي",
      aboutMe: "ما الذي يميزك؟",
      idealPartner: "صف شريكك المثالي",
      hasChildren: "لدي أطفال",
      wantsChildren: "الرغبة في الإنجاب",
      smoking: "التدخين",
      consent: "أنا أكبر من 18 عاماً وأوافق على سياسة الخصوصية",
      switch: isLogin ? "ليس لديك حساب؟ سجل الآن" : "لديك حساب بالفعل؟ سجل دخولك",
      success: isLogin ? "تم تسجيل الدخول بنجاح" : "تم إنشاء الحساب بنجاح",
      error: "حدث خطأ",
      next: "التالي",
      back: "رجوع",
      step1: "البيانات الأساسية",
      step2: "عن نفسك",
      step3: "البحث عن شريك"
    },
    nl: {
      title: "Welkom bij Maktoub",
      subtitle: "De respectvolle gemeenschap voor Tunesiërs in Europa",
      login: "Inloggen",
      signup: "Registreren",
      email: "E-mail",
      password: "Wachtwoord",
      name: "Volledige naam",
      gender: "Geslacht",
      age: "Leeftijd",
      city: "Stad",
      country: "Land",
      intent: "Relatie-intentie",
      serious: "Serieuze relatie",
      marriage: "Huwelijk",
      religiosity: "Religiositeit",
      occupation: "Beroep",
      education: "Opleiding",
      height: "Lengte (cm)",
      livingAlone: "Ik woon alleen",
      aboutMe: "Wat maakt jou bijzonder?",
      idealPartner: "Beschrijf je ideale partner",
      hasChildren: "Ik heb kinderen",
      wantsChildren: "Kinderwens",
      smoking: "Rookgedrag",
      consent: "Ik ben ouder dan 18 jaar en accepteer het privacybeleid",
      switch: isLogin ? "Geen account? Registreren" : "Al een account? Inloggen",
      success: isLogin ? "Succesvol ingelogd" : "Succesvol geregistreerd",
      error: "Er is een fout opgetreden",
      next: "Volgende",
      back: "Terug",
      step1: "Basisgegevens",
      step2: "Over jou",
      step3: "Partner zoeken"
    }
  }[lang];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        await auth.login(formData.email, formData.password);
      } else {
        await auth.register({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          gender: formData.gender,
          age: parseInt(formData.age),
          city: formData.city,
          country: formData.country,
          intent: formData.intent,
          religiosity: formData.religiosity,
          bio: formData.bio || undefined,
          occupation: formData.occupation || undefined,
          education: formData.education || undefined,
          height: formData.height ? parseInt(formData.height) : undefined,
          livingAlone: formData.livingAlone,
          aboutMe: formData.aboutMe || undefined,
          idealPartner: formData.idealPartner || undefined,
          hasChildren: formData.hasChildren,
          wantsChildren: formData.wantsChildren || undefined,
          smoking: formData.smoking || undefined,
        });
      }
      
      toast({
        title: t.success,
        description: "Willkommen in der Gemeinschaft!",
      });
      setLocation("/dashboard");
    } catch (error: any) {
      toast({
        title: t.error,
        description: error.message || "Bitte versuche es erneut.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const totalSteps = 3;

  return (
    <div className="min-h-screen grid-fade flex flex-col items-center justify-center p-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="absolute top-4 right-4">
        <Select value={lang} onValueChange={(val: "de" | "en" | "fr" | "nl" | "ar") => {
          setLang(val);
          localStorage.setItem('maktoub_language', val);
        }}>
          <SelectTrigger className="w-auto h-10 rounded-2xl bg-white/80 backdrop-blur shadow-sm border border-primary/10 px-3 gap-2" data-testid="language-selector">
            <Globe className="w-4 h-4 text-primary" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="de" data-testid="lang-de">🇩🇪 Deutsch</SelectItem>
            <SelectItem value="en" data-testid="lang-en">🇬🇧 English</SelectItem>
            <SelectItem value="fr" data-testid="lang-fr">🇫🇷 Français</SelectItem>
            <SelectItem value="nl" data-testid="lang-nl">🇳🇱 Nederlands</SelectItem>
            <SelectItem value="ar" data-testid="lang-ar">🇹🇳 العربية</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mb-8 text-center space-y-3 animate-in fade-in slide-in-from-bottom-6 duration-1000">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] bg-gradient-to-br from-primary to-primary/80 text-white mb-6 shadow-2xl shadow-primary/20 ring-8 ring-primary/5 rotate-3 transition-transform hover:rotate-0">
          <Heart className="w-10 h-10 fill-current" />
        </div>
        <h1 className="text-5xl font-serif font-black tracking-tight text-primary">Maktoub</h1>
        <p className="text-lg text-slate-500 max-w-xs mx-auto font-medium">{t.subtitle}</p>
      </div>

      <Card className="w-full max-w-md shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border-none rounded-[2.5rem] bg-white/80 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-500 ring-1 ring-black/5">
        <CardHeader className="pt-10 px-10">
          <CardTitle className="text-3xl font-serif font-black text-slate-900">{isLogin ? t.login : t.signup}</CardTitle>
          <CardDescription className="text-base font-medium text-slate-500 mt-2">
            {isLogin ? "Schön, dass du wieder da bist." : `Schritt ${step} von ${totalSteps}: ${step === 1 ? t.step1 : step === 2 ? t.step2 : t.step3}`}
          </CardDescription>
          {!isLogin && (
            <div className="flex gap-2 mt-4">
              {[1, 2, 3].map((s) => (
                <div key={s} className={`flex-1 h-2 rounded-full transition-all ${s <= step ? 'bg-primary' : 'bg-slate-200'}`} />
              ))}
            </div>
          )}
        </CardHeader>
        <CardContent className="p-10 pt-4 max-h-[60vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-5">
            {isLogin ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.email}</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="email@example.com" 
                    required 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    data-testid="input-email" 
                    className="h-14 rounded-2xl border-none bg-slate-100/50 px-6 focus:ring-2 focus:ring-primary/20 transition-all" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.password}</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    required 
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    data-testid="input-password" 
                    className="h-14 rounded-2xl border-none bg-slate-100/50 px-6 focus:ring-2 focus:ring-primary/20 transition-all" 
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-16 text-xl font-black rounded-2xl shadow-2xl shadow-primary/30 transition-all active:scale-95" 
                  data-testid="button-submit"
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : t.login}
                </Button>
              </>
            ) : (
              <>
                {step === 1 && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.name}</Label>
                      <Input 
                        placeholder="Mohamed B." 
                        required 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.gender}</Label>
                        <Select value={formData.gender} onValueChange={(val) => setFormData({...formData, gender: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="Mann">Mann</SelectItem>
                            <SelectItem value="Frau">Frau</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.age}</Label>
                        <Input 
                          type="number" 
                          min="18" 
                          placeholder="25" 
                          required 
                          value={formData.age}
                          onChange={(e) => setFormData({...formData, age: e.target.value})}
                          className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.city}</Label>
                        <Input 
                          placeholder="Berlin" 
                          required 
                          value={formData.city}
                          onChange={(e) => setFormData({...formData, city: e.target.value})}
                          className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.country}</Label>
                        <Select value={formData.country} onValueChange={(val) => setFormData({...formData, country: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="DE">Deutschland</SelectItem>
                            <SelectItem value="FR">Frankreich</SelectItem>
                            <SelectItem value="AT">Österreich</SelectItem>
                            <SelectItem value="CH">Schweiz</SelectItem>
                            <SelectItem value="BE">Belgien</SelectItem>
                            <SelectItem value="NL">Niederlande</SelectItem>
                            <SelectItem value="IT">Italien</SelectItem>
                            <SelectItem value="ES">Spanien</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.email}</Label>
                      <Input 
                        type="email" 
                        placeholder="email@example.com" 
                        required 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.password}</Label>
                      <Input 
                        type="password" 
                        required 
                        minLength={6}
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                      />
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.occupation}</Label>
                        <Input 
                          placeholder="Ingenieur" 
                          value={formData.occupation}
                          onChange={(e) => setFormData({...formData, occupation: e.target.value})}
                          className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.education}</Label>
                        <Select value={formData.education} onValueChange={(val) => setFormData({...formData, education: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                            <SelectValue placeholder="Auswählen" />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="Hauptschule">Hauptschule</SelectItem>
                            <SelectItem value="Realschule">Realschule</SelectItem>
                            <SelectItem value="Abitur">Abitur</SelectItem>
                            <SelectItem value="Ausbildung">Ausbildung</SelectItem>
                            <SelectItem value="Bachelor">Bachelor</SelectItem>
                            <SelectItem value="Master">Master</SelectItem>
                            <SelectItem value="Doktor">Doktor</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.height}</Label>
                        <Input 
                          type="number" 
                          min="100" 
                          max="250"
                          placeholder="175" 
                          value={formData.height}
                          onChange={(e) => setFormData({...formData, height: e.target.value})}
                          className="h-14 rounded-2xl border-none bg-slate-100/50 px-6" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.smoking}</Label>
                        <Select value={formData.smoking} onValueChange={(val) => setFormData({...formData, smoking: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="Nie">Nie</SelectItem>
                            <SelectItem value="Gelegentlich">Gelegentlich</SelectItem>
                            <SelectItem value="Regelmäßig">Regelmäßig</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.religiosity}</Label>
                        <Select value={formData.religiosity} onValueChange={(val) => setFormData({...formData, religiosity: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="Praktizierend">Praktizierend</SelectItem>
                            <SelectItem value="Moderat">Moderat</SelectItem>
                            <SelectItem value="Religiös">Sehr Religiös</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.intent}</Label>
                        <Select value={formData.intent} onValueChange={(val) => setFormData({...formData, intent: val})}>
                          <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-2xl border-none shadow-2xl">
                            <SelectItem value="Ernsthaft">{t.serious}</SelectItem>
                            <SelectItem value="Heirat">{t.marriage}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex gap-6 py-2">
                      <div className="flex items-center space-x-3">
                        <Checkbox 
                          id="livingAlone" 
                          checked={formData.livingAlone}
                          onCheckedChange={(checked) => setFormData({...formData, livingAlone: !!checked})}
                          className="w-5 h-5 rounded-lg" 
                        />
                        <Label htmlFor="livingAlone" className="text-sm font-medium text-slate-600">{t.livingAlone}</Label>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Checkbox 
                          id="hasChildren" 
                          checked={formData.hasChildren}
                          onCheckedChange={(checked) => setFormData({...formData, hasChildren: !!checked})}
                          className="w-5 h-5 rounded-lg" 
                        />
                        <Label htmlFor="hasChildren" className="text-sm font-medium text-slate-600">{t.hasChildren}</Label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.wantsChildren}</Label>
                      <Select value={formData.wantsChildren} onValueChange={(val) => setFormData({...formData, wantsChildren: val})}>
                        <SelectTrigger className="h-14 rounded-2xl border-none bg-slate-100/50 px-6">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-none shadow-2xl">
                          <SelectItem value="Ja">Ja</SelectItem>
                          <SelectItem value="Nein">Nein</SelectItem>
                          <SelectItem value="Vielleicht">Vielleicht</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.aboutMe}</Label>
                      <Textarea 
                        placeholder="Erzähle etwas über dich..."
                        value={formData.aboutMe}
                        onChange={(e) => setFormData({...formData, aboutMe: e.target.value})}
                        className="min-h-[120px] rounded-2xl border-none bg-slate-100/50 px-6 py-4 resize-none" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">{t.idealPartner}</Label>
                      <Textarea 
                        placeholder="Beschreibe deinen Traumpartner..."
                        value={formData.idealPartner}
                        onChange={(e) => setFormData({...formData, idealPartner: e.target.value})}
                        className="min-h-[120px] rounded-2xl border-none bg-slate-100/50 px-6 py-4 resize-none" 
                      />
                    </div>
                    <div className="flex items-center space-x-3 py-2 ml-1">
                      <Checkbox id="consent" required className="w-5 h-5 rounded-lg border-slate-200" />
                      <Label htmlFor="consent" className="text-sm font-medium text-slate-500 leading-tight">
                        {t.consent}
                      </Label>
                    </div>
                  </>
                )}

                <div className="flex gap-4 pt-4">
                  {step > 1 && (
                    <Button 
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                      className="flex-1 h-14 rounded-2xl"
                    >
                      <ChevronLeft className="w-5 h-5 mr-2" />
                      {t.back}
                    </Button>
                  )}
                  {step < totalSteps ? (
                    <Button 
                      type="button"
                      onClick={() => setStep(step + 1)}
                      className="flex-1 h-14 rounded-2xl shadow-xl shadow-primary/20"
                    >
                      {t.next}
                      <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  ) : (
                    <Button 
                      type="submit" 
                      className="flex-1 h-14 text-lg font-black rounded-2xl shadow-2xl shadow-primary/30 transition-all active:scale-95" 
                      disabled={isLoading}
                    >
                      {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : t.signup}
                    </Button>
                  )}
                </div>
              </>
            )}
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setStep(1); }}
              className="text-sm text-primary hover:underline font-black tracking-wide uppercase"
            >
              {t.switch}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
