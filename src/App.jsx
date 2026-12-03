import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Trophy,
  Shield,
  Calendar,
  Plus,
  TrendingUp,
  User,
  Edit3,
  Check,
  X,
  Trash2,
  Star,
  Target,
  Sparkles,
  RotateCcw,
  Eye,
  EyeOff,
  Play,
  Camera,
  ChevronRight,
  Coins,
  PiggyBank,
  Gift,
  Flag,
  Lock,
  Unlock,
  Cloud,
  CloudOff,
  Copy
} from 'lucide-react';

// Barème des primes (€)
const REWARD_RATES = {
  goalRight: 5,
  goalLeft: 7,
  assist: 3
};

// Conversion numérique sécurisée pour éviter NaN et respecter le plafond de 40 buts
const safeInt = (value, fallback = 0, max = 40) => {
  const parsed = parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(0, parsed));
};

// Formatage de date sécurisé sans décalage de fuseau horaire
const formatSafeDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return 'Date inconnue';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const localDate = new Date(year, month, day);
    if (!Number.isNaN(localDate.getTime())) {
      return localDate.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short'
      });
    }
  }
  const fallbackDate = new Date(dateStr);
  return Number.isNaN(fallbackDate.getTime())
    ? dateStr
    : fallbackDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

const calculateMatchEarnings = (goalsRight = 0, goalsLeft = 0, assists = 0) => {
  return (
    safeInt(goalsRight) * REWARD_RATES.goalRight +
    safeInt(goalsLeft) * REWARD_RATES.goalLeft +
    safeInt(assists) * REWARD_RATES.assist
  );
};

// Extraction d'un timestamp numérique depuis l'id du match pour départager 2 matchs du même jour
const getMatchOrderValue = (match) => {
  if (!match || !match.id) return 0;
  const parts = String(match.id).split('_');
  const num = Number(parts[parts.length - 1]);
  return Number.isFinite(num) ? num : 0;
};

// Date du jour au format YYYY-MM-DD selon l'heure locale du téléphone
const getTodayLocalISO = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Parsing sécurisé des dates YYYY-MM-DD (compatible Safari iOS / Android)
const parseLocalDateTimestamp = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return 0;
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!Number.isNaN(dt.getTime())) return dt.getTime();
  }
  const fallback = new Date(dateStr).getTime();
  return Number.isFinite(fallback) ? fallback : 0;
};

// Clé de sauvegarde locale de secours (mode hors-ligne sur le terrain)
const LOCAL_STORAGE_KEY = 'yassine_kvk_u9_backup_v2_zero';

// --- COMPOSANT DRAPEAU DU MAROC ---
const MoroccoFlag = ({ className = 'w-8 h-[21px]' }) => (
  <svg viewBox="0 0 900 600" className={className} aria-label="Drapeau du Maroc">
    <rect width="900" height="600" fill="#c1272d" />
    <path
      d="M450 191.5L476.6 273.4H562.7L493.1 324L519.7 405.9L450 355.3L380.3 405.9L406.9 324L337.3 273.4H423.4L450 191.5Z"
      fill="none"
      stroke="#006233"
      strokeWidth="22"
      strokeLinejoin="miter"
    />
  </svg>
);

// --- COMPOSANT LOGO OFFICIEL KV KORTRIJK ---
const KvKortrijkLogo = ({ className = 'w-9 h-9' }) => {
  const arcId = 'kvk_arc_title_id';
  return (
    <svg viewBox="0 0 220 220" className={className} aria-label="KV Kortrijk">
      <defs>
        <path id={arcId} d="M 32,115 A 78,78 0 0,0 188,115" />
      </defs>
      {/* Couronne géométrique rouge au sommet */}
      <circle cx="110" cy="14" r="9" fill="#ffffff" stroke="#e10613" strokeWidth="4" />
      <polygon
        points="68,36 80,26 95,26 101,21 119,21 125,26 140,26 152,36 140,52 80,52"
        fill="#ffffff"
        stroke="#e10613"
        strokeWidth="4.5"
        strokeLinejoin="miter"
      />
      <polygon points="84,48 92,33 102,33 96,48" fill="none" stroke="#e10613" strokeWidth="3.5" />
      <polygon points="136,48 128,33 118,33 124,48" fill="none" stroke="#e10613" strokeWidth="3.5" />

      {/* Cercle extérieur rouge */}
      <circle cx="110" cy="118" r="90" fill="#e10613" />
      <circle cx="110" cy="118" r="72" fill="#ffffff" />

      {/* Bouclier blanc avec bordure rouge */}
      <path
        d="M52,55 H168 V126 C168,162 110,185 110,185 C110,185 52,162 52,126 Z"
        fill="#ffffff"
        stroke="#e10613"
        strokeWidth="5"
      />

      {/* Grand chevron rouge central */}
      <path
        d="M54,132 L103,57 H117 L166,132 L152,155 L110,92 L68,155 Z"
        fill="#e10613"
      />

      {/* Lettres K V K */}
      <text x="64" y="92" fill="#e10613" fontSize="30" fontWeight="900" fontFamily="sans-serif">
        K
      </text>
      <text x="135" y="92" fill="#e10613" fontSize="30" fontWeight="900" fontFamily="sans-serif">
        K
      </text>
      <text x="99" y="156" fill="#e10613" fontSize="32" fontWeight="900" fontFamily="sans-serif">
        V
      </text>

      {/* Inscription circulaire blanche */}
      <text fill="#ffffff" fontSize="9.2" fontWeight="800" letterSpacing="1.3" fontFamily="sans-serif">
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          KONINKLIJKE VOETBALCLUB KORTRIJK
        </textPath>
      </text>
    </svg>
  );
};

// --- COMPOSANT PORTRAIT ILLUSTRÉ YASSINE HASSANI (MAILLOT KVK) ---
const YassinePortraitSvg = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 200 200" className={className} aria-label="Portrait Yassine Hassani">
    <defs>
      <linearGradient id="kvkBgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#991b1b" />
        <stop offset="100%" stopColor="#450a0a" />
      </linearGradient>
    </defs>
    {/* Fond rouge studio */}
    <rect width="200" height="200" fill="url(#kvkBgGrad)" />

    {/* Maillot rayé rouge & blanc KV Kortrijk */}
    <path d="M28,200 C32,148 64,134 100,134 C136,134 168,148 172,200 Z" fill="#ffffff" />
    {/* Bandes rouges verticales */}
    <path d="M52,144 L74,138 L74,200 L44,200 Z" fill="#dc2626" />
    <path d="M126,138 L148,144 L156,200 L126,200 Z" fill="#dc2626" />
    {/* Col V blanc */}
    <path d="M78,136 L100,158 L122,136" fill="none" stroke="#e2e8f0" strokeWidth="6" />
    <path d="M84,135 L100,151 L116,135" fill="#d69e72" />
    {/* Petit écusson KVK sur le cœur */}
    <circle cx="136" cy="166" r="11" fill="#ffffff" stroke="#dc2626" strokeWidth="2.5" />
    <path d="M131,170 L136,160 L141,170" fill="none" stroke="#dc2626" strokeWidth="2.5" />

    {/* Cou */}
    <rect x="86" y="110" width="28" height="30" rx="10" fill="#c98e63" />

    {/* Visage */}
    <path
      d="M64,74 C64,44 136,44 136,74 C136,106 122,124 100,124 C78,124 64,106 64,74 Z"
      fill="#d89d70"
    />
    {/* Oreilles */}
    <ellipse cx="62" cy="84" rx="6" ry="10" fill="#c98e63" />
    <ellipse cx="138" cy="84" rx="6" ry="10" fill="#c98e63" />

    {/* Cheveux bruns coiffés */}
    <path
      d="M62,74 C60,42 78,28 104,30 C128,31 140,45 138,74 C135,58 126,49 102,49 C78,49 66,58 62,74 Z"
      fill="#1e1b18"
    />

    {/* Sourcils & Yeux */}
    <path d="M74,72 Q83,68 92,72" fill="none" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" />
    <path d="M108,72 Q117,68 126,72" fill="none" stroke="#1e1b18" strokeWidth="3" strokeLinecap="round" />
    <circle cx="83" cy="80" r="4" fill="#1e1b18" />
    <circle cx="117" cy="80" r="4" fill="#1e1b18" />
    <circle cx="84" cy="79" r="1.2" fill="#ffffff" />
    <circle cx="118" cy="79" r="1.2" fill="#ffffff" />

    {/* Nez & Sourire */}
    <path d="M100,82 L97,95 L103,96" fill="none" stroke="#b5764c" strokeWidth="2.5" strokeLinecap="round" />
    <path
      d="M85,103 Q100,114 115,103"
      fill="none"
      stroke="#6b3423"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

// --- DONNÉES INITIALES (TOUT À ZÉRO) ---
const INITIAL_PLAYER = {
  name: 'YASSINE HASSANI',
  club: 'KV Kortrijk U9',
  position: 'BU',
  number: '10',
  strongFoot: 'Droit',
  cardTheme: 'hero_neon',
  photo: null,
  baseStats: {
    vit: 66,
    tir: 65,
    pas: 64,
    dri: 67,
    def: 58,
    env: 72
  }
};

const INITIAL_MATCHES = [];

// --- THÈMES DE FOND DE CARTE EA FC ---
const CARD_THEMES = [
  { id: 'hero_neon', label: 'Néon Hero', dot: 'bg-fuchsia-500' },
  { id: 'kvk_fire', label: 'KVK Feu', dot: 'bg-red-600' },
  { id: 'totw', label: 'TOTW Or', dot: 'bg-amber-400' },
  { id: 'icon', label: 'Icône', dot: 'bg-sky-400' },
  { id: 'auto', label: 'Auto GEN', dot: 'bg-emerald-400' }
];

const INITIAL_CUSTOM_GOALS = [
  {
    id: 'cg1',
    title: '20 jongles d’affilée',
    description: 'Réussir 20 jongles sans faire tomber le ballon dans le jardin',
    rewardType: 'money',
    rewardValue: 5,
    completed: false,
    completedDate: null
  },
  {
    id: 'cg2',
    title: 'Exemplaire à l’entraînement',
    description: 'Bien écouter le coach et aider à ranger les plots',
    rewardType: 'gen',
    rewardValue: 1,
    statBoost: 'env',
    completed: false,
    completedDate: null
  },
  {
    id: 'cg3',
    title: '50 jongles pied droit / pied gauche',
    description: 'Alterner pied droit et pied gauche à la maison',
    rewardType: 'money',
    rewardValue: 10,
    completed: false,
    completedDate: null
  },
  {
    id: 'cg4',
    title: 'Marquer un coup franc ou penalty',
    description: 'Mettre une frappe placée imparable lors d’un match ou tournoi',
    rewardType: 'gen',
    rewardValue: 1,
    statBoost: 'tir',
    completed: false,
    completedDate: null
  },
  {
    id: 'cg5',
    title: 'Repli défensif exemplaire',
    description: 'Revenir aider la défense et récupérer 5 ballons dans le match',
    rewardType: 'gen',
    rewardValue: 1,
    statBoost: 'def',
    completed: false,
    completedDate: null
  }
];

const BADGES_LIST = [
  { label: 'Homme du match', icon: '👑' },
  { label: 'Renard des surfaces', icon: '🦊' },
  { label: 'Roi de la passe', icon: '🎯' },
  { label: 'Muraille défensive', icon: '🛡️' },
  { label: 'Dribbleur fou', icon: '⚡' },
  { label: 'Collectif d’or', icon: '🤝' }
];

// --- COMPOSANT CARTE EA FC 27 ---
const EaFcCard = ({ player, stats, gen, weakFootStars, cardTier }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const cardRef = useRef(null);

  const handleMove = (clientX, clientY) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width;
    const y = (clientY - rect.top) / rect.height;
    setTilt({
      x: (0.5 - y) * 14,
      y: (x - 0.5) * 14
    });
    setGlare({
      x: x * 100,
      y: y * 100,
      opacity: 0.45
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  const activeTierKey =
    player.cardTheme && player.cardTheme !== 'auto' ? player.cardTheme : cardTier;

  const tierStyles = {
    hero_neon: {
      bg: 'from-[#160b2e] via-[#2b1055] to-[#0c071c]',
      border: 'border-[#c084fc]',
      text: 'text-white',
      accent: 'text-[#f0abfc]',
      divider: 'bg-gradient-to-r from-transparent via-[#e879f9] to-transparent',
      badgeBg: 'bg-[#1a0b36]/90 border-[#d946ef]/70',
      glow: 'shadow-[0_15px_55px_-5px_rgba(217,70,239,0.75)]',
      label: 'HERO NÉON FC27',
      neonType: 'hero'
    },
    kvk_fire: {
      bg: 'from-[#3b0712] via-[#7f1d1d] to-[#170408]',
      border: 'border-[#fca5a5]',
      text: 'text-white',
      accent: 'text-[#fde047]',
      divider: 'bg-gradient-to-r from-transparent via-[#ef4444] to-transparent',
      badgeBg: 'bg-[#450a0a]/90 border-[#f87171]/70',
      glow: 'shadow-[0_15px_55px_-5px_rgba(225,6,19,0.75)]',
      label: 'KORTRIJK ÉLITE',
      neonType: 'kvk'
    },
    bronze: {
      bg: 'from-[#5c3a21] via-[#8c5a32] to-[#3d2514]',
      border: 'border-[#c88a55]',
      text: 'text-[#fce3cd]',
      accent: 'text-[#f3b683]',
      divider: 'bg-[#c88a55]/40',
      badgeBg: 'bg-[#3d2514]/80 border-[#c88a55]/50',
      glow: 'shadow-[0_15px_40px_-10px_rgba(140,90,50,0.6)]',
      label: 'BRONZE U9',
      neonType: 'classic'
    },
    silver: {
      bg: 'from-[#475569] via-[#94a3b8] to-[#1e293b]',
      border: 'border-[#e2e8f0]',
      text: 'text-white',
      accent: 'text-[#e2e8f0]',
      divider: 'bg-white/30',
      badgeBg: 'bg-slate-900/70 border-slate-300/40',
      glow: 'shadow-[0_15px_40px_-10px_rgba(148,163,184,0.6)]',
      label: 'ARGENT U9',
      neonType: 'classic'
    },
    gold: {
      bg: 'from-[#785312] via-[#eab308] to-[#422a04]',
      border: 'border-[#fef08a]',
      text: 'text-[#fefce8]',
      accent: 'text-[#fef08a]',
      divider: 'bg-[#fef08a]/40',
      badgeBg: 'bg-[#422a04]/80 border-[#fef08a]/60',
      glow: 'shadow-[0_15px_45px_-8px_rgba(234,179,8,0.65)]',
      label: 'OR RARE FC27',
      neonType: 'classic'
    },
    totw: {
      bg: 'from-[#090d16] via-[#1e293b] to-[#090d16]',
      border: 'border-[#fbbf24]',
      text: 'text-[#fef3c7]',
      accent: 'text-[#fbbf24]',
      divider: 'bg-[#fbbf24]/50',
      badgeBg: 'bg-black/80 border-[#fbbf24]',
      glow: 'shadow-[0_15px_50px_-5px_rgba(251,191,36,0.75)]',
      label: 'ÉQUIPE DE LA SEMAINE',
      neonType: 'classic'
    },
    icon: {
      bg: 'from-[#1e1b4b] via-[#312e81] to-[#0f172a]',
      border: 'border-[#38bdf8]',
      text: 'text-white',
      accent: 'text-[#38bdf8]',
      divider: 'bg-[#38bdf8]/50',
      badgeBg: 'bg-indigo-950/90 border-[#38bdf8]',
      glow: 'shadow-[0_15px_55px_-5px_rgba(56,189,248,0.8)]',
      label: 'ICÔNE LÉGENDE U9',
      neonType: 'icon'
    }
  };

  const style = tierStyles[activeTierKey] || tierStyles.hero_neon;

  return (
    <div className="flex flex-col items-center justify-center py-1 select-none">
      <div
        ref={cardRef}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseLeave={handleMouseLeave}
        onTouchMove={(e) => {
          if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchEnd={handleMouseLeave}
        onTouchCancel={handleMouseLeave}
        style={{
          transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: glare.opacity === 0 ? 'transform 0.5s ease-out' : 'none'
        }}
        className={`touch-pan-y relative w-[272px] sm:w-[296px] rounded-t-[36px] rounded-b-[44px] p-1 bg-gradient-to-br ${style.bg} border-2 ${style.border} ${style.glow} overflow-hidden cursor-pointer`}
      >
        {/* Effet de brillance dynamique */}
        <div
          className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 65%)`
          }}
        />

        {/* Fond artistique style EA FC Hero Néon */}
        {style.neonType === 'hero' && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-6 -right-8 w-48 h-48 rounded-full bg-cyan-400/35 blur-2xl" />
            <div className="absolute top-16 -left-10 w-44 h-44 rounded-full bg-fuchsia-600/45 blur-2xl" />
            <div className="absolute bottom-14 right-0 w-44 h-44 rounded-full bg-pink-500/40 blur-2xl" />
            <svg className="w-full h-full" viewBox="0 0 300 420" fill="none">
              <defs>
                <linearGradient id="neonBeamPink" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#e879f9" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="chromeSlash" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#818cf8" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#f0abfc" stopOpacity="0.5" />
                </linearGradient>
              </defs>
              <polygon points="180,25 305,70 305,130 140,85" fill="url(#chromeSlash)" />
              <polygon points="160,115 305,155 305,215 120,175" fill="url(#chromeSlash)" />
              <polygon points="-10,165 150,120 120,185 -10,225" fill="url(#chromeSlash)" />
              <path
                d="M-15 190 Q150 95 315 215"
                stroke="url(#neonBeamPink)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M-10 215 Q165 135 310 245"
                stroke="#f0abfc"
                strokeWidth="2.5"
                opacity="0.85"
              />
              <path
                d="M120 20 Q235 90 295 195"
                stroke="#38bdf8"
                strokeWidth="3.5"
                opacity="0.8"
              />
              <path
                d="M14 34 Q150 6 286 34 L286 375 Q150 412 14 375 Z"
                stroke="url(#neonBeamPink)"
                strokeWidth="2.5"
                opacity="0.7"
              />
            </svg>
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#090414] via-[#130729]/90 to-transparent" />
          </div>
        )}

        {/* Fond artistique KVK Feu */}
        {style.neonType === 'kvk' && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute top-6 right-0 w-44 h-44 rounded-full bg-red-500/40 blur-2xl" />
            <div className="absolute bottom-20 left-0 w-40 h-40 rounded-full bg-amber-500/25 blur-2xl" />
            <svg className="w-full h-full" viewBox="0 0 300 420" fill="none">
              <path d="M-10 210 L150 85 L310 210" stroke="#ef4444" strokeWidth="6" opacity="0.75" />
              <path d="M-10 245 L150 120 L310 245" stroke="#fde047" strokeWidth="2.5" opacity="0.65" />
              <path
                d="M14 34 Q150 6 286 34 L286 375 Q150 412 14 375 Z"
                stroke="#fca5a5"
                strokeWidth="2"
                opacity="0.55"
              />
            </svg>
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#140306] via-[#29060d]/90 to-transparent" />
          </div>
        )}

        {/* Motif géométrique futuriste FC 27 pour les autres paliers */}
        {style.neonType !== 'hero' && style.neonType !== 'kvk' && (
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 300 420" fill="none">
              <path d="M150 0L300 110L150 220L0 110L150 0Z" stroke="white" strokeWidth="2" />
              <path d="M150 60L260 140L150 220L40 140L150 60Z" stroke="white" strokeWidth="1.5" />
              <circle cx="150" cy="145" r="75" stroke="white" strokeWidth="1" strokeDasharray="4 4" />
              <path d="M0 320L150 420L300 320" stroke="white" strokeWidth="2" />
            </svg>
          </div>
        )}

        {/* Contenu interne de la carte */}
        <div className="relative z-10 px-4 pt-3.5 pb-4 flex flex-col items-center">
          {/* Bandeau supérieur Palier */}
          <div className={`px-3 py-0.5 rounded-full text-[10px] font-black tracking-widest uppercase border ${style.badgeBg} ${style.accent} mb-2`}>
            {style.label}
          </div>

          {/* Zone supérieure : GEN + Poste à gauche / Photo du joueur à droite */}
          <div className="w-full flex items-center justify-between px-1">
            {/* Colonne Note & Infos */}
            <div className="flex flex-col items-center">
              <span className={`text-5xl font-black leading-none tracking-tighter drop-shadow ${style.text}`}>
                {gen}
              </span>
              <span className={`text-base font-extrabold tracking-wider uppercase mt-0.5 ${style.accent}`}>
                {player.position}
              </span>

              <div className={`w-8 h-[1.5px] my-1 ${style.divider}`} />

              {/* Drapeau du Maroc */}
              <div
                className="rounded-[4px] overflow-hidden shadow-md border border-white/40"
                title="Nationalité : Maroc"
              >
                <MoroccoFlag className="w-8 h-[21px]" />
              </div>

              <div className={`w-8 h-[1.5px] my-1 ${style.divider}`} />

              {/* Écusson KV Kortrijk */}
              <div
                className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center p-0.5 border border-red-600/40"
                title={player.club}
              >
                <KvKortrijkLogo className="w-9 h-9" />
              </div>

              {/* Numéro de maillot */}
              <span className={`text-xs font-black mt-1 px-2 py-0.5 rounded bg-black/30 ${style.text}`}>
                #{player.number}
              </span>
            </div>

            {/* Portrait Joueur */}
            <div className="relative w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] flex items-end justify-center">
              <div className="absolute inset-2 rounded-full bg-gradient-to-t from-black/40 via-white/10 to-transparent blur-md" />
              {player.photo && player.photo.startsWith('data:image') ? (
                <img
                  src={player.photo}
                  alt={player.name}
                  className="relative z-10 w-[118px] h-[118px] sm:w-[128px] sm:h-[128px] object-cover object-top rounded-2xl border-2 border-white/40 shadow-lg"
                />
              ) : (
                <div className="relative z-10 w-[118px] h-[118px] sm:w-[128px] sm:h-[128px] rounded-2xl border-2 border-white/40 shadow-lg overflow-hidden bg-red-900">
                  <YassinePortraitSvg className="w-full h-full" />
                </div>
              )}
            </div>
          </div>

          {/* Nom du joueur & Club */}
          <div className="w-full text-center mt-2">
            <h2 className={`text-2xl font-black tracking-wider uppercase truncate drop-shadow ${style.text}`}>
              {player.name || 'JOUEUR U9'}
            </h2>
            <div className="inline-flex items-center justify-center gap-1.5 mt-0.5 px-2.5 py-0.5 rounded-full bg-red-600/30 border border-white/25">
              <KvKortrijkLogo className="w-3.5 h-3.5 shrink-0" />
              <p className="text-[11px] font-extrabold tracking-wide text-white uppercase truncate">
                {player.club || 'KV Kortrijk U9'}
              </p>
            </div>
          </div>

          <div className={`w-4/5 h-[1.5px] my-2 ${style.divider}`} />

          {/* Grille des 6 statistiques EA FC */}
          <div className="w-full grid grid-cols-2 gap-x-6 gap-y-1 px-3">
            <div className="flex items-center justify-between">
              <span className={`text-base font-black ${style.text}`}>{stats.vit}</span>
              <span className={`text-xs font-bold tracking-wider ${style.accent}`}>VIT</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-base font-black ${style.text}`}>{stats.dri}</span>
              <span className={`text-xs font-bold tracking-wider ${style.accent}`}>DRI</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-base font-black ${style.text}`}>{stats.tir}</span>
              <span className={`text-xs font-bold tracking-wider ${style.accent}`}>TIR</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-base font-black ${style.text}`}>{stats.def}</span>
              <span className={`text-xs font-bold tracking-wider ${style.accent}`}>DÉF</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-base font-black ${style.text}`}>{stats.pas}</span>
              <span className={`text-xs font-bold tracking-wider ${style.accent}`}>PAS</span>
            </div>
            <div className="flex items-center justify-between">
              <span className={`text-base font-black ${style.text}`}>{stats.env}</span>
              <span className={`text-xs font-bold tracking-wider ${style.accent}`}>ENV</span>
            </div>
          </div>

          <div className={`w-3/5 h-[1px] my-2 ${style.divider}`} />

          {/* Pied fort & Étoiles mauvais pied */}
          <div className="flex items-center justify-center gap-2.5 text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded bg-black/30 text-white/90">
              Pied fort : <strong className={style.accent}>{player.strongFoot}</strong>
            </span>
            <span className="px-2 py-0.5 rounded bg-black/30 text-white/90 flex items-center gap-1">
              Mauvais pied :
              <span className="text-amber-300 flex items-center">
                {weakFootStars}★
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- COMPOSANT PRINCIPAL ---
export default function App() {
  const [syncStatus] = useState('local');
  const [syncCode, setSyncCode] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.syncCode) return parsed.syncCode;
      }
    } catch (_) {}
    return 'yassine-kvk-u9';
  });
  const [syncCodeInput, setSyncCodeInput] = useState(syncCode);

  const [player, setPlayer] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.player) return { ...INITIAL_PLAYER, ...parsed.player };
      }
    } catch (_) {}
    return INITIAL_PLAYER;
  });

  const [matches, setMatches] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.matches)) return parsed.matches;
      }
    } catch (_) {}
    return INITIAL_MATCHES;
  });

  const [customGoals, setCustomGoals] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.customGoals)) return parsed.customGoals;
      }
    } catch (_) {}
    return INITIAL_CUSTOM_GOALS;
  });

  useEffect(() => {
    try {
      localStorage.removeItem('yassine_kvk_u9_backup_v1');
    } catch (_) {}
  }, []);

  const saveToLocalBackup = (nextPlayer, nextMatches, nextCustomGoals, nextSyncCode = syncCode) => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          player: nextPlayer,
          matches: nextMatches,
          customGoals: nextCustomGoals,
          syncCode: nextSyncCode
        })
      );
    } catch (_) {}
  };

  const pushToCloud = (nextPlayer, nextMatches, nextCustomGoals) => {
    saveToLocalBackup(nextPlayer, nextMatches, nextCustomGoals);
  };

  const [activeTab, setActiveTab] = useState('card');
  const [kidMode, setKidMode] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [editForm, setEditForm] = useState(player);
  const [toast, setToast] = useState(null);

  const [isLiveModalOpen, setIsLiveModalOpen] = useState(false);
  const [liveMatch, setLiveMatch] = useState({
    opponent: '',
    type: 'Championnat',
    teamScore: 0,
    oppScore: 0,
    goalsRight: 0,
    goalsLeft: 0,
    assists: 0,
    badge: 'Homme du match',
    comment: ''
  });

  useEffect(() => {
    if (isLiveModalOpen || isSyncModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isLiveModalOpen, isSyncModalOpen]);

  const [showAddMatchForm, setShowAddMatchForm] = useState(false);
  const [showAddGoalForm, setShowAddGoalForm] = useState(false);
  const [newGoalForm, setNewGoalForm] = useState({
    title: '',
    description: '',
    rewardType: 'money',
    rewardValue: 5,
    statBoost: 'dri'
  });

  const [newMatch, setNewMatch] = useState({
    date: getTodayLocalISO(),
    opponent: '',
    teamScore: 0,
    oppScore: 0,
    type: 'Championnat',
    goalsRight: 0,
    goalsLeft: 0,
    assists: 0,
    badge: 'Homme du match',
    comment: ''
  });

  const triggerToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const analytics = useMemo(() => {
    const totalMatches = matches.length;
    const totalGoalsRight = matches.reduce((sum, m) => sum + (Number(m.goalsRight) || 0), 0);
    const totalGoalsLeft = matches.reduce((sum, m) => sum + (Number(m.goalsLeft) || 0), 0);
    const totalGoals = totalGoalsRight + totalGoalsLeft;
    const totalAssists = matches.reduce((sum, m) => sum + (Number(m.assists) || 0), 0);
    const wins = matches.filter((m) => Number(m.teamScore) > Number(m.oppScore)).length;
    const hasDoubleImpactMatch = matches.some(
      (m) => (Number(m.goalsRight) || 0) + (Number(m.goalsLeft) || 0) >= 2 && (Number(m.assists) || 0) >= 1
    );
    const hasHatTrickMatch = matches.some(
      (m) => (Number(m.goalsRight) || 0) + (Number(m.goalsLeft) || 0) >= 3
    );
    const hasPokerMatch = matches.some(
      (m) => (Number(m.goalsRight) || 0) + (Number(m.goalsLeft) || 0) >= 5
    );
    const hasBothFeetMatch = matches.some(
      (m) => (Number(m.goalsRight) || 0) >= 1 && (Number(m.goalsLeft) || 0) >= 1
    );

    const weakFootGoals = player.strongFoot === 'Droit' ? totalGoalsLeft : totalGoalsRight;
    const autoGoalsList = [
      {
        id: 'ag_first_goal',
        title: 'Premier but de la saison',
        description: 'Ouvrir son compteur buts avec le KV Kortrijk U9',
        current: totalGoals,
        target: 1,
        completed: totalGoals >= 1,
        rewardType: 'gen',
        rewardValue: 1,
        statBoost: 'tir',
        rewardLabel: '+1 TIR & +1 GEN',
        icon: '🌟'
      },
      {
        id: 'ag_both_feet',
        title: 'Ambidextre (1D + 1G dans un match)',
        description: 'Marquer du pied droit ET du pied gauche dans le même match',
        current: hasBothFeetMatch ? 1 : 0,
        target: 1,
        completed: hasBothFeetMatch,
        rewardType: 'money',
        rewardValue: 5,
        rewardLabel: '+5 € Cagnotte',
        icon: '🦶'
      },
      {
        id: 'ag_hattrick',
        title: 'Premier Triplé (3 buts en 1 match)',
        description: 'Inscrire au moins 3 buts dans une seule rencontre',
        current: hasHatTrickMatch ? 1 : 0,
        target: 1,
        completed: hasHatTrickMatch,
        rewardType: 'gen',
        rewardValue: 1,
        statBoost: 'dri',
        rewardLabel: '+1 DRI & +1 GEN',
        icon: '🎩'
      },
      {
        id: 'ag_weak',
        title: `5 buts du pied faible (${player.strongFoot === 'Droit' ? 'Gauche' : 'Droit'})`,
        description: 'Travailler son mauvais pied en match officiel ou amical',
        current: weakFootGoals,
        target: 5,
        completed: weakFootGoals >= 5,
        rewardType: 'money',
        rewardValue: 10,
        rewardLabel: '+10 € Cagnotte',
        icon: '⚡'
      },
      {
        id: 'ag_combo',
        title: 'Match XXL (2 buts + 1 passe D)',
        description: 'Réussir au moins 2 buts et 1 passe décisive dans un même match',
        current: hasDoubleImpactMatch ? 1 : 0,
        target: 1,
        completed: hasDoubleImpactMatch,
        rewardType: 'money',
        rewardValue: 5,
        rewardLabel: '+5 € Cagnotte',
        icon: '🔥'
      },
      {
        id: 'ag_poker',
        title: 'Festival Offensif (5 buts en 1 match)',
        description: 'Marquer 5 buts ou plus dans un même match U9',
        current: hasPokerMatch ? 1 : 0,
        target: 1,
        completed: hasPokerMatch,
        rewardType: 'money',
        rewardValue: 10,
        rewardLabel: '+10 € Cagnotte',
        icon: '🚀'
      },
      {
        id: 'ag_wins5',
        title: 'Gagner 5 matchs avec l’équipe',
        description: 'Remporter 5 victoires collectives cette saison',
        current: wins,
        target: 5,
        completed: wins >= 5,
        rewardType: 'gen',
        rewardValue: 1,
        statBoost: 'vit',
        rewardLabel: '+1 GEN Carte',
        icon: '🏆'
      },
      {
        id: 'ag_assists10',
        title: '10 passes décisives',
        description: 'Faire briller ses coéquipiers devant le but',
        current: totalAssists,
        target: 10,
        completed: totalAssists >= 10,
        rewardType: 'gen',
        rewardValue: 2,
        statBoost: 'pas',
        rewardLabel: '+2 PAS & +1 GEN',
        icon: '👟'
      },
      {
        id: 'ag_goals15',
        title: '15 buts marqués sur la saison',
        description: 'Devenir le serial buteur de l’équipe U9',
        current: totalGoals,
        target: 15,
        completed: totalGoals >= 15,
        rewardType: 'gen',
        rewardValue: 2,
        statBoost: 'tir',
        rewardLabel: '+2 TIR & +1 GEN',
        icon: '⚽'
      },
      {
        id: 'ag_weak15',
        title: `15 buts du pied faible (${player.strongFoot === 'Droit' ? 'Gauche' : 'Droit'})`,
        description: 'Atteindre les 5★ mauvais pied comme un pro !',
        current: weakFootGoals,
        target: 15,
        completed: weakFootGoals >= 15,
        rewardType: 'money',
        rewardValue: 15,
        rewardLabel: '+15 € Cagnotte',
        icon: '💎'
      },
      {
        id: 'ag_matches15',
        title: '15 matchs disputés',
        description: 'Toujours présent et motivé avec le KV Kortrijk',
        current: totalMatches,
        target: 15,
        completed: totalMatches >= 15,
        rewardType: 'gen',
        rewardValue: 1,
        statBoost: 'env',
        rewardLabel: '+1 ENV & +1 GEN',
        icon: '🛡️'
      },
      {
        id: 'ag_goals30',
        title: '30 buts marqués sur la saison',
        description: 'Cap légendaire des 30 buts inscrits en U9 !',
        current: totalGoals,
        target: 30,
        completed: totalGoals >= 30,
        rewardType: 'money',
        rewardValue: 20,
        rewardLabel: '+20 € Cagnotte',
        icon: '👑'
      }
    ];

    const completedAutoGoals = autoGoalsList.filter((g) => g.completed);
    const completedCustomGoals = customGoals.filter((g) => g.completed);

    const bonusMoneyFromGoals =
      completedAutoGoals
        .filter((g) => g.rewardType === 'money')
        .reduce((sum, g) => sum + Number(g.rewardValue || 0), 0) +
      completedCustomGoals
        .filter((g) => g.rewardType === 'money')
        .reduce((sum, g) => sum + Number(g.rewardValue || 0), 0);

    const bonusGenFromGoals =
      completedAutoGoals
        .filter((g) => g.rewardType === 'gen')
        .reduce((sum, g) => sum + Number(g.rewardValue || 0), 0) +
      completedCustomGoals
        .filter((g) => g.rewardType === 'gen')
        .reduce((sum, g) => sum + Number(g.rewardValue || 0), 0);

    const statBonusMap = { vit: 0, tir: 0, pas: 0, dri: 0, def: 0, env: 0 };
    [...completedAutoGoals, ...completedCustomGoals].forEach((g) => {
      if (g.rewardType === 'gen' && g.statBoost && statBonusMap[g.statBoost] !== undefined) {
        statBonusMap[g.statBoost] += Number(g.rewardValue || 1);
      }
    });

    const earningsRight = totalGoalsRight * REWARD_RATES.goalRight;
    const earningsLeft = totalGoalsLeft * REWARD_RATES.goalLeft;
    const earningsAssists = totalAssists * REWARD_RATES.assist;
    const totalEarned = earningsRight + earningsLeft + earningsAssists + bonusMoneyFromGoals;

    const base = player.baseStats || INITIAL_PLAYER.baseStats;
    const computedStats = {
      vit: Math.min(99, base.vit + Math.floor(totalMatches * 1.2 + totalGoals * 0.5) + statBonusMap.vit),
      tir: Math.min(99, base.tir + Math.floor(totalGoals * 1.6 + totalGoalsLeft * 0.8) + statBonusMap.tir),
      pas: Math.min(99, base.pas + Math.floor(totalAssists * 2.1 + totalMatches * 0.6) + statBonusMap.pas),
      dri: Math.min(99, base.dri + Math.floor((totalGoals + totalAssists) * 0.9) + statBonusMap.dri),
      def: Math.min(99, base.def + Math.floor(totalMatches * 1.4 + wins * 1.1) + statBonusMap.def),
      env: Math.min(99, base.env + Math.floor(totalMatches * 1.8) + statBonusMap.env)
    };

    const rawGen = Math.round(
      (computedStats.vit +
        computedStats.tir +
        computedStats.pas +
        computedStats.dri +
        computedStats.def +
        computedStats.env) /
        6
    );
    const gen = Math.min(99, rawGen + bonusGenFromGoals);

    let cardTier = 'bronze';
    if (gen >= 90) cardTier = 'icon';
    else if (gen >= 85) cardTier = 'totw';
    else if (gen >= 75) cardTier = 'gold';
    else if (gen >= 65) cardTier = 'silver';

    const weakGoals = player.strongFoot === 'Droit' ? totalGoalsLeft : totalGoalsRight;
    let weakFootStars = 2;
    if (weakGoals >= 6) weakFootStars = 5;
    else if (weakGoals >= 3) weakFootStars = 4;
    else if (weakGoals >= 1) weakFootStars = 3;

    return {
      totalMatches,
      totalGoalsRight,
      totalGoalsLeft,
      totalGoals,
      totalAssists,
      wins,
      computedStats,
      gen,
      cardTier,
      weakFootStars,
      earningsRight,
      earningsLeft,
      earningsAssists,
      bonusMoneyFromGoals,
      bonusGenFromGoals,
      totalEarned,
      autoGoalsList,
      completedGoalsCount: completedAutoGoals.length + completedCustomGoals.length,
      totalGoalsCount: autoGoalsList.length + customGoals.length
    };
  }, [matches, player, customGoals]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 320;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setEditForm((prev) => ({ ...prev, photo: compressedDataUrl }));
        }
      };
      img.src = event.target?.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setPlayer(editForm);
    pushToCloud(editForm, matches, customGoals);
    setIsEditingProfile(false);
    triggerToast('Profil sauvegardé ! ⚡');
  };

  const handleAddMatchSubmit = (e) => {
    e.preventDefault();
    if (!newMatch.opponent.trim()) {
      triggerToast('Indique le nom de l’équipe adverse');
      return;
    }
    const cleanGoalsRight = safeInt(newMatch.goalsRight);
    const cleanGoalsLeft = safeInt(newMatch.goalsLeft);
    const totalPlayerGoals = cleanGoalsRight + cleanGoalsLeft;
    const cleanTeamScore = Math.max(safeInt(newMatch.teamScore), totalPlayerGoals);

    const created = {
      ...newMatch,
      id: 'm_' + Date.now(),
      teamScore: cleanTeamScore,
      oppScore: safeInt(newMatch.oppScore),
      goalsRight: cleanGoalsRight,
      goalsLeft: cleanGoalsLeft,
      assists: safeInt(newMatch.assists)
    };
    const nextMatches = [created, ...matches];
    setMatches(nextMatches);
    pushToCloud(player, nextMatches, customGoals);
    setShowAddMatchForm(false);
    setNewMatch({
      date: getTodayLocalISO(),
      opponent: '',
      teamScore: 0,
      oppScore: 0,
      type: 'Championnat',
      goalsRight: 0,
      goalsLeft: 0,
      assists: 0,
      badge: 'Homme du match',
      comment: ''
    });
    triggerToast('Match enregistré ! ⚡');
  };

  const handleSaveLiveMatch = () => {
    const cleanGoalsRight = safeInt(liveMatch.goalsRight);
    const cleanGoalsLeft = safeInt(liveMatch.goalsLeft);
    const totalPlayerGoals = cleanGoalsRight + cleanGoalsLeft;
    const cleanTeamScore = Math.max(safeInt(liveMatch.teamScore), totalPlayerGoals);

    const created = {
      id: 'm_' + Date.now(),
      date: getTodayLocalISO(),
      opponent: liveMatch.opponent.trim() || 'Adversaire du jour',
      teamScore: cleanTeamScore,
      oppScore: safeInt(liveMatch.oppScore),
      type: liveMatch.type,
      goalsRight: cleanGoalsRight,
      goalsLeft: cleanGoalsLeft,
      assists: safeInt(liveMatch.assists),
      badge: liveMatch.badge,
      comment: liveMatch.comment || 'Enregistré depuis le bord du terrain !'
    };
    const nextMatches = [created, ...matches];
    setMatches(nextMatches);
    pushToCloud(player, nextMatches, customGoals);
    setIsLiveModalOpen(false);
    setLiveMatch({
      opponent: '',
      type: 'Championnat',
      teamScore: 0,
      oppScore: 0,
      goalsRight: 0,
      goalsLeft: 0,
      assists: 0,
      badge: 'Homme du match',
      comment: ''
    });
    triggerToast('Match en direct sauvegardé ! 🏆');
  };

  const handleDeleteMatch = (id) => {
    const nextMatches = matches.filter((m) => m.id !== id);
    setMatches(nextMatches);
    pushToCloud(player, nextMatches, customGoals);
    triggerToast('Match supprimé');
  };

  const handleResetAllZero = () => {
    setPlayer(INITIAL_PLAYER);
    setMatches([]);
    setCustomGoals(INITIAL_CUSTOM_GOALS);
    setEditForm(INITIAL_PLAYER);
    pushToCloud(INITIAL_PLAYER, [], INITIAL_CUSTOM_GOALS);
    setConfirmResetOpen(false);
    setIsEditingProfile(false);
    triggerToast('Toutes les stats et buts ont été remis à 0 ! 🔄');
  };

  const handleAddCustomGoal = (e) => {
    e.preventDefault();
    if (!newGoalForm.title.trim()) {
      triggerToast('Indique un titre pour l’objectif');
      return;
    }
    const createdGoal = {
      id: 'cg_' + Date.now(),
      title: newGoalForm.title.trim(),
      description: newGoalForm.description.trim() || 'Défi spécial fixé par le coach parent',
      rewardType: newGoalForm.rewardType,
      rewardValue: Number(newGoalForm.rewardValue) || 1,
      statBoost: newGoalForm.statBoost,
      completed: false,
      completedDate: null
    };
    const nextGoals = [createdGoal, ...customGoals];
    setCustomGoals(nextGoals);
    pushToCloud(player, matches, nextGoals);
    setNewGoalForm({
      title: '',
      description: '',
      rewardType: 'money',
      rewardValue: 5,
      statBoost: 'dri'
    });
    setShowAddGoalForm(false);
    triggerToast('Nouvel objectif ajouté ! 🎯');
  };

  const handleToggleCustomGoal = (goalId) => {
    if (kidMode) return;
    const nextGoals = customGoals.map((g) => {
      if (g.id !== goalId) return g;
      const nextCompleted = !g.completed;
      if (nextCompleted) {
        triggerToast(
          g.rewardType === 'money'
            ? `Objectif validé ! +${g.rewardValue} € dans la cagnotte 💶`
            : `Objectif validé ! +${g.rewardValue} GEN sur la carte ⚡`
        );
      }
      return {
        ...g,
        completed: nextCompleted,
        completedDate: nextCompleted ? getTodayLocalISO() : null
      };
    });
    setCustomGoals(nextGoals);
    pushToCloud(player, matches, nextGoals);
  };

  const handleDeleteCustomGoal = (goalId) => {
    const nextGoals = customGoals.filter((g) => g.id !== goalId);
    setCustomGoals(nextGoals);
    pushToCloud(player, matches, nextGoals);
    triggerToast('Objectif supprimé');
  };

  const handleApplySyncCode = (e) => {
    e.preventDefault();
    const formatted = syncCodeInput.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (!formatted) return;
    setSyncCode(formatted);
    setSyncCodeInput(formatted);
    saveToLocalBackup(player, matches, customGoals, formatted);
    setIsSyncModalOpen(false);
    triggerToast(`Code équipe enregistré : ${formatted} ☁️`);
  };

  const handleCopySyncCode = () => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = syncCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      triggerToast('Code de synchronisation copié ! 📋');
    } catch (_) {
      triggerToast(`Code : ${syncCode}`);
    }
  };

  const sortedMatches = useMemo(() => {
    return [...matches].sort((a, b) => {
      const dateDiff = parseLocalDateTimestamp(b.date) - parseLocalDateTimestamp(a.date);
      if (dateDiff !== 0) return dateDiff;
      return getMatchOrderValue(b) - getMatchOrderValue(a);
    });
  }, [matches]);

  const chronologicalMatches = useMemo(() => {
    return [...matches].sort((a, b) => {
      const dateDiff = parseLocalDateTimestamp(a.date) - parseLocalDateTimestamp(b.date);
      if (dateDiff !== 0) return dateDiff;
      return getMatchOrderValue(a) - getMatchOrderValue(b);
    });
  }, [matches]);

  return (
    <div
      style={{ WebkitTapHighlightColor: 'transparent' }}
      className="min-h-[100dvh] bg-[#060b19] text-slate-100 flex justify-center font-sans selection:bg-amber-400 selection:text-slate-950 overflow-x-hidden"
    >
      <div
        style={{ paddingBottom: 'calc(5.5rem + env(safe-area-inset-bottom, 0px))' }}
        className="w-full max-w-md min-h-[100dvh] bg-[#0b132b] shadow-2xl sm:border-x border-slate-800/80 flex flex-col relative"
      >
        {toast && (
          <div
            style={{ top: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
            className="fixed left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-xs bg-emerald-500 text-slate-950 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full shadow-lg flex items-center justify-center gap-2 animate-bounce text-center"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
        )}

        {/* --- EN-TÊTE --- */}
        <header
          style={{ paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))' }}
          className="sticky top-0 z-30 bg-[#0b132b]/95 backdrop-blur-md border-b border-slate-800 px-3.5 pb-3 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white border border-red-500/50 flex items-center justify-center shadow-md shrink-0 p-0.5">
              <KvKortrijkLogo className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-black tracking-tight text-white truncate">
                Yassine Hassani <span className="text-amber-400">Progression</span>
              </h1>
              <div className="flex items-center gap-1.5">
                <p className="text-[11px] text-red-400 font-bold truncate">
                  {player.club}
                </p>
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(true)}
                  className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full border transition shrink-0 ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                  title="Sauvegarde & Synchronisation GSM"
                >
                  {syncStatus === 'synced' ? (
                    <>
                      <Cloud className="w-3 h-3" />
                      <span>Synchro</span>
                    </>
                  ) : (
                    <>
                      <CloudOff className="w-3 h-3" />
                      <span>Local</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!kidMode && (
              <button
                onClick={() => setIsLiveModalOpen(true)}
                className="min-h-[36px] px-2.5 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 text-xs font-black flex items-center gap-1 shadow-md transition"
                title="Ajouter un match ou compter les buts en direct"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                <span>Match</span>
              </button>
            )}

            <button
              onClick={() => {
                const nextKidMode = !kidMode;
                setKidMode(nextKidMode);
                if (nextKidMode) {
                  setIsEditingProfile(false);
                  setIsLiveModalOpen(false);
                  setShowAddMatchForm(false);
                  setShowAddGoalForm(false);
                }
                triggerToast(nextKidMode ? 'Mode Enfant activé 🌟' : 'Mode Parent activé 🛠️');
              }}
              className={`min-h-[36px] px-2.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 active:scale-95 transition-all ${
                kidMode
                  ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title="Basculer entre la vue Enfant et la vue Parent"
            >
              {kidMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{kidMode ? 'Enfant' : 'Parent'}</span>
            </button>

            {!kidMode && (
              <button
                onClick={() => {
                  setEditForm(player);
                  setIsEditingProfile(!isEditingProfile);
                }}
                className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-amber-400 flex items-center justify-center transition"
                title="Modifier le profil du joueur"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* --- MODALE / PANNEAU ÉDITION PROFIL --- */}
        {isEditingProfile && !kidMode && (
          <div className="bg-slate-900/95 border-b border-amber-400/30 p-4 animate-fadeIn">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <User className="w-4 h-4" /> Profil du Joueur U9
              </h2>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="text-slate-400 hover:text-white p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-base">
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">Prénom / Nom</label>
                  <input
                    type="text"
                    maxLength={22}
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white font-bold focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Numéro</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={editForm.number}
                    onChange={(e) => setEditForm({ ...editForm, number: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white font-bold text-center focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Poste</label>
                  <select
                    value={editForm.position}
                    onChange={(e) => setEditForm({ ...editForm, position: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2 py-2 text-base text-white font-bold focus:outline-none focus:border-amber-400"
                  >
                    <option value="BU">BU</option>
                    <option value="MOC">MOC</option>
                    <option value="MC">MC</option>
                    <option value="AG">AG</option>
                    <option value="AD">AD</option>
                    <option value="DEF">DEF</option>
                    <option value="GB">GB</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Pied Fort</label>
                  <select
                    value={editForm.strongFoot}
                    onChange={(e) => setEditForm({ ...editForm, strongFoot: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2 py-2 text-base text-white font-bold focus:outline-none focus:border-amber-400"
                  >
                    <option value="Droit">Droit</option>
                    <option value="Gauche">Gauche</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Photo</label>
                  <label className="w-full min-h-[42px] bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl px-2 py-2 text-amber-400 font-bold flex items-center justify-center gap-1 cursor-pointer">
                    <Camera className="w-4 h-4" />
                    <span className="text-xs">Choisir</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Nom du Club</label>
                <input
                  type="text"
                  value={editForm.club}
                  onChange={(e) => setEditForm({ ...editForm, club: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-between pt-2 gap-2">
                {!confirmResetOpen ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 py-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Remettre tout à zéro
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 bg-rose-950/80 border border-rose-500/40 px-2.5 py-1.5 rounded-xl">
                    <span className="text-[11px] text-rose-200 font-bold">Confirmer ?</span>
                    <button
                      type="button"
                      onClick={handleResetAllZero}
                      className="text-[11px] bg-rose-500 text-white font-black px-2.5 py-1 rounded-lg"
                    >
                      Oui (0)
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="text-[11px] bg-slate-700 text-slate-200 font-bold px-2.5 py-1 rounded-lg"
                    >
                      Non
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-sm px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md"
                >
                  <Check className="w-4 h-4" /> Enregistrer
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- CONTENU PRINCIPAL PAR ONGLET --- */}
        <main className="flex-1 px-3.5 pt-3.5 space-y-4">
          {/* ONGLET 1 : MA CARTE EA FC 27 */}
          {activeTab === 'card' && (
            <div className="space-y-4">
              <EaFcCard
                player={player}
                stats={analytics.computedStats}
                gen={analytics.gen}
                weakFootStars={analytics.weakFootStars}
                cardTier={analytics.cardTier}
              />

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2.5">
                <div className="flex items-center justify-between px-1 mb-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Style de Carte EA FC 27
                  </span>
                  <span className="text-[11px] font-black text-amber-400">
                    GEN {analytics.gen}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {CARD_THEMES.map((theme) => {
                    const isSelected = (player.cardTheme || 'hero_neon') === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => {
                          const updated = { ...player, cardTheme: theme.id };
                          setPlayer(updated);
                          pushToCloud(updated, matches, customGoals);
                        }}
                        className={`py-2 px-1 rounded-xl border text-[10px] font-black flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                          isSelected
                            ? 'bg-slate-800 border-amber-400 text-white shadow'
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${theme.dot}`} />
                        <span className="truncate max-w-full">{theme.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-2.5 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Matchs</span>
                  <span className="text-xl font-black text-white mt-0.5 block">
                    {analytics.totalMatches}
                  </span>
                </div>
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-2.5 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Buts</span>
                  <span className="text-xl font-black text-amber-400 mt-0.5 block">
                    {analytics.totalGoals}
                  </span>
                </div>
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-2.5 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Passes</span>
                  <span className="text-xl font-black text-sky-400 mt-0.5 block">
                    {analytics.totalAssists}
                  </span>
                </div>
                <div
                  onClick={() => setActiveTab('cagnotte')}
                  className="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-2.5 text-center cursor-pointer active:scale-95 transition"
                >
                  <span className="text-[10px] font-bold text-emerald-300 uppercase block">Cagnotte</span>
                  <span className="text-xl font-black text-emerald-400 mt-0.5 block">
                    {analytics.totalEarned}€
                  </span>
                </div>
              </div>

              {!kidMode && (
                <button
                  type="button"
                  onClick={() => setIsLiveModalOpen(true)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.99] text-slate-950 font-black text-sm flex items-center justify-between shadow-lg shadow-emerald-500/20 transition"
                >
                  <span className="flex items-center gap-2">
                    <Play className="w-4 h-4 fill-slate-950" />
                    Mode Bord du Terrain (Match en direct)
                  </span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          )}

          {/* ONGLET 2 : JOURNAL DES MATCHS */}
          {activeTab === 'matches' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-black text-white">Journal des Matchs</h2>
                  <p className="text-xs text-slate-400">
                    {analytics.totalMatches} {analytics.totalMatches > 1 ? 'matchs joués' : 'match joué'} •{' '}
                    {analytics.wins} {analytics.wins > 1 ? 'victoires' : 'victoire'}
                  </p>
                </div>

                {!kidMode && (
                  <button
                    type="button"
                    onClick={() => setShowAddMatchForm(!showAddMatchForm)}
                    className="min-h-[40px] shrink-0 bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-xs px-3 py-2 rounded-xl flex items-center gap-1 shadow-md transition"
                  >
                    {showAddMatchForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{showAddMatchForm ? 'Fermer' : 'Ajouter un match'}</span>
                  </button>
                )}
              </div>

              {showAddMatchForm && !kidMode && (
                <form
                  onSubmit={handleAddMatchSubmit}
                  className="bg-slate-900 border border-amber-400/40 rounded-2xl p-4 space-y-3.5 shadow-xl"
                >
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                    Nouveau Match U9
                  </h3>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Date</label>
                      <input
                        type="date"
                        value={newMatch.date}
                        onChange={(e) => setNewMatch({ ...newMatch, date: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Compétition</label>
                      <select
                        value={newMatch.type}
                        onChange={(e) => setNewMatch({ ...newMatch, type: e.target.value })}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white font-bold"
                      >
                        <option value="Championnat">Championnat</option>
                        <option value="Tournoi">Tournoi</option>
                        <option value="Amical">Match Amical</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Équipe adverse</label>
                    <input
                      type="text"
                      placeholder="Ex: FC Mouscron U9"
                      value={newMatch.opponent}
                      onChange={(e) => setNewMatch({ ...newMatch, opponent: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-base text-white font-bold placeholder:text-slate-500"
                      required
                    />
                  </div>

                  <div className="bg-slate-800/70 rounded-xl p-3 border border-slate-700/70">
                    <span className="block text-xs font-bold text-slate-300 text-center mb-2">
                      Score Final du Match
                    </span>
                    <div className="flex items-center justify-center gap-4">
                      <div className="text-center">
                        <span className="text-[11px] text-emerald-400 font-bold block mb-1">
                          Notre Équipe
                        </span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="40"
                          value={newMatch.teamScore}
                          onChange={(e) => {
                            const minPlayerGoals = newMatch.goalsRight + newMatch.goalsLeft;
                            setNewMatch({
                              ...newMatch,
                              teamScore: Math.max(minPlayerGoals, safeInt(e.target.value))
                            });
                          }}
                          className="w-16 bg-slate-900 border border-slate-700 rounded-xl py-2 text-center text-lg font-black text-white"
                        />
                      </div>
                      <span className="text-xl font-black text-slate-500 mt-4">-</span>
                      <div className="text-center">
                        <span className="text-[11px] text-slate-400 font-bold block mb-1">
                          Adversaire
                        </span>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="0"
                          max="40"
                          value={newMatch.oppScore}
                          onChange={(e) =>
                            setNewMatch({ ...newMatch, oppScore: safeInt(e.target.value) })
                          }
                          className="w-16 bg-slate-900 border border-slate-700 rounded-xl py-2 text-center text-lg font-black text-white"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700/70 text-center">
                      <span className="text-[11px] font-bold text-amber-400 block">
                        Pied Droit
                      </span>
                      <span className="text-[10px] text-slate-400 block mb-1.5">
                        {REWARD_RATES.goalRight} € / but
                      </span>
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewMatch({
                              ...newMatch,
                              goalsRight: Math.max(0, newMatch.goalsRight - 1)
                            })
                          }
                          className="w-9 h-9 rounded-lg bg-slate-700 active:scale-90 font-black text-white text-base"
                        >
                          -
                        </button>
                        <span className="text-base font-black w-5">{newMatch.goalsRight}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextRight = Math.min(40, newMatch.goalsRight + 1);
                            const minTeam = nextRight + newMatch.goalsLeft;
                            setNewMatch({
                              ...newMatch,
                              goalsRight: nextRight,
                              teamScore: Math.max(newMatch.teamScore, minTeam)
                            });
                          }}
                          className="w-9 h-9 rounded-lg bg-amber-400 active:scale-90 text-slate-950 font-black text-base"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700/70 text-center">
                      <span className="text-[11px] font-bold text-sky-400 block">
                        Pied Gauche
                      </span>
                      <span className="text-[10px] text-slate-400 block mb-1.5">
                        {REWARD_RATES.goalLeft} € / but
                      </span>
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewMatch({
                              ...newMatch,
                              goalsLeft: Math.max(0, newMatch.goalsLeft - 1)
                            })
                          }
                          className="w-9 h-9 rounded-lg bg-slate-700 active:scale-90 font-black text-white text-base"
                        >
                          -
                        </button>
                        <span className="text-base font-black w-5">{newMatch.goalsLeft}</span>
                        <button
                          type="button"
                          onClick={() => {
                            const nextLeft = Math.min(40, newMatch.goalsLeft + 1);
                            const minTeam = newMatch.goalsRight + nextLeft;
                            setNewMatch({
                              ...newMatch,
                              goalsLeft: nextLeft,
                              teamScore: Math.max(newMatch.teamScore, minTeam)
                            });
                          }}
                          className="w-9 h-9 rounded-lg bg-sky-400 active:scale-90 text-slate-950 font-black text-base"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700/70 text-center">
                      <span className="text-[11px] font-bold text-emerald-400 block">
                        Passes D
                      </span>
                      <span className="text-[10px] text-slate-400 block mb-1.5">
                        {REWARD_RATES.assist} € / passe
                      </span>
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewMatch({
                              ...newMatch,
                              assists: Math.max(0, newMatch.assists - 1)
                            })
                          }
                          className="w-9 h-9 rounded-lg bg-slate-700 active:scale-90 font-black text-white text-base"
                        >
                          -
                        </button>
                        <span className="text-base font-black w-5">{newMatch.assists}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setNewMatch({
                              ...newMatch,
                              assists: Math.min(40, newMatch.assists + 1)
                            })
                          }
                          className="w-9 h-9 rounded-lg bg-emerald-400 active:scale-90 text-slate-950 font-black text-base"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-semibold">Prime générée sur ce match :</span>
                    <span className="font-black text-emerald-400 text-sm">
                      +{calculateMatchEarnings(newMatch.goalsRight, newMatch.goalsLeft, newMatch.assists)} €
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Badge Récompense du Jour
                    </label>
                    <select
                      value={newMatch.badge}
                      onChange={(e) => setNewMatch({ ...newMatch, badge: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white font-bold"
                    >
                      {BADGES_LIST.map((b) => (
                        <option key={b.label} value={b.label}>
                          {b.icon} {b.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Mot d’encouragement (optionnel)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Super match, tu as fait de belles passes !"
                      value={newMatch.comment}
                      onChange={(e) => setNewMatch({ ...newMatch, comment: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-sm shadow-lg"
                  >
                    Valider la feuille de match
                  </button>
                </form>
              )}

              {sortedMatches.length === 0 ? (
                <div className="bg-slate-900/80 border border-dashed border-slate-700 rounded-2xl p-6 text-center space-y-2">
                  <Calendar className="w-8 h-8 text-slate-500 mx-auto" />
                  <h3 className="text-sm font-black text-white">Aucun match enregistré (0)</h3>
                  <p className="text-xs text-slate-400">
                    Clique sur <strong className="text-amber-400">« + Ajouter un match »</strong> ou
                    utilise le <strong className="text-emerald-400">« Mode Bord du Terrain »</strong>{' '}
                    pour encoder son premier match !
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedMatches.map((match) => {
                    const isWin = match.teamScore > match.oppScore;
                    const isDraw = match.teamScore === match.oppScore;
                    const totalMatchGoals = (match.goalsRight || 0) + (match.goalsLeft || 0);
                    const badgeObj = BADGES_LIST.find((b) => b.label === match.badge);
                    const matchReward = calculateMatchEarnings(
                      match.goalsRight,
                      match.goalsLeft,
                      match.assists
                    );

                    return (
                      <div
                        key={match.id}
                        className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 space-y-2.5 relative"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                                  isWin
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                    : isDraw
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                }`}
                              >
                                {isWin ? 'Victoire' : isDraw ? 'Nul' : 'Défaite'} • {match.teamScore}-
                                {match.oppScore}
                              </span>
                              <span className="text-[11px] text-slate-400 font-medium">
                                {formatSafeDate(match.date)}
                              </span>
                            </div>
                            <h4 className="text-base font-black text-white mt-1">
                              vs {match.opponent}
                            </h4>
                            <span className="text-[11px] text-slate-400">{match.type}</span>
                          </div>

                          {!kidMode && (
                            <button
                              onClick={() => handleDeleteMatch(match.id)}
                              className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-rose-400 transition"
                              title="Supprimer ce match"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold text-white flex items-center gap-1">
                            ⚽ <strong>{totalMatchGoals}</strong>{' '}
                            {totalMatchGoals > 1 ? 'buts' : 'but'}
                            {totalMatchGoals > 0 && (
                              <span className="text-[10px] text-slate-400 ml-0.5">
                                ({match.goalsRight}D / {match.goalsLeft}G)
                              </span>
                            )}
                          </span>

                          <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-bold text-emerald-400">
                            👟 <strong>{match.assists}</strong>{' '}
                            {match.assists > 1 ? 'passes D' : 'passe D'}
                          </span>

                          {matchReward > 0 && (
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-xs font-black text-emerald-300">
                              💶 +{matchReward} €
                            </span>
                          )}

                          {match.badge && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-400/10 border border-amber-400/30 text-xs font-bold text-amber-300">
                              {badgeObj?.icon || '🏅'} {match.badge}
                            </span>
                          )}
                        </div>

                        {match.comment && (
                          <p className="text-xs text-slate-300 bg-slate-800/50 rounded-xl px-3 py-2 italic border-l-2 border-amber-400">
                            « {match.comment} »
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ONGLET 3 : OBJECTIFS & DÉFIS U9 */}
          {activeTab === 'goals' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-black text-white flex items-center gap-2">
                    Objectifs & Défis <Target className="w-5 h-5 text-amber-400" />
                  </h2>
                  <p className="text-xs text-slate-400">
                    Accomplis tes défis pour booster ta carte ou gagner des primes !
                  </p>
                </div>

                {!kidMode && (
                  <button
                    onClick={() => setShowAddGoalForm(!showAddGoalForm)}
                    className="min-h-[40px] shrink-0 bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-xs px-3 py-2 rounded-xl flex items-center gap-1 shadow-md transition"
                  >
                    {showAddGoalForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{showAddGoalForm ? 'Fermer' : 'Défi'}</span>
                  </button>
                )}
              </div>

              <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/30 rounded-2xl p-3.5 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 block">
                    Progression Défis
                  </span>
                  <span className="text-xl font-black text-white">
                    {analytics.completedGoalsCount}{' '}
                    <span className="text-xs font-bold text-slate-400">
                      / {analytics.totalGoalsCount} débloqués
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="bg-amber-400/15 border border-amber-400/30 rounded-xl px-2.5 py-1.5 text-center">
                    <span className="text-[10px] font-bold text-amber-300 block">Carte</span>
                    <span className="text-xs font-black text-amber-400">
                      +{analytics.bonusGenFromGoals} GEN
                    </span>
                  </div>
                  <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-xl px-2.5 py-1.5 text-center">
                    <span className="text-[10px] font-bold text-emerald-300 block">Cash</span>
                    <span className="text-xs font-black text-emerald-400">
                      +{analytics.bonusMoneyFromGoals} €
                    </span>
                  </div>
                </div>
              </div>

              {showAddGoalForm && !kidMode && (
                <form
                  onSubmit={handleAddCustomGoal}
                  className="bg-slate-900 border border-amber-400/40 rounded-2xl p-4 space-y-3.5 shadow-xl"
                >
                  <h3 className="text-sm font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Flag className="w-4 h-4" /> Créer un Objectif Perso
                  </h3>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Titre du défi (ex: Faire 20 jongles)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Marquer un coup franc"
                      value={newGoalForm.title}
                      onChange={(e) => setNewGoalForm({ ...newGoalForm, title: e.target.value })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-base font-bold text-white"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">
                      Description / Consigne (optionnel)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Sans faire tomber le ballon par terre"
                      value={newGoalForm.description}
                      onChange={(e) =>
                        setNewGoalForm({ ...newGoalForm, description: e.target.value })
                      }
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">Récompense</label>
                      <select
                        value={newGoalForm.rewardType}
                        onChange={(e) =>
                          setNewGoalForm({
                            ...newGoalForm,
                            rewardType: e.target.value,
                            rewardValue: e.target.value === 'money' ? 5 : 1
                          })
                        }
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-2 text-base font-bold text-white"
                      >
                        <option value="money">💶 Prime (€)</option>
                        <option value="gen">⚡ Boost (+GEN)</option>
                      </select>
                    </div>

                    {newGoalForm.rewardType === 'money' ? (
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Montant (€)</label>
                        <input
                          type="number"
                          inputMode="numeric"
                          min="1"
                          max="100"
                          value={newGoalForm.rewardValue}
                          onChange={(e) =>
                            setNewGoalForm({
                              ...newGoalForm,
                              rewardValue: Math.max(1, safeInt(e.target.value, 1, 100))
                            })
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base font-black text-emerald-400"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Stat boostée</label>
                        <select
                          value={newGoalForm.statBoost}
                          onChange={(e) =>
                            setNewGoalForm({ ...newGoalForm, statBoost: e.target.value })
                          }
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-2 text-base font-bold text-amber-400"
                        >
                          <option value="dri">+1 GEN & +1 DRI</option>
                          <option value="tir">+1 GEN & +1 TIR</option>
                          <option value="pas">+1 GEN & +1 PAS</option>
                          <option value="vit">+1 GEN & +1 VIT</option>
                          <option value="def">+1 GEN & +1 DÉF</option>
                          <option value="env">+1 GEN & +1 ENV</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-black text-sm shadow-lg"
                  >
                    Ajouter cet objectif
                  </button>
                </form>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Star className="w-4 h-4" /> Défis du Coach Parent ({customGoals.length})
                  </h3>
                  {!kidMode && (
                    <span className="text-[11px] text-slate-400">Appuie pour valider</span>
                  )}
                </div>

                {customGoals.length === 0 ? (
                  <div className="bg-slate-900/70 border border-dashed border-slate-700 rounded-2xl p-4 text-center text-xs text-slate-400">
                    Aucun défi personnalisé créé. Clique sur « + Défi » pour en fixer un !
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {customGoals.map((goal) => (
                      <div
                        key={goal.id}
                        onClick={() => handleToggleCustomGoal(goal.id)}
                        className={`rounded-2xl p-3.5 border transition ${
                          goal.completed
                            ? 'bg-emerald-950/35 border-emerald-500/40'
                            : 'bg-slate-900/95 border-slate-800 hover:border-amber-400/40'
                        } ${!kidMode ? 'cursor-pointer active:scale-[0.99]' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border transition ${
                                goal.completed
                                  ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                                  : 'bg-slate-800 border-slate-600 text-slate-400'
                              }`}
                            >
                              {goal.completed ? (
                                <Check className="w-4 h-4 stroke-[3]" />
                              ) : (
                                <Target className="w-4 h-4" />
                              )}
                            </div>

                            <div>
                              <h4
                                className={`text-sm font-black ${
                                  goal.completed ? 'text-emerald-300' : 'text-white'
                                }`}
                              >
                                {goal.title}
                              </h4>
                              <p className="text-xs text-slate-400 mt-0.5">{goal.description}</p>

                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                <span
                                  className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                                    goal.rewardType === 'money'
                                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                                  }`}
                                >
                                  {goal.rewardType === 'money'
                                    ? `💶 +${goal.rewardValue} € Cagnotte`
                                    : `⚡ +${goal.rewardValue} GEN Carte`}
                                </span>

                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                    goal.completed
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  {goal.completed ? 'Accompli ✓' : 'À réaliser'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {!kidMode && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCustomGoal(goal.id);
                              }}
                              className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-rose-400"
                              title="Supprimer cet objectif"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-1">
                <h3 className="text-xs font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" /> Défis Statistiques de la Saison
                </h3>

                <div className="space-y-3">
                  {analytics.autoGoalsList.map((goal) => {
                    const progressPercent = Math.min(
                      100,
                      Math.round((goal.current / goal.target) * 100)
                    );

                    return (
                      <div
                        key={goal.id}
                        className={`rounded-2xl p-4 border transition ${
                          goal.completed
                            ? 'bg-gradient-to-r from-emerald-950/40 to-slate-900 border-emerald-500/45'
                            : 'bg-slate-900/95 border-slate-800'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border ${
                                goal.completed
                                  ? 'bg-emerald-500/20 border-emerald-400/40'
                                  : 'bg-slate-800 border-slate-700'
                              }`}
                            >
                              {goal.icon}
                            </div>
                            <div>
                              <h4 className="text-sm font-black text-white">
                                {goal.title}
                              </h4>
                              <p className="text-xs text-slate-400">{goal.description}</p>
                            </div>
                          </div>

                          <span
                            className={`text-[10px] font-black uppercase px-2 py-1 rounded-full shrink-0 flex items-center gap-1 ${
                              goal.completed
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {goal.completed ? (
                              <>
                                <Unlock className="w-3 h-3" /> Débloqué
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3" /> En cours
                              </>
                            )}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-300">
                              Avancement :{' '}
                              <strong className="text-white">
                                {Math.min(goal.current, goal.target)} / {goal.target}
                              </strong>
                            </span>
                            <span
                              className={`font-black ${
                                goal.rewardType === 'money' ? 'text-emerald-400' : 'text-amber-400'
                              }`}
                            >
                              {goal.rewardLabel}
                            </span>
                          </div>

                          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                goal.completed
                                  ? 'bg-emerald-400'
                                  : 'bg-gradient-to-r from-sky-500 to-amber-400'
                              }`}
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ONGLET 4 : PRIMES & CAGNOTTE (€) */}
          {activeTab === 'cagnotte' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-white">Primes & Cagnotte</h2>
                  <p className="text-xs text-slate-400">
                    Total cumulé sur le terrain cette saison
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <PiggyBank className="w-5 h-5" />
                </div>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-700 p-5 text-slate-950 shadow-xl shadow-emerald-500/20">
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider bg-slate-950/15 px-3 py-1 rounded-full">
                      Cagnotte Totale Saison
                    </span>
                    <Coins className="w-6 h-6 text-slate-950/70" />
                  </div>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-5xl font-black tracking-tight">
                      {analytics.totalEarned} €
                    </span>
                    <span className="text-xs font-extrabold text-slate-950/80">
                      gagnés au total
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-950/15 grid grid-cols-3 gap-2 text-xs font-bold text-center">
                    <div className="bg-slate-950/10 rounded-xl px-2 py-2">
                      <span className="block text-[10px] uppercase opacity-75">Pied Droit</span>
                      <span className="text-sm font-black">{REWARD_RATES.goalRight} € / but</span>
                    </div>
                    <div className="bg-slate-950/10 rounded-xl px-2 py-2">
                      <span className="block text-[10px] uppercase opacity-75">Pied Gauche</span>
                      <span className="text-sm font-black">{REWARD_RATES.goalLeft} € / but</span>
                    </div>
                    <div className="bg-slate-950/10 rounded-xl px-2 py-2">
                      <span className="block text-[10px] uppercase opacity-75">Passe D</span>
                      <span className="text-sm font-black">{REWARD_RATES.assist} € / passe</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 space-y-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Gift className="w-4 h-4 text-amber-400" /> Répartition des Gains par Catégorie
                </h3>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between bg-slate-800/70 border border-slate-700/70 rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-lg shrink-0">
                        ⚽
                      </div>
                      <div>
                        <span className="text-sm font-black text-white block">
                          Buts Pied Droit
                        </span>
                        <span className="text-xs text-slate-400">
                          {analytics.totalGoalsRight}{' '}
                          {analytics.totalGoalsRight > 1 ? 'buts' : 'but'} ×{' '}
                          <strong className="text-amber-400">{REWARD_RATES.goalRight} €</strong>
                        </span>
                      </div>
                    </div>
                    <span className="text-lg font-black text-amber-400">
                      {analytics.earningsRight} €
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-800/70 border border-sky-400/30 rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-sky-400/15 border border-sky-400/30 flex items-center justify-center text-lg shrink-0">
                        ⚡
                      </div>
                      <div>
                        <span className="text-sm font-black text-white flex items-center gap-1.5">
                          Buts Pied Gauche
                          <span className="text-[10px] bg-sky-400/20 text-sky-300 px-1.5 py-0.5 rounded font-bold">
                            BONUS
                          </span>
                        </span>
                        <span className="text-xs text-slate-400">
                          {analytics.totalGoalsLeft}{' '}
                          {analytics.totalGoalsLeft > 1 ? 'buts' : 'but'} ×{' '}
                          <strong className="text-sky-400">{REWARD_RATES.goalLeft} €</strong>
                        </span>
                      </div>
                    </div>
                    <span className="text-lg font-black text-sky-400">
                      {analytics.earningsLeft} €
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-800/70 border border-slate-700/70 rounded-xl p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-lg shrink-0">
                        👟
                      </div>
                      <div>
                        <span className="text-sm font-black text-white block">
                          Passes Décisives
                        </span>
                        <span className="text-xs text-slate-400">
                          {analytics.totalAssists}{' '}
                          {analytics.totalAssists > 1 ? 'passes' : 'passe'} ×{' '}
                          <strong className="text-emerald-400">{REWARD_RATES.assist} €</strong>
                        </span>
                      </div>
                    </div>
                    <span className="text-lg font-black text-emerald-400">
                      {analytics.earningsAssists} €
                    </span>
                  </div>

                  {analytics.bonusMoneyFromGoals > 0 && (
                    <div className="flex items-center justify-between bg-indigo-950/60 border border-indigo-500/35 rounded-xl p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-lg shrink-0">
                          🎯
                        </div>
                        <div>
                          <span className="text-sm font-black text-white block">
                            Primes Défis & Objectifs
                          </span>
                          <span className="text-xs text-indigo-300">
                            Bonus débloqués en mission
                          </span>
                        </div>
                      </div>
                      <span className="text-lg font-black text-indigo-300">
                        +{analytics.bonusMoneyFromGoals} €
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ONGLET 5 : PROGRESSION & COURBE DE FORME */}
          {activeTab === 'progress' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-black text-white">Progression Saison</h2>
                <p className="text-xs text-slate-400">
                  Évolution des buts et passes décisives match après match
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Moy. Buts
                  </span>
                  <span className="text-xl font-black text-amber-400 mt-0.5 block">
                    {analytics.totalMatches > 0
                      ? (analytics.totalGoals / analytics.totalMatches).toFixed(1)
                      : '0.0'}
                  </span>
                </div>
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Décisif
                  </span>
                  <span className="text-xl font-black text-emerald-400 mt-0.5 block">
                    {analytics.totalGoals + analytics.totalAssists}
                  </span>
                </div>
                <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Pied Faible
                  </span>
                  <span className="text-xl font-black text-sky-400 mt-0.5 block">
                    {analytics.weakFootStars}★
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-white">Courbe de Progression (Matchs)</h3>
                  <div className="flex items-center gap-2.5 text-[10px] font-bold">
                    <span className="flex items-center gap-1 text-amber-400">
                      <span className="w-2 h-2 rounded-full bg-amber-400" /> Buts
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" /> Total (B+PD)
                    </span>
                  </div>
                </div>

                {chronologicalMatches.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">
                    La courbe de forme s’affichera dès le premier match enregistré.
                  </p>
                ) : (
                  (() => {
                    const chartData = chronologicalMatches.map((m, idx) => {
                      const goals = (Number(m.goalsRight) || 0) + (Number(m.goalsLeft) || 0);
                      const assists = Number(m.assists) || 0;
                      return {
                        id: m.id,
                        label: `M${idx + 1}`,
                        opponent: m.opponent,
                        goals,
                        assists,
                        total: goals + assists
                      };
                    });

                    const maxVal = Math.max(4, ...chartData.map((d) => d.total));
                    const svgW = 320;
                    const svgH = 150;
                    const padL = 24;
                    const padR = 16;
                    const padT = 18;
                    const padB = 26;
                    const plotW = svgW - padL - padR;
                    const plotH = svgH - padT - padB;

                    const getX = (index) => {
                      if (chartData.length === 1) return padL + plotW / 2;
                      return padL + (index / (chartData.length - 1)) * plotW;
                    };
                    const getY = (val) => padT + plotH - (val / maxVal) * plotH;

                    const totalPoints = chartData.map((d, i) => ({
                      x: getX(i),
                      y: getY(d.total),
                      ...d
                    }));
                    const goalPoints = chartData.map((d, i) => ({
                      x: getX(i),
                      y: getY(d.goals),
                      ...d
                    }));

                    const totalPolyline = totalPoints.map((p) => `${p.x},${p.y}`).join(' ');
                    const goalPolyline = goalPoints.map((p) => `${p.x},${p.y}`).join(' ');
                    const areaPath =
                      totalPoints.length > 1
                        ? `M ${totalPoints[0].x},${padT + plotH} ` +
                          totalPoints.map((p) => `L ${p.x},${p.y}`).join(' ') +
                          ` L ${totalPoints[totalPoints.length - 1].x},${padT + plotH} Z`
                        : '';

                    return (
                      <div className="space-y-2.5">
                        <div className="w-full bg-slate-950/70 border border-slate-800/80 rounded-xl p-2">
                          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-40 overflow-visible">
                            <defs>
                              <linearGradient id="progressAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                              </linearGradient>
                            </defs>

                            {[0, 0.5, 1].map((ratio, rIdx) => {
                              const yLine = padT + plotH - ratio * plotH;
                              const valLabel = Math.round(ratio * maxVal);
                              return (
                                <g key={rIdx}>
                                  <line
                                    x1={padL}
                                    y1={yLine}
                                    x2={svgW - padR}
                                    y2={yLine}
                                    stroke="#1e293b"
                                    strokeDasharray="3 3"
                                    strokeWidth="1"
                                  />
                                  <text
                                    x={padL - 6}
                                    y={yLine + 3}
                                    textAnchor="end"
                                    fill="#64748b"
                                    fontSize="9"
                                    fontWeight="700"
                                  >
                                    {valLabel}
                                  </text>
                                </g>
                              );
                            })}

                            {areaPath && <path d={areaPath} fill="url(#progressAreaGrad)" />}

                            {goalPoints.length > 1 && (
                              <polyline
                                fill="none"
                                stroke="#fbbf24"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeDasharray="4 3"
                                points={goalPolyline}
                              />
                            )}

                            {totalPoints.length > 1 && (
                              <polyline
                                fill="none"
                                stroke="#10b981"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={totalPolyline}
                              />
                            )}

                            {totalPoints.map((pt, i) => (
                              <g key={pt.id}>
                                <circle
                                  cx={goalPoints[i].x}
                                  cy={goalPoints[i].y}
                                  r="3.5"
                                  fill="#fbbf24"
                                  stroke="#0f172a"
                                  strokeWidth="1.5"
                                />
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r="4.5"
                                  fill="#10b981"
                                  stroke="#0f172a"
                                  strokeWidth="1.5"
                                />
                                <text
                                  x={pt.x}
                                  y={pt.y - 8}
                                  textAnchor="middle"
                                  fill="#f8fafc"
                                  fontSize="9.5"
                                  fontWeight="900"
                                >
                                  {pt.total}
                                </text>
                                <text
                                  x={pt.x}
                                  y={svgH - 6}
                                  textAnchor="middle"
                                  fill="#94a3b8"
                                  fontSize="9.5"
                                  fontWeight="800"
                                >
                                  {pt.label}
                                </text>
                              </g>
                            ))}
                          </svg>
                        </div>

                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {chartData.map((d) => (
                            <span
                              key={d.id}
                              className="text-[10px] font-bold bg-slate-800/80 border border-slate-700/70 text-slate-300 px-2 py-1 rounded-lg"
                            >
                              <strong className="text-emerald-400">{d.label}</strong> vs {d.opponent} :{' '}
                              <span className="text-amber-300">{d.goals}B</span> +{' '}
                              <span className="text-sky-300">{d.assists}PD</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
          )}
        </main>

        {/* --- MODALE MODE BORD DU TERRAIN (MATCH EN DIRECT) --- */}
        {isLiveModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-2.5 sm:p-4 overflow-y-auto">
            <div
              style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
              className="w-full max-w-md bg-[#0f172a] border border-emerald-500/40 rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-2xl my-auto"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-wide truncate">
                    Direct • {player.name}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-black text-emerald-300">
                    +{calculateMatchEarnings(liveMatch.goalsRight, liveMatch.goalsLeft, liveMatch.assists)} €
                  </span>
                  <button
                    onClick={() => setIsLiveModalOpen(false)}
                    className="w-9 h-9 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Nom de l'équipe adverse (ex: Standard U9)"
                value={liveMatch.opponent}
                onChange={(e) => setLiveMatch({ ...liveMatch, opponent: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-base font-bold text-white"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 font-black flex flex-col items-center justify-between shadow-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setLiveMatch((prev) => {
                        const nextRight = Math.min(40, prev.goalsRight + 1);
                        return {
                          ...prev,
                          goalsRight: nextRight,
                          teamScore: Math.min(40, Math.max(prev.teamScore + 1, nextRight + prev.goalsLeft))
                        };
                      })
                    }
                    className="w-full pt-3.5 pb-2 px-2.5 active:scale-95 flex flex-col items-center justify-center transition"
                  >
                    <span className="text-2xl mb-1">⚽🦶</span>
                    <span className="text-xs sm:text-sm text-center leading-tight">
                      +1 BUT PIED DROIT (+{REWARD_RATES.goalRight}€)
                    </span>
                  </button>
                  <div className="w-full bg-slate-950/15 px-2.5 py-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setLiveMatch((prev) => {
                          if (prev.goalsRight <= 0) return prev;
                          const nextRight = prev.goalsRight - 1;
                          return {
                            ...prev,
                            goalsRight: nextRight,
                            teamScore: Math.max(nextRight + prev.goalsLeft, prev.teamScore - 1)
                          };
                        })
                      }
                      className="w-7 h-7 rounded-lg bg-slate-950/25 active:scale-90 font-black text-sm flex items-center justify-center"
                      title="Retirer 1 but pied droit"
                    >
                      -
                    </button>
                    <span className="text-[11px] font-black">
                      {liveMatch.goalsRight} ({liveMatch.goalsRight * REWARD_RATES.goalRight} €)
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-slate-950 font-black flex flex-col items-center justify-between shadow-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setLiveMatch((prev) => {
                        const nextLeft = Math.min(40, prev.goalsLeft + 1);
                        return {
                          ...prev,
                          goalsLeft: nextLeft,
                          teamScore: Math.min(40, Math.max(prev.teamScore + 1, prev.goalsRight + nextLeft))
                        };
                      })
                    }
                    className="w-full pt-3.5 pb-2 px-2.5 active:scale-95 flex flex-col items-center justify-center transition"
                  >
                    <span className="text-2xl mb-1">⚽⚡</span>
                    <span className="text-xs sm:text-sm text-center leading-tight">
                      +1 BUT PIED GAUCHE (+{REWARD_RATES.goalLeft}€)
                    </span>
                  </button>
                  <div className="w-full bg-slate-950/15 px-2.5 py-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() =>
                        setLiveMatch((prev) => {
                          if (prev.goalsLeft <= 0) return prev;
                          const nextLeft = prev.goalsLeft - 1;
                          return {
                            ...prev,
                            goalsLeft: nextLeft,
                            teamScore: Math.max(prev.goalsRight + nextLeft, prev.teamScore - 1)
                          };
                        })
                      }
                      className="w-7 h-7 rounded-lg bg-slate-950/25 active:scale-90 font-black text-sm flex items-center justify-center"
                      title="Retirer 1 but pied gauche"
                    >
                      -
                    </button>
                    <span className="text-[11px] font-black">
                      {liveMatch.goalsLeft} ({liveMatch.goalsLeft * REWARD_RATES.goalLeft} €)
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black flex items-center justify-between shadow-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setLiveMatch((prev) => ({
                      ...prev,
                      assists: Math.min(40, prev.assists + 1)
                    }))
                  }
                  className="flex-1 py-3.5 pl-4 pr-2 active:scale-95 flex items-center gap-2 text-left transition"
                >
                  <span className="text-xl">👟</span>
                  <span className="text-sm sm:text-base">+1 PASSE D (+{REWARD_RATES.assist}€)</span>
                </button>
                <div className="flex items-center gap-2 pr-3">
                  <span className="text-xs sm:text-sm bg-slate-950/20 px-2.5 py-1 rounded-full">
                    {liveMatch.assists} ({liveMatch.assists * REWARD_RATES.assist} €)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setLiveMatch((prev) => ({
                        ...prev,
                        assists: Math.max(0, prev.assists - 1)
                      }))
                    }
                    className="w-8 h-8 rounded-xl bg-slate-950/25 active:scale-90 font-black text-sm flex items-center justify-center"
                    title="Retirer 1 passe décisive"
                  >
                    -
                  </button>
                </div>
              </div>

              <div className="bg-slate-800/80 rounded-2xl p-2.5 flex items-center justify-between border border-slate-700">
                <span className="text-xs font-bold text-slate-300">Score :</span>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-emerald-400 font-bold">Nous</span>
                    <button
                      type="button"
                      onClick={() =>
                        setLiveMatch((p) => {
                          const minAllowed = p.goalsRight + p.goalsLeft;
                          return { ...p, teamScore: Math.max(minAllowed, p.teamScore - 1) };
                        })
                      }
                      className="w-8 h-8 rounded-lg bg-slate-700 active:scale-90 font-black"
                    >
                      -
                    </button>
                    <span className="font-black text-base w-5 text-center">
                      {liveMatch.teamScore}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLiveMatch((p) => ({ ...p, teamScore: Math.min(40, p.teamScore + 1) }))
                      }
                      className="w-8 h-8 rounded-lg bg-emerald-500 active:scale-90 text-slate-950 font-black"
                    >
                      +
                    </button>
                  </div>

                  <span className="text-slate-500 font-black">:</span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setLiveMatch((p) => ({ ...p, oppScore: Math.max(0, p.oppScore - 1) }))
                      }
                      className="w-8 h-8 rounded-lg bg-slate-700 active:scale-90 text-white font-black"
                    >
                      -
                    </button>
                    <span className="font-black text-base w-5 text-center">
                      {liveMatch.oppScore}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLiveMatch((p) => ({ ...p, oppScore: Math.min(40, p.oppScore + 1) }))
                      }
                      className="w-8 h-8 rounded-lg bg-rose-500 active:scale-90 text-white font-black"
                    >
                      +
                    </button>
                    <span className="text-[11px] text-slate-400 font-bold">Eux</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveLiveMatch}
                className="w-full py-3.5 rounded-2xl bg-white hover:bg-slate-100 active:scale-[0.99] text-slate-950 font-black text-sm shadow-xl transition"
              >
                Fin du match • Enregistrer sur la carte
              </button>
            </div>
          </div>
        )}

        {/* --- MODALE SYNCHRONISATION GSM MULTI-APPAREILS --- */}
        {isSyncModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-sm bg-[#0f172a] border border-emerald-500/40 rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-emerald-400" /> Sauvegarde & GSM
                </h3>
                <button
                  onClick={() => setIsSyncModalOpen(false)}
                  className="w-9 h-9 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Toutes les stats, buts et la cagnotte de <strong className="text-white">Yassine Hassani</strong> sont sauvegardés automatiquement. Identifiant de profil actif :
              </p>

              <div className="bg-slate-900 border border-slate-700 rounded-2xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Code Équipe
                  </span>
                  <span className="text-sm font-black text-emerald-400 tracking-wide">
                    {syncCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopySyncCode}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-bold text-white flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Copier
                </button>
              </div>

              <form onSubmit={handleApplySyncCode} className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-400">
                  Personnaliser le code équipe :
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={syncCodeInput}
                    onChange={(e) => setSyncCodeInput(e.target.value)}
                    placeholder="ex: yassine-kvk-u9"
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-base font-bold text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 text-xs font-black"
                  >
                    Valider
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* --- BARRE DE NAVIGATION FIXE EN BAS --- */}
        <nav
          style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-[#091024]/95 backdrop-blur-lg border-t border-slate-800 px-1.5 pt-2 flex items-center justify-around z-40"
        >
          <button
            onClick={() => setActiveTab('card')}
            className={`min-h-[46px] flex-1 flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-xl active:scale-95 transition ${
              activeTab === 'card'
                ? 'text-amber-400 bg-amber-400/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-5 h-5" />
            <span className="text-[10px] font-black">Ma Carte</span>
          </button>

          <button
            onClick={() => setActiveTab('matches')}
            className={`min-h-[46px] flex-1 flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-xl active:scale-95 transition ${
              activeTab === 'matches'
                ? 'text-amber-400 bg-amber-400/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[10px] font-black">Matchs</span>
          </button>

          <button
            onClick={() => setActiveTab('goals')}
            className={`min-h-[46px] flex-1 flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-xl active:scale-95 transition relative ${
              activeTab === 'goals'
                ? 'text-amber-400 bg-amber-400/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Target className="w-5 h-5" />
            <span className="text-[10px] font-black">Objectifs</span>
          </button>

          <button
            onClick={() => setActiveTab('cagnotte')}
            className={`min-h-[46px] flex-1 flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-xl active:scale-95 transition relative ${
              activeTab === 'cagnotte'
                ? 'text-emerald-400 bg-emerald-400/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Coins className="w-5 h-5" />
            <span className="text-[10px] font-black">Cagnotte</span>
          </button>

          <button
            onClick={() => setActiveTab('progress')}
            className={`min-h-[46px] flex-1 flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-xl active:scale-95 transition ${
              activeTab === 'progress'
                ? 'text-sky-400 bg-sky-400/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span className="text-[10px] font-black">Progrès</span>
          </button>
        </nav>
      </div>
    </div>
  );
}