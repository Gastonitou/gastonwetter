import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Heart, ArrowLeft, ArrowRight, CheckCircle2, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { profile } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Language = "de" | "en" | "fr" | "nl" | "ar";

interface QuestionTranslation {
  question: string;
  options: { value: string; label: string }[];
}

interface QuestionDef {
  id: string;
  category: string;
  translations: Record<Language, QuestionTranslation>;
}

const uiTranslations: Record<Language, {
  title: string;
  skip: string;
  questionOf: (current: number, total: number) => string;
  back: string;
  next: string;
  saving: string;
  done: string;
  completeTitle: string;
  completeDesc: string;
  discoverMatches: string;
  toastTitle: string;
  toastDesc: string;
  toastError: string;
  toastErrorDesc: string;
}> = {
  de: {
    title: "Werte-Quiz",
    skip: "Überspringen",
    questionOf: (c, t) => `Frage ${c} von ${t}`,
    back: "Zurück",
    next: "Weiter",
    saving: "Speichern...",
    done: "Fertig!",
    completeTitle: "Perfekt!",
    completeDesc: "Dein Werte-Profil ist jetzt vollständig. Wir können dir jetzt bessere Matches zeigen, die wirklich zu dir passen.",
    discoverMatches: "Matches entdecken",
    toastTitle: "Quiz abgeschlossen!",
    toastDesc: "Deine Antworten wurden gespeichert und verbessern dein Matching.",
    toastError: "Fehler",
    toastErrorDesc: "Quiz konnte nicht gespeichert werden.",
  },
  en: {
    title: "Values Quiz",
    skip: "Skip",
    questionOf: (c, t) => `Question ${c} of ${t}`,
    back: "Back",
    next: "Next",
    saving: "Saving...",
    done: "Done!",
    completeTitle: "Perfect!",
    completeDesc: "Your values profile is now complete. We can now show you better matches that truly fit you.",
    discoverMatches: "Discover matches",
    toastTitle: "Quiz completed!",
    toastDesc: "Your answers have been saved and improve your matching.",
    toastError: "Error",
    toastErrorDesc: "Quiz could not be saved.",
  },
  fr: {
    title: "Quiz de valeurs",
    skip: "Passer",
    questionOf: (c, t) => `Question ${c} sur ${t}`,
    back: "Retour",
    next: "Suivant",
    saving: "Enregistrement...",
    done: "Terminé !",
    completeTitle: "Parfait !",
    completeDesc: "Ton profil de valeurs est maintenant complet. Nous pouvons te montrer de meilleurs matchs qui te correspondent vraiment.",
    discoverMatches: "Découvrir les matchs",
    toastTitle: "Quiz terminé !",
    toastDesc: "Tes réponses ont été enregistrées et améliorent ton matching.",
    toastError: "Erreur",
    toastErrorDesc: "Le quiz n'a pas pu être enregistré.",
  },
  nl: {
    title: "Waarden-quiz",
    skip: "Overslaan",
    questionOf: (c, t) => `Vraag ${c} van ${t}`,
    back: "Terug",
    next: "Volgende",
    saving: "Opslaan...",
    done: "Klaar!",
    completeTitle: "Perfect!",
    completeDesc: "Je waardenprofiel is nu compleet. We kunnen je nu betere matches laten zien die echt bij je passen.",
    discoverMatches: "Matches ontdekken",
    toastTitle: "Quiz voltooid!",
    toastDesc: "Je antwoorden zijn opgeslagen en verbeteren je matching.",
    toastError: "Fout",
    toastErrorDesc: "Quiz kon niet worden opgeslagen.",
  },
  ar: {
    title: "اختبار القيم",
    skip: "تخطي",
    questionOf: (c, t) => `السؤال ${c} من ${t}`,
    back: "رجوع",
    next: "التالي",
    saving: "جارٍ الحفظ...",
    done: "تم!",
    completeTitle: "ممتاز!",
    completeDesc: "ملفك الشخصي للقيم مكتمل الآن. يمكننا الآن عرض تطابقات أفضل تناسبك حقاً.",
    discoverMatches: "اكتشف التطابقات",
    toastTitle: "تم إكمال الاختبار!",
    toastDesc: "تم حفظ إجاباتك وتحسين التطابق.",
    toastError: "خطأ",
    toastErrorDesc: "تعذر حفظ الاختبار.",
  },
};

const questions: QuestionDef[] = [
  {
    id: "family_importance",
    category: "family",
    translations: {
      de: {
        question: "Wie wichtig ist dir Familie in deinem Leben?",
        options: [
          { value: "very_important", label: "Das Wichtigste überhaupt" },
          { value: "important", label: "Sehr wichtig" },
          { value: "moderate", label: "Wichtig, aber nicht alles" },
          { value: "low", label: "Weniger wichtig" },
        ],
      },
      en: {
        question: "How important is family in your life?",
        options: [
          { value: "very_important", label: "The most important thing" },
          { value: "important", label: "Very important" },
          { value: "moderate", label: "Important, but not everything" },
          { value: "low", label: "Less important" },
        ],
      },
      fr: {
        question: "Quelle importance a la famille dans ta vie ?",
        options: [
          { value: "very_important", label: "La chose la plus importante" },
          { value: "important", label: "Très important" },
          { value: "moderate", label: "Important, mais pas tout" },
          { value: "low", label: "Moins important" },
        ],
      },
      nl: {
        question: "Hoe belangrijk is familie in je leven?",
        options: [
          { value: "very_important", label: "Het allerbelangrijkste" },
          { value: "important", label: "Heel belangrijk" },
          { value: "moderate", label: "Belangrijk, maar niet alles" },
          { value: "low", label: "Minder belangrijk" },
        ],
      },
      ar: {
        question: "ما مدى أهمية العائلة في حياتك؟",
        options: [
          { value: "very_important", label: "أهم شيء على الإطلاق" },
          { value: "important", label: "مهمة جداً" },
          { value: "moderate", label: "مهمة، لكنها ليست كل شيء" },
          { value: "low", label: "أقل أهمية" },
        ],
      },
    },
  },
  {
    id: "religion_practice",
    category: "religion",
    translations: {
      de: {
        question: "Wie praktizierst du deinen Glauben im Alltag?",
        options: [
          { value: "daily", label: "Täglich (Gebet, Quran, etc.)" },
          { value: "regular", label: "Regelmäßig (Freitagsgebet, Ramadan)" },
          { value: "occasionally", label: "Gelegentlich (Feste, besondere Anlässe)" },
          { value: "cultural", label: "Eher kulturell als religiös" },
        ],
      },
      en: {
        question: "How do you practice your faith in daily life?",
        options: [
          { value: "daily", label: "Daily (prayer, Quran, etc.)" },
          { value: "regular", label: "Regularly (Friday prayer, Ramadan)" },
          { value: "occasionally", label: "Occasionally (holidays, special occasions)" },
          { value: "cultural", label: "More cultural than religious" },
        ],
      },
      fr: {
        question: "Comment pratiques-tu ta foi au quotidien ?",
        options: [
          { value: "daily", label: "Quotidiennement (prière, Coran, etc.)" },
          { value: "regular", label: "Régulièrement (prière du vendredi, Ramadan)" },
          { value: "occasionally", label: "Occasionnellement (fêtes, occasions spéciales)" },
          { value: "cultural", label: "Plutôt culturel que religieux" },
        ],
      },
      nl: {
        question: "Hoe beoefen je je geloof in het dagelijks leven?",
        options: [
          { value: "daily", label: "Dagelijks (gebed, Koran, etc.)" },
          { value: "regular", label: "Regelmatig (vrijdaggebed, Ramadan)" },
          { value: "occasionally", label: "Af en toe (feestdagen, speciale gelegenheden)" },
          { value: "cultural", label: "Meer cultureel dan religieus" },
        ],
      },
      ar: {
        question: "كيف تمارس إيمانك في الحياة اليومية؟",
        options: [
          { value: "daily", label: "يومياً (صلاة، قرآن، إلخ)" },
          { value: "regular", label: "بانتظام (صلاة الجمعة، رمضان)" },
          { value: "occasionally", label: "أحياناً (أعياد، مناسبات خاصة)" },
          { value: "cultural", label: "ثقافياً أكثر منه دينياً" },
        ],
      },
    },
  },
  {
    id: "marriage_timeline",
    category: "intent",
    translations: {
      de: {
        question: "Wann möchtest du heiraten?",
        options: [
          { value: "asap", label: "So bald wie möglich" },
          { value: "1_2_years", label: "In 1-2 Jahren" },
          { value: "2_5_years", label: "In 2-5 Jahren" },
          { value: "no_rush", label: "Kein Zeitdruck" },
        ],
      },
      en: {
        question: "When would you like to get married?",
        options: [
          { value: "asap", label: "As soon as possible" },
          { value: "1_2_years", label: "In 1-2 years" },
          { value: "2_5_years", label: "In 2-5 years" },
          { value: "no_rush", label: "No rush" },
        ],
      },
      fr: {
        question: "Quand souhaites-tu te marier ?",
        options: [
          { value: "asap", label: "Le plus tôt possible" },
          { value: "1_2_years", label: "Dans 1-2 ans" },
          { value: "2_5_years", label: "Dans 2-5 ans" },
          { value: "no_rush", label: "Pas de pression" },
        ],
      },
      nl: {
        question: "Wanneer wil je trouwen?",
        options: [
          { value: "asap", label: "Zo snel mogelijk" },
          { value: "1_2_years", label: "Over 1-2 jaar" },
          { value: "2_5_years", label: "Over 2-5 jaar" },
          { value: "no_rush", label: "Geen haast" },
        ],
      },
      ar: {
        question: "متى تريد الزواج؟",
        options: [
          { value: "asap", label: "في أقرب وقت ممكن" },
          { value: "1_2_years", label: "خلال سنة إلى سنتين" },
          { value: "2_5_years", label: "خلال ٢ إلى ٥ سنوات" },
          { value: "no_rush", label: "لا استعجال" },
        ],
      },
    },
  },
  {
    id: "living_situation",
    category: "lifestyle",
    translations: {
      de: {
        question: "Wie stellst du dir das Zusammenleben vor?",
        options: [
          { value: "traditional", label: "Traditionell (Frau zu Hause)" },
          { value: "modern_traditional", label: "Modern-traditionell (beide arbeiten, aber Familie hat Priorität)" },
          { value: "equal", label: "Gleichberechtigt (beide teilen alles 50/50)" },
          { value: "flexible", label: "Flexibel - hängt von der Situation ab" },
        ],
      },
      en: {
        question: "How do you envision living together?",
        options: [
          { value: "traditional", label: "Traditional (wife at home)" },
          { value: "modern_traditional", label: "Modern-traditional (both work, but family comes first)" },
          { value: "equal", label: "Equal partnership (both share everything 50/50)" },
          { value: "flexible", label: "Flexible - depends on the situation" },
        ],
      },
      fr: {
        question: "Comment imagines-tu la vie commune ?",
        options: [
          { value: "traditional", label: "Traditionnel (femme au foyer)" },
          { value: "modern_traditional", label: "Moderne-traditionnel (les deux travaillent, mais la famille est prioritaire)" },
          { value: "equal", label: "Égalitaire (tout est partagé 50/50)" },
          { value: "flexible", label: "Flexible - selon la situation" },
        ],
      },
      nl: {
        question: "Hoe stel je je het samenleven voor?",
        options: [
          { value: "traditional", label: "Traditioneel (vrouw thuis)" },
          { value: "modern_traditional", label: "Modern-traditioneel (beiden werken, maar gezin heeft prioriteit)" },
          { value: "equal", label: "Gelijkwaardig (beiden delen alles 50/50)" },
          { value: "flexible", label: "Flexibel - hangt van de situatie af" },
        ],
      },
      ar: {
        question: "كيف تتصور الحياة الزوجية المشتركة؟",
        options: [
          { value: "traditional", label: "تقليدي (الزوجة في المنزل)" },
          { value: "modern_traditional", label: "حديث-تقليدي (كلاهما يعمل، لكن العائلة أولاً)" },
          { value: "equal", label: "متساوٍ (كلاهما يتشارك كل شيء ٥٠/٥٠)" },
          { value: "flexible", label: "مرن - حسب الوضع" },
        ],
      },
    },
  },
  {
    id: "children_count",
    category: "family",
    translations: {
      de: {
        question: "Wie viele Kinder wünschst du dir?",
        options: [
          { value: "none", label: "Keine Kinder" },
          { value: "1_2", label: "1-2 Kinder" },
          { value: "3_4", label: "3-4 Kinder" },
          { value: "many", label: "Eine große Familie (5+)" },
        ],
      },
      en: {
        question: "How many children would you like?",
        options: [
          { value: "none", label: "No children" },
          { value: "1_2", label: "1-2 children" },
          { value: "3_4", label: "3-4 children" },
          { value: "many", label: "A big family (5+)" },
        ],
      },
      fr: {
        question: "Combien d'enfants souhaites-tu ?",
        options: [
          { value: "none", label: "Pas d'enfants" },
          { value: "1_2", label: "1-2 enfants" },
          { value: "3_4", label: "3-4 enfants" },
          { value: "many", label: "Une grande famille (5+)" },
        ],
      },
      nl: {
        question: "Hoeveel kinderen wil je?",
        options: [
          { value: "none", label: "Geen kinderen" },
          { value: "1_2", label: "1-2 kinderen" },
          { value: "3_4", label: "3-4 kinderen" },
          { value: "many", label: "Een groot gezin (5+)" },
        ],
      },
      ar: {
        question: "كم عدد الأطفال الذين تتمناهم؟",
        options: [
          { value: "none", label: "لا أطفال" },
          { value: "1_2", label: "طفل إلى طفلين" },
          { value: "3_4", label: "٣ إلى ٤ أطفال" },
          { value: "many", label: "عائلة كبيرة (٥+)" },
        ],
      },
    },
  },
  {
    id: "cultural_connection",
    category: "culture",
    translations: {
      de: {
        question: "Wie wichtig ist dir die Verbindung zu Tunesien?",
        options: [
          { value: "very_important", label: "Sehr wichtig - regelmäßige Besuche, Sprache, Traditionen" },
          { value: "important", label: "Wichtig - gelegentliche Besuche, Sprache behalten" },
          { value: "moderate", label: "Mäßig wichtig - einige Traditionen behalten" },
          { value: "not_important", label: "Weniger wichtig - Europa ist meine Heimat" },
        ],
      },
      en: {
        question: "How important is your connection to Tunisia?",
        options: [
          { value: "very_important", label: "Very important - regular visits, language, traditions" },
          { value: "important", label: "Important - occasional visits, keep the language" },
          { value: "moderate", label: "Moderately important - keep some traditions" },
          { value: "not_important", label: "Less important - Europe is my home" },
        ],
      },
      fr: {
        question: "Quelle importance a ta connexion avec la Tunisie ?",
        options: [
          { value: "very_important", label: "Très important - visites régulières, langue, traditions" },
          { value: "important", label: "Important - visites occasionnelles, garder la langue" },
          { value: "moderate", label: "Moyennement important - garder certaines traditions" },
          { value: "not_important", label: "Moins important - l'Europe est ma maison" },
        ],
      },
      nl: {
        question: "Hoe belangrijk is je band met Tunesië?",
        options: [
          { value: "very_important", label: "Heel belangrijk - regelmatige bezoeken, taal, tradities" },
          { value: "important", label: "Belangrijk - af en toe bezoeken, taal behouden" },
          { value: "moderate", label: "Redelijk belangrijk - sommige tradities behouden" },
          { value: "not_important", label: "Minder belangrijk - Europa is mijn thuis" },
        ],
      },
      ar: {
        question: "ما مدى أهمية ارتباطك بتونس؟",
        options: [
          { value: "very_important", label: "مهم جداً - زيارات منتظمة، لغة، تقاليد" },
          { value: "important", label: "مهم - زيارات من حين لآخر، الحفاظ على اللغة" },
          { value: "moderate", label: "مهم نسبياً - الحفاظ على بعض التقاليد" },
          { value: "not_important", label: "أقل أهمية - أوروبا هي وطني" },
        ],
      },
    },
  },
  {
    id: "communication_style",
    category: "communication",
    translations: {
      de: {
        question: "Wie gehst du mit Konflikten in einer Beziehung um?",
        options: [
          { value: "direct", label: "Direkt ansprechen und sofort klären" },
          { value: "calm", label: "Erst beruhigen, dann in Ruhe besprechen" },
          { value: "avoid", label: "Vermeiden und hoffen, dass es sich löst" },
          { value: "family_help", label: "Familie um Rat fragen" },
        ],
      },
      en: {
        question: "How do you handle conflicts in a relationship?",
        options: [
          { value: "direct", label: "Address it directly and resolve immediately" },
          { value: "calm", label: "Calm down first, then discuss calmly" },
          { value: "avoid", label: "Avoid and hope it resolves itself" },
          { value: "family_help", label: "Ask family for advice" },
        ],
      },
      fr: {
        question: "Comment gères-tu les conflits dans une relation ?",
        options: [
          { value: "direct", label: "En parler directement et résoudre immédiatement" },
          { value: "calm", label: "Se calmer d'abord, puis en discuter calmement" },
          { value: "avoid", label: "Éviter et espérer que ça se résout" },
          { value: "family_help", label: "Demander conseil à la famille" },
        ],
      },
      nl: {
        question: "Hoe ga je om met conflicten in een relatie?",
        options: [
          { value: "direct", label: "Direct bespreken en meteen oplossen" },
          { value: "calm", label: "Eerst kalmeren, dan rustig bespreken" },
          { value: "avoid", label: "Vermijden en hopen dat het zichzelf oplost" },
          { value: "family_help", label: "Familie om raad vragen" },
        ],
      },
      ar: {
        question: "كيف تتعامل مع الخلافات في العلاقة؟",
        options: [
          { value: "direct", label: "مواجهتها مباشرة وحلها فوراً" },
          { value: "calm", label: "الهدوء أولاً، ثم المناقشة بهدوء" },
          { value: "avoid", label: "تجنبها والأمل أن تُحل من تلقاء نفسها" },
          { value: "family_help", label: "طلب النصيحة من العائلة" },
        ],
      },
    },
  },
  {
    id: "financial_approach",
    category: "lifestyle",
    translations: {
      de: {
        question: "Wie siehst du Finanzen in der Ehe?",
        options: [
          { value: "man_provides", label: "Der Mann ist Hauptverdiener" },
          { value: "both_contribute", label: "Beide tragen bei, aber getrennte Konten" },
          { value: "shared", label: "Gemeinsames Konto und gemeinsame Entscheidungen" },
          { value: "flexible", label: "Flexibel je nach Situation" },
        ],
      },
      en: {
        question: "How do you view finances in marriage?",
        options: [
          { value: "man_provides", label: "The husband is the main provider" },
          { value: "both_contribute", label: "Both contribute, but separate accounts" },
          { value: "shared", label: "Joint account and joint decisions" },
          { value: "flexible", label: "Flexible depending on the situation" },
        ],
      },
      fr: {
        question: "Comment vois-tu les finances dans le mariage ?",
        options: [
          { value: "man_provides", label: "L'homme est le principal pourvoyeur" },
          { value: "both_contribute", label: "Les deux contribuent, mais comptes séparés" },
          { value: "shared", label: "Compte commun et décisions communes" },
          { value: "flexible", label: "Flexible selon la situation" },
        ],
      },
      nl: {
        question: "Hoe zie je financiën in het huwelijk?",
        options: [
          { value: "man_provides", label: "De man is de hoofdkostwinner" },
          { value: "both_contribute", label: "Beiden dragen bij, maar aparte rekeningen" },
          { value: "shared", label: "Gezamenlijke rekening en gezamenlijke beslissingen" },
          { value: "flexible", label: "Flexibel afhankelijk van de situatie" },
        ],
      },
      ar: {
        question: "كيف ترى الشؤون المالية في الزواج؟",
        options: [
          { value: "man_provides", label: "الزوج هو المعيل الرئيسي" },
          { value: "both_contribute", label: "كلاهما يساهم، لكن حسابات منفصلة" },
          { value: "shared", label: "حساب مشترك وقرارات مشتركة" },
          { value: "flexible", label: "مرن حسب الوضع" },
        ],
      },
    },
  },
];

export default function QuizPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const [language, setLanguage] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('maktoub-language') || localStorage.getItem('maktoub_language');
      if (saved && ['de', 'en', 'fr', 'nl', 'ar'].includes(saved)) {
        return saved as Language;
      }
    }
    return 'de';
  });

  const changeLanguage = (newLang: Language) => {
    setLanguage(newLang);
    localStorage.setItem('maktoub-language', newLang);
    localStorage.setItem('maktoub_language', newLang);
  };

  useEffect(() => {
    const handleStorage = () => {
      const saved = localStorage.getItem('maktoub-language') || localStorage.getItem('maktoub_language');
      if (saved && ['de', 'en', 'fr', 'nl', 'ar'].includes(saved)) {
        setLanguage(saved as Language);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isRTL = language === 'ar';
  const t = uiTranslations[language];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const questionDef = questions[currentQuestion];
  const question = questionDef.translations[language];

  const handleAnswer = (value: string) => {
    setAnswers({ ...answers, [questionDef.id]: value });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await profile.update({
        quizAnswers: JSON.stringify(answers),
        quizCompleted: true,
      });
      setIsComplete(true);
      toast({
        title: t.toastTitle,
        description: t.toastDesc,
      });
    } catch (error) {
      console.error("Failed to save quiz:", error);
      toast({
        title: t.toastError,
        description: t.toastErrorDesc,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="text-center space-y-6"
        >
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-primary/30">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-serif font-black text-slate-900">{t.completeTitle}</h1>
          <p className="text-slate-600 max-w-sm">
            {t.completeDesc}
          </p>
          <Button
            onClick={() => setLocation("/dashboard")}
            className="rounded-2xl h-14 px-8 text-lg font-bold shadow-xl shadow-primary/30"
            data-testid="button-go-to-dashboard"
          >
            <Heart className="w-5 h-5 mr-2 fill-current" />
            {t.discoverMatches}
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col" dir={isRTL ? 'rtl' : 'ltr'}>
      <header className="sticky top-0 z-50 w-full border-b border-primary/5 bg-white/70 backdrop-blur-xl px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 rotate-3">
            <Heart className="w-6 h-6 text-white fill-current" />
          </div>
          <span className="text-2xl font-serif font-black tracking-tight text-primary">{t.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <Select value={language} onValueChange={(val) => changeLanguage(val as Language)}>
            <SelectTrigger className="w-auto h-10 rounded-2xl bg-white shadow-sm border border-primary/5 px-3 gap-2" data-testid="quiz-language-selector">
              <Globe className="w-4 h-4 text-primary" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="de">🇩🇪 DE</SelectItem>
              <SelectItem value="en">🇬🇧 EN</SelectItem>
              <SelectItem value="fr">🇫🇷 FR</SelectItem>
              <SelectItem value="nl">🇳🇱 NL</SelectItem>
              <SelectItem value="ar">🇹🇳 AR</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="text-muted-foreground"
            data-testid="button-skip-quiz"
          >
            {t.skip}
          </Button>
        </div>
      </header>

      <main className="flex-1 container max-w-lg mx-auto p-6 flex flex-col">
        <div className="mb-8">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>{t.questionOf(currentQuestion + 1, questions.length)}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: isRTL ? -50 : 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRTL ? 50 : -50 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-6" data-testid="text-question">
              {question.question}
            </h2>

            <div className="space-y-3 flex-1">
              {question.options.map((option) => (
                <Card
                  key={option.value}
                  className={`cursor-pointer transition-all border-2 ${
                    answers[questionDef.id] === option.value
                      ? "border-primary bg-primary/5 shadow-lg"
                      : "border-transparent bg-white shadow-sm hover:shadow-md hover:border-primary/20"
                  } rounded-2xl`}
                  onClick={() => handleAnswer(option.value)}
                  data-testid={`option-${option.value}`}
                >
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      answers[questionDef.id] === option.value
                        ? "border-primary bg-primary"
                        : "border-slate-300"
                    }`}>
                      {answers[questionDef.id] === option.value && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-2 h-2 bg-white rounded-full"
                        />
                      )}
                    </div>
                    <span className={`text-base font-medium ${
                      answers[questionDef.id] === option.value ? "text-primary" : "text-slate-700"
                    }`}>
                      {option.label}
                    </span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-4 mt-8">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="flex-1 h-14 rounded-2xl"
            data-testid="button-previous"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {t.back}
          </Button>
          
          {currentQuestion < questions.length - 1 ? (
            <Button
              onClick={handleNext}
              disabled={!answers[questionDef.id]}
              className="flex-1 h-14 rounded-2xl shadow-lg shadow-primary/20"
              data-testid="button-next"
            >
              {t.next}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!answers[questionDef.id] || isSubmitting}
              className="flex-1 h-14 rounded-2xl shadow-lg shadow-primary/20"
              data-testid="button-submit-quiz"
            >
              {isSubmitting ? t.saving : t.done}
              <CheckCircle2 className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
