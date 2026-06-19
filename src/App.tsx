import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Sparkles, 
  Flame, 
  HelpCircle, 
  Coins, 
  Volume2, 
  Clock, 
  Megaphone, 
  ChevronRight, 
  MessageSquare, 
  Monitor, 
  Plus, 
  AlertTriangle 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Sponsor, ChatMessage, AdStats } from "./types";
import StatsCounters from "./components/StatsCounters";
import SponsorManager from "./components/SponsorManager";
import AdPauseOverlay from "./components/AdPauseOverlay";
import SponsorHistoryModal from "./components/SponsorHistoryModal";

const INITIAL_SPONSORS: Sponsor[] = [
  {
    id: "sp-1",
    name: "CodeAcademy Premium",
    tagline: "Keine halben Sachen beim Lernen",
    text: "Keine Lust mehr auf endlos lange Ladebalken und fehlerhaften Code? Lerne Python, JavaScript und KI wie ein echter Profi in nur 4 Wochen bei CodeAcademy Premium!",
    keywords: "python, javascript, code, programmieren, skript, software, html, css, entwicklung, sql",
    clicks: 1,
    views: 4,
  },
  {
    id: "sp-2",
    name: "MallorcaDream Travels",
    tagline: "Dein Ticket ins Paradies",
    text: "Der nasskalte Alltag drückt auf die Stimmung? MallorcaDream Travels bringt dich direkt an die sonnigsten Strände der Platja de Palma – jetzt Frühbucherrabatt sichern!",
    keywords: "reise, urlaub, mallorca, strand, flug, hotel, urlaubstipps, reiseplanung",
    clicks: 2,
    views: 6,
  },
  {
    id: "sp-3",
    name: "FitFast Proteine",
    tagline: "Maximale Power, minimaler Aufwand",
    text: "Mach keine Pausen bei deinen Gains! FitFast Proteine versorgen deine Muskeln mit hochwertigstem Molkenprotein für sensationellen Muskelaufbau.",
    keywords: "fitness, sport, muskeln, protein, training, ernährung, gesundheit, übung",
    clicks: 0,
    views: 1,
  },
  {
    id: "sp-4",
    name: "CryptoSafe Wallet",
    tagline: "Sicherheit für deine künftigen Millionen",
    text: "Schütze deine Krypto-Assets vor Hackern. Mit dem CryptoSafe Hardware-Wallet schläfst du beruhigt, während deine Coins wachsen.",
    keywords: "krypto, crypto, bitcoin, wallet, geld, investment, reich, finanzen",
    clicks: 1,
    views: 2,
  }
];

export default function App() {
  // 1. Stats and metrics loaded from localStorage or set defaults
  const [stats, setStats] = useState<AdStats>(() => {
    const saved = localStorage.getItem("adagent_stats");
    return saved ? JSON.parse(saved) : {
      totalAdsWatched: 2,
      totalEurSaved: 0.48,
      energyFundedWh: 3.6,
      skipAttemptsBlocked: 3,
    };
  });

  // 2. Sponsor Pool loaded/saved
  const [sponsors, setSponsors] = useState<Sponsor[]>(() => {
    const saved = localStorage.getItem("adagent_sponsors");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_SPONSORS;
      }
    }
    return INITIAL_SPONSORS;
  });

  // 3. Dialogue History
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: "welcome-1",
        sender: "assistant",
        timestamp: new Date(),
        text: "### Herzlich Willkommen beim AdAgent v1!\n\nIch bin der **weltweit erste, rein werbefinanzierte KI-Assistent**. \n\nMein Ziel ist es, dir maximale Rechenleistung **100% kostenlos** bereitzustellen. Finanzierungspartner überbrücken meine kurzen, kognitiven Rechenpausen mit kreativen, nützlichen Werbespots. Das spart dir bares Geld – und gibt mir Zeit zum Nachdenken! \n\n**Wie kann ich dir heute behilflich sein?** Versuche z.B. nach einem *\"Python-Skript für Datenanalyse\"* oder einer *\"Reiseplanung Mallorca\"* zu fragen, um das präzise Werbe-Targeting in Aktion zu erleben!",
        adCompleted: true,
        sponsorName: "System-Sponsoring",
        sponsorTagline: "Gemeinsam stark im Free-Tier",
        category: "Onboarding"
      }
    ];
  });

  const [inputVal, setInputVal] = useState("");
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem("adagent_stats", JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem("adagent_sponsors", JSON.stringify(sponsors));
  }, [sponsors]);

  // Scroll helper
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeMessageId]);

  // Custom Sponsor handlers
  const handleAddSponsor = (newSp: Omit<Sponsor, "id" | "clicks" | "views" | "isUserCreated">) => {
    const fullSponsor: Sponsor = {
      ...newSp,
      id: `sp-user-${Date.now()}`,
      clicks: 0,
      views: 0,
      isUserCreated: true
    };
    setSponsors((prev) => [fullSponsor, ...prev]);
  };

  const handleDeleteSponsor = (id: string) => {
    setSponsors((prev) => prev.filter((s) => s.id !== id));
  };

  // Helper keyword matcher to update local statistics of views
  const findMatchingSponsor = (prompt: string): Sponsor => {
    const cleanPrompt = prompt.toLowerCase();
    // Try to match keywords
    const match = sponsors.find(s => 
      s.keywords.split(",").some(kw => cleanPrompt.includes(kw.trim().toLowerCase()))
    );
    if (match) return match;
    // Fallback to random sponsor
    return sponsors[Math.floor(Math.random() * sponsors.length)];
  };

  // Helper to find which keywords triggered the match
  const getMatchingKeywords = (prompt: string | undefined, sponsorName: string | undefined): string[] => {
    if (!prompt || !sponsorName) return [];
    const sponsor = sponsors.find(s => s.name.toLowerCase() === sponsorName.toLowerCase());
    if (!sponsor) return [];
    
    const cleanPrompt = prompt.toLowerCase();
    return sponsor.keywords
      .split(",")
      .map(k => k.trim())
      .filter(kw => kw && cleanPrompt.includes(kw.toLowerCase()));
  };

  // Send message handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const promptText = inputVal;
    setInputVal("");

    const userMsgId = `usr-${Date.now()}`;
    const assistantMsgId = `asst-${Date.now()}`;

    // Add user message
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      timestamp: new Date(),
      text: promptText,
    };

    // Add loading/introductory message for the incoming advertisement
    const loadMsg: ChatMessage = {
      id: assistantMsgId,
      sender: "assistant",
      timestamp: new Date(),
      loading: true,
      originalPrompt: promptText,
    };

    setMessages((prev) => [...prev, userMsg, loadMsg]);
    setActiveMessageId(assistantMsgId);

    const localMatch = findMatchingSponsor(promptText);

    try {
      // First we match local keywords to pre-emptively view-count before fetch
      setSponsors(prev => prev.map(s => s.id === localMatch.id ? { ...s, views: s.views + 1 } : s));

      // Fetch from API
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptText,
          userSponsors: sponsors.filter(s => s.isUserCreated)
        })
      });

      const data = await res.json();

      // Update message details with API results
      setMessages((prev) => 
        prev.map((m) => 
          m.id === assistantMsgId 
            ? {
                ...m,
                category: data.category || "Allgemein",
                sponsorName: data.sponsorName || localMatch.name,
                sponsorTagline: data.sponsorTagline || localMatch.tagline,
                advertisementText: data.advertisementText || localMatch.text,
                text: data.aiResponse || "",
                loading: false, // Remains false but we require 5s countdown
                adCompleted: false, // The overlay will handle switching this to true
              }
            : m
        )
      );

    } catch (err) {
      console.error(err);
      // Fallback response with localMatch sponsor info
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                category: "Local Engine",
                sponsorName: localMatch.name,
                sponsorTagline: localMatch.tagline,
                advertisementText: localMatch.text,
                text: "### Entschuldigung, die API konnte nicht erreicht werden.\n\nAber ein echtes Multitalent wie der AdAgent v1 lässt dich nicht im Stich! Hier ist die simulierte Antwort basierend auf Offline-Sponsorendaten.\n\nBitte überprüfe deinen `GEMINI_API_KEY` imSecrets-Panel, um die volle Generierung zurückzubekommen.",
                loading: false,
                adCompleted: false,
              }
            : m
        )
      );
    }
  };

  // Skip attempt handler (tracked in local telemetry)
  const handleSkipAttempt = () => {
    setStats((prev) => ({
      ...prev,
      skipAttemptsBlocked: prev.skipAttemptsBlocked + 1
    }));
  };

  // Sponsor web link click simulated tracker
  const handleSponsorClick = (sponsorName: string) => {
    setStats((prev) => ({
      ...prev,
      totalEurSaved: prev.totalEurSaved + 0.10 // Bonus saving
    }));
    setSponsors(prev => prev.map(s => s.name === sponsorName ? { ...s, clicks: s.clicks + 1 } : s));
  };

  const handleSponsorClickInModal = (sponsorName: string) => {
    // Reward user with 0.1 Wh of funded Energy and 2 cents saved for engaging!
    setStats((prev) => ({
      ...prev,
      totalEurSaved: prev.totalEurSaved + 0.02,
      energyFundedWh: prev.energyFundedWh + 0.1
    }));
    setSponsors(prev => prev.map(s => s.name === sponsorName ? { ...s, clicks: s.clicks + 1 } : s));
    playChime();
  };

  // Finish overlay timer
  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Tone 1: Bright introductory wave
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc1.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12); // A5
      
      gain1.gain.setValueAtTime(0.12, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.35);

      // Tone 2: Satisfying sparkle chime
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc2.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.22); // C6
      
      gain2.gain.setValueAtTime(0.08, ctx.currentTime + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(ctx.currentTime + 0.08);
      osc2.stop(ctx.currentTime + 0.45);
    } catch (e) {
      console.warn("Chime Audio Error:", e);
    }
  };

  const handleAdFinished = (msgId: string) => {
    playChime();
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, adCompleted: true } : m))
    );
    setActiveMessageId(null);
    setStats((prev) => ({
      ...prev,
      totalAdsWatched: prev.totalAdsWatched + 1,
      totalEurSaved: prev.totalEurSaved + 0.24,
      energyFundedWh: prev.energyFundedWh + 1.8
    }));
  };

  const handleAdSkipped = (msgId: string) => {
    playChime();
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, adCompleted: true } : m))
    );
    setActiveMessageId(null);
    setStats((prev) => ({
      ...prev,
      totalAdsWatched: prev.totalAdsWatched + 1,
      totalEurSaved: prev.totalEurSaved + 0.24,
      energyFundedWh: Math.max(0, parseFloat((prev.energyFundedWh - 0.5).toFixed(1)))
    }));
  };

  // Very robust custom Markdown renderer inside React for maximum safety
  const renderResponseText = (txt: string) => {
    if (!txt) return null;
    
    const lines = txt.split("\n");
    return lines.map((line, idx) => {
      // 1. Headers ###
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="font-display font-bold text-base text-slate-100 mt-4 mb-2 first:mt-0 flex items-center gap-1.5">
            <span className="w-1.5 h-4 bg-emerald-500 rounded-sm inline-block"></span>
            {line.replace("### ", "")}
          </h4>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="font-display font-bold text-lg text-white mt-5 mb-2.5 flex items-center gap-2">
            <span className="w-2 h-5 bg-amber-400 rounded-sm inline-block"></span>
            {line.replace("## ", "")}
          </h3>
        );
      }
      if (line.startsWith("# ")) {
        return (
          <h2 key={idx} className="font-display font-bold text-xl text-amber-400 mt-6 mb-3">
            {line.replace("# ", "")}
          </h2>
        );
      }

      // 2. Code blocks (simple check)
      if (line.startsWith("```")) {
        return null; // Handle within block parsing if wanted, but simpler to skip the literal indicator line
      }

      // 3. Bullet points
      if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const cleanBullet = line.trim().substring(2);
        return (
          <div key={idx} className="flex items-start gap-2 my-1 pl-2 text-xs text-slate-300 leading-relaxed font-sans">
            <span className="text-emerald-400 shrink-0 mt-1.5">•</span>
            <span>{parseInlineBold(cleanBullet)}</span>
          </div>
        );
      }

      // Default paragraph
      if (line.trim() === "") return <div key={idx} className="h-2" />;

      return (
        <p key={idx} className="text-xs text-slate-300 leading-relaxed my-1.5 font-sans">
          {parseInlineBold(line)}
        </p>
      );
    });
  };

  // Simple inline **bold** parser
  const parseInlineBold = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="text-amber-300 font-bold font-sans">{part}</strong>;
      }
      return part;
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans" id="adagent-landing">
      {/* 1. Header Area with dynamic sponsor callout */}
      <header className="border-b border-slate-900 bg-slate-900/60 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-lg shadow-amber-500/10">
                <Flame className="w-6 h-6 text-slate-950 fill-slate-950/20" />
              </div>
              <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
              </span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-display font-extrabold text-lg tracking-tight text-white">
                  AdAgent <span className="text-amber-400 font-mono">v1</span>
                </h1>
                <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-1 rounded-sm font-bold border border-emerald-500/20">
                  FREE SERVICE
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Der weltweit erste, rein werbefinanzierte KI-Assistent</p>
            </div>
          </div>

          {/* Core system status */}
          <div className="flex items-center gap-4 text-xs font-mono bg-slate-950 px-4 py-2 border border-slate-800/80 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-slate-400 text-[10px]">CO₂-Kompensierung:</span>
              <span className="text-teal-400 font-bold text-[10px]">A+ Aktiv</span>
            </div>
            <div className="h-3 w-px bg-slate-800" />
            <div className="flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400 text-[10px]">Deine Kosten:</span>
              <span className="text-amber-400 font-bold text-[10px]">0,00 €</span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. Main Two-Column Bento Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Side: Telemetrie (4 columns) */}
        <div className="lg:col-span-4 space-y-6 flex flex-col justify-start">
          
          {/* Stats component */}
          <StatsCounters 
            stats={stats} 
            onOpenHistoryModal={() => setIsHistoryModalOpen(true)} 
          />

          {/* Custom Campaign Creator */}
          <SponsorManager 
            sponsors={sponsors} 
            onAddSponsor={handleAddSponsor} 
            onDeleteSponsor={handleDeleteSponsor} 
          />

        </div>

        {/* Right Side: Primary Chat Workspace (8 columns) */}
        <div className="lg:col-span-8 bg-slate-900/40 border border-slate-900 rounded-2xl flex flex-col h-[740px] overflow-hidden relative shadow-2xl">
          
          {/* Active Campaign Bar top of Chat */}
          <div className="bg-slate-950/80 px-4 py-2 border-b border-slate-900/80 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 font-mono text-[10px]">
              <Clock className="w-3.5 h-3.5 text-amber-500" /> Live-Auktion: Höchstgebot sichert Werberaum
            </span>
            <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-amber-400 font-semibold flex items-center gap-1">
              <Megaphone className="w-3 h-3 text-amber-500" /> Next up: {findMatchingSponsor(inputVal).name}
            </span>
          </div>

          {/* Messages Log area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-3">
                
                {/* 1. User Message print */}
                {msg.sender === "user" ? (
                  <div className="flex justify-end">
                    <div className="bg-slate-800 border border-slate-700/80 rounded-2xl p-3.5 max-w-[85%] text-slate-100 shadow-md">
                      <div className="text-[10px] text-slate-400 font-mono mb-1 text-right">Du frägst</div>
                      <p className="text-xs font-medium font-sans leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                ) : (
                  
                  /* 2. Assistant response containing: loading state, active ad, or complete text */
                  <div className="flex justify-start">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 w-full max-w-[90%] shadow-lg relative overflow-hidden">
                      
                      {/* Top ribbon: Category / Sponsoring info */}
                      <div className="flex justify-between items-center text-[10px] border-b border-slate-800/80 pb-2.5 mb-3 relative">
                        <span className="font-mono text-slate-400 flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> AdAgent v1
                        </span>
                        {msg.sponsorName && (
                          <div className="flex items-center gap-2">
                            {/* Interactive Explanation Tooltip */}
                            <div className="relative group/tooltip">
                              <span className="text-[9px] text-slate-500 hover:text-amber-400 cursor-help transition-colors underline decoration-dotted flex items-center gap-0.5 select-none">
                                <HelpCircle className="w-3 h-3 text-slate-500 group-hover/tooltip:text-amber-400" />
                                Warum diese Anzeige?
                              </span>
                              
                              {/* Expanded Tooltip bubble */}
                              <div className="absolute right-0 top-full mt-2 w-64 p-3 bg-slate-950 border border-slate-850 rounded-xl shadow-2xl opacity-0 scale-95 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 group-hover/tooltip:pointer-events-auto transition-all duration-200 z-50 text-[10px] text-slate-400 leading-relaxed font-sans font-normal normal-case">
                                <div className="font-semibold text-slate-200 flex items-center gap-1 mb-1 font-display">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  Künstliches Ad-Targeting
                                </div>
                                {(() => {
                                  const matchingKws = getMatchingKeywords(msg.originalPrompt, msg.sponsorName);
                                  if (matchingKws.length > 0) {
                                    return (
                                      <p>
                                        Diese Anzeige wurde ausgewählt, weil dein Prompt das/die Keyword(s){" "}
                                        <span className="font-mono text-amber-400 font-semibold bg-amber-500/10 px-1 rounded">
                                          {matchingKws.join(", ")}
                                        </span>{" "}
                                        enthält. Dies löste unser präzises Real-Time-Targeting aus!
                                      </p>
                                    );
                                  } else {
                                    return (
                                      <p>
                                        Dies ist eine zufallsbasierte Ausspielung, da keine direkten Sponsoren-Keywords in deinem Prompt vorhanden sind. So ist die Rechenzeit für dich trotzdem vollkommen kostenlos!
                                      </p>
                                    );
                                  }
                                })()}
                              </div>
                            </div>

                            <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-semibold font-mono">
                              Präsentiert von {msg.sponsorName}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Scenario A: Loading API content from Server */}
                      {msg.loading && (
                        <div className="py-6 flex flex-col items-center justify-center space-y-3">
                          <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
                          <div className="text-center">
                            <p className="text-xs font-semibold text-slate-300">Warte auf Sponsor-Verbindung...</p>
                            <p className="text-[10px] text-slate-500 mt-1 font-mono">Gebot für Werbeplatz wird geprüft...</p>
                          </div>
                        </div>
                      )}

                      {/* Scenario B: Active Advertisement Playback (Countdown active) */}
                      {!msg.loading && msg.text && !msg.adCompleted && (
                        <AdPauseOverlay
                          sponsorName={msg.sponsorName || "CodeAcademy"}
                          sponsorTagline={msg.sponsorTagline || "Lerne Python"}
                          advertisementText={msg.advertisementText || "Lade Anzeige..."}
                          category={msg.category || "General"}
                          onAdFinished={() => handleAdFinished(msg.id)}
                          onSkipAttempt={handleSkipAttempt}
                          onSponsorClick={() => handleSponsorClick(msg.sponsorName || "")}
                          onAdSkipped={() => handleAdSkipped(msg.id)}
                        />
                      )}

                      {/* Scenario C: Completed Ad -> Reveals final AI response content */}
                      {msg.adCompleted && (
                        <div className="prose prose-invert max-w-none text-slate-200">
                          {renderResponseText(msg.text || "")}

                          {/* Heartwarming Sponsor appreciation */}
                          <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                            <span>Kognitive Pause gesponsert von: <strong>{msg.sponsorName}</strong></span>
                            <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-mono text-emerald-400">
                              0,24 € gespart!
                            </span>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                )}

              </div>
            ))}

            {/* Auto-scroll anchor */}
            <div ref={chatEndRef} />
          </div>

          {/* Footer Area: User input field */}
          <div className="p-4 border-t border-slate-900 bg-slate-950/60 backdrop-blur-md">
            
            {/* Display banner warning when overlay is active */}
            {activeMessageId && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-2 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-xl p-2.5 text-xs flex items-center gap-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 animate-bounce" />
                <span>
                  <strong>Achtung:</strong> Der Werbeblock muss vollständig abgespielt werden, um den Rechenprozess abzuschließen. Gleich geht's weiter!
                </span>
              </motion.div>
            )}

            <form onSubmit={handleSendMessage} className="flex gap-2.5">
              <input
                type="text"
                required
                disabled={!!activeMessageId}
                placeholder={
                  activeMessageId 
                    ? "Bitte warten Sie, bis die Werbung läuft..." 
                    : "Frag nach 'Reise Mallorca', 'Datenanalyse' oder formuliere deine eigene Aufgabe..."
                }
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/20 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!inputVal.trim() || !!activeMessageId}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
              >
                <span>Generieren</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="mt-2 text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
              <span>Keine Kreditkarte nötig.</span>
              <span>•</span>
              <span>Refinanziert durch personalisierte Targeting-Auktionen.</span>
            </div>
          </div>

        </div>

      </main>

      {/* Creative Footer message */}
      <footer className="text-center py-4 border-t border-slate-900 bg-slate-950/90 text-[10px] text-slate-500 font-mono">
        © 2026 AdAgent Inc. • Durch Nutzung akzeptierst du die Einbindung unserer Premium-Ad-Dienste. Alle Preise subventioniert.
      </footer>

      <AnimatePresence>
        {isHistoryModalOpen && (
          <SponsorHistoryModal
            isOpen={isHistoryModalOpen}
            onClose={() => setIsHistoryModalOpen(false)}
            sponsors={sponsors}
            stats={stats}
            onSponsorClickInModal={handleSponsorClickInModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
