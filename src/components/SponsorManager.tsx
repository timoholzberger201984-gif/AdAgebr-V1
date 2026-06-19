import React, { useState } from "react";
import { Sponsor } from "../types";
import { Plus, Target, Megaphone, Trash2, Globe, Sparkles, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SponsorManagerProps {
  sponsors: Sponsor[];
  onAddSponsor: (sponsor: Omit<Sponsor, "id" | "clicks" | "views" | "isUserCreated">) => void;
  onDeleteSponsor: (id: string) => void;
}

export default function SponsorManager({ sponsors, onAddSponsor, onDeleteSponsor }: SponsorManagerProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [text, setText] = useState("");
  const [keywords, setKeywords] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !tagline || !text) return;

    onAddSponsor({
      name,
      tagline,
      text,
      keywords: keywords || "allgemein"
    });

    // Reset form
    setName("");
    setTagline("");
    setText("");
    setKeywords("");
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative" id="sponsor-manager-root">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-display font-semibold text-sm tracking-wider text-slate-400 uppercase flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-emerald-400" />
          Werbe-Sponsoren Pool
        </h3>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-300 ${
            showAddForm 
              ? "bg-slate-800 hover:bg-slate-700 text-slate-300" 
              : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
          }`}
        >
          {showAddForm ? "Cancel" : <><Plus className="w-3.5 h-3.5" /> Sponsor hinzufügen</>}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {showAddForm ? (
          <motion.form
            key="add-form"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSubmit}
            className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800 mb-4"
          >
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Eigenen Agent-Sponsor programmieren
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Markenname / Sponsor</label>
              <input
                type="text"
                required
                placeholder="z.B. Timos Holzofen-Pizzeria"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-sans"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Kreativer Slogan</label>
              <input
                type="text"
                required
                placeholder="z.B. Die knusprigste Pizza der Stadt!"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Werbetext (2 informative & witzige Sätze)</label>
              <textarea
                required
                rows={2}
                placeholder="z.B. Keine Lust auf Mikrowelle? Hol dir die knusprigste Pizza vom heißen Schamottstein! Sag 'AdAgent' an der Kasse für 15% Rabatt."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Stichworte (Keywords für Targeting, Komma-getrennt)</label>
              <input
                type="text"
                placeholder="z.B. pizza, hunger, essen, lecker, italienisch, restaurant"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              />
              <span className="text-[9px] text-slate-600">Bei Prompts mit diesen Wörtern reserviert sich der Sponsor den Werbeplatz!</span>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 px-4 rounded-xl text-xs flex justify-center items-center gap-2 cursor-pointer transition-colors mt-2"
            >
              {justAdded ? (
                <>
                  <CheckCircle2 className="w-4 h-4" /> Sponsor erfolgreich aktiviert!
                </>
              ) : (
                <>
                  <Target className="w-4 h-4" /> Sponsor in Rotation einbuchen
                </>
              )}
            </button>
          </motion.form>
        ) : null}
      </AnimatePresence>

      {/* Sponsoren-Liste */}
      <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
        {sponsors.map((sponsor) => (
          <div 
            key={sponsor.id} 
            className={`p-3 rounded-xl border transition-all duration-300 ${
              sponsor.isUserCreated 
                ? "bg-slate-950/70 border-emerald-500/20 shadow-md shadow-emerald-950/20" 
                : "bg-slate-950/30 border-slate-800/80"
            }`}
          >
            <div className="flex justify-between items-start gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-semibold text-xs text-slate-200 truncate">{sponsor.name}</span>
                  {sponsor.isUserCreated ? (
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-mono font-semibold px-1 rounded-sm border border-emerald-500/20 shrink-0">
                      EIGENER SPONSOR
                    </span>
                  ) : (
                    <span className="text-[9px] bg-slate-800 text-slate-400 font-mono font-medium px-1 rounded-sm shrink-0">
                      Standard
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-400 italic font-medium mt-0.5 mt-0.5 truncate">
                  »{sponsor.tagline}«
                </div>
              </div>
              
              {sponsor.isUserCreated && (
                <button
                  onClick={() => onDeleteSponsor(sponsor.id)}
                  className="text-slate-500 hover:text-rose-400 p-1 rounded hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
                  title="Sponsor löschen"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-[10px] text-slate-500 mt-2 line-clamp-2 h-7 overflow-hidden leading-relaxed">
              {sponsor.text}
            </p>

            {/* Keyword tags */}
            <div className="flex items-center gap-1.5 flex-wrap mt-2 overflow-hidden h-4.5">
              <span className="text-[9px] text-slate-600 font-semibold uppercase flex items-center gap-0.5 font-mono shrink-0">
                <Target className="w-2.5 h-2.5" /> Key-Phrases:
              </span>
              {sponsor.keywords.split(",").map((kw, idx) => (
                <span 
                  key={idx} 
                  className="text-[9px] text-slate-400 font-mono bg-slate-900 px-1 py-0.25 rounded border border-slate-800 max-w-[80px] truncate"
                >
                  {kw.trim()}
                </span>
              ))}
            </div>

            {/* Micro telemetrie metrics */}
            <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-900 text-[9px] text-slate-500 font-mono">
              <span className="flex items-center gap-1">
                Einblendungen: <span className="text-slate-300 font-semibold">{sponsor.views}</span>
              </span>
              <span className="flex items-center gap-1">
                Sponsor-Web-Klicks: <span className="text-emerald-400 font-semibold">{sponsor.clicks}</span>
              </span>
              <span className="text-slate-600">
                CTR: {sponsor.views > 0 ? ((sponsor.clicks / sponsor.views) * 100).toFixed(1) : "0.0"}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
