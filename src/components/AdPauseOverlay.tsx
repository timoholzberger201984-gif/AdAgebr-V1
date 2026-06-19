import { useState, useEffect } from "react";
import { Play, Volume2, ShieldAlert, BadgePercent, ThumbsUp, Sparkles, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import VeoVideoPlayer from "./VeoVideoPlayer";

interface AdPauseOverlayProps {
  sponsorName: string;
  sponsorTagline: string;
  advertisementText: string;
  category: string;
  onAdFinished: () => void;
  onSkipAttempt: () => void;
  onSponsorClick: () => void;
  onAdSkipped: () => void;
}

export default function AdPauseOverlay({
  sponsorName,
  sponsorTagline,
  advertisementText,
  category,
  onAdFinished,
  onSkipAttempt,
  onSponsorClick,
  onAdSkipped,
}: AdPauseOverlayProps) {
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [skipAttempts, setSkipAttempts] = useState(0);
  const [showSkipWarning, setShowSkipWarning] = useState(false);
  const [hasClickedSponsor, setHasClickedSponsor] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onAdFinished();
      return;
    }

    const interval = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsLeft, onAdFinished]);

  const handleSkipClick = () => {
    if (secondsLeft > 5) {
      // Prior to 5 seconds of playback, skip remains locked
      onSkipAttempt();
      setSkipAttempts((prev) => prev + 1);
      setShowSkipWarning(true);
      // Auto-hide warning after 2.5 seconds
      const timer = setTimeout(() => {
        setShowSkipWarning(false);
      }, 2500);
      return () => clearTimeout(timer);
    } else {
      // Skips and deducts penalty
      onAdSkipped();
    }
  };

  const handleSponsorClickWithTrack = () => {
    setHasClickedSponsor(true);
    onSponsorClick();
  };

  return (
    <div 
      className="bg-slate-950/90 backdrop-blur-md rounded-2xl border-2 border-amber-500/30 p-6 flex flex-col items-center justify-center relative overflow-hidden" 
      id="ad-overlay-container"
    >
      {/* Visual audio wave simulation */}
      <div className="absolute top-0 left-0 w-full flex justify-center gap-1 opacity-10">
        {[...Array(24)].map((_, i) => (
          <motion.div
            key={i}
            className="w-1 bg-amber-500 rounded"
            animate={{
              height: [12, Math.floor(Math.random() * 40) + 15, 12]
            }}
            transition={{
              repeat: Infinity,
              duration: 0.8 + (i % 5) * 0.15,
              ease: "easeInOut"
            }}
            style={{ height: 16 }}
          />
        ))}
      </div>

      <div className="w-full flex justify-between items-center z-10 mb-4 pb-2 border-b border-slate-800/80">
        <span className="text-[10px] bg-amber-500/10 text-amber-500 font-mono font-bold px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest flex items-center gap-1">
          <Play className="w-3 h-3 fill-amber-500" /> RECHENPAUSEN-ANZEIGE
        </span>
        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
          <Volume2 className="w-3.5 h-3.5 text-slate-400 animate-pulse" /> Audio: Ein
        </span>
      </div>

      {/* Main Sponsor Display Grid split or stacked */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 w-full z-10 my-4 items-center">
        {/* Left Side: Cinematic AI Video Demo Stream with Veo */}
        <div className="md:col-span-7 w-full">
          <VeoVideoPlayer 
            sponsorName={sponsorName}
            sponsorTagline={sponsorTagline}
            category={category}
            sponsorText={advertisementText}
          />
        </div>

        {/* Right Side: Sponsor Promo Info & Action Button */}
        <div className="md:col-span-5 text-center md:text-left space-y-4">
          <div className="flex justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 text-lg font-bold font-display shadow-lg shadow-amber-500/5 animate-pulse">
              {sponsorName.charAt(0)}
            </div>
          </div>

          <div>
            <h4 className="font-display font-bold text-base text-white tracking-tight">
              {sponsorName}
            </h4>
            <p className="text-xs text-amber-400 font-medium italic mt-0.5">
              » {sponsorTagline} «
            </p>
          </div>

          {/* Dynamic Ad Text */}
          <p className="text-[11px] text-slate-300 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/50 leading-relaxed font-sans shadow-inner">
            {advertisementText}
          </p>

          {/* Clickable Action Button for Sponsor */}
          <div className="flex justify-center md:justify-start">
            <button
              onClick={handleSponsorClickWithTrack}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all duration-300 cursor-pointer ${
                hasClickedSponsor
                  ? "bg-slate-800 text-emerald-400 border border-emerald-500/30"
                  : "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 hover:shadow-lg hover:shadow-amber-500/10"
              }`}
            >
              {hasClickedSponsor ? (
                <>
                  <ThumbsUp className="w-3.5 h-3.5 animate-bounce" /> Angebot geöffnet!
                </>
              ) : (
                <>
                  Mehr erfahren <BadgePercent className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Progress bar & Skip Blocking buttons */}
      <div className="w-full mt-6 space-y-3 z-10">
        <div className="flex justify-between items-center text-[11px] text-slate-400">
          <span>Dein gratis Rechenvorgang wird vorbereitet...</span>
          <span className="font-mono text-amber-500 font-bold">
            Noch {secondsLeft}s
          </span>
        </div>

        {/* The Visual ProgressBar */}
        <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800/80">
          <motion.div 
            className="bg-amber-500 h-full rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${((10 - secondsLeft) / 10) * 100}%` }}
            transition={{ ease: "linear", duration: 1 }}
          />
        </div>

        <div className="flex justify-between items-center gap-2 pt-1">
          <div className="text-[9px] text-slate-500 max-w-[200px]">
            Unterstützt durch die werbebasierte CO₂-neutralisierte AI-Cloud.
          </div>

          <div className="relative">
            <button
              onClick={handleSkipClick}
              disabled={secondsLeft <= 0}
              className={`text-[10px] border px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all duration-300 cursor-pointer ${
                secondsLeft > 5
                  ? "bg-slate-900/40 border-slate-800 text-slate-500 hover:text-rose-400 hover:border-rose-500/30"
                  : "bg-rose-950/40 border-rose-500/40 text-rose-200 hover:bg-rose-900/60 hover:text-white animate-pulse"
              }`}
            >
              <ShieldAlert className={`w-3.5 h-3.5 ${secondsLeft > 5 ? 'text-slate-600' : 'text-rose-500'}`} /> 
              {secondsLeft > 5 
                ? `Skip gesperrt (noch ${secondsLeft - 5}s)`
                : "Skip Ad (-0.5 Wh Strafzoll ⚡)"}
            </button>

            {/* Skip attempts warning absolute bubble */}
            <AnimatePresence>
              {showSkipWarning && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute bottom-full right-0 mb-2 w-64 bg-rose-950 border border-rose-500/30 text-rose-200 text-xs p-2.5 rounded-xl shadow-xl z-20"
                >
                  <div className="font-semibold flex items-center gap-1 text-rose-400 mb-0.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Skip blockiert!
                  </div>
                  <p className="text-[10px] text-rose-300 leading-normal">
                    Das Überspringen von Werbeinhalten in den ersten 5 Sekunden ist nur Abonnenten der werbefreien VIP Platinum Suite (99,99€) gestattet. ({skipAttempts}. Versuch geblockt!)
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
