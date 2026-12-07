import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  Moon,
  Feather,
  Compass,
  BookOpen,
  Heart,
  Eye,
  Lock,
  Globe,
  Shuffle,
  Download,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  Music,
  Check
} from 'lucide-react';
import { CRYSTALS, CRYSTAL_MAP } from './data/crystals';
import { ORACLE_DECKS, ORACLE_CARDS } from './data/oracleDecks';
import { WELSH_THREADS, SOMATIC_RITUALS, COMMUNITY_ETHOS } from './data/loreContent';
import { useCommunityStars } from './hooks/useCommunityStars';

const CHAMBERS = [
  { id: 'threshold', label: 'Threshold', icon: Moon },
  { id: 'oracle', label: 'Oracle', icon: Sparkles },
  { id: 'inkwell', label: 'Inkwell', icon: Feather },
  { id: 'constellation', label: 'Sky', icon: Compass },
  { id: 'lore', label: 'Hearth', icon: BookOpen }
];

const ORIENTATIONS = ['Welcoming', 'Releasing', 'Growing', 'Witnessing'];
const ELEMENTS = ['Water', 'Light', 'Earth', 'Shadow', 'Awen'];

function getTimeContext() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      greeting: 'Soft Dawn over the Ridge',
      subtext: 'Before the world asks for your voice, let your breath return to your own bones.',
      suggestedDeck: 'healing-waters'
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      greeting: 'Quiet Meridian',
      subtext: 'Step out of the current for a single breath. The water is still whenever you choose to pause.',
      suggestedDeck: 'work-your-light'
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      greeting: 'Twilight Gathering',
      subtext: 'Draw the cloak around your shoulders. What you carried today does not need to follow you into night.',
      suggestedDeck: 'mythic-tarot'
    };
  }
  return {
    greeting: 'The Deep Watch',
    subtext: 'The house is quiet and the stars are awake. Lay your honest words into the dark.',
    suggestedDeck: 'davinci-enigma'
  };
}

// ============================================================================
// INTERACTIVE 4-4-6 SOMATIC BREATHING ORB
// ============================================================================
function BreathingOrb({ crystal }) {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState('Rest');
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active) {
      setPhase('Rest');
      setCount(0);
      return;
    }

    const cycle = [
      { name: 'Inhale softly', seconds: 4 },
      { name: 'Hold the cloak', seconds: 4 },
      { name: 'Exhale & soften', seconds: 6 }
    ];

    let stepIdx = 0;
    let secLeft = cycle[0].seconds;
    setPhase(cycle[0].name);
    setCount(secLeft);

    const timer = setInterval(() => {
      secLeft -= 1;
      if (secLeft <= 0) {
        stepIdx = (stepIdx + 1) % cycle.length;
        secLeft = cycle[stepIdx].seconds;
      }
      setPhase(cycle[stepIdx].name);
      setCount(secLeft);
    }, 1000);

    return () => clearInterval(timer);
  }, [active]);

  const scaleClass =
    !active
      ? 'scale-95 opacity-80'
      : phase.startsWith('Inhale')
      ? 'scale-110 opacity-100'
      : phase.startsWith('Hold')
      ? 'scale-110 opacity-95'
      : 'scale-90 opacity-75';

  return (
    <div className="flex flex-col items-center justify-center py-6">
      <button
        type="button"
        onClick={() => setActive((v) => !v)}
        aria-label="Toggle 4-4-6 Wrap the Cloak breathing ritual"
        className="relative flex h-44 w-44 items-center justify-center rounded-full focus:outline-none"
      >
        <span
          className={`absolute inset-0 rounded-full transition-all duration-[3500ms] ease-in-out ${scaleClass}`}
          style={{
            background: `radial-gradient(circle, ${crystal.glow} 0%, transparent 72%)`,
            boxShadow: `0 0 55px ${crystal.glow}`
          }}
        />
        <span
          className={`relative flex h-32 w-32 flex-col items-center justify-center rounded-full border transition-all duration-[3500ms] ease-in-out ${scaleClass}`}
          style={{
            borderColor: crystal.border,
            background: 'rgba(11, 15, 28, 0.72)'
          }}
        >
          <span className="font-serif text-lg tracking-wide text-slate-100">
            {active ? phase : 'Wrap the Cloak'}
          </span>
          <span className="mt-1 text-xs tracking-widest uppercase text-slate-400">
            {active ? `${count}s · tap to pause` : '4 · 4 · 6 breath'}
          </span>
        </span>
      </button>
    </div>
  );
}

// ============================================================================
// INTERACTIVE LIVING CONSTELLATION CANVAS
// ============================================================================
function LivingConstellationCanvas({ stars, selectedStarId, onSelectStar, activeCrystal, ripples }) {
  const canvasRef = useRef(null);
  const starsRef = useRef(stars);
  const ripplesRef = useRef(ripples);
  const selectedRef = useRef(selectedStarId);

  useEffect(() => {
    starsRef.current = stars;
  }, [stars]);

  useEffect(() => {
    ripplesRef.current = ripples;
  }, [ripples]);

  useEffect(() => {
    selectedRef.current = selectedStarId;
  }, [selectedStarId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    // Background static dust
    const dust = Array.from({ length: 75 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 0.6 + (i % 3) * 0.45,
      phase: i * 0.7
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (time) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const t = time * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Ambient background stardust
      dust.forEach((d) => {
        const alpha = 0.16 + 0.24 * Math.sin(t * 0.9 + d.phase);
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 238, 255, ${alpha})`;
        ctx.fill();
      });

      const currentStars = starsRef.current;
      const positioned = currentStars.map((s, idx) => {
        const driftX = Math.sin(t * 0.35 + idx * 1.3) * 4;
        const driftY = Math.cos(t * 0.28 + idx * 1.7) * 4;
        return {
          ...s,
          cx: (s.pos_x ?? 0.5) * w + driftX,
          cy: (s.pos_y ?? 0.5) * h + driftY
        };
      });

      // Subtle constellation filaments between nearby stars
      ctx.lineWidth = 0.75;
      for (let i = 0; i < positioned.length; i++) {
        for (let j = i + 1; j < positioned.length; j++) {
          const dx = positioned[i].cx - positioned[j].cx;
          const dy = positioned[i].cy - positioned[j].cy;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const opacity = (1 - dist / 155) * 0.16;
            ctx.beginPath();
            ctx.moveTo(positioned[i].cx, positioned[i].cy);
            ctx.lineTo(positioned[j].cx, positioned[j].cy);
            ctx.strokeStyle = `rgba(186, 214, 248, ${opacity})`;
            ctx.stroke();
          }
        }
      }

      // Golden warmth ripples
      const now = Date.now();
      ripplesRef.current.forEach((rip) => {
        const age = (now - rip.createdAt) / 1400;
        if (age >= 0 && age <= 1) {
          const radius = 10 + age * 68;
          ctx.beginPath();
          ctx.arc(rip.x * w, rip.y * h, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(252, 211, 77, ${(1 - age) * 0.75})`;
          ctx.lineWidth = 2 * (1 - age) + 0.5;
          ctx.stroke();
        }
      });

      // Draw each intention star
      positioned.forEach((s, idx) => {
        const crystalInfo = CRYSTAL_MAP[s.crystal] || activeCrystal;
        const isSelected = s.id === selectedRef.current;
        const pulse = 0.88 + 0.16 * Math.sin(t * 1.8 + idx);
        const baseR = Math.min(8.5, 4.2 + Math.sqrt(s.warmth_count || 1) * 0.65);

        // Outer halo
        const haloR = (isSelected ? baseR * 4.2 : baseR * 2.8) * pulse;
        const grad = ctx.createRadialGradient(s.cx, s.cy, 0, s.cx, s.cy, haloR);
        grad.addColorStop(0, crystalInfo.glow);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, haloR, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Selection ring
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(s.cx, s.cy, baseR + 6, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(252, 232, 178, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Core star
        ctx.beginPath();
        ctx.arc(s.cx, s.cy, baseR * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [activeCrystal]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let closest = null;
    let minDist = 34;

    stars.forEach((s) => {
      const sx = (s.pos_x ?? 0.5) * rect.width;
      const sy = (s.pos_y ?? 0.5) * rect.height;
      const d = Math.hypot(clickX - sx, clickY - sy);
      if (d < minDist) {
        minDist = d;
        closest = s;
      }
    });

    if (closest) {
      onSelectStar(closest);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasClick}
      className="h-[420px] w-full cursor-pointer rounded-2xl border border-white/10 bg-[#070b15]/80 sm:h-[470px]"
    />
  );
}

// ============================================================================
// MAIN SANCTUARY APPLICATION
// ============================================================================
export default function App() {
  const [chamber, setChamber] = useState('threshold');
  const [crystalId, setCrystalId] = useState(() => {
    return localStorage.getItem('mythic_cloak_crystal') || 'blue-calcite';
  });

  // PWA Install Prompt state
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstalledToast, setShowInstalledToast] = useState(false);

  // Oracle state
  const [selectedDeck, setSelectedDeck] = useState('all');
  const [drawnCard, setDrawnCard] = useState(null);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Inkwell state
  const [carriedCard, setCarriedCard] = useState(null);
  const [intentionText, setIntentionText] = useState('');
  const [orientation, setOrientation] = useState('Welcoming');
  const [element, setElement] = useState('Water');
  const [authorSignoff, setAuthorSignoff] = useState(() => {
    return localStorage.getItem('mythic_cloak_signoff') || '';
  });
  const [isShared, setIsShared] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [showThreadsDrawer, setShowThreadsDrawer] = useState(false);

  // Constellation state
  const [filterOrientation, setFilterOrientation] = useState('All');
  const [filterCrystal, setFilterCrystal] = useState('all');
  const [selectedStar, setSelectedStar] = useState(null);
  const [ripples, setRipples] = useState([]);

  // Lore state
  const [openRitual, setOpenRitual] = useState('cloak-drop');

  const {
    stars,
    privateThreads,
    witnessedIds,
    loading,
    connectionMode,
    addIntention,
    witnessStar,
    deletePrivateThread
  } = useCommunityStars();

  const activeCrystal = CRYSTAL_MAP[crystalId] || CRYSTALS[0];
  const timeCtx = useMemo(() => getTimeContext(), []);

  useEffect(() => {
    localStorage.setItem('mythic_cloak_crystal', crystalId);
  }, [crystalId]);

  useEffect(() => {
    localStorage.setItem('mythic_cloak_signoff', authorSignoff);
  }, [authorSignoff]);

  // Listen for PWA installability
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstalledToast(true);
      setTimeout(() => setShowInstalledToast(false), 3500);
    }
    setDeferredPrompt(null);
  };

  // Oracle Draw
  const handleDrawOracle = () => {
    const pool =
      selectedDeck === 'all'
        ? ORACLE_CARDS
        : ORACLE_CARDS.filter((c) => c.deckId === selectedDeck);
    const nextCard = pool[Math.floor(Math.random() * pool.length)];
    setCardFlipped(false);
    setTimeout(() => {
      setDrawnCard(nextCard);
      setCardFlipped(true);
    }, 180);
  };

  const handleCarryToInkwell = (card) => {
    setCarriedCard(card);
    setElement(card.element || 'Awen');
    if (card.suggestedCrystal) setCrystalId(card.suggestedCrystal);
    setChamber('inkwell');
  };

  // Inkwell Submit
  const handleWeaveIntention = async (e) => {
    e.preventDefault();
    if (intentionText.trim().length < 3 || saving) return;
    setSaving(true);

    const res = await addIntention({
      text: intentionText,
      orientation,
      element,
      crystal: crystalId,
      oracleCard: carriedCard?.title || null,
      authorSignoff,
      isShared
    });

    setSaving(false);

    if (res.ok) {
      setIntentionText('');
      setSaveNotice(
        isShared
          ? 'Your star has been woven into the Living Constellation.'
          : 'Saved quietly to your personal Woven Threads.'
      );
      if (isShared && res.star) {
        setSelectedStar(res.star);
      }
      setTimeout(() => setSaveNotice(''), 4200);
    }
  };

  // Filtered constellation stars
  const filteredStars = useMemo(() => {
    return stars.filter((s) => {
      if (filterOrientation !== 'All' && s.orientation !== filterOrientation) return false;
      if (filterCrystal !== 'all' && s.crystal !== filterCrystal) return false;
      return true;
    });
  }, [stars, filterOrientation, filterCrystal]);

  // Keep selectedStar synced with live warmth updates
  useEffect(() => {
    if (!selectedStar) return;
    const fresh = stars.find((s) => s.id === selectedStar.id);
    if (fresh) setSelectedStar(fresh);
  }, [stars, selectedStar]);

  const handleWitness = async (star) => {
    const sent = await witnessStar(star.id);
    if (sent) {
      setRipples((prev) => [
        ...prev.slice(-6),
        { id: Date.now(), x: star.pos_x ?? 0.5, y: star.pos_y ?? 0.5, createdAt: Date.now() }
      ]);
    }
  };

  return (
    <div
      className="min-h-screen w-full transition-all duration-1000 ease-out pb-24 sm:pb-12"
      style={{ background: activeCrystal.bgGradient }}
    >
      {/* Top Sanctuary Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080c17]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={() => setChamber('threshold')}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/favicon.svg"
              alt="Awen Moon"
              className="h-8 w-8 rounded-full border border-white/15"
            />
            <div>
              <h1 className="font-serif text-lg leading-none tracking-wide text-slate-100 sm:text-xl">
                The Mythic Cloak
              </h1>
              <p className="text-[10px] tracking-[0.22em] uppercase text-slate-400">
                An Awen Moon Sanctuary
              </p>
            </div>
          </button>

          {/* Desktop Chamber Navigation */}
          <nav className="hidden items-center gap-1 sm:flex">
            {CHAMBERS.map(({ id, label, icon: Icon }) => {
              const active = chamber === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setChamber(id)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs tracking-wide transition-all ${
                    active
                      ? 'bg-white/12 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Install PWA Button (appears on supported browsers when not yet installed) */}
          <div className="flex items-center gap-2">
            {deferredPrompt && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="flex items-center gap-1.5 rounded-full border border-amber-200/30 bg-amber-200/10 px-3 py-1.5 text-xs text-amber-100 transition hover:bg-amber-200/20"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}
          </div>
        </div>

        {/* Crystal Resonance Bar */}
        <div className="border-t border-white/5 bg-black/20">
          <div className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto px-4 py-2 no-scrollbar">
            <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-slate-400">
              Stone:
            </span>
            {CRYSTALS.map((c) => {
              const isSelected = c.id === crystalId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCrystalId(c.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition ${
                    isSelected
                      ? 'border-white/30 bg-white/12 text-white'
                      : 'border-white/10 bg-transparent text-slate-400 hover:border-white/20 hover:text-slate-200'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: c.hex, boxShadow: `0 0 8px ${c.hex}` }}
                  />
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {showInstalledToast && (
        <div className="fixed right-4 top-28 z-50 rounded-xl border border-emerald-300/30 bg-emerald-950/90 px-4 py-2.5 text-xs text-emerald-100 shadow-xl backdrop-blur">
          The Mythic Cloak is now resting on your home screen.
        </div>
      )}

      {/* Main Content Container */}
      <main className="mx-auto max-w-4xl px-4 pt-7 sm:pt-10">
        {/* ================================================================ */}
        {/* CHAMBER 1: THE THRESHOLD                                         */}
        {/* ================================================================ */}
        {chamber === 'threshold' && (
          <section className="space-y-8">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.26em] text-slate-400">
                {activeCrystal.name} · {activeCrystal.essence}
              </p>
              <h2 className="mt-3 font-serif text-4xl font-normal tracking-wide text-slate-50 sm:text-5xl">
                {timeCtx.greeting}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {timeCtx.subtext}
              </p>
            </div>

            <BreathingOrb crystal={activeCrystal} />

            {/* Portal Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedDeck(timeCtx.suggestedDeck);
                  setChamber('oracle');
                }}
                className="sanctuary-card group rounded-2xl border border-white/10 p-6 text-left transition hover:border-white/25"
              >
                <div className="flex items-center justify-between">
                  <Sparkles className={`h-5 w-5 ${activeCrystal.textClass}`} />
                  <span className="text-[11px] uppercase tracking-widest text-slate-400">
                    16 Cards · 4 Decks
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-2xl text-slate-100">
                  The Oracle Chamber
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Draw from Healing Waters, Work Your Light, The New Mythic Tarot, or The Da Vinci Enigma and carry the prompt into your writing.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setChamber('inkwell')}
                className="sanctuary-card group rounded-2xl border border-white/10 p-6 text-left transition hover:border-white/25"
              >
                <div className="flex items-center justify-between">
                  <Feather className={`h-5 w-5 ${activeCrystal.textClass}`} />
                  <span className="text-[11px] uppercase tracking-widest text-slate-400">
                    Private or Shared
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-2xl text-slate-100">
                  The Awen Inkwell
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Write what you are welcoming, laying down, or witnessing—kept private on your device or woven into the community sky.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setChamber('constellation')}
                className="sanctuary-card group rounded-2xl border border-white/10 p-6 text-left transition hover:border-white/25"
              >
                <div className="flex items-center justify-between">
                  <Compass className={`h-5 w-5 ${activeCrystal.textClass}`} />
                  <span className="text-[11px] uppercase tracking-widest text-slate-400">
                    {stars.length} Glowing Stars
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-2xl text-slate-100">
                  The Living Constellation
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Step beneath the shared sky. Tap any star to read a fellow seeker’s thread and send a silent ripple of warmth.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setChamber('lore')}
                className="sanctuary-card group rounded-2xl border border-white/10 p-6 text-left transition hover:border-white/25"
              >
                <div className="flex items-center justify-between">
                  <BookOpen className={`h-5 w-5 ${activeCrystal.textClass}`} />
                  <span className="text-[11px] uppercase tracking-widest text-slate-400">
                    Welsh Lore & Somatic Care
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-2xl text-slate-100">
                  The Lore & Hearth
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  Explore the lineage of Awen, Llyn y Fan Fach, and the Physicians of Myddfai alongside gentle grounding rituals.
                </p>
              </button>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* CHAMBER 2: THE ORACLE CHAMBER                                    */}
        {/* ================================================================ */}
        {chamber === 'oracle' && (
          <section className="space-y-6">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Intuitive Mirror
              </p>
              <h2 className="mt-2 font-serif text-3xl text-slate-50 sm:text-4xl">
                The Oracle Chamber
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Choose a deck—or let all four speak—and draw a card when your breath settles.
              </p>
            </div>

            {/* Deck Selector */}
            <div className="flex flex-wrap justify-center gap-2">
              {ORACLE_DECKS.map((deck) => (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => setSelectedDeck(deck.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                    selectedDeck === deck.id
                      ? 'border-white/35 bg-white/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                  }`}
                >
                  {deck.name}
                </button>
              ))}
            </div>

            {/* Draw Action */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleDrawOracle}
                className="flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-medium text-white shadow-lg transition hover:scale-[1.02]"
                style={{
                  borderColor: activeCrystal.border,
                  backgroundColor: activeCrystal.badgeBg,
                  boxShadow: `0 0 28px ${activeCrystal.glow}`
                }}
              >
                <Shuffle className="h-4 w-4" />
                {drawnCard ? 'Draw Another Card' : 'Draw from the Still Waters'}
              </button>
            </div>

            {/* 3D Flip Card Stage */}
            <div className="mx-auto max-w-xl perspective-1000">
              <div
                className={`relative min-h-[380px] w-full transition-transform duration-700 transform-style-3d ${
                  cardFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Back */}
                <div
                  onClick={handleDrawOracle}
                  className="sanctuary-card backface-hidden absolute inset-0 flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-white/15 p-8 text-center"
                >
                  <div
                    className="flex h-20 w-20 items-center justify-center rounded-full border"
                    style={{ borderColor: activeCrystal.border, background: activeCrystal.badgeBg }}
                  >
                    <Moon className={`h-8 w-8 ${activeCrystal.textClass}`} />
                  </div>
                  <p className="mt-5 font-serif text-2xl text-slate-100">
                    Tap to Turn a Card
                  </p>
                  <p className="mt-2 max-w-xs text-xs text-slate-400">
                    Let your shoulders drop before you draw. Notice what lands in your body first.
                  </p>
                </div>

                {/* Card Front */}
                <div className="sanctuary-card backface-hidden rotate-y-180 rounded-3xl border border-white/20 p-6 sm:p-8">
                  {drawnCard && (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                        <div>
                          <span className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
                            {drawnCard.deckName}
                          </span>
                          <h3 className="mt-1 font-serif text-3xl text-slate-50">
                            {drawnCard.title}
                          </h3>
                        </div>
                        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-200">
                          {drawnCard.element}
                        </span>
                      </div>

                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                          The Resonance
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                          {drawnCard.resonance}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                          Somatic Anchor
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                          {drawnCard.somaticAnchor}
                        </p>
                      </div>

                      <div>
                        <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                          Writing Prompt
                        </p>
                        <p className="mt-1 font-serif text-xl italic text-slate-100">
                          “{drawnCard.prompt}”
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Music className="h-3.5 w-3.5 shrink-0" />
                        <span>Soundscape cue: {drawnCard.soundscape}</span>
                      </div>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => handleCarryToInkwell(drawnCard)}
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/12 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/20"
                        >
                          <Feather className="h-4 w-4" />
                          Carry this Card into the Inkwell
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* CHAMBER 3: THE INKWELL                                           */}
        {/* ================================================================ */}
        {chamber === 'inkwell' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Somatic Writing Hearth
                </p>
                <h2 className="mt-1 font-serif text-3xl text-slate-50 sm:text-4xl">
                  The Awen Inkwell
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowThreadsDrawer(true)}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-slate-200 transition hover:bg-white/10"
              >
                <BookOpen className="h-3.5 w-3.5" />
                My Woven Threads ({privateThreads.length})
              </button>
            </div>

            {carriedCard && (
              <div className="sanctuary-card flex items-start justify-between gap-4 rounded-2xl border border-white/15 p-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Carried from {carriedCard.deckName} · {carriedCard.title}
                  </p>
                  <p className="mt-1 font-serif text-lg italic text-slate-100">
                    “{carriedCard.prompt}”
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCarriedCard(null)}
                  className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Clear carried card"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <form
              onSubmit={handleWeaveIntention}
              className="sanctuary-card space-y-5 rounded-3xl border border-white/15 p-5 sm:p-7"
            >
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-slate-400">
                  Your Honest Sentence
                </label>
                <textarea
                  rows={5}
                  maxLength={500}
                  value={intentionText}
                  onChange={(e) => setIntentionText(e.target.value)}
                  placeholder="Write what you are welcoming, laying down, or quietly witnessing today..."
                  className="mt-2 w-full resize-none rounded-2xl border border-white/10 bg-[#070b15]/70 p-4 font-serif text-xl leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                  <span>There is no right way to write an intention.</span>
                  <span>{intentionText.length} / 500</span>
                </div>
              </div>

              {/* Orientation & Element Pills */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Orientation
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ORIENTATIONS.map((o) => (
                      <button
                        key={o}
                        type="button"
                        onClick={() => setOrientation(o)}
                        className={`rounded-full border px-3 py-1 text-xs transition ${
                          orientation === o
                            ? 'border-white/35 bg-white/15 text-white'
                            : 'border-white/10 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Element
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ELEMENTS.map((el) => (
                      <button
                        key={el}
                        type="button"
                        onClick={() => setElement(el)}
                        className={`rounded-full border px-3 py-1 text-xs transition ${
                          element === el
                            ? 'border-white/35 bg-white/15 text-white'
                            : 'border-white/10 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {el}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sign-off & Privacy Toggle */}
              <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Optional Sign-Off
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={authorSignoff}
                    onChange={(e) => setAuthorSignoff(e.target.value)}
                    placeholder="e.g. Jessy-Lee, or leave blank"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#070b15]/70 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    Where Should This Rest?
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsShared(true)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs transition ${
                        isShared
                          ? 'border-white/35 bg-white/15 text-white'
                          : 'border-white/10 text-slate-400'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5" />
                      Community Sky
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsShared(false)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs transition ${
                        !isShared
                          ? 'border-white/35 bg-white/15 text-white'
                          : 'border-white/10 text-slate-400'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Private Only
                    </button>
                  </div>
                </div>
              </div>

              {saveNotice && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-300/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-100">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{saveNotice}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs text-slate-400">
                  {isShared
                    ? 'A copy also stays in your personal Woven Threads.'
                    : 'Private entries never leave your device.'}
                </p>
                <button
                  type="submit"
                  disabled={intentionText.trim().length < 3 || saving}
                  className="rounded-full border px-6 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    borderColor: activeCrystal.border,
                    backgroundColor: activeCrystal.badgeBg
                  }}
                >
                  {saving
                    ? 'Weaving...'
                    : isShared
                    ? 'Release into the Sky'
                    : 'Save Privately'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ================================================================ */}
        {/* CHAMBER 4: THE LIVING CONSTELLATION                              */}
        {/* ================================================================ */}
        {chamber === 'constellation' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Shared Sky · {filteredStars.length} Stars Visible
                </p>
                <h2 className="mt-1 font-serif text-3xl text-slate-50 sm:text-4xl">
                  The Living Constellation
                </h2>
              </div>

              {/* Live Supabase Connection Badge */}
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">
                <span
                  className={`h-2 w-2 rounded-full ${
                    connectionMode === 'live'
                      ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                      : 'bg-amber-300'
                  }`}
                />
                {connectionMode === 'live'
                  ? 'Live Community Sky (Realtime)'
                  : 'Local Sanctuary Mode'}
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {['All', ...ORIENTATIONS].map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setFilterOrientation(o)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    filterOrientation === o
                      ? 'border-white/35 bg-white/15 text-white'
                      : 'border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {o}
                </button>
              ))}
              <select
                value={filterCrystal}
                onChange={(e) => setFilterCrystal(e.target.value)}
                aria-label="Filter stars by crystal"
                className="ml-auto rounded-full border border-white/15 bg-[#0b1120] px-3 py-1 text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">All Stones</option>
                {CRYSTALS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Interactive Canvas */}
            <div className="relative">
              <LivingConstellationCanvas
                stars={filteredStars}
                selectedStarId={selectedStar?.id}
                onSelectStar={setSelectedStar}
                activeCrystal={activeCrystal}
                ripples={ripples}
              />
              {loading && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs tracking-widest uppercase text-slate-400">
                  Gathering stars...
                </div>
              )}
              {!selectedStar && !loading && (
                <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-[#0b0f1c]/80 px-4 py-1.5 text-xs text-slate-300 backdrop-blur">
                  Tap any glowing star to witness its words
                </div>
              )}
            </div>

            {/* Selected Star Detail Card */}
            {selectedStar && (
              <div className="sanctuary-card rounded-3xl border border-white/15 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-slate-200">
                      {selectedStar.orientation}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-slate-200">
                      {selectedStar.element}
                    </span>
                    {selectedStar.oracle_card && (
                      <span className="italic text-slate-300">
                        · {selectedStar.oracle_card}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStar(null)}
                    className="rounded-full p-1 hover:bg-white/10"
                    aria-label="Close star card"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <blockquote className="mt-4 font-serif text-2xl leading-relaxed text-slate-50 sm:text-3xl">
                  “{selectedStar.text}”
                </blockquote>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <span className="text-xs text-slate-400">
                    — {selectedStar.author_signoff || 'A Quiet Seeker'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleWitness(selectedStar)}
                    disabled={witnessedIds.includes(selectedStar.id)}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${
                      witnessedIds.includes(selectedStar.id)
                        ? 'border-amber-200/30 bg-amber-200/15 text-amber-100'
                        : 'border-white/20 bg-white/10 text-white hover:border-amber-200/40 hover:bg-amber-200/15'
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5" />
                    {witnessedIds.includes(selectedStar.id)
                      ? `Warmth Sent (${selectedStar.warmth_count})`
                      : `Witness & Send Warmth (${selectedStar.warmth_count})`}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ================================================================ */}
        {/* CHAMBER 5: THE LORE & HEARTH                                     */}
        {/* ================================================================ */}
        {chamber === 'lore' && (
          <section className="space-y-8">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                The Mythic Cloak Framework
              </p>
              <h2 className="mt-2 font-serif text-3xl text-slate-50 sm:text-4xl">
                The Lore & Hearth
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
                Rooted in Welsh healing folklore and grounded somatic practice—a quiet cloak for anyone navigating heavy weather.
              </p>
            </div>

            {/* Three Threads of Welsh Lore */}
            <div className="grid gap-4 sm:grid-cols-3">
              {WELSH_THREADS.map((thread) => (
                <article
                  key={thread.id}
                  className="sanctuary-card rounded-2xl border border-white/10 p-5"
                >
                  <h3 className="font-serif text-xl text-slate-100">{thread.title}</h3>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-slate-400">
                    {thread.subtitle}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {thread.body}
                  </p>
                </article>
              ))}
            </div>

            {/* Guided Somatic Rituals */}
            <div className="space-y-3">
              <h3 className="font-serif text-2xl text-slate-100">
                Guided Somatic Rituals
              </h3>
              {SOMATIC_RITUALS.map((ritual) => {
                const isOpen = openRitual === ritual.id;
                return (
                  <div
                    key={ritual.id}
                    className="sanctuary-card overflow-hidden rounded-2xl border border-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenRitual(isOpen ? null : ritual.id)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left"
                    >
                      <div>
                        <span className="font-serif text-xl text-slate-100">
                          {ritual.title}
                        </span>
                        <span className="ml-3 text-xs text-slate-400">
                          {ritual.duration}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                    {isOpen && (
                      <ol className="space-y-2.5 border-t border-white/10 px-5 py-4 text-sm text-slate-300">
                        {ritual.steps.map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="font-serif text-base text-slate-400">
                              {i + 1}.
                            </span>
                            <span className="leading-relaxed">{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Community Ethos */}
            <div className="sanctuary-card rounded-3xl border border-white/15 p-6 sm:p-8">
              <h3 className="font-serif text-2xl text-slate-100">
                Sanctuary Ethos
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                {COMMUNITY_ETHOS.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Eye className={`mt-1 h-3.5 w-3.5 shrink-0 ${activeCrystal.textClass}`} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-white/10 pt-4 font-serif text-lg italic text-slate-300">
                Held with warmth &amp; Awen — Jessy-Lee ✨
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Personal Woven Threads Drawer */}
      {showThreadsDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0b101e] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-serif text-2xl text-slate-100">
                  My Woven Threads
                </h3>
                <p className="text-xs text-slate-400">
                  Stored privately on this device
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowThreadsDrawer(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
              {privateThreads.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-500">
                  Your woven threads will rest here once you write your first reflection.
                </p>
              ) : (
                privateThreads.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {t.orientation} · {t.element} ·{' '}
                        {t.isShared ? 'Shared' : 'Private'}
                      </span>
                      <button
                        type="button"
                        onClick={() => deletePrivateThread(t.id)}
                        className="text-slate-500 hover:text-rose-300"
                        aria-label="Delete thread"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 font-serif text-lg leading-relaxed text-slate-100">
                      “{t.text}”
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/10 bg-[#080c17]/90 backdrop-blur-xl sm:hidden">
        <div className="grid grid-cols-5 px-2 py-2">
          {CHAMBERS.map(({ id, label, icon: Icon }) => {
            const active = chamber === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setChamber(id)}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] transition ${
                  active ? 'text-white' : 'text-slate-400'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? activeCrystal.textClass : ''}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
