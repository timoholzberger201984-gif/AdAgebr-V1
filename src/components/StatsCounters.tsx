import { AdStats } from "../types";
import { Play, Flame, ShieldAlert, Sparkles, TrendingUp, Info, Award, History } from "lucide-react";
import { motion } from "motion/react";

interface StatsProps {
  stats: AdStats;
  onOpenHistoryModal: () => void;
}

export default function StatsCounters({ stats, onOpenHistoryModal }: StatsProps) {
  return (
    <div className="space-y-6" id="stats-panel-root">
      {/* Real-time stats panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl" />
        
        <h3 className="font-display font-semibold text-sm tracking-wider text-slate-400 uppercase mb-4 flex justify-between items-center">
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            AdAgent v1 Live Telemetrie
          </span>
          <button
            onClick={onOpenHistoryModal}
            className="text-[10px] bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-amber-500/20 px-2 py-1 rounded-lg text-slate-400 hover:text-amber-400 font-medium font-mono cursor-pointer transition-all flex items-center gap-1 shrink-0"
          >
            <History className="w-3 h-3 text-amber-500 animate-pulse" /> Verlauf
          </button>
        </h3>

        <div className="grid grid-cols-2 gap-4">
          {/* Cost saved */}
          <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-xl flex flex-col justify-between">
            <span className="text-xs text-slate-500 font-medium h-8">Geld gespart (User)</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-emerald-400 font-mono">
                {stats.totalEurSaved.toFixed(2)}
              </span>
              <span className="text-xs text-emerald-600 font-semibold">€</span>
            </div>
            <span className="text-[10px] text-slate-600 mt-1">@ 0.24€ pro Rechenpause</span>
          </div>

          {/* Ads watched */}
          <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-xl flex flex-col justify-between">
            <span className="text-xs text-slate-500 font-medium h-8 font-sans">Angesehene Ads</span>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-2xl font-bold text-amber-400 font-mono">
                {stats.totalAdsWatched}
              </span>
              <Play className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            </div>
            <span className="text-[10px] text-slate-600 mt-1">100% werbefinanziert</span>
          </div>

          {/* Wh of computed power funded */}
          <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-xl flex flex-col justify-between">
            <span className="text-xs text-slate-500 font-medium h-8">Subventionierte Energie</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-sky-400 font-mono">
                {stats.energyFundedWh.toFixed(1)}
              </span>
              <span className="text-xs text-sky-600 font-semibold">Wh</span>
            </div>
            <span className="text-[10px] text-slate-600 mt-1">~1.8 Wh pro GPU-Berechnung</span>
          </div>

          {/* Blocked skip attempts */}
          <div className="bg-slate-950/60 p-4 border border-slate-800/80 rounded-xl flex flex-col justify-between">
            <span className="text-xs text-slate-500 font-medium h-8">Blocked Skip-Versuche</span>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-2xl font-bold text-rose-500 font-mono">
                {stats.skipAttemptsBlocked}
              </span>
              <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
            </div>
            <span className="text-[10px] text-rose-600 mt-1">Umsatzsicherungs-Schnittstelle</span>
          </div>
        </div>

        {/* Dynamic Energy Bar */}
        <div className="mt-4 pt-3 border-t border-slate-800/50 space-y-3">
          <div>
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Strommix der Auslastung</span>
              <span className="text-amber-500 font-semibold font-mono">100% Sponsoren-Power</span>
            </div>
            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
              <motion.div 
                className="bg-gradient-to-r from-amber-500 to-emerald-500 h-1.5 rounded-full"
                initial={{ width: "30%" }}
                animate={{ width: `${Math.min(30 + stats.totalAdsWatched * 5, 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          <button
            onClick={onOpenHistoryModal}
            className="w-full text-[11px] bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/30 text-amber-300 font-semibold py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            Sponsoring-Verlauf & Zertifikat ansehen
          </button>
        </div>
      </div>

      {/* Funny Price Comparison Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <h3 className="font-display font-semibold text-sm tracking-wider text-slate-400 uppercase mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Kostenvergleich pro Monat
        </h3>

        <div className="space-y-3">
          {/* AdAgent v1 Free */}
          <div className="p-3 bg-gradient-to-r from-emerald-950/40 to-slate-950/40 border border-emerald-500/30 rounded-xl relative">
            <span className="absolute top-2 right-2 text-[10px] text-emerald-400 font-semibold uppercase bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">
              ★ BEST VALUE
            </span>
            <div className="font-semibold text-xs text-emerald-400 font-display">AdAgent v1 (Standard)</div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-[10px] text-slate-400">Geringe Gebühr: 5 Sek. Aufmerksamkeitsspanne</span>
              <span className="font-mono font-bold text-sm text-emerald-400">0,00 €</span>
            </div>
          </div>

          {/* Traditional Premium */}
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl opacity-60">
            <div className="font-semibold text-xs text-slate-300">Konkurrenz 'Premium'</div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-[10px] text-slate-500">Stumpf gebührenpflichtig, Null Humor</span>
              <span className="font-mono text-xs text-slate-300">20,00 €</span>
            </div>
          </div>

          {/* AdAgent VIP Deluxe Gold Platinum Platin */}
          <div className="p-3 bg-slate-950/40 border border-slate-800 rounded-xl opacity-60 relative">
            <div className="font-semibold text-xs text-amber-500 flex items-center gap-1">
              AdAgent VIP Gold
              <span className="text-[8px] bg-amber-500/10 px-1 rounded uppercase">Coming soon</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-[10px] text-slate-500">Überspringen erlaubt + Kaffeeduft-Simulation via USB</span>
              <span className="font-mono text-xs text-amber-500">99,99 €</span>
            </div>
          </div>
        </div>

        <div className="mt-4 text-[10px] text-slate-500 flex gap-2 items-start bg-slate-950/40 p-2 text-slate-400 border border-slate-800 rounded-lg">
          <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <p>
            Durch die Anzeige personalisierter Werbeblöcke profitierst du von der weltbesten Rechenleistung unseres Partners, ohne dein Erspartes anzufassen.
          </p>
        </div>
      </div>
    </div>
  );
}
