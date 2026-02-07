import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Crown, Heart, Eye, Zap, Star, Check, Loader2, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";

interface Price {
  id: string;
  unit_amount: number;
  currency: string;
  recurring: { interval: string } | null;
}

interface Product {
  id: string;
  name: string;
  description: string;
  prices: Price[];
}

export default function PremiumPage() {
  const [, setLocation] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("yearly");

  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/stripe/products"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/stripe/products", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });

  const { data: subscriptionData } = useQuery({
    queryKey: ["/api/stripe/subscription"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      if (!token) return { subscription: null, isPremium: false };
      const res = await fetch("/api/stripe/subscription", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch subscription");
      return res.json();
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLocation("/auth");
        throw new Error("Not logged in");
      }
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ priceId }),
      });
      if (!res.ok) throw new Error("Checkout failed");
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
  });

  const products = productsData?.data || [];
  const premiumProduct = products.find((p: Product) => p.name === "Maktoub Premium");
  const prices = premiumProduct?.prices || [];
  const monthlyPrice = prices.find((p: Price) => p.recurring?.interval === "month");
  const yearlyPrice = prices.find((p: Price) => p.recurring?.interval === "year");

  const isPremium = subscriptionData?.isPremium;

  const features = [
    { icon: Heart, text: "Unbegrenzte Swipes", description: "Swipe so viel du möchtest" },
    { icon: Eye, text: "Sehe wer dich mag", description: "Entdecke deine Verehrer" },
    { icon: Zap, text: "5 Super-Likes täglich", description: "Zeige besonderes Interesse" },
    { icon: Star, text: "Profil-Boost", description: "Werde häufiger gesehen" },
    { icon: Sparkles, text: "Prioritäts-Match", description: "Erscheine zuerst in Suchergebnissen" },
  ];

  const handleCheckout = () => {
    const priceId = selectedPlan === "monthly" ? monthlyPrice?.id : yearlyPrice?.id;
    if (priceId) {
      checkoutMutation.mutate(priceId);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 via-[#faf9f6] to-[#faf9f6]">
      <header className="sticky top-0 z-50 w-full border-b border-primary/5 bg-white/70 backdrop-blur-xl px-4 h-16 flex items-center">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="rounded-2xl" data-testid="button-back">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="flex-1 text-center">
          <h1 className="font-serif font-bold text-xl flex items-center justify-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" />
            Premium
          </h1>
        </div>
        <div className="w-10" />
      </header>

      <main className="container max-w-lg mx-auto px-4 py-8 space-y-8">
        {isPremium ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center mx-auto shadow-xl">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-serif font-bold">Du bist Premium!</h2>
            <p className="text-muted-foreground">
              Genieße alle Vorteile deiner Premium-Mitgliedschaft
            </p>
            <Card className="p-6 bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
              <ul className="space-y-3 text-left">
                {features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="font-medium">{feature.text}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </motion.div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center mx-auto shadow-xl">
                <Crown className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-serif font-bold">Werde Premium</h2>
              <p className="text-muted-foreground text-lg">
                Erhöhe deine Chancen auf ein Match
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              {features.map((feature, i) => (
                <Card key={i} className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold">{feature.text}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </Card>
              ))}
            </motion.div>

            {productsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setSelectedPlan("monthly")}
                    className={`relative p-4 rounded-2xl border-2 transition-all ${
                      selectedPlan === "monthly"
                        ? "border-primary bg-primary/5"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                    data-testid="button-plan-monthly"
                  >
                    <div className="text-center space-y-1">
                      <p className="text-sm text-muted-foreground">Monatlich</p>
                      <p className="text-2xl font-bold">
                        {monthlyPrice ? `€${(monthlyPrice.unit_amount / 100).toFixed(2)}` : "€14.99"}
                      </p>
                      <p className="text-xs text-muted-foreground">pro Monat</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedPlan("yearly")}
                    className={`relative p-4 rounded-2xl border-2 transition-all ${
                      selectedPlan === "yearly"
                        ? "border-primary bg-primary/5"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                    data-testid="button-plan-yearly"
                  >
                    <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs">
                      Spare 44%
                    </Badge>
                    <div className="text-center space-y-1">
                      <p className="text-sm text-muted-foreground">Jährlich</p>
                      <p className="text-2xl font-bold">
                        {yearlyPrice ? `€${(yearlyPrice.unit_amount / 100).toFixed(2)}` : "€99.99"}
                      </p>
                      <p className="text-xs text-muted-foreground">pro Jahr</p>
                    </div>
                  </button>
                </div>

                <Button
                  className="w-full h-14 rounded-2xl text-lg font-bold bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
                  onClick={handleCheckout}
                  disabled={checkoutMutation.isPending}
                  data-testid="button-checkout"
                >
                  {checkoutMutation.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <Crown className="w-5 h-5 mr-2" />
                  )}
                  Jetzt Premium werden
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  Jederzeit kündbar. Es gelten unsere AGB.
                </p>
              </motion.div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
