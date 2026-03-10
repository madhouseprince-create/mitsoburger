/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { Search, Calendar, Trash2, Share2, Languages, Flame, User, Info, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { analyzeMatches } from './services/gemini';
import { MatchAnalysis } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [query, setQuery] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<'el' | 'en'>('el');
  const [history, setHistory] = useState<MatchAnalysis[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load history from session storage on mount
  useEffect(() => {
    const saved = sessionStorage.getItem('einstein_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history to session storage whenever it changes
  useEffect(() => {
    sessionStorage.setItem('einstein_history', JSON.stringify(history));
  }, [history]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const results = await analyzeMatches(query, date, lang);
      if (results.length === 0) {
        setError(lang === 'el' ? 'Δεν βρέθηκαν αποτελέσματα. Δοκιμάστε ξανά.' : 'No results found. Try again.');
      } else {
        // Add new results to history, avoiding duplicates by ID
        setHistory(prev => {
          const newIds = new Set(results.map(r => r.id));
          const filteredPrev = prev.filter(p => !newIds.has(p.id));
          return [...results, ...filteredPrev];
        });
      }
    } catch (err) {
      setError(lang === 'el' ? 'Σφάλμα κατά την ανάλυση. Ελέγξτε τη σύνδεσή σας.' : 'Error during analysis. Check your connection.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    sessionStorage.removeItem('einstein_history');
  };

  const toggleLang = () => {
    setLang(prev => prev === 'el' ? 'en' : 'el');
  };

  const shareResults = () => {
    const url = new URL(window.location.href);
    // In a real app, we'd save this to a DB and share an ID.
    // For now, we'll just copy the current URL as a placeholder.
    navigator.clipboard.writeText(url.toString());
    alert(lang === 'el' ? 'Ο σύνδεσμος αντιγράφηκε!' : 'Link copied!');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Flame className="text-black fill-black" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">EINSTEIN BET</h1>
              <p className="text-[10px] text-emerald-500 font-mono uppercase tracking-widest">Football Genius AI</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleLang}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <Languages size={18} />
              <span className="uppercase">{lang}</span>
            </button>
            <button 
              onClick={shareResults}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              title="Share Results"
            >
              <Share2 size={18} />
            </button>
            <button 
              onClick={clearHistory}
              className="p-2 hover:bg-red-500/10 text-red-400 rounded-lg transition-colors"
              title="Clear Memory"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Section */}
        <section className="mb-12">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <input 
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'el' ? "Αναζήτηση αγώνων (π.χ. Real Madrid vs Barcelona)..." : "Search matches (e.g. Real Madrid vs Barcelona)..."}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-white/20"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} />
              <input 
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all appearance-none"
              />
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold px-8 py-4 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 min-w-[160px]"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>{lang === 'el' ? 'Ανάλυση...' : 'Analyzing...'}</span>
                </>
              ) : (
                <span>{lang === 'el' ? 'Ανάλυση' : 'Analyze'}</span>
              )}
            </button>
          </form>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400"
            >
              <AlertCircle size={20} />
              <p>{error}</p>
            </motion.div>
          )}
        </section>

        {/* Results Section */}
        <div className="space-y-8">
          <AnimatePresence mode="popLayout">
            {history.map((match) => (
              <AnalysisCard key={match.id} match={match} lang={lang} />
            ))}
          </AnimatePresence>

          {history.length === 0 && !loading && (
            <div className="text-center py-20 opacity-20">
              <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search size={40} />
              </div>
              <p className="text-xl font-medium">
                {lang === 'el' ? 'Ξεκινήστε την αναζήτηση για την απόλυτη ανάλυση' : 'Start searching for the ultimate analysis'}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function AnalysisCard({ match, lang }: { match: MatchAnalysis; lang: 'el' | 'en' }) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
    >
      {/* Header */}
      <div 
        className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-6">
          <div className="text-center min-w-[80px]">
            <p className="text-xs text-white/40 font-mono uppercase mb-1">{match.sport}</p>
            <p className="text-lg font-bold">{match.date}</p>
          </div>
          <div className="h-12 w-px bg-white/10" />
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xl font-bold">{match.homeTeam}</p>
              <p className="text-xs text-emerald-500 font-mono">1: {match.odds.home}</p>
            </div>
            <div className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest">VS</div>
            <div className="text-left">
              <p className="text-xl font-bold">{match.awayTeam}</p>
              <p className="text-xs text-emerald-500 font-mono">2: {match.odds.away}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <ProbabilityBadge label="H" value={match.probabilities.home} />
            {match.probabilities.draw !== undefined && <ProbabilityBadge label="D" value={match.probabilities.draw} />}
            <ProbabilityBadge label="A" value={match.probabilities.away} />
          </div>
          {isExpanded ? <ChevronUp className="text-white/20" /> : <ChevronDown className="text-white/20" />}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/10"
          >
            <div className="p-6 space-y-8">
              {/* Report Summary */}
              <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-2xl">
                <div className="flex items-center gap-2 mb-4 text-emerald-500">
                  <Info size={18} />
                  <h3 className="font-bold uppercase tracking-wider text-sm">{lang === 'el' ? 'ΣΥΝΟΨΗ ΡΕΠΟΡΤΑΖ' : 'REPORT SUMMARY'}</h3>
                </div>
                <p className="text-white/80 leading-relaxed italic">"{match.reportSummary}"</p>
              </div>

              {/* Lineups & Absences */}
              <div className="grid md:grid-cols-2 gap-8">
                <TeamInfo 
                  name={match.homeTeam} 
                  starters={match.expectedStarters.home} 
                  absences={match.absences.home} 
                  lang={lang}
                />
                <TeamInfo 
                  name={match.awayTeam} 
                  starters={match.expectedStarters.away} 
                  absences={match.absences.away} 
                  lang={lang}
                />
              </div>

              {/* Probabilities Description */}
              <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-xs text-white/40 uppercase font-mono mb-2">{lang === 'el' ? 'ΑΝΑΛΥΣΗ ΠΙΘΑΝΟΤΗΤΩΝ (ΤΕΛΕΥΤΑΙΑ 6)' : 'PROBABILITY ANALYSIS (LAST 6)'}</p>
                <p className="text-sm text-white/70">{match.probabilities.description}</p>
              </div>

              {/* Main Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="text-left text-[10px] text-white/40 uppercase tracking-widest border-b border-white/10">
                      <th className="pb-4 font-medium">{lang === 'el' ? 'ΚΑΤΗΓΟΡΙΑ' : 'CATEGORY'}</th>
                      <th className="pb-4 font-medium">{lang === 'el' ? 'ΠΡΟΒΛΕΨΗ' : 'PREDICTION'}</th>
                      <th className="pb-4 font-medium">{lang === 'el' ? 'ΠΙΘΑΝΟΤΗΤΑ' : 'PROBABILITY'}</th>
                      <th className="pb-4 font-medium">{lang === 'el' ? 'ΑΙΤΙΟΛΟΓΗΣΗ' : 'JUSTIFICATION'}</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {match.sport === 'football' ? (
                      <>
                        <TableRow label="xG Over 0.5 HT" data={match.tableData.xgHT} />
                        <TableRow label="xG Over/Under 2.5" data={match.tableData.xgTotal} />
                        <TableRow label="BTTS & NG" data={match.tableData.btts} />
                        <TableRow label="Player Props" data={match.tableData.playerProps} />
                        <tr className="border-b border-white/5">
                          <td className="py-4 font-medium text-white/60">{lang === 'el' ? 'Κόρνερ' : 'Corners'}</td>
                          <td className="py-4" colSpan={3}>{match.tableData.corners}</td>
                        </tr>
                        <tr className="border-b border-white/5">
                          <td className="py-4 font-medium text-white/60">{lang === 'el' ? 'Κάρτες' : 'Cards'}</td>
                          <td className="py-4" colSpan={3}>{match.tableData.booked}</td>
                        </tr>
                        <TableRow label="GOAT Pick 🔥" data={match.tableData.goatPick} highlight />
                      </>
                    ) : (
                      <>
                        {match.basketballProps && (
                          <>
                            <TableRow label="Points" data={match.basketballProps.points} />
                            <TableRow label="Rebounds/Assists" data={match.basketballProps.reboundsAssists} />
                            <TableRow label="Assists" data={match.basketballProps.assists} />
                            <TableRow label="Hottest Pick 🔥" data={match.basketballProps.hottestPick} highlight />
                          </>
                        )}
                      </>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ProbabilityBadge({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center">
      <span className="text-[10px] text-white/40 font-mono">{label}</span>
      <span className={cn(
        "text-sm font-bold",
        value > 50 ? "text-emerald-500" : value > 30 ? "text-yellow-500" : "text-white/60"
      )}>{value}%</span>
    </div>
  );
}

function TeamInfo({ name, starters, absences, lang }: { name: string; starters: string[]; absences: string[]; lang: 'el' | 'en' }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <User size={16} className="text-white/40" />
        <h4 className="font-bold text-sm uppercase tracking-wider">{name}</h4>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-[10px] text-white/40 uppercase font-mono mb-2">{lang === 'el' ? 'ΠΙΘΑΝΗ 11ΑΔΑ' : 'EXPECTED STARTERS'}</p>
          <ul className="text-xs space-y-1 text-white/70">
            {starters.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
        <div>
          <p className="text-[10px] text-red-400/60 uppercase font-mono mb-2">{lang === 'el' ? 'ΑΠΟΥΣΙΕΣ' : 'ABSENCES'}</p>
          <ul className="text-xs space-y-1 text-red-400/80">
            {absences.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

function TableRow({ label, data, highlight }: { label: string; data: { value: string; justification?: string; probability: number }; highlight?: boolean }) {
  return (
    <tr className={cn("border-b border-white/5", highlight && "bg-emerald-500/5")}>
      <td className="py-4 font-medium text-white/60">{label}</td>
      <td className={cn("py-4 font-bold", highlight && "text-emerald-500")}>{data.value}</td>
      <td className="py-4">
        <span className={cn(
          "px-2 py-1 rounded text-[10px] font-bold",
          data.probability > 70 ? "bg-emerald-500/20 text-emerald-400" : "bg-white/10 text-white/60"
        )}>
          {data.probability}%
        </span>
      </td>
      <td className="py-4 text-xs text-white/50 italic">{data.justification}</td>
    </tr>
  );
}
