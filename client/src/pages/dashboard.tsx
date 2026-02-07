import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Heart, MessageCircle, User, LogOut, Search, Camera, Upload, 
  Trash2, MapPin, CheckCircle2, X, Star, Globe, SlidersHorizontal,
  Send, ArrowLeft, Loader2, Edit3, Briefcase, GraduationCap, Ruler, Cigarette, Baby,
  Flag, AlertTriangle, Crown, Eye, Zap, Sparkles, Mic, MicOff, Play, Pause, Video
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { auth, discover, matches as matchesApi, profile, reports, premium } from "@/lib/api";
import { Link } from "wouter";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";

type Language = 'de' | 'nl';

const translations = {
  de: {
    discover: "Entdecken",
    matches: "Matches",
    profile: "Profil",
    filter: "Filter anpassen",
    region: "Region",
    allRegions: "Alle Regionen",
    religiosity: "Religiosität",
    allLevels: "Alle Stufen",
    practicing: "Praktizierend",
    moderate: "Moderat",
    cultural: "Kulturell",
    ageRange: "Altersbereich",
    applyFilters: "Filter anwenden",
    noMoreProfiles: "Keine weiteren Profile",
    comeBackLater: "Schau später wieder vorbei!",
    takeQuiz: "Werte-Quiz machen",
    writeMessage: "Nachricht schreiben...",
    voiceMessage: "Sprachnachricht",
    recording: "Aufnahme läuft...",
    ready: "Fertig",
    micError: "Mikrofon-Fehler",
    micPermission: "Bitte erlaube den Zugriff auf dein Mikrofon.",
    noMatches: "Noch keine Matches",
    startSwiping: "Fang an zu swipen!",
    compatibility: "Kompatibilität",
    aboutMe: "Über mich",
    idealPartner: "Idealer Partner",
    occupation: "Beruf",
    education: "Bildung",
    height: "Größe",
    smoking: "Rauchen",
    children: "Kinder",
    yes: "Ja",
    no: "Nein",
    noSmoker: "Nichtraucher",
    occasional: "Gelegentlich",
    smoker: "Raucher",
    wantsChildren: "Möchte Kinder",
    hasChildren: "Hat Kinder",
    noChildren: "Keine Kinder",
    maybe: "Vielleicht",
    editProfile: "Profil bearbeiten",
    save: "Speichern",
    logout: "Abmelden",
    premium: "Premium",
    upgrade: "Upgrade",
    swipesLeft: "Swipes übrig",
    unlimited: "Unbegrenzt",
    whoLikesYou: "Wer mag dich",
    icebreakers: "Gesprächsstarter",
    sendIcebreaker: "Starte das Gespräch mit einer dieser Fragen:",
    icebreakerQuestions: [
      "Was bedeutet Familie für dich?",
      "Was war dein schönster Urlaub in Tunesien?",
      "Was machst du am liebsten in deiner Freizeit?",
      "Was ist dir in einer Beziehung am wichtigsten?",
      "Welche tunesische Tradition ist dir besonders wichtig?",
    ],
    report: "Melden",
    reportUser: "Nutzer melden",
    reportReason: "Grund",
    reportDescription: "Beschreibung",
    submit: "Absenden",
    cancel: "Abbrechen",
    itsAMatch: "Es ist ein Match!",
    startChatting: "Chat starten",
    continueSwiping: "Weiter swipen",
    language: "Sprache",
    videoIntro: "Video-Vorstellung",
    uploadVideo: "VIDEO HOCHLADEN",
    maxDuration: "Max. 30 Sek.",
    videoTooLarge: "Video ist zu groß. Maximum: 50MB",
  },
  nl: {
    discover: "Ontdekken",
    matches: "Matches",
    profile: "Profiel",
    filter: "Filter aanpassen",
    region: "Regio",
    allRegions: "Alle regio's",
    religiosity: "Religiositeit",
    allLevels: "Alle niveaus",
    practicing: "Praktiserend",
    moderate: "Gematigd",
    cultural: "Cultureel",
    ageRange: "Leeftijdsbereik",
    applyFilters: "Filters toepassen",
    noMoreProfiles: "Geen profielen meer",
    comeBackLater: "Kom later terug!",
    takeQuiz: "Waarden-quiz maken",
    writeMessage: "Bericht schrijven...",
    voiceMessage: "Spraakbericht",
    recording: "Opname bezig...",
    ready: "Klaar",
    micError: "Microfoon-fout",
    micPermission: "Geef alsjeblieft toegang tot je microfoon.",
    noMatches: "Nog geen matches",
    startSwiping: "Begin met swipen!",
    compatibility: "Compatibiliteit",
    aboutMe: "Over mij",
    idealPartner: "Ideale partner",
    occupation: "Beroep",
    education: "Opleiding",
    height: "Lengte",
    smoking: "Roken",
    children: "Kinderen",
    yes: "Ja",
    no: "Nee",
    noSmoker: "Niet-roker",
    occasional: "Af en toe",
    smoker: "Roker",
    wantsChildren: "Wil kinderen",
    hasChildren: "Heeft kinderen",
    noChildren: "Geen kinderen",
    maybe: "Misschien",
    editProfile: "Profiel bewerken",
    save: "Opslaan",
    logout: "Uitloggen",
    premium: "Premium",
    upgrade: "Upgrade",
    swipesLeft: "Swipes over",
    unlimited: "Onbeperkt",
    whoLikesYou: "Wie vindt jou leuk",
    icebreakers: "Gespreksstarters",
    sendIcebreaker: "Start het gesprek met een van deze vragen:",
    icebreakerQuestions: [
      "Wat betekent familie voor jou?",
      "Wat was je mooiste vakantie in Tunesië?",
      "Wat doe je het liefst in je vrije tijd?",
      "Wat vind je het belangrijkst in een relatie?",
      "Welke Tunesische traditie is voor jou bijzonder belangrijk?",
    ],
    report: "Melden",
    reportUser: "Gebruiker melden",
    reportReason: "Reden",
    reportDescription: "Beschrijving",
    submit: "Verzenden",
    cancel: "Annuleren",
    itsAMatch: "Het is een match!",
    startChatting: "Chat starten",
    continueSwiping: "Doorgaan met swipen",
    language: "Taal",
    videoIntro: "Video-introductie",
    uploadVideo: "VIDEO UPLOADEN",
    maxDuration: "Max. 30 sec.",
    videoTooLarge: "Video is te groot. Maximum: 50MB",
  }
};

interface UserProfile {
  id: string;
  name: string;
  age: number;
  city: string;
  country: string;
  bio?: string;
  profileImage?: string;
  profileImages?: string[];
  religiosity: string;
  intent: string;
  verified: boolean;
  occupation?: string;
  education?: string;
  height?: number;
  livingAlone?: boolean;
  aboutMe?: string;
  idealPartner?: string;
  hasChildren?: boolean;
  wantsChildren?: string;
  smoking?: string;
  isPremium?: boolean;
  quizAnswers?: string;
  quizCompleted?: boolean;
  videoIntro?: string | null;
}

interface Match {
  id: string;
  otherUser: UserProfile;
  createdAt: string;
}

interface Message {
  id: string;
  matchId: string;
  senderId: string;
  content: string;
  messageType?: string;
  createdAt: string;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userMatches, setUserMatches] = useState<Match[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  
  const [filterCity, setFilterCity] = useState("all");
  const [filterRel, setFilterRel] = useState("all");
  const [ageRange, setAgeRange] = useState([18, 50]);
  
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    occupation: "",
    education: "",
    height: "",
    smoking: "",
    wantsChildren: "",
    aboutMe: "",
    idealPartner: "",
  });
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null);
  const [cardImageIndex, setCardImageIndex] = useState(0);
  const [exitX, setExitX] = useState(0);
  const [showMatchCelebration, setShowMatchCelebration] = useState(false);
  const [matchedUser, setMatchedUser] = useState<UserProfile | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportingUser, setReportingUser] = useState<UserProfile | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  
  const [swipesRemaining, setSwipesRemaining] = useState<number>(10);
  const [isPremium, setIsPremium] = useState(false);
  const [likesReceived, setLikesReceived] = useState<{ count: number; likes: any[] }>({ count: 0, likes: [] });
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const [profileImageIndex, setProfileImageIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('maktoub-language');
    return (saved === 'nl' ? 'nl' : 'de') as Language;
  });
  const t = translations[language];
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);

  const changeLanguage = (newLang: Language) => {
    setLanguage(newLang);
    localStorage.setItem('maktoub-language', newLang);
  };

  useEffect(() => {
    if (!auth.isLoggedIn()) {
      setLocation("/auth");
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [profileData, discoverData, matchesData, swipeStatus, likesData] = await Promise.all([
        profile.get(),
        discover.getUsers(),
        matchesApi.getAll(),
        premium.getSwipeStatus(),
        premium.getLikesReceived()
      ]);
      setCurrentUser(profileData);
      setUsers(discoverData);
      setUserMatches(matchesData);
      setSwipesRemaining(swipeStatus.swipesRemaining);
      setIsPremium(swipeStatus.isPremium || profileData.isPremium);
      setLikesReceived(likesData);
      if (profileData.profileImage) {
        setProfileImage(profileData.profileImage);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFilteredUsers = async () => {
    try {
      const data = await discover.getUsers({
        country: filterCity !== "all" ? filterCity : undefined,
        religiosity: filterRel !== "all" ? filterRel : undefined,
        minAge: ageRange[0],
        maxAge: ageRange[1]
      });
      setUsers(data);
      setCurrentIndex(0);
      toast({ 
        title: "Filter angewendet", 
        description: `${data.length} Profile gefunden.` 
      });
    } catch (error) {
      console.error("Failed to filter users:", error);
    }
  };

  const loadMessages = async (matchId: string) => {
    try {
      const data = await matchesApi.getMessages(matchId);
      setMessages(data);
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  const handleLogout = () => {
    auth.logout();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        toast({
          title: "Bild zu groß",
          description: "Bitte wähle ein Bild unter 1MB.",
          variant: "destructive",
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = async () => {
        const imageData = reader.result as string;
        setProfileImage(imageData);
        try {
          await profile.update({ profileImage: imageData });
          toast({
            title: "Bild hochgeladen",
            description: "Dein Profilbild wurde erfolgreich aktualisiert.",
          });
        } catch (error: any) {
          console.error("Failed to upload image:", error);
          if (error.message?.includes("quota")) {
            toast({
              title: "Speicherlimit erreicht",
              description: "Das Speicherlimit deines Kontos wurde überschritten. Bitte lösche alte Bilder.",
              variant: "destructive",
            });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = async () => {
    setProfileImage(null);
    try {
      await profile.update({ profileImage: "" });
    } catch (error) {
      console.error("Failed to remove image:", error);
    }
  };

  const handleGalleryImageUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        toast({
          title: "Bild zu groß",
          description: "Bitte wähle ein Bild unter 1MB.",
          variant: "destructive",
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        try {
          const currentImages = currentUser?.profileImages || [];
          const newImages = [...currentImages];
          newImages[index] = base64;
          
          if (index === 0) {
            setProfileImage(base64);
            await profile.update({ profileImage: base64, profileImages: newImages });
          } else {
            await profile.update({ profileImages: newImages });
          }
          
          if (currentUser) {
            setCurrentUser({ ...currentUser, profileImages: newImages });
          }
          
          toast({ title: "Foto hochgeladen!" });
        } catch (error: any) {
          console.error("Failed to upload image:", error);
          if (error.message?.includes("quota")) {
            toast({
              title: "Speicherlimit erreicht",
              description: "Das Speicherlimit deines Kontos wurde überschritten. Bitte lösche alte Bilder.",
              variant: "destructive",
            });
          } else {
            toast({ title: "Fehler beim Hochladen", variant: "destructive" });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveGalleryImage = async (index: number) => {
    try {
      const currentImages = currentUser?.profileImages || [];
      const newImages = currentImages.filter((_, i) => i !== index);
      
      if (index === 0) {
        setProfileImage(newImages[0] || null);
        await profile.update({ profileImage: newImages[0] || "", profileImages: newImages });
      } else {
        await profile.update({ profileImages: newImages });
      }
      
      if (currentUser) {
        setCurrentUser({ ...currentUser, profileImages: newImages });
      }
      
      toast({ title: "Foto entfernt" });
    } catch (error) {
      console.error("Failed to remove image:", error);
      toast({ title: "Fehler beim Entfernen", variant: "destructive" });
    }
  };

  const handleSwipe = async (direction: 'left' | 'right') => {
    if (users.length === 0) return;
    const targetUser = users[currentIndex % users.length];
    
    if (direction === 'right') {
      if (!isPremium && swipesRemaining <= 0) {
        setShowUpgradeModal(true);
        return;
      }
      
      try {
        const result = await discover.like(targetUser.id);
        if (result.swipesRemaining !== undefined) {
          setSwipesRemaining(result.swipesRemaining);
        }
        if (result.isMutual) {
          setMatchedUser(targetUser);
          setShowMatchCelebration(true);
          const updatedMatches = await matchesApi.getAll();
          setUserMatches(updatedMatches);
        } else {
          toast({
            title: "Interesse gezeigt!",
            description: `${targetUser.name} wurde zu deinen Favoriten hinzugefügt.`,
          });
        }
      } catch (error: any) {
        if (error.message?.includes("SWIPE_LIMIT") || error.message?.includes("Keine Swipes")) {
          setShowUpgradeModal(true);
          return;
        }
        if (!error.message?.includes("Already liked")) {
          console.error("Failed to like:", error);
        }
      }
    }
    setCurrentIndex((prev) => prev + 1);
    setCardImageIndex(0);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedMatch) return;
    
    setSendingMessage(true);
    try {
      const message = await matchesApi.sendMessage(selectedMatch.id, newMessage);
      setMessages([...messages, message]);
      setNewMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSendingMessage(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
      toast({
        title: t.micError,
        description: t.micPermission,
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const sendVoiceMessage = async () => {
    if (!audioBlob || !selectedMatch) return;
    
    setSendingMessage(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        const message = await matchesApi.sendMessage(selectedMatch.id, base64Audio, 'audio');
        setMessages([...messages, message]);
        setAudioBlob(null);
        setSendingMessage(false);
      };
    } catch (error) {
      console.error("Failed to send voice message:", error);
      setSendingMessage(false);
    }
  };

  const playAudio = (audioData: string) => {
    if (playingAudio === audioData) {
      setPlayingAudio(null);
      return;
    }
    setPlayingAudio(audioData);
    const audio = new Audio(audioData);
    audio.onended = () => setPlayingAudio(null);
    audio.play();
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setAudioBlob(null);
  };

  const openEditProfile = () => {
    setEditForm({
      occupation: currentUser?.occupation || "",
      education: currentUser?.education || "",
      height: currentUser?.height?.toString() || "",
      smoking: currentUser?.smoking || "",
      wantsChildren: currentUser?.wantsChildren || "",
      aboutMe: currentUser?.aboutMe || "",
      idealPartner: currentUser?.idealPartner || "",
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async () => {
    try {
      const updates: any = {
        occupation: editForm.occupation || undefined,
        education: editForm.education || undefined,
        height: editForm.height ? parseInt(editForm.height) : undefined,
        smoking: editForm.smoking || undefined,
        wantsChildren: editForm.wantsChildren || undefined,
        aboutMe: editForm.aboutMe || undefined,
        idealPartner: editForm.idealPartner || undefined,
      };
      
      const updatedUser = await profile.update(updates);
      setCurrentUser(updatedUser);
      setIsEditingProfile(false);
      toast({
        title: "Profil gespeichert",
        description: "Deine Änderungen wurden erfolgreich gespeichert.",
      });
    } catch (error) {
      console.error("Failed to save profile:", error);
      toast({
        title: "Fehler",
        description: "Profil konnte nicht gespeichert werden.",
        variant: "destructive",
      });
    }
  };

  const openReportModal = (user: UserProfile) => {
    setReportingUser(user);
    setReportReason("");
    setReportDescription("");
    setShowReportModal(true);
  };

  const handleSubmitReport = async () => {
    if (!reportingUser || !reportReason) return;
    
    try {
      await reports.create(reportingUser.id, reportReason, reportDescription);
      toast({
        title: "Meldung gesendet",
        description: "Danke für deine Meldung. Wir werden den Fall prüfen.",
      });
      setShowReportModal(false);
      setReportingUser(null);
    } catch (error) {
      console.error("Failed to submit report:", error);
      toast({
        title: "Fehler",
        description: "Meldung konnte nicht gesendet werden.",
        variant: "destructive",
      });
    }
  };

  const handleDragEnd = (event: any, info: any) => {
    const threshold = 150;
    if (info.offset.x > threshold) {
      setSwipeDirection("right");
      setExitX(500);
      handleSwipe("right");
    } else if (info.offset.x < -threshold) {
      setSwipeDirection("left");
      setExitX(-500);
      handleSwipe("left");
    }
  };

  const displayUser = users.length > 0 ? users[currentIndex % users.length] : null;

  const calculateCompatibility = (otherUser: UserProfile): number => {
    if (!currentUser) return 0;
    
    let score = 40;
    
    if (currentUser.religiosity === otherUser.religiosity) {
      score += 10;
    }
    
    if (currentUser.intent === otherUser.intent) {
      score += 10;
    }
    
    const ageDiff = Math.abs((currentUser.age || 0) - (otherUser.age || 0));
    if (ageDiff <= 3) score += 8;
    else if (ageDiff <= 7) score += 4;
    
    if (currentUser.wantsChildren === otherUser.wantsChildren) {
      score += 8;
    }
    
    if (currentUser.smoking === otherUser.smoking) {
      score += 4;
    }
    
    if (currentUser.country === otherUser.country) {
      score += 5;
    }
    
    // Quiz-based compatibility (up to 25 extra points)
    if (currentUser.quizAnswers && otherUser.quizAnswers) {
      try {
        const myAnswers = JSON.parse(currentUser.quizAnswers);
        const theirAnswers = JSON.parse(otherUser.quizAnswers);
        let matchingAnswers = 0;
        let totalQuestions = 0;
        
        for (const key of Object.keys(myAnswers)) {
          if (theirAnswers[key]) {
            totalQuestions++;
            if (myAnswers[key] === theirAnswers[key]) {
              matchingAnswers++;
            }
          }
        }
        
        if (totalQuestions > 0) {
          const quizScore = Math.round((matchingAnswers / totalQuestions) * 25);
          score += quizScore;
        }
      } catch (e) {
        // Ignore parse errors
      }
    }
    
    return Math.min(100, Math.max(0, score));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (selectedMatch) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex flex-col">
        <header className="sticky top-0 z-50 w-full border-b border-primary/5 bg-white/70 backdrop-blur-xl px-4 h-16 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedMatch(null)} className="rounded-2xl">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-primary/10">
              {selectedMatch.otherUser.profileImage ? (
                <img src={selectedMatch.otherUser.profileImage} alt={selectedMatch.otherUser.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-5 h-5 text-primary/40" />
                </div>
              )}
            </div>
            <div>
              <h2 className="font-bold text-lg">{selectedMatch.otherUser.name}</h2>
              <p className="text-xs text-muted-foreground">{selectedMatch.otherUser.city}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="py-6 space-y-6">
              <div className="text-center space-y-2">
                <Sparkles className="w-12 h-12 text-primary/30 mx-auto" />
                <p className="text-muted-foreground">{t.sendIcebreaker}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2">{t.icebreakers}</p>
                {t.icebreakerQuestions.map((question, idx) => (
                  <button
                    key={idx}
                    onClick={() => setNewMessage(question)}
                    className="w-full text-left p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover:bg-primary/5 border border-transparent hover:border-primary/20"
                    data-testid={`icebreaker-${idx}`}
                  >
                    <span className="text-sm font-medium text-slate-700">{question}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[80%] p-4 rounded-2xl ${
                  msg.senderId === currentUser?.id
                    ? "ml-auto bg-primary text-white rounded-br-sm"
                    : "bg-white shadow-sm rounded-bl-sm"
                }`}
              >
                {msg.messageType === 'audio' ? (
                  <button
                    onClick={() => playAudio(msg.content)}
                    className={`flex items-center gap-3 ${msg.senderId === currentUser?.id ? "text-white" : "text-primary"}`}
                    data-testid={`audio-message-${msg.id}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${msg.senderId === currentUser?.id ? "bg-white/20" : "bg-primary/10"}`}>
                      {playingAudio === msg.content ? (
                        <Pause className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5 ml-0.5" />
                      )}
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="text-sm font-medium">{t.voiceMessage}</span>
                      <div className="flex gap-1 mt-1">
                        {[...Array(12)].map((_, i) => (
                          <div 
                            key={i} 
                            className={`w-1 rounded-full ${msg.senderId === currentUser?.id ? "bg-white/60" : "bg-primary/40"}`}
                            style={{ height: `${8 + Math.random() * 12}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                ) : (
                  <p>{msg.content}</p>
                )}
                <span className={`text-xs mt-1 block ${msg.senderId === currentUser?.id ? "text-white/70" : "text-muted-foreground"}`}>
                  {new Date(msg.createdAt).toLocaleTimeString('de', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          )}
        </main>

        <footer className="sticky bottom-0 bg-white border-t p-4">
          <div className="flex gap-3 max-w-lg mx-auto items-center">
            {isRecording ? (
              <div className="flex-1 flex items-center gap-3 h-12 px-4 rounded-2xl bg-red-50 border-2 border-red-200">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-600 font-medium">{t.recording}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={cancelRecording}
                  className="ml-auto h-8 w-8 text-red-500 hover:bg-red-100"
                  data-testid="cancel-recording"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : audioBlob ? (
              <div className="flex-1 flex items-center gap-3 h-12 px-4 rounded-2xl bg-primary/10 border-2 border-primary/20">
                <div className="flex gap-0.5">
                  {[...Array(20)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-1 bg-primary/60 rounded-full"
                      style={{ height: `${6 + Math.random() * 14}px` }}
                    />
                  ))}
                </div>
                <span className="text-primary font-medium ml-2">{t.ready}</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={cancelRecording}
                  className="ml-auto h-8 w-8 text-slate-500 hover:bg-slate-100"
                  data-testid="discard-recording"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={t.writeMessage}
                className="flex-1 h-12 rounded-2xl border-none bg-slate-100"
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
            )}
            
            {!isRecording && !audioBlob && (
              <Button 
                variant="outline"
                onClick={startRecording}
                className="h-12 w-12 rounded-2xl border-2 hover:bg-primary/5"
                data-testid="start-recording"
              >
                <Mic className="w-5 h-5 text-primary" />
              </Button>
            )}
            
            {isRecording && (
              <Button 
                onClick={stopRecording}
                className="h-12 w-12 rounded-2xl bg-red-500 hover:bg-red-600"
                data-testid="stop-recording"
              >
                <MicOff className="w-5 h-5" />
              </Button>
            )}
            
            {audioBlob && (
              <Button 
                onClick={sendVoiceMessage}
                disabled={sendingMessage}
                className="h-12 w-12 rounded-2xl"
                data-testid="send-voice-message"
              >
                {sendingMessage ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
            )}
            
            {!isRecording && !audioBlob && (
              <Button 
                onClick={handleSendMessage} 
                disabled={sendingMessage || !newMessage.trim()}
                className="h-12 w-12 rounded-2xl"
              >
                {sendingMessage ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
            )}
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col overflow-hidden font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-primary/5 bg-white/70 backdrop-blur-xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 cursor-pointer" data-testid="link-home-logo">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 rotate-3">
             <Heart className="w-6 h-6 text-white fill-current" />
          </div>
          <span className="text-2xl font-serif font-black tracking-tight text-primary">Maktoub</span>
        </Link>
        <div className="flex items-center gap-4">
          <Select value={language} onValueChange={(val) => changeLanguage(val as Language)}>
            <SelectTrigger className="w-auto h-10 rounded-2xl bg-white shadow-sm border border-primary/5 px-3 gap-2" data-testid="language-selector">
              <Globe className="w-4 h-4 text-primary" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="de" data-testid="lang-de">🇩🇪 Deutsch</SelectItem>
              <SelectItem value="nl" data-testid="lang-nl">🇳🇱 Nederlands</SelectItem>
            </SelectContent>
          </Select>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-2xl bg-white shadow-sm border border-primary/5 hover:bg-primary/5 transition-all">
                <SlidersHorizontal className="w-5 h-5 text-primary" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="rounded-t-[3rem] px-8 pb-12 border-t-0 shadow-2xl bg-[#faf9f6]">
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8 opacity-50" />
              <SheetHeader className="mb-8">
                <SheetTitle className="text-3xl font-serif font-black text-slate-900">{t.filter}</SheetTitle>
              </SheetHeader>
              <div className="space-y-10">
                <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 px-1">{t.region}</Label>
                  <Select value={filterCity} onValueChange={setFilterCity}>
                    <SelectTrigger className="rounded-[1.5rem] h-14 border-none bg-white shadow-sm px-6 text-base font-medium focus:ring-2 focus:ring-primary/20">
                      <SelectValue placeholder={t.allRegions} />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                      <SelectItem value="all">{t.allRegions}</SelectItem>
                      <SelectItem value="DE">Deutschland (DE)</SelectItem>
                      <SelectItem value="FR">Frankreich (FR)</SelectItem>
                      <SelectItem value="AT">Österreich (AT)</SelectItem>
                      <SelectItem value="CH">Schweiz (CH)</SelectItem>
                      <SelectItem value="BE">Belgien (BE)</SelectItem>
                      <SelectItem value="NL">Nederland (NL)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 px-1">{t.religiosity}</Label>
                  <Select value={filterRel} onValueChange={setFilterRel}>
                    <SelectTrigger className="rounded-[1.5rem] h-14 border-none bg-white shadow-sm px-6 text-base font-medium focus:ring-2 focus:ring-primary/20">
                      <SelectValue placeholder={t.allLevels} />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                      <SelectItem value="all">{t.allLevels}</SelectItem>
                      <SelectItem value="Praktizierend">{t.practicing}</SelectItem>
                      <SelectItem value="Moderat">{t.moderate}</SelectItem>
                      <SelectItem value="Religiös">{t.cultural}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center px-1">
                    <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60">{t.ageRange}</Label>
                    <span className="text-primary font-black text-lg">{ageRange[0]} — {ageRange[1]}</span>
                  </div>
                  <div className="px-2">
                    <Slider 
                      defaultValue={[18, 50]} 
                      max={80} 
                      min={18} 
                      step={1} 
                      value={ageRange}
                      onValueChange={setAgeRange}
                      className="py-4"
                    />
                  </div>
                </div>

                <Button className="w-full h-16 rounded-[1.5rem] shadow-2xl shadow-primary/30 text-xl font-black bg-primary hover:bg-primary/90 transition-all active:scale-95" onClick={() => {
                  loadFilteredUsers();
                  const closeButton = document.querySelector('button[type="button"].absolute.right-4.top-4');
                  if (closeButton instanceof HTMLElement) {
                    closeButton.click();
                  }
                }}>
                  {t.applyFilters}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="rounded-2xl bg-white shadow-sm border border-primary/5 hover:bg-rose-50 hover:text-rose-600 transition-all group">
            <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-rose-600" />
          </Button>
        </div>
      </header>

      <main className="flex-1 container max-w-lg mx-auto p-4 flex flex-col relative">
        <Tabs defaultValue="discover" className="w-full flex-1 flex flex-col">
          <TabsContent value="discover" className="flex-1 flex flex-col mt-0">
            {!isPremium && (
              <div className="flex items-center justify-between bg-white rounded-2xl p-3 mb-2 shadow-sm">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium">
                    {swipesRemaining > 0 ? `${swipesRemaining} Likes übrig` : "Keine Likes mehr"}
                  </span>
                </div>
                <Link href="/premium">
                  <Button size="sm" className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-none" data-testid="button-upgrade-small">
                    <Crown className="w-4 h-4 mr-1" />
                    Upgrade
                  </Button>
                </Link>
              </div>
            )}
            {isPremium && (
              <div className="flex items-center justify-center bg-gradient-to-r from-amber-100 to-amber-50 rounded-2xl p-3 mb-2 shadow-sm">
                <Crown className="w-5 h-5 text-amber-600 mr-2" />
                <span className="text-sm font-bold text-amber-700">Premium - Unbegrenzte Likes</span>
              </div>
            )}
            {currentUser && !currentUser.quizCompleted && (
              <Link href="/quiz">
                <div className="flex items-center justify-between bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-3 mb-2 shadow-lg cursor-pointer hover:shadow-xl transition-all" data-testid="banner-quiz">
                  <div className="flex items-center gap-2 text-white">
                    <Sparkles className="w-5 h-5" />
                    <span className="text-sm font-bold">Werte-Quiz machen für bessere Matches!</span>
                  </div>
                  <ArrowLeft className="w-5 h-5 text-white rotate-180" />
                </div>
              </Link>
            )}
            <div className="flex-1 relative mt-2">
              <AnimatePresence mode="wait">
              {displayUser ? (
                <motion.div
                  key={displayUser.id}
                  className="absolute inset-0 pb-24"
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.9}
                  onDragStart={() => setIsDragging(true)}
                  onDragEnd={(e, info) => { setIsDragging(false); handleDragEnd(e, info); }}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ x: exitX, opacity: 0, transition: { duration: 0.2 } }}
                  whileDrag={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                      <Card className="h-full overflow-y-auto border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] rounded-[3rem] bg-white group ring-1 ring-black/5">
                        <div className="relative h-[70%] min-h-[350px] flex-shrink-0">
                          {(() => {
                            const allImages = displayUser.profileImages?.length ? displayUser.profileImages : (displayUser.profileImage ? [displayUser.profileImage] : []);
                            const currentImage = allImages[cardImageIndex] || allImages[0];
                            
                            return (
                              <>
                                  {currentImage ? (
                                    <>
                                      <img 
                                        src={currentImage} 
                                        alt={displayUser.name} 
                                        className="object-cover w-full h-full brightness-[0.9] cursor-pointer"
                                        data-testid="img-profile-photo"
                                        onClick={(e) => {
                                          if (isDragging) return;
                                          e.preventDefault();
                                          e.stopPropagation();
                                          if (allImages.length > 1) {
                                            setCardImageIndex(prev => (prev + 1) % allImages.length);
                                          }
                                        }}
                                        onDoubleClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          setEnlargedImage(currentImage);
                                        }}
                                      />
                                    </>
                                  ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                                      <User className="w-32 h-32 text-primary/20" />
                                    </div>
                                  )}
                                
                                {allImages.length > 1 && (
                                  <>
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 pointer-events-none">
                                      {allImages.map((_, idx) => (
                                        <div
                                          key={idx}
                                          className={`h-1 rounded-full transition-all ${idx === cardImageIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`}
                                        />
                                      ))}
                                    </div>
                                    <button
                                      onClick={(e) => { 
                                        if (isDragging) return;
                                        e.stopPropagation(); 
                                        setCardImageIndex(Math.max(0, cardImageIndex - 1)); 
                                      }}
                                      className="absolute left-0 top-0 bottom-0 w-1/3 z-10"
                                      style={{ background: 'transparent' }}
                                      data-testid="button-prev-photo"
                                    />
                                    <button
                                      onClick={(e) => { 
                                        if (isDragging) return;
                                        e.stopPropagation(); 
                                        setCardImageIndex(Math.min(allImages.length - 1, cardImageIndex + 1)); 
                                      }}
                                      className="absolute right-0 top-0 bottom-0 w-1/3 z-10"
                                      style={{ background: 'transparent' }}
                                      data-testid="button-next-photo"
                                    />
                                  </>
                                )}
                              </>
                            );
                          })()}
                          
                          <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
                            {(displayUser as any).isPremium && (
                              <Badge className="bg-gradient-to-r from-amber-400 to-amber-500 text-white border-none flex gap-1.5 items-center px-4 py-2 shadow-xl shadow-amber-500/30 rounded-2xl font-bold">
                                <Crown className="w-4 h-4" />
                                Premium
                              </Badge>
                            )}
                            {displayUser.verified && (
                              <Badge className="bg-white/95 backdrop-blur-md text-primary border-none flex gap-1.5 items-center px-4 py-2 shadow-xl shadow-black/10 rounded-2xl font-bold">
                                <CheckCircle2 className="w-4 h-4 fill-current" />
                                Verifiziert
                              </Badge>
                            )}
                            <Badge variant="secondary" className="bg-black/40 backdrop-blur-md text-white border-none flex gap-1.5 items-center px-4 py-2 rounded-2xl font-medium">
                              <Globe className="w-4 h-4" />
                              {displayUser.religiosity}
                            </Badge>
                          </div>
                          
                          <button
                            onClick={(e) => { e.stopPropagation(); openReportModal(displayUser); }}
                            className="absolute top-6 right-6 p-3 bg-black/40 backdrop-blur-md rounded-2xl text-white/80 hover:text-white hover:bg-black/60 transition-all z-20"
                            data-testid="button-report-user"
                          >
                            <Flag className="w-5 h-5" />
                          </button>

                          <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/95 via-black/60 to-transparent text-white pointer-events-none">
                            <div className="space-y-2">
                              <div className="flex items-baseline gap-2">
                                <h3 className="text-3xl font-black tracking-tight">{displayUser.name}, {displayUser.age}</h3>
                              </div>
                              <div className="flex items-center gap-2 text-sm font-medium opacity-90">
                                <MapPin className="w-4 h-4" />
                                {displayUser.city}, {displayUser.country}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="p-6 space-y-4 bg-white">
                          <div className="flex items-center justify-between">
                            {(() => {
                              const compatScore = calculateCompatibility(displayUser);
                              return (
                                <Badge className={`px-4 py-2 rounded-xl font-bold text-sm border-none ${
                                  compatScore >= 80 ? 'bg-emerald-500 text-white' :
                                  compatScore >= 60 ? 'bg-amber-500 text-white' :
                                  'bg-slate-500 text-white'
                                }`}>
                                  <Star className="w-4 h-4 mr-1.5 fill-current" />
                                  {compatScore}% Match
                                </Badge>
                              );
                            })()}
                            <div className="flex gap-2">
                              <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 px-3 py-1.5 rounded-xl text-xs font-bold">
                                {displayUser.religiosity}
                              </Badge>
                              <Badge variant="outline" className="border-rose-500/30 text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl text-xs font-bold">
                                {displayUser.intent}
                              </Badge>
                            </div>
                          </div>
                          
                          {displayUser.bio && (
                            <p className="text-slate-600 italic text-sm">"{displayUser.bio}"</p>
                          )}
                          
                          <div className="grid grid-cols-3 gap-3">
                            {displayUser.occupation && (
                              <div className="text-center p-3 bg-slate-50 rounded-2xl">
                                <Briefcase className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                                <p className="text-[10px] uppercase text-slate-400 font-bold">Beruf</p>
                                <p className="text-xs font-semibold text-slate-800 truncate">{displayUser.occupation}</p>
                              </div>
                            )}
                            {displayUser.education && (
                              <div className="text-center p-3 bg-slate-50 rounded-2xl">
                                <GraduationCap className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                                <p className="text-[10px] uppercase text-slate-400 font-bold">Bildung</p>
                                <p className="text-xs font-semibold text-slate-800 truncate">{displayUser.education}</p>
                              </div>
                            )}
                            {displayUser.height && (
                              <div className="text-center p-3 bg-slate-50 rounded-2xl">
                                <Ruler className="w-5 h-5 text-teal-600 mx-auto mb-1" />
                                <p className="text-[10px] uppercase text-slate-400 font-bold">Größe</p>
                                <p className="text-xs font-semibold text-slate-800">{displayUser.height} cm</p>
                              </div>
                            )}
                            {displayUser.smoking && (
                              <div className="text-center p-3 bg-slate-50 rounded-2xl">
                                <Cigarette className="w-5 h-5 text-orange-600 mx-auto mb-1" />
                                <p className="text-[10px] uppercase text-slate-400 font-bold">Rauchen</p>
                                <p className="text-xs font-semibold text-slate-800">{displayUser.smoking}</p>
                              </div>
                            )}
                            {displayUser.wantsChildren && (
                              <div className="text-center p-3 bg-slate-50 rounded-2xl">
                                <Baby className="w-5 h-5 text-pink-600 mx-auto mb-1" />
                                <p className="text-[10px] uppercase text-slate-400 font-bold">Kinder</p>
                                <p className="text-xs font-semibold text-slate-800">{displayUser.wantsChildren}</p>
                              </div>
                            )}
                          </div>
                          
                          {displayUser.aboutMe && (
                            <div className="bg-slate-50 rounded-2xl p-4">
                              <h4 className="text-xs uppercase text-slate-400 font-bold mb-2">Über mich</h4>
                              <p className="text-sm text-slate-700 leading-relaxed">{displayUser.aboutMe}</p>
                            </div>
                          )}
                          
                          {displayUser.idealPartner && (
                            <div className="bg-slate-50 rounded-2xl p-4">
                              <h4 className="text-xs uppercase text-slate-400 font-bold mb-2">Mein idealer Partner</h4>
                              <p className="text-sm text-slate-700 leading-relaxed">{displayUser.idealPartner}</p>
                            </div>
                          )}
                          
                          <div className="h-20"></div>
                        </div>
                      </Card>
                </motion.div>
              ) : (
                <motion.div 
                  className="flex flex-col items-center justify-center h-full text-center space-y-4 px-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center">
                    <Search className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-serif font-bold">Keine Treffer</h3>
                  <p className="text-muted-foreground">Versuche deine Filter anzupassen, um mehr Tunesier in Europa zu finden.</p>
                  <Button variant="outline" onClick={() => {
                    setFilterCity("all");
                    setFilterRel("all");
                    setAgeRange([18, 50]);
                    loadData();
                  }} className="rounded-full">Filter zurücksetzen</Button>
                </motion.div>
              )}
              </AnimatePresence>
              
              {displayUser && (
                <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-6 z-10 px-4">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={() => { setExitX(-500); handleSwipe('left'); }}
                    className="w-18 h-18 rounded-[2rem] border-none shadow-2xl bg-white text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all hover:scale-110 active:scale-90 flex-shrink-0 group"
                  >
                    <X className="w-10 h-10 transition-transform group-hover:rotate-12" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="w-14 h-14 rounded-[1.5rem] border-none shadow-xl bg-white text-amber-400 hover:bg-amber-50 transition-all hover:scale-110 flex-shrink-0 active:scale-90"
                  >
                    <Star className="w-7 h-7 fill-current" />
                  </Button>
                  <Button 
                    size="icon" 
                    onClick={() => { setExitX(500); handleSwipe('right'); }}
                    className="w-18 h-18 rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(15,118,110,0.4)] bg-primary text-white hover:bg-primary/90 transition-all hover:scale-110 active:scale-90 border-none flex-shrink-0 group"
                  >
                    <Heart className="w-10 h-10 fill-current transition-transform group-hover:scale-110" />
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="messages" className="flex-1 animate-in fade-in py-4">
            {userMatches.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="w-20 h-20 rounded-3xl bg-primary/5 flex items-center justify-center text-primary">
                  <MessageCircle className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-serif font-bold">Noch keine Nachrichten</h3>
                <p className="text-muted-foreground text-sm max-w-[250px] mx-auto">
                  Unterhalte dich erst, wenn ihr beide Interesse aneinander gezeigt habt.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {userMatches.map((match) => (
                  <Card 
                    key={match.id} 
                    className="border-none shadow-sm rounded-2xl bg-white cursor-pointer hover:shadow-md transition-all"
                    onClick={() => {
                      setSelectedMatch(match);
                      loadMessages(match.id);
                    }}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden bg-primary/10 flex-shrink-0">
                        {match.otherUser.profileImage ? (
                          <img src={match.otherUser.profileImage} alt={match.otherUser.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User className="w-6 h-6 text-primary/40" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg truncate">{match.otherUser.name}</h3>
                        <p className="text-sm text-muted-foreground truncate">{match.otherUser.city}</p>
                      </div>
                      <Badge className="bg-primary/10 text-primary border-none">Match</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="profile" className="flex-1 animate-in fade-in py-6 overflow-y-auto pb-32">
             <div className="space-y-8">
               <div className="flex flex-col items-center gap-6">
                 <div className="relative">
                   <div 
                     className="w-36 h-36 rounded-[2.5rem] overflow-hidden bg-primary/5 flex items-center justify-center border-4 border-white shadow-2xl rotate-3 transition-transform hover:rotate-0 cursor-pointer"
                     onClick={() => profileImage && setEnlargedImage(profileImage)}
                   >
                     {profileImage ? (
                       <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                     ) : (
                       <div className="bg-slate-100 w-full h-full flex items-center justify-center">
                         <User className="w-16 h-16 text-primary/20" />
                       </div>
                     )}
                   </div>
                   <Label 
                     htmlFor="picture" 
                     className="absolute -bottom-2 -right-2 p-3 bg-primary text-white rounded-2xl shadow-xl cursor-pointer hover:bg-primary/90 transition-all hover:scale-110"
                   >
                     <Camera className="w-6 h-6" />
                     <input 
                       id="picture" 
                       type="file" 
                       className="hidden" 
                       accept="image/*" 
                       onChange={handleImageUpload}
                     />
                   </Label>
                 </div>
                 
                 <div className="text-center space-y-1">
                   <h2 className="text-2xl font-serif font-bold">{currentUser?.name || "Mein Profil"}</h2>
                   <p className="text-sm text-muted-foreground">{currentUser?.city}, {currentUser?.country}</p>
                 </div>
                 
                 <Button 
                   onClick={openEditProfile}
                   data-testid="button-edit-profile"
                   className="rounded-2xl bg-primary text-white hover:bg-primary/90 shadow-lg px-6 py-3"
                 >
                   <Edit3 className="w-4 h-4 mr-2" />
                   Profil bearbeiten
                 </Button>
               </div>

               <Card className="border-none shadow-lg rounded-3xl bg-white overflow-hidden">
                 <CardContent className="p-8 space-y-6">
                   <div className="space-y-3">
                     <Label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Fotogalerie (bis zu 6 Bilder)</Label>
                     <div className="grid grid-cols-3 gap-3">
                       {[0, 1, 2, 3, 4, 5].map((index) => {
                         const images = currentUser?.profileImages || [];
                         const image = images[index] || (index === 0 ? profileImage : null);
                         return (
                           <div key={index} className="relative aspect-square">
                             {image ? (
                               <div className="relative w-full h-full rounded-2xl overflow-hidden group">
                                 <img 
                                   src={image} 
                                   alt={`Foto ${index + 1}`} 
                                   className="w-full h-full object-cover cursor-pointer" 
                                   onClick={() => setEnlargedImage(image)}
                                 />
                                 <button
                                   onClick={() => handleRemoveGalleryImage(index)}
                                   className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                 >
                                   <X className="w-4 h-4 text-white" />
                                 </button>
                               </div>
                             ) : (
                               <label className="flex flex-col items-center justify-center w-full h-full border-2 border-dashed border-primary/20 rounded-2xl cursor-pointer hover:bg-primary/5 hover:border-primary/40 transition-all">
                                 <Upload className="w-6 h-6 text-primary/40" />
                                 <span className="text-[10px] font-bold text-primary/40 mt-1">FOTO {index + 1}</span>
                                 <input 
                                   type="file" 
                                   accept="image/*" 
                                   className="hidden"
                                   onChange={(e) => handleGalleryImageUpload(e, index)}
                                 />
                               </label>
                             )}
                           </div>
                         );
                       })}
                     </div>
                   </div>

                   <div className="space-y-3">
                     <Label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{t.videoIntro}</Label>
                     <div className="relative">
                       {currentUser?.videoIntro ? (
                         <div className="relative rounded-2xl overflow-hidden bg-black">
                           <video 
                             src={currentUser.videoIntro} 
                             controls 
                             className="w-full max-h-64 object-contain"
                             data-testid="video-intro-player"
                           />
                           <button
                             onClick={async () => {
                               try {
                                 await apiRequest('/api/profile', {
                                   method: 'PATCH',
                                   body: JSON.stringify({ videoIntro: null }),
                                 });
                                 refetch();
                               } catch (error) {
                                 console.error('Failed to remove video');
                               }
                             }}
                             className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full hover:bg-black/70 transition-colors"
                             data-testid="button-remove-video"
                           >
                             <X className="w-4 h-4 text-white" />
                           </button>
                         </div>
                       ) : (
                         <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-primary/20 rounded-2xl cursor-pointer hover:bg-primary/5 hover:border-primary/40 transition-all">
                           <Video className="w-8 h-8 text-primary/40" />
                           <span className="text-xs font-bold text-primary/40 mt-2">{t.uploadVideo}</span>
                           <span className="text-[10px] text-primary/30 mt-1">{t.maxDuration}</span>
                           <input 
                             type="file" 
                             accept="video/*"
                             className="hidden"
                             onChange={async (e) => {
                               const file = e.target.files?.[0];
                               if (!file) return;
                               
                               if (file.size > 50 * 1024 * 1024) {
                                 alert(t.videoTooLarge);
                                 return;
                               }
                               
                               const reader = new FileReader();
                               reader.onload = async () => {
                                 try {
                                   await apiRequest('/api/profile', {
                                     method: 'PATCH',
                                     body: JSON.stringify({ videoIntro: reader.result }),
                                   });
                                   refetch();
                                 } catch (error) {
                                   console.error('Failed to upload video');
                                 }
                               };
                               reader.readAsDataURL(file);
                             }}
                             data-testid="input-video-upload"
                           />
                         </label>
                       )}
                     </div>
                   </div>

                   <div className="space-y-4 border-t border-slate-50 pt-6">
                      <div className="flex justify-between py-2 items-center">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold">Profil-Status</p>
                          <p className="text-xs text-muted-foreground">Für andere sichtbar</p>
                        </div>
                        <span className="text-emerald-600 font-bold bg-emerald-50 px-4 py-1.5 rounded-xl text-xs">AKTIV</span>
                      </div>
                      <div className="flex justify-between py-2 items-center">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold">Identität</p>
                          <p className="text-xs text-muted-foreground">Verifizierungsstatus</p>
                        </div>
                        <span className={`font-bold px-4 py-1.5 rounded-xl text-xs ${currentUser?.verified ? 'text-emerald-600 bg-emerald-50' : 'text-primary bg-primary/5'}`}>
                          {currentUser?.verified ? 'VERIFIZIERT' : 'IN PRÜFUNG'}
                        </span>
                      </div>
                      <div className="flex justify-between py-2 items-center">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold">Mitgliedschaft</p>
                          <p className="text-xs text-muted-foreground">Dein Abonnement</p>
                        </div>
                        {isPremium ? (
                          <span className="font-bold px-4 py-1.5 rounded-xl text-xs text-amber-700 bg-amber-100 flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            PREMIUM
                          </span>
                        ) : (
                          <Link href="/premium">
                            <Button size="sm" className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-none text-xs h-7" data-testid="button-profile-upgrade">
                              <Crown className="w-3 h-3 mr-1" />
                              Upgraden
                            </Button>
                          </Link>
                        )}
                      </div>
                      <div className="flex justify-between py-2 items-center">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold">Werte-Quiz</p>
                          <p className="text-xs text-muted-foreground">Finde bessere Matches</p>
                        </div>
                        <Link href="/quiz">
                          <Button size="sm" className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-none text-xs h-7" data-testid="button-profile-quiz">
                            <Sparkles className="w-3 h-3 mr-1" />
                            {currentUser?.quizCompleted ? 'Wiederholen' : 'Starten'}
                          </Button>
                        </Link>
                      </div>

                      <div className="space-y-4 pt-4 border-t border-slate-50">
                        <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60">Über mich</Label>
                        <div className="grid gap-3">
                          <div className="bg-slate-50 p-4 rounded-2xl">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Beruf</p>
                            <p className="text-sm font-medium">{currentUser?.occupation || "Nicht angegeben"}</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Bildung</p>
                            <p className="text-sm font-medium">{currentUser?.education || "Nicht angegeben"}</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Größe</p>
                            <p className="text-sm font-medium">{currentUser?.height ? `${currentUser.height} cm` : "Nicht angegeben"}</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Rauchen</p>
                            <p className="text-sm font-medium">{currentUser?.smoking || "Nicht angegeben"}</p>
                          </div>
                          <div className="bg-slate-50 p-4 rounded-2xl">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-1">Kinderwunsch</p>
                            <p className="text-sm font-medium">{currentUser?.wantsChildren || "Nicht angegeben"}</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 pt-4">
                        <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60">Persönliches</Label>
                        <div className="space-y-3">
                          <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                            <p className="text-xs font-bold text-primary mb-2 uppercase tracking-wider">Über mich</p>
                            <p className="text-sm leading-relaxed">{currentUser?.aboutMe || "Erzähle etwas über dich..."}</p>
                          </div>
                          <div className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm">
                            <p className="text-xs font-bold text-primary mb-2 uppercase tracking-wider">Mein idealer Partner</p>
                            <p className="text-sm leading-relaxed">{currentUser?.idealPartner || "Wie stellst du dir deinen Partner vor?"}</p>
                          </div>
                        </div>
                      </div>
                   </div>
                 </CardContent>
               </Card>
             </div>
          </TabsContent>

          <TabsContent value="likes" className="flex-1 animate-in fade-in py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-serif font-bold">Wer mag dich</h2>
                {!isPremium && likesReceived.count > 0 && (
                  <Badge className="bg-amber-100 text-amber-700 border-none">
                    {likesReceived.count} Likes
                  </Badge>
                )}
              </div>
              
              {!isPremium ? (
                <Card className="border-none shadow-lg rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50 to-amber-100/50">
                  <CardContent className="p-8 text-center space-y-4">
                    <div className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center mx-auto">
                      <Eye className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold">
                      {likesReceived.count > 0 
                        ? `${likesReceived.count} Person${likesReceived.count > 1 ? 'en' : ''} mag${likesReceived.count > 1 ? 'en' : ''} dich!` 
                        : "Noch keine Likes"}
                    </h3>
                    <p className="text-muted-foreground">
                      {likesReceived.count > 0 
                        ? "Werde Premium, um zu sehen wer dich mag und sofort zu matchen!" 
                        : "Likes erscheinen hier, wenn jemand dein Profil mag."}
                    </p>
                    {likesReceived.count > 0 && (
                      <Link href="/premium">
                        <Button className="w-full h-14 rounded-2xl text-lg font-bold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white" data-testid="button-unlock-likes">
                          <Crown className="w-5 h-5 mr-2" />
                          Likes freischalten
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {likesReceived.likes.length === 0 ? (
                    <Card className="border-none shadow-sm rounded-2xl">
                      <CardContent className="p-8 text-center">
                        <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">Noch keine Likes erhalten</p>
                      </CardContent>
                    </Card>
                  ) : (
                    likesReceived.likes.map((like: any) => (
                      <Card 
                        key={like.id} 
                        className="border-none shadow-sm rounded-2xl bg-white cursor-pointer hover:shadow-md transition-all"
                        onClick={() => {
                          toast({
                            title: `${like.fromUser.name} mag dich!`,
                            description: "Like zurück um zu matchen.",
                          });
                        }}
                      >
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-primary/10 flex-shrink-0">
                            {like.fromUser.profileImage ? (
                              <img src={like.fromUser.profileImage} alt={like.fromUser.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <User className="w-8 h-8 text-primary/40" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg truncate">{like.fromUser.name}, {like.fromUser.age}</h3>
                            <p className="text-sm text-muted-foreground truncate">{like.fromUser.city}, {like.fromUser.country}</p>
                          </div>
                          <Heart className="w-6 h-6 text-rose-500 fill-current" />
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsList className="fixed bottom-6 left-1/2 -translate-x-1/2 h-18 w-[92%] max-w-sm rounded-[2rem] border-none shadow-2xl bg-white/90 backdrop-blur-xl p-2 flex gap-1">
            <TabsTrigger value="discover" className="flex-1 rounded-2xl h-14 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all">
              <Search className="w-5 h-5" />
            </TabsTrigger>
            <TabsTrigger value="likes" className="flex-1 rounded-2xl h-14 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all relative">
              <Eye className="w-5 h-5" />
              {likesReceived.count > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {likesReceived.count}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="messages" className="flex-1 rounded-2xl h-14 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all relative">
              <MessageCircle className="w-5 h-5" />
              {userMatches.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {userMatches.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex-1 rounded-2xl h-14 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all">
              <User className="w-5 h-5" />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </main>

      <Sheet open={isEditingProfile} onOpenChange={setIsEditingProfile}>
        <SheetContent side="bottom" className="rounded-t-[3rem] px-8 pb-12 border-t-0 shadow-2xl bg-[#faf9f6] max-h-[90vh] overflow-y-auto">
          <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-8 opacity-50" />
          <SheetHeader className="mb-8">
            <SheetTitle className="text-3xl font-serif font-black text-slate-900">Profil bearbeiten</SheetTitle>
            <SheetDescription className="text-muted-foreground">Aktualisiere deine persönlichen Informationen</SheetDescription>
          </SheetHeader>
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Beruf
              </Label>
              <Input 
                value={editForm.occupation}
                onChange={(e) => setEditForm({...editForm, occupation: e.target.value})}
                placeholder="z.B. Softwareentwickler"
                data-testid="input-occupation"
                className="h-14 rounded-2xl border border-slate-200 bg-white shadow-sm px-6 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Bildung
              </Label>
              <Input 
                value={editForm.education}
                onChange={(e) => setEditForm({...editForm, education: e.target.value})}
                placeholder="z.B. Master in Informatik"
                data-testid="input-education"
                className="h-14 rounded-2xl border border-slate-200 bg-white shadow-sm px-6 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                <Ruler className="w-4 h-4" /> Größe (cm)
              </Label>
              <Input 
                type="number"
                value={editForm.height}
                onChange={(e) => setEditForm({...editForm, height: e.target.value})}
                placeholder="z.B. 175"
                data-testid="input-height"
                className="h-14 rounded-2xl border border-slate-200 bg-white shadow-sm px-6 focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                <Cigarette className="w-4 h-4" /> Rauchen
              </Label>
              <Select value={editForm.smoking} onValueChange={(v) => setEditForm({...editForm, smoking: v})}>
                <SelectTrigger className="h-14 rounded-2xl border-none bg-white shadow-sm px-6">
                  <SelectValue placeholder="Wähle eine Option" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="Nie">Nie</SelectItem>
                  <SelectItem value="Gelegentlich">Gelegentlich</SelectItem>
                  <SelectItem value="Regelmäßig">Regelmäßig</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60 flex items-center gap-2">
                <Baby className="w-4 h-4" /> Kinderwunsch
              </Label>
              <Select value={editForm.wantsChildren} onValueChange={(v) => setEditForm({...editForm, wantsChildren: v})}>
                <SelectTrigger className="h-14 rounded-2xl border-none bg-white shadow-sm px-6">
                  <SelectValue placeholder="Wähle eine Option" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  <SelectItem value="Ja">Ja</SelectItem>
                  <SelectItem value="Nein">Nein</SelectItem>
                  <SelectItem value="Vielleicht">Vielleicht</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60">Über mich</Label>
              <Textarea 
                value={editForm.aboutMe}
                onChange={(e) => setEditForm({...editForm, aboutMe: e.target.value})}
                placeholder="Erzähle etwas über dich..."
                data-testid="input-aboutme"
                className="min-h-[120px] rounded-2xl border border-slate-200 bg-white shadow-sm px-6 py-4 resize-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-black uppercase tracking-[0.2em] text-primary/60">Mein idealer Partner</Label>
              <Textarea 
                value={editForm.idealPartner}
                onChange={(e) => setEditForm({...editForm, idealPartner: e.target.value})}
                placeholder="Wie stellst du dir deinen Partner vor?"
                data-testid="input-idealpartner"
                className="min-h-[120px] rounded-2xl border border-slate-200 bg-white shadow-sm px-6 py-4 resize-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <Button 
              onClick={handleSaveProfile}
              data-testid="button-save-profile"
              className="w-full h-16 rounded-[1.5rem] shadow-2xl shadow-primary/30 text-xl font-black bg-primary hover:bg-primary/90 transition-all active:scale-95"
            >
              Speichern
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <AnimatePresence>
        {showMatchCelebration && matchedUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-gradient-to-b from-rose-500/95 via-primary/95 to-purple-600/95 flex flex-col items-center justify-center p-8"
            onClick={() => setShowMatchCelebration(false)}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
              className="relative"
            >
              <div className="w-40 h-40 rounded-full bg-white/20 backdrop-blur-xl flex items-center justify-center mb-8 ring-4 ring-white/30">
                {matchedUser.profileImage ? (
                  <img src={matchedUser.profileImage} alt={matchedUser.name} className="w-36 h-36 rounded-full object-cover" />
                ) : (
                  <User className="w-20 h-20 text-white/60" />
                )}
              </div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                className="absolute -top-4 -right-4 w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl"
              >
                <Heart className="w-8 h-8 text-rose-500 fill-rose-500" />
              </motion.div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-5xl font-serif font-black text-white text-center mb-4"
            >
              {t.itsAMatch}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-xl text-white/90 text-center mb-8"
            >
              Du und <span className="font-bold">{matchedUser.name}</span> mögt euch!
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="flex gap-4"
            >
              <Button
                variant="outline"
                className="bg-white/20 border-white/30 text-white hover:bg-white/30 rounded-full px-8 py-6 text-lg font-bold backdrop-blur-sm"
                onClick={() => setShowMatchCelebration(false)}
              >
                {t.continueSwiping}
              </Button>
              <Button
                className="bg-white text-primary hover:bg-white/90 rounded-full px-8 py-6 text-lg font-bold shadow-2xl"
                onClick={() => {
                  setShowMatchCelebration(false);
                  const matchTab = document.querySelector('[value="messages"]') as HTMLElement;
                  matchTab?.click();
                }}
              >
                <MessageCircle className="w-5 h-5 mr-2" />
                {t.startChatting}
              </Button>
            </motion.div>

            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: Math.random() * window.innerWidth, 
                  y: window.innerHeight + 100,
                  rotate: Math.random() * 360 
                }}
                animate={{ 
                  y: -100,
                  rotate: Math.random() * 720 
                }}
                transition={{ 
                  duration: 3 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2 
                }}
                className="absolute text-4xl pointer-events-none"
              >
                {['❤️', '💕', '✨', '💖', '💗'][Math.floor(Math.random() * 5)]}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReportModal && reportingUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end justify-center"
            onClick={() => setShowReportModal(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white w-full max-w-lg rounded-t-[3rem] p-8 pb-12"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mb-6" />
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center">
                  <AlertTriangle className="w-7 h-7 text-rose-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-serif font-bold">Nutzer melden</h2>
                  <p className="text-muted-foreground">{reportingUser.name}</p>
                </div>
              </div>

              <div className="space-y-4" data-testid="modal-report-form">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Grund der Meldung</Label>
                  <Select value={reportReason} onValueChange={setReportReason}>
                    <SelectTrigger className="h-14 rounded-2xl border-slate-200" data-testid="select-report-reason">
                      <SelectValue placeholder="Wähle einen Grund" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      <SelectItem value="fake_profile">Gefälschtes Profil</SelectItem>
                      <SelectItem value="inappropriate_content">Unangemessene Inhalte</SelectItem>
                      <SelectItem value="harassment">Belästigung</SelectItem>
                      <SelectItem value="spam">Spam</SelectItem>
                      <SelectItem value="underage">Minderjährig</SelectItem>
                      <SelectItem value="other">Sonstiges</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Beschreibung (optional)</Label>
                  <Textarea
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    placeholder="Beschreibe das Problem genauer..."
                    className="min-h-[100px] rounded-2xl border-slate-200 resize-none"
                    data-testid="input-report-description"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1 h-14 rounded-2xl"
                    onClick={() => setShowReportModal(false)}
                    data-testid="button-cancel-report"
                  >
                    Abbrechen
                  </Button>
                  <Button
                    className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-700"
                    onClick={handleSubmitReport}
                    disabled={!reportReason}
                    data-testid="button-submit-report"
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Melden
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowUpgradeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[2rem] p-8 w-full max-w-sm shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto">
                  <Crown className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-serif font-bold">Keine Likes mehr!</h3>
                <p className="text-muted-foreground">
                  Du hast heute alle 10 kostenlosen Likes aufgebraucht. Werde Premium für unbegrenzte Likes!
                </p>
                <div className="space-y-3 pt-4">
                  <Link href="/premium">
                    <Button className="w-full h-14 rounded-2xl text-lg font-bold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white" data-testid="button-upgrade-modal">
                      <Crown className="w-5 h-5 mr-2" />
                      Jetzt upgraden
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full h-12 rounded-2xl"
                    onClick={() => setShowUpgradeModal(false)}
                    data-testid="button-close-upgrade-modal"
                  >
                    Später
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedProfile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-[#faf9f6] overflow-y-auto"
            data-testid="modal-profile-detail"
          >
            <div className="min-h-screen pb-32">
              <div className="relative h-[60vh] overflow-hidden">
                {(() => {
                  const allImages = selectedProfile.profileImages?.length 
                    ? selectedProfile.profileImages 
                    : (selectedProfile.profileImage ? [selectedProfile.profileImage] : []);
                  const currentImage = allImages[profileImageIndex] || allImages[0];
                  
                  return (
                    <>
                      {currentImage ? (
                        <img 
                          src={currentImage} 
                          alt={selectedProfile.name} 
                          className="w-full h-full object-cover cursor-pointer"
                          onClick={() => setEnlargedImage(currentImage)}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                          <User className="w-32 h-32 text-primary/20" />
                        </div>
                      )}
                      
                      {allImages.length > 1 && (
                        <>
                          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                            {allImages.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={() => setProfileImageIndex(idx)}
                                className={`h-1.5 rounded-full transition-all ${idx === profileImageIndex ? 'w-8 bg-white' : 'w-2 bg-white/50'}`}
                                data-testid={`button-image-dot-${idx}`}
                              />
                            ))}
                          </div>
                          <button
                            onClick={() => setProfileImageIndex(prev => Math.max(0, prev - 1))}
                            className="absolute left-0 top-0 bottom-0 w-1/3 z-10"
                            data-testid="button-profile-prev-image"
                          />
                          <button
                            onClick={() => setProfileImageIndex(prev => Math.min(allImages.length - 1, prev + 1))}
                            className="absolute right-0 top-0 bottom-0 w-1/3 z-10"
                            data-testid="button-profile-next-image"
                          />
                        </>
                      )}
                    </>
                  );
                })()}
                
                <button
                  onClick={() => setSelectedProfile(null)}
                  className="absolute top-6 left-6 z-20 p-3 bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-black/50 transition-colors"
                  data-testid="button-close-profile"
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                
                <button
                  onClick={() => openReportModal(selectedProfile)}
                  className="absolute top-6 right-6 z-20 p-3 bg-black/30 backdrop-blur-md rounded-full text-white hover:bg-black/50 transition-colors"
                  data-testid="button-report-from-profile"
                >
                  <Flag className="w-5 h-5" />
                </button>
                
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-20">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    {selectedProfile.isPremium && (
                      <Badge className="bg-gradient-to-r from-amber-400 to-amber-500 text-white border-none flex gap-1 items-center px-3 py-1 rounded-xl text-xs font-bold">
                        <Crown className="w-3 h-3" />
                        Premium
                      </Badge>
                    )}
                    {selectedProfile.verified && (
                      <Badge className="bg-white/90 text-primary border-none flex gap-1 items-center px-3 py-1 rounded-xl text-xs font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Verifiziert
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-4xl font-black text-white mb-1">{selectedProfile.name}, {selectedProfile.age}</h1>
                  <div className="flex items-center gap-2 text-white/90">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedProfile.city}, {selectedProfile.country}</span>
                  </div>
                </div>
              </div>
              
              <div className="px-6 py-6 space-y-6">
                <div className="flex items-center justify-between">
                  <Badge className={`px-4 py-2 rounded-xl font-bold text-sm border-none ${
                    calculateCompatibility(selectedProfile) >= 80 ? 'bg-emerald-500 text-white' :
                    calculateCompatibility(selectedProfile) >= 60 ? 'bg-amber-500 text-white' :
                    'bg-slate-500 text-white'
                  }`}>
                    <Star className="w-4 h-4 mr-1.5 fill-current" />
                    {calculateCompatibility(selectedProfile)}% Match
                  </Badge>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 px-3 py-1.5 rounded-xl text-xs font-bold">
                      {selectedProfile.religiosity}
                    </Badge>
                    <Badge variant="outline" className="border-rose-500/30 text-rose-600 bg-rose-50 px-3 py-1.5 rounded-xl text-xs font-bold">
                      {selectedProfile.intent}
                    </Badge>
                  </div>
                </div>
                
                {selectedProfile.bio && (
                  <Card className="border-none shadow-sm rounded-2xl bg-white">
                    <CardContent className="p-5">
                      <p className="text-slate-700 italic">"{selectedProfile.bio}"</p>
                    </CardContent>
                  </Card>
                )}
                
                <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
                  <CardContent className="p-0">
                    <div className="grid grid-cols-2 divide-x divide-slate-100">
                      {selectedProfile.occupation && (
                        <div className="p-4 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                            <Briefcase className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Beruf</p>
                            <p className="text-sm font-semibold text-slate-800">{selectedProfile.occupation}</p>
                          </div>
                        </div>
                      )}
                      {selectedProfile.education && (
                        <div className="p-4 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
                            <GraduationCap className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Bildung</p>
                            <p className="text-sm font-semibold text-slate-800">{selectedProfile.education}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100">
                      {selectedProfile.height && (
                        <div className="p-4 text-center">
                          <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center mx-auto mb-2">
                            <Ruler className="w-5 h-5 text-teal-600" />
                          </div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Größe</p>
                          <p className="text-lg font-bold text-slate-800">{selectedProfile.height} cm</p>
                        </div>
                      )}
                      {selectedProfile.smoking && (
                        <div className="p-4 text-center">
                          <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center mx-auto mb-2">
                            <Cigarette className="w-5 h-5 text-orange-600" />
                          </div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Rauchen</p>
                          <p className="text-sm font-bold text-slate-800">{selectedProfile.smoking}</p>
                        </div>
                      )}
                      {selectedProfile.wantsChildren && (
                        <div className="p-4 text-center">
                          <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center mx-auto mb-2">
                            <Baby className="w-5 h-5 text-pink-600" />
                          </div>
                          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Kinder</p>
                          <p className="text-sm font-bold text-slate-800">{selectedProfile.wantsChildren}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                {selectedProfile.videoIntro && (
                  <Card className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
                    <CardContent className="p-5">
                      <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">Video-Vorstellung</h3>
                      <div className="rounded-xl overflow-hidden bg-black">
                        <video 
                          src={selectedProfile.videoIntro} 
                          controls 
                          className="w-full max-h-64 object-contain"
                          data-testid="video-intro-detail"
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {selectedProfile.aboutMe && (
                  <Card className="border-none shadow-sm rounded-2xl bg-white">
                    <CardContent className="p-5">
                      <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">Über mich</h3>
                      <p className="text-slate-700 leading-relaxed">{selectedProfile.aboutMe}</p>
                    </CardContent>
                  </Card>
                )}
                
                {selectedProfile.idealPartner && (
                  <Card className="border-none shadow-sm rounded-2xl bg-white">
                    <CardContent className="p-5">
                      <h3 className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">Mein idealer Partner</h3>
                      <p className="text-slate-700 leading-relaxed">{selectedProfile.idealPartner}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
              
              <div className="fixed bottom-6 left-0 right-0 flex justify-center items-center gap-6 z-10 px-6">
                <Button 
                  variant="outline" 
                  size="icon" 
                  onClick={() => {
                    setSelectedProfile(null);
                    setExitX(-500);
                    handleSwipe('left');
                  }}
                  className="w-16 h-16 rounded-full border-none shadow-2xl bg-white text-rose-500 hover:bg-rose-50 hover:text-rose-600 transition-all hover:scale-110 active:scale-90"
                  data-testid="button-pass-profile"
                >
                  <X className="w-8 h-8" />
                </Button>
                <Button 
                  size="icon" 
                  onClick={() => {
                    setSelectedProfile(null);
                    setExitX(500);
                    handleSwipe('right');
                  }}
                  className="w-16 h-16 rounded-full shadow-[0_20px_40px_-10px_rgba(15,118,110,0.4)] bg-primary text-white hover:bg-primary/90 transition-all hover:scale-110 active:scale-90 border-none"
                  data-testid="button-like-profile"
                >
                  <Heart className="w-8 h-8 fill-current" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {enlargedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setEnlargedImage(null)}
          data-testid="image-lightbox"
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-white/80 z-10"
            onClick={() => setEnlargedImage(null)}
            data-testid="close-lightbox"
          >
            <X className="w-8 h-8" />
          </button>
          <img 
            src={enlargedImage} 
            alt="Vergrößertes Foto" 
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
