import React, { useState } from "react";
import { Sponsor, AdStats } from "../types";
import { X, Award, Zap, History, ExternalLink, ThumbsUp, AlertCircle, Download, CheckCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SponsorHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  sponsors: Sponsor[];
  stats: AdStats;
  onSponsorClickInModal: (sponsorName: string) => void;
}

export default function SponsorHistoryModal({
  isOpen,
  onClose,
  sponsors,
  stats,
  onSponsorClickInModal,
}: SponsorHistoryModalProps) {
  const [downloadingCert, setDownloadingCert] = useState(false);
  const [certReady, setCertReady] = useState(false);

  if (!isOpen) return null;

  // Compute stats based on current sponsors list
  // Each view yields 1.8 Wh of computation subventioned
  const totalViews = sponsors.reduce((acc, curr) => acc + curr.views, 0);
  const totalClicks = sponsors.reduce((acc, curr) => acc + curr.clicks, 0);
  const computedWh = totalViews * 1.8;

  // Find the top supported sponsor (most views)
  const topSponsor = [...sponsors].sort((a, b) => b.views - a.views)[0];

  const handleDownloadCertificate = () => {
    setDownloadingCert(true);
    setTimeout(() => {
      setDownloadingCert(false);
      setCertReady(true);
      setTimeout(() => setCertReady(false), 3000);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Banner header */}
        <div className="bg-gradient-to-r from-amber-500/10 to-emerald-500/10 border-b border-slate-800 p-6 flex justify-between items-start">
          <div className="space-y-1">
            <h3 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Offizielles Sponsoring-Zertifikat
            </h3>
            <p className="text-xs text-slate-400">
              Deine Bilanz als werbefinanzierter Power-User des AdAgent v1.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Main big metric card: ENERGY AND IMPACT */}
          <div className="bg-slate-950/60 rounded-2xl border border-slate-800 p-5 grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
            
            {/* Total Energy Wh */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1 font-mono">
                <Zap className="w-3 h-3 text-sky-400 fill-sky-400/20" /> Energie bezahlt
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-sky-400 font-mono">
                  {stats.energyFundedWh.toFixed(1)}
                </span>
                <span className="text-xs text-sky-600 font-mono font-bold">Wh</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Durch Ad-Engagement subventionierte Rechenenergie der GPUs.
              </p>
            </div>

            {/* Simulated Money saved */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1 font-mono">
                <Sparkles className="w-3 h-3 text-emerald-400" /> Wert-Äquivalent
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-emerald-400 font-mono">
                  {stats.totalEurSaved.toFixed(2)}
                </span>
                <span className="text-xs text-emerald-600 font-bold">€</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Deine rein werbebasierte Ersparnis im Vergleich zu herkömmlichen Abos.
              </p>
            </div>

            {/* Ad Views count */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider flex items-center gap-1 font-mono">
                <History className="w-3 h-3 text-amber-500" /> Ausspielungen
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-amber-400 font-mono">
                  {stats.totalAdsWatched}
                </span>
                <span className="text-xs text-amber-600 font-bold font-mono">Ads</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Erfolgreich eingespielte Werbeblöcke in deinen Rechenpausen.
              </p>
            </div>
          </div>

          {/* Active Sponsors Breakdown */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-display font-semibold text-xs tracking-wider text-slate-400 uppercase">
                Verlauf nach Kooperationspartnern ({sponsors.length} aktiv)
              </h4>
              {topSponsor && topSponsor.views > 0 && (
                <span className="text-[9px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded font-bold uppercase font-mono">
                  Top-Sponsor: {topSponsor.name} ({topSponsor.views} Displays)
                </span>
              )}
            </div>

            <div className="space-y-2">
              {sponsors.map((sp) => {
                const isEngaged = sp.views > 0;
                const sponsorWh = sp.views * 1.8;
                return (
                  <div
                    key={sp.id}
                    className={`p-3 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                      isEngaged 
                        ? "bg-slate-950/40 border-slate-800" 
                        : "bg-slate-950/10 border-slate-900 opacity-50"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-slate-200">{sp.name}</span>
                        {sp.isUserCreated && (
                          <span className="text-[8px] bg-emerald-500/15 text-emerald-400 font-mono px-1 rounded-sm">
                            Eigen
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">»{sp.tagline}«</div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Metric columns */}
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 font-mono font-medium">Beigesteuert:</div>
                        <div className="text-xs text-sky-400 font-mono font-bold">{sponsorWh.toFixed(1)} Wh</div>
                      </div>

                      <div className="h-6 w-px bg-slate-800" />

                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 font-mono font-medium">Engagement:</div>
                        <div className="text-xs text-slate-300 font-mono">
                          {sp.views}x <span className="text-slate-500 text-[9px]">Disp</span> / {sp.clicks}x <span className="text-slate-500 text-[9px]">Clk</span>
                        </div>
                      </div>

                      <div className="h-6 w-px bg-slate-800" />

                      {/* Interactive click booster inside Modal */}
                      <button
                        onClick={() => onSponsorClickInModal(sp.name)}
                        className="bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg p-1.5 text-slate-400 hover:text-emerald-400 cursor-pointer transition-colors shrink-0"
                        title="Subvention sponsern (+1 Klick)"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Eco certificate generation call-to-action */}
          <div className="bg-gradient-to-r from-emerald-950/20 to-slate-950/60 p-4 border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex gap-2.5 items-start">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5 border border-emerald-500/20">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-semibold text-xs text-emerald-400 font-display">Offizieller Partner für grüne CPU-Berechnung</h5>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                  Deine angeschaute Werbung deckt 100% der Energie für diese KI. Lade dein werbefinanziertes Nachhaltigkeitszertifikat herunter.
                </p>
              </div>
            </div>

            <button
              onClick={handleDownloadCertificate}
              disabled={downloadingCert || certReady}
              className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                certReady
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
              }`}
            >
              {downloadingCert ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signiere PDF...
                </>
              ) : certReady ? (
                <>
                  <CheckCircle className="w-3.5 h-3.5" />
                  Zertifikat geladen!
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Zertifikat laden (PDF)
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-slate-950/50 p-4 border-t border-slate-800 flex items-center gap-2 text-[10px] text-slate-500 leading-normal">
          <AlertCircle className="w-4 h-4 text-emerald-500 shrink-0" />
          <p>
            Die Berechnungen basieren auf einem Durchschnittswert von 1,8 Wh pro Generierung auf NVIDIA Tensor-Cores und einem Sponsoring-Gebot von 0,24€ pro Werbeblock aus unserer Live-Auktion.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
