import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function VerifyPage() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(search);
    const token = params.get("token");
    
    if (!token) {
      setStatus("error");
      setMessage("Kein Verifizierungs-Token gefunden.");
      return;
    }

    verifyEmail(token);
  }, [search]);

  const verifyEmail = async (token: string) => {
    try {
      const res = await fetch(`/api/auth/verify?token=${token}`);
      const data = await res.json();
      
      if (res.ok) {
        setStatus("success");
        setMessage(data.message || "Deine E-Mail wurde erfolgreich bestätigt!");
      } else {
        setStatus("error");
        setMessage(data.error || "Die Verifizierung ist fehlgeschlagen.");
      }
    } catch (error) {
      setStatus("error");
      setMessage("Ein Fehler ist aufgetreten. Bitte versuche es erneut.");
    }
  };

  return (
    <div className="min-h-screen grid-fade flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center space-y-3">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] bg-gradient-to-br from-primary to-primary/80 text-white mb-6 shadow-2xl shadow-primary/20 ring-8 ring-primary/5">
          <Heart className="w-10 h-10 fill-current" />
        </div>
        <h1 className="text-5xl font-serif font-black tracking-tight text-primary">Maktoub</h1>
      </div>

      <Card className="w-full max-w-md shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border-none rounded-[2.5rem] bg-white/80 backdrop-blur-xl ring-1 ring-black/5">
        <CardHeader className="pt-10 px-10 text-center" data-testid="verify-header">
          {status === "loading" && (
            <>
              <div className="mx-auto mb-4" data-testid="icon-loading">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
              </div>
              <CardTitle className="text-2xl font-serif font-black text-slate-900" data-testid="text-title-loading">Wird verifiziert...</CardTitle>
              <CardDescription className="text-base font-medium text-slate-500 mt-2" data-testid="text-description-loading">
                Bitte warte einen Moment.
              </CardDescription>
            </>
          )}
          
          {status === "success" && (
            <>
              <div className="mx-auto mb-4" data-testid="icon-success">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-12 h-12 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-serif font-black text-slate-900" data-testid="text-title-success">Erfolgreich bestätigt!</CardTitle>
              <CardDescription className="text-base font-medium text-slate-500 mt-2" data-testid="text-message-success">
                {message}
              </CardDescription>
            </>
          )}
          
          {status === "error" && (
            <>
              <div className="mx-auto mb-4" data-testid="icon-error">
                <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-12 h-12 text-red-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-serif font-black text-slate-900" data-testid="text-title-error">Verifizierung fehlgeschlagen</CardTitle>
              <CardDescription className="text-base font-medium text-slate-500 mt-2" data-testid="text-message-error">
                {message}
              </CardDescription>
            </>
          )}
        </CardHeader>
        <CardContent className="p-10 pt-4">
          {status !== "loading" && (
            <Button 
              onClick={() => setLocation(status === "success" ? "/dashboard" : "/auth")}
              className="w-full h-14 text-lg font-black rounded-2xl shadow-2xl shadow-primary/30"
              data-testid="button-continue"
            >
              {status === "success" ? "Zum Dashboard" : "Zurück zur Anmeldung"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
