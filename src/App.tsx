import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  BrickWall,
  Check,
  Copy,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Hand,
  Hammer,
  Info,
  Layers,
  Lightbulb,
  Link2,
  Lock,
  MessageCircle,
  MousePointerClick,
  Plus,
  RotateCcw,
  Send,
  Share2,
  Star,
  Target,
  Timer,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "./utils/cn";
import {
  BONDS,
  BOND_ORDER,
  BRICK_INFO,
  brickColor,
  getAllCourses,
  getCourseInfo,
  totalBricks,
  type BondId,
  type BrickType,
} from "./lib/bonds";
import { BrickFace, BrickLegend, MiniWall } from "./components/brick-ui";
import { playClick, playComplete, playError, playPlace } from "./lib/sound";

type Mode = "latihan" | "cabaran";
type NoticeKind = "info" | "success" | "error";
interface Notice {
  text: string;
  kind: NoticeKind;
}
interface HistoryEntry {
  slotId: string;
  totalGained: number;
}
interface FinalResult {
  score: number;
  timeBonus: number;
  stars: number;
  timeSeconds: number;
  accuracy: number;
}
type BestRecord = Record<string, { stars: number; bestScore: number }>;

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= value ? "fill-amber-400 text-amber-500" : "fill-[#e9dfc9] text-[#d3c2a0]"}
        />
      ))}
    </div>
  );
}

function DifficultyDots({ level }: { level: number }) {
  return (
    <div className="flex items-end gap-1" title={`Tahap kesukaran ${level}/3`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn("w-4 rounded-[2px]", i < level ? "bg-[#b84a2b]" : "bg-[#e2d5bd]")}
          style={{ height: 7 + i * 4 }}
        />
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ["#bc5233", "#e0a05a", "#b84a2b", "#f2c94c", "#7a9a4d", "#9f4226"];

export default function App() {
  const [selectedBondId, setSelectedBondId] = useState<BondId>("english");
  const [mode, setMode] = useState<Mode>("latihan");
  const [showGuide, setShowGuide] = useState(true);
  const [soundOn, setSoundOn] = useState(true);
  const [showShare, setShowShare] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const [placed, setPlaced] = useState<Set<string>>(new Set());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [selectedBrick, setSelectedBrick] = useState<BrickType>("S");
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [finalResult, setFinalResult] = useState<FinalResult | null>(null);
  const [notice, setNotice] = useState<Notice | null>({
    text: "Pilih bata di dulang bawah, kemudian klik slot kosong pada lapisan paling bawah.",
    kind: "info",
  });
  const [hintSlotId, setHintSlotId] = useState<string | null>(null);
  const [wrongSlotId, setWrongSlotId] = useState<string | null>(null);

  const [best, setBest] = useState<BestRecord>(() => {
    try {
      return JSON.parse(localStorage.getItem("bata-best-v1") || "{}") as BestRecord;
    } catch {
      return {};
    }
  });

  const paintingRef = useRef(false);
  const noticeTimerRef = useRef<number | undefined>(undefined);
  const hintTimerRef = useRef<number | undefined>(undefined);
  const wrongTimerRef = useRef<number | undefined>(undefined);

  const bond = BONDS[selectedBondId];
  const courses = useMemo(() => getAllCourses(selectedBondId), [selectedBondId]);
  const total = useMemo(() => courses.reduce((s, c) => s + c.length, 0), [courses]);
  const placedCount = placed.size;

  const currentCourse: number | null = useMemo(() => {
    for (let i = 0; i < courses.length; i++) {
      if (courses[i].some((_, si) => !placed.has(`${i}-${si}`))) return i;
    }
    return null;
  }, [courses, placed]);

  const completedCoursesSet = useMemo(() => {
    const set = new Set<number>();
    courses.forEach((slots, ci) => {
      if (slots.every((_, si) => placed.has(`${ci}-${si}`))) set.add(ci);
    });
    return set;
  }, [courses, placed]);

  const accuracy = totalAttempts === 0 ? 100 : Math.round((correctAttempts / totalAttempts) * 100);

  const remainingInCurrent = useMemo(() => {
    const counts: Record<BrickType, number> = { S: 0, H: 0, Q: 0 };
    if (currentCourse === null) return counts;
    courses[currentCourse].forEach((slot, si) => {
      if (!placed.has(`${currentCourse}-${si}`)) counts[slot.type] += 1;
    });
    return counts;
  }, [courses, currentCourse, placed]);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${(i * 23.7 + 7) % 98}%`,
        delay: `${(i % 12) * 0.14}s`,
        bg: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        w: i % 3 === 0 ? 10 : 7,
        h: i % 4 === 0 ? 14 : 9,
        radius: i % 2 === 0 ? 2 : 99,
      })),
    []
  );

  /* ---------- helpers ---------- */

  function showNotice(text: string, kind: NoticeKind, sticky = false) {
    setNotice({ text, kind });
    window.clearTimeout(noticeTimerRef.current);
    if (!sticky) {
      noticeTimerRef.current = window.setTimeout(() => setNotice(null), 3200);
    }
  }

  function resetGame(bondId: BondId = selectedBondId) {
    setPlaced(new Set());
    setHistory([]);
    setScore(0);
    setErrors(0);
    setTotalAttempts(0);
    setCorrectAttempts(0);
    setHintsUsed(0);
    setStreak(0);
    setBestStreak(0);
    setElapsed(0);
    setStarted(false);
    setCompleted(false);
    setShowModal(false);
    setFinalResult(null);
    setHintSlotId(null);
    setWrongSlotId(null);
    setSelectedBrick(BONDS[bondId].palette[0]);
    showNotice(
      `Ikatan ${BONDS[bondId].nameMalay} dipilih. Pilih bata di dulang, kemudian klik slot pada lapisan bawah.`,
      "info",
      true
    );
  }

  function handleSelectBond(id: BondId, scroll = false) {
    if (id !== selectedBondId) {
      setSelectedBondId(id);
      resetGame(id);
    } else if (placedCount === 0) {
      resetGame(id);
    }
    if (soundOn) playClick();
    if (scroll) {
      document.getElementById("game")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleChangeMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setShowGuide(next === "latihan");
    resetGame(selectedBondId);
    if (soundOn) playClick();
  }

  /* ---------- sharing ---------- */
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareTitle = "Bina Dinding Bata — English, Flemish & Head Bond";
  const shareText =
    "Jom main permainan menyusun bata mengikut corak English Bond, Flemish Bond dan Head Bond!";

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2500);
  }

  async function nativeShare() {
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
      } else {
        setShowShare(true);
      }
    } catch {
      /* user cancelled */
    }
  }

  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  const telegramLink = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
  const facebookLink = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const isLocalFile = shareUrl.startsWith("file:");

  /* ---------- timer ---------- */
  useEffect(() => {
    if (!started || completed) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [started, completed]);

  /* ---------- global pointer up (stop drag painting) ---------- */
  useEffect(() => {
    const up = () => {
      paintingRef.current = false;
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  /* ---------- core placement ---------- */

  function attemptPlace(courseIdx: number, slotIdx: number) {
    if (completed) return;
    const slotId = `${courseIdx}-${slotIdx}`;
    if (placed.has(slotId)) return;
    if (currentCourse === null) return;

    if (!started) setStarted(true);

    if (courseIdx !== currentCourse) {
      if (soundOn) playError();
      showNotice("Susun dari lapisan bawah dahulu — lapisan atas belum dibuka.", "error");
      return;
    }

    const expected = courses[courseIdx][slotIdx].type;

    if (selectedBrick !== expected) {
      const penalty = mode === "cabaran" ? 15 : 5;
      setScore((s) => Math.max(0, s - penalty));
      setErrors((e) => e + 1);
      setTotalAttempts((a) => a + 1);
      setStreak(0);
      setWrongSlotId(slotId);
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = window.setTimeout(() => setWrongSlotId(null), 500);
      if (soundOn) playError();
      if (mode === "latihan") {
        showNotice(
          `Salah bata — slot ini perlukan ${BRICK_INFO[expected].labelMalay} (${BRICK_INFO[expected].labelEnglish}).`,
          "error"
        );
      } else {
        showNotice(`Bata salah! −${penalty} mata. Perhatikan corak lapisan ini.`, "error");
      }
      return;
    }

    // correct placement
    const points = BRICK_INFO[expected].points;
    const newStreak = streak + 1;
    const streakBonus = newStreak > 0 && newStreak % 8 === 0 ? 20 : 0;
    const courseComplete = courses[courseIdx].every((_, si) => si === slotIdx || placed.has(`${courseIdx}-${si}`));
    const courseBonus = courseComplete ? 50 : 0;
    const isLastOverall = placedCount + 1 === total;

    let timeBonus = 0;
    let completionBonus = 0;
    if (isLastOverall) {
      timeBonus =
        mode === "cabaran" ? Math.max(0, 300 - elapsed * 2) : Math.max(0, 150 - elapsed);
      completionBonus = 100;
    }

    const gained = points + courseBonus + streakBonus;
    const newScore = Math.max(0, score + gained + completionBonus + (isLastOverall ? timeBonus : 0));
    const newAttempts = totalAttempts + 1;
    const newCorrect = correctAttempts + 1;
    const newAccuracy = Math.round((newCorrect / newAttempts) * 100);

    const nextPlaced = new Set(placed);
    nextPlaced.add(slotId);
    setPlaced(nextPlaced);
    setHistory((h) => [...h, { slotId, totalGained: gained + completionBonus + (isLastOverall ? timeBonus : 0) }]);
    setScore(newScore);
    setTotalAttempts(newAttempts);
    setCorrectAttempts(newCorrect);
    setStreak(newStreak);
    setBestStreak((b) => Math.max(b, newStreak));
    if (hintSlotId === slotId) setHintSlotId(null);

    if (isLastOverall) {
      const stars = errors <= 3 && hintsUsed <= 2 ? 3 : errors <= 8 ? 2 : 1;
      const result: FinalResult = {
        score: newScore,
        timeBonus,
        stars,
        timeSeconds: elapsed,
        accuracy: newAccuracy,
      };
      setFinalResult(result);
      setCompleted(true);
      if (soundOn) playComplete();

      const prev = best[selectedBondId];
      const updated: BestRecord = {
        ...best,
        [selectedBondId]: {
          stars: Math.max(prev?.stars ?? 0, stars),
          bestScore: Math.max(prev?.bestScore ?? 0, newScore),
        },
      };
      setBest(updated);
      try {
        localStorage.setItem("bata-best-v1", JSON.stringify(updated));
      } catch {
        /* ignore */
      }
      showNotice("Dinding siap sepenuhnya! Kerja yang hebat!", "success", true);
      window.setTimeout(() => setShowModal(true), 800);
    } else if (courseComplete) {
      if (soundOn) playPlace();
      showNotice(
        `Lapisan ${courseIdx + 1} siap! +${courseBonus} mata${streakBonus ? ` · Bonus rentetan +${streakBonus}` : ""}. Teruskan ke lapisan ${courseIdx + 2}.`,
        "success"
      );
    } else {
      if (soundOn) playPlace();
      if (streakBonus) {
        showNotice(`Rentetan ${newStreak} bata betul! Bonus +${streakBonus} mata.`, "success");
      } else {
        setNotice(null);
      }
    }
  }

  function handleUndo() {
    if (completed || history.length === 0) return;
    const last = history[history.length - 1];
    const nextPlaced = new Set(placed);
    nextPlaced.delete(last.slotId);
    setPlaced(nextPlaced);
    setHistory((h) => h.slice(0, -1));
    setScore((s) => Math.max(0, s - last.totalGained));
    setStreak((s) => Math.max(0, s - 1));
    setHintSlotId(null);
    if (soundOn) playClick();
    showNotice("Bata terakhir dikeluarkan. Anda boleh susun semula.", "info");
  }

  function handleHint() {
    if (completed || currentCourse === null) return;
    const idx = courses[currentCourse].findIndex((_, si) => !placed.has(`${currentCourse}-${si}`));
    if (idx === -1) return;
    const expected = courses[currentCourse][idx].type;
    setSelectedBrick(expected);
    setHintSlotId(`${currentCourse}-${idx}`);
    setHintsUsed((h) => h + 1);
    if (mode === "cabaran") setScore((s) => Math.max(0, s - 15));
    if (!started) setStarted(true);
    if (soundOn) playClick();
    showNotice(
      `Petunjuk: slot berkelip perlukan ${BRICK_INFO[expected].labelMalay} (${BRICK_INFO[expected].labelEnglish}) — bata itu telah dipilih untuk anda.`,
      "info"
    );
    window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHintSlotId(null), 3500);
  }

  /* ---------- keyboard shortcuts (re-subscribed each render to keep fresh state) ---------- */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Backspace") {
        e.preventDefault();
        handleUndo();
      } else if (e.key.toLowerCase() === "h") {
        handleHint();
      } else if (["1", "2", "3"].includes(e.key)) {
        const t = bond.palette[Number(e.key) - 1];
        if (t) {
          setSelectedBrick(t);
          if (soundOn) playClick();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const currentInfo = currentCourse !== null ? getCourseInfo(selectedBondId, currentCourse) : null;

  const stats = [
    { icon: Trophy, label: "Skor", value: String(score), color: "text-amber-600" },
    { icon: Timer, label: "Masa", value: formatTime(elapsed), color: "text-[#b84a2b]" },
    { icon: Target, label: "Ketepatan", value: `${accuracy}%`, color: "text-green-700" },
    {
      icon: Flame,
      label: "Rentetan",
      value: `${streak}${bestStreak > streak ? ` (terbaik ${bestStreak})` : ""}`,
      color: streak >= 3 ? "text-orange-600" : "text-[#8a755a]",
    },
    { icon: X, label: "Kesilapan", value: String(errors), color: errors > 0 ? "text-red-600" : "text-[#8a755a]" },
  ];

  return (
    <div className="min-h-screen bg-[#f4eee1] text-[#292018]">
      {/* ================= Header ================= */}
      <header className="sticky top-0 z-40 bg-[#2b211a] text-[#f7f0dd] shadow-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#bc5233] shadow-md">
              <BrickWall size={22} className="text-white" />
            </div>
            <div>
              <p className="font-display text-base leading-tight font-extrabold tracking-wide sm:text-lg">
                BINA DINDING BATA
              </p>
              <p className="text-[11px] font-semibold tracking-widest text-[#d8c8a6]">
                ENGLISH BOND · FLEMISH BOND · HEAD BOND
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-white/10 p-1">
              {(["latihan", "cabaran"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => handleChangeMode(m)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-extrabold capitalize transition sm:px-4",
                    mode === m ? "bg-[#bc5233] text-white shadow" : "text-[#e8dcc0] hover:text-white"
                  )}
                >
                  {m === "latihan" ? "Latihan" : "Cabaran"}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                if (soundOn) playClick();
                setShowShare(true);
              }}
              className="flex h-9 items-center gap-1.5 rounded-full bg-amber-400 px-3 text-xs font-extrabold text-[#33261a] shadow transition hover:bg-amber-300 sm:px-4"
              aria-label="Kongsi permainan ini"
            >
              <Share2 size={16} /> <span className="hidden sm:inline">Kongsi</span>
            </button>
            <button
              onClick={() => {
                setSoundOn((s) => !s);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20"
              aria-label={soundOn ? "Matikan bunyi" : "Hidupkan bunyi"}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16">
        {/* ================= Hero / intro ================= */}
        <section className="flex flex-wrap items-end justify-between gap-4 pt-6 pb-5">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl leading-tight font-black text-[#33261a] sm:text-4xl">
              Susun bata ikut <span className="text-[#b84a2b]">corak ikatan</span> yang betul!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6b5843] sm:text-base">
              Pilih jenis ikatan — <strong>English Bond</strong>, <strong>Flemish Bond</strong> atau{" "}
              <strong>Head Bond</strong> — kemudian susun bata penjang, bata kepala dan separuh bata pada dinding
              mengikut coraknya, lapisan demi lapisan dari bawah ke atas.
            </p>
          </div>
          <div className="hidden gap-3 lg:flex">
            {[
              { n: 1, icon: Layers, t: "Pilih ikatan" },
              { n: 2, icon: Hand, t: "Pilih bata" },
              { n: 3, icon: Hammer, t: "Klik slot dinding" },
            ].map((s) => (
              <div
                key={s.n}
                className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 shadow-sm ring-1 ring-[#e7dcc2]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#bc5233] text-xs font-extrabold text-white">
                  {s.n}
                </span>
                <s.icon size={16} className="text-[#b84a2b]" />
                <span className="text-sm font-bold text-[#4a3a28]">{s.t}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ================= Bond selector ================= */}
        <section id="pilih-ikatan" className="scroll-mt-24">
          <div className="mb-3 flex items-center gap-2">
            <Layers size={18} className="text-[#b84a2b]" />
            <h2 className="font-display text-lg font-extrabold text-[#33261a]">1 · Pilih Jenis Ikatan</h2>
            <span className="text-xs font-semibold text-[#8a755a]">(klik kad untuk mula dinding baharu)</span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {BOND_ORDER.map((id) => {
              const b = BONDS[id];
              const isActive = id === selectedBondId;
              const rec = best[id];
              return (
                <button
                  key={id}
                  onClick={() => handleSelectBond(id, true)}
                  className={cn(
                    "group relative rounded-3xl p-4 text-left transition-all duration-200",
                    isActive
                      ? "bg-white shadow-xl ring-4 ring-[#b84a2b]"
                      : "bg-white/70 shadow-sm ring-1 ring-[#e3d3b5] hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
                  )}
                >
                  {isActive && (
                    <span className="absolute -top-2.5 right-4 z-10 flex items-center gap-1 rounded-full bg-[#b84a2b] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white shadow">
                      <Check size={11} /> SEDANG DIMAINKAN
                    </span>
                  )}
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-lg leading-tight font-extrabold text-[#33261a]">{b.nameMalay}</p>
                      <p className="text-[11px] font-extrabold tracking-widest text-[#a0805a] uppercase">
                        {b.nameEnglish}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 pt-0.5">
                      <DifficultyDots level={b.difficulty} />
                      <span className="text-[10px] font-bold text-[#8a755a]">{b.difficultyLabel}</span>
                    </div>
                  </div>

                  <MiniWall bondId={id} rowHeight={11} />

                  <p className="mt-2.5 min-h-10 text-[13px] leading-snug font-medium text-[#6b5843]">{b.tagline}</p>

                  <div className="mt-2 flex items-center justify-between border-t border-[#efe5cf] pt-2.5">
                    <span className="rounded-full bg-[#f4eee1] px-2.5 py-1 text-[11px] font-bold text-[#7a6448] ring-1 ring-[#e7dcc2]">
                      {totalBricks(id)} bata · {b.courses} lapisan
                    </span>
                    {rec ? (
                      <span className="flex items-center gap-1.5">
                        <Stars value={rec.stars} size={14} />
                        <span className="text-xs font-extrabold text-[#8a6a3b]">{rec.bestScore} mata</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-[#b3a07d]">Belum dimainkan</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ================= Game ================= */}
        <section id="game" className="mt-8 scroll-mt-24">
          <div className="mb-3 flex items-center gap-2">
            <Hammer size={18} className="text-[#b84a2b]" />
            <h2 className="font-display text-lg font-extrabold text-[#33261a]">2 · Bina Dinding Anda</h2>
            <span className="rounded-full bg-[#33261a] px-2.5 py-0.5 text-[11px] font-extrabold text-[#f2c94c]">
              {mode === "latihan" ? "MOD LATIHAN" : "MOD CABARAN −15 / salah"}
            </span>
          </div>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* ----- Left: board ----- */}
            <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-[#e7dcc2] sm:p-5">
              {/* stats */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-xl bg-[#f8f3e7] px-2 py-2.5 text-center ring-1 ring-[#eadfc6]">
                    <p className="flex items-center justify-center gap-1 text-[10px] font-extrabold tracking-widest text-[#8a755a] uppercase">
                      <s.icon size={12} className={s.color} /> {s.label}
                    </p>
                    <p className="font-display mt-0.5 text-lg leading-tight font-extrabold text-[#33261a]">{s.value}</p>
                  </div>
                ))}
              </div>

              {/* progress */}
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[11px] font-bold text-[#8a755a]">
                  <span>
                    Kemajuan dinding: {placedCount}/{total} bata
                  </span>
                  <span>
                    Lapisan siap: {completedCoursesSet.size}/{bond.courses}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#efe5cf]">
                  <div
                    className="h-full rounded-full bg-[#b84a2b] transition-all duration-300"
                    style={{ width: `${total ? (placedCount / total) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* notice */}
              <AnimatePresence mode="wait">
                {notice && (
                  <motion.div
                    key={notice.text}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      "mt-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold ring-1",
                      notice.kind === "success" && "bg-[#edf5e3] text-[#3f6212] ring-[#cfe3b8]",
                      notice.kind === "error" && "bg-[#fdeae2] text-[#9a3412] ring-[#f3c4ae]",
                      notice.kind === "info" && "bg-[#f4eee1] text-[#6b5843] ring-[#e7dcc2]"
                    )}
                  >
                    {notice.kind === "success" ? (
                      <Check size={16} className="shrink-0" />
                    ) : notice.kind === "error" ? (
                      <X size={16} className="shrink-0" />
                    ) : (
                      <Info size={16} className="shrink-0" />
                    )}
                    <span>{notice.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* current course banner */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#33261a] p-3.5 text-[#f7f0dd]">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold tracking-widest text-[#e0a05a]">
                    {completed ? "SIAP SEPENUHNYA" : "LAPISAN SEMASA — SUSUN IKUT CORAK INI"}
                  </p>
                  {currentInfo ? (
                    <>
                      <p className="font-display text-base font-extrabold sm:text-lg">{currentInfo.title}</p>
                      <p className="text-xs text-[#d8c8a6] sm:text-[13px]">{currentInfo.subtitle}</p>
                    </>
                  ) : (
                    <p className="font-display text-base font-extrabold sm:text-lg">Semua lapisan telah siap!</p>
                  )}
                </div>

                {currentCourse !== null && (
                  <div className="rounded-xl bg-white/10 p-1.5">
                    <div className="flex items-center gap-[3px]">
                      {courses[currentCourse].map((slot, si) => {
                        const isPlaced = placed.has(`${currentCourse}-${si}`);
                        const isHint = hintSlotId === `${currentCourse}-${si}`;
                        return (
                          <div
                            key={si}
                            title={BRICK_INFO[slot.type].labelMalay}
                            className={cn(
                              "flex h-6 items-center justify-center rounded-[3px] border border-black/25 text-[9px] font-extrabold text-white",
                              isHint && "animate-hint ring-2 ring-amber-400"
                            )}
                            style={{
                              width: slot.type === "S" ? 27 : slot.type === "H" ? 16 : 10,
                              backgroundColor: showGuide ? brickColor(slot.type, currentCourse * 5 + si) : "#6b5843",
                            }}
                          >
                            {isPlaced ? <Check size={12} strokeWidth={3.5} /> : showGuide ? (slot.type === "Q" ? "½" : slot.type) : "?"}
                          </div>
                        );
                      })}
                    </div>
                    <p className="mt-1 text-center text-[10px] font-bold text-[#cbb691]">
                      {showGuide ? currentInfo?.sequenceText : "Panduan corak disembunyikan (Mod Cabaran)"}
                    </p>
                  </div>
                )}
              </div>

              {/* wall board */}
              <div className="relative mt-4 overflow-hidden rounded-2xl bg-[#7c5f43] p-2 shadow-inner sm:p-2.5">
                <div
                  className="space-y-[6px] rounded-xl bg-[#d9c9a8] p-2.5 sm:p-3"
                  style={{ boxShadow: "inset 0 3px 10px rgba(0,0,0,0.22)" }}
                >
                  {courses.map((_, ci) => ci).reverse().map((courseIdx) => {
                    const slots = courses[courseIdx];
                    const isCurrent = courseIdx === currentCourse;
                    const isDone = completedCoursesSet.has(courseIdx);
                    const isLocked = currentCourse !== null && courseIdx > currentCourse;
                    return (
                      <div
                        key={courseIdx}
                        className={cn(
                          "flex items-center gap-2 rounded-lg px-1 py-1 transition",
                          isCurrent && "bg-[#fff3d6] ring-1 ring-amber-300"
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-extrabold sm:w-8",
                            isDone
                              ? "bg-[#5b8c3e] text-white"
                              : isCurrent
                                ? "bg-[#b84a2b] text-white"
                                : "bg-[#e6dcc4] text-[#8a755a]"
                          )}
                          title={`Lapisan ${courseIdx + 1} (dari bawah)`}
                        >
                          {isDone ? <Check size={14} strokeWidth={3} /> : isLocked ? <Lock size={12} /> : `L${courseIdx + 1}`}
                        </span>

                        <div className="flex flex-1 gap-[2px] sm:gap-[3px]">
                          {slots.map((slot, si) => {
                            const slotId = `${courseIdx}-${si}`;
                            const isPlaced = placed.has(slotId);
                            const isHint = hintSlotId === slotId;
                            const isWrong = wrongSlotId === slotId;

                            if (isPlaced) {
                              return (
                                <motion.div
                                  key={slotId}
                                  initial={{ scale: 0.6, y: -12, opacity: 0 }}
                                  animate={{ scale: 1, y: 0, opacity: 1 }}
                                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                                  className={cn(
                                    "h-10 sm:h-12",
                                    slot.type === "Q" ? "min-w-[10px] sm:min-w-[18px]" : slot.type === "H" ? "min-w-[14px] sm:min-w-[22px]" : "min-w-[26px] sm:min-w-[34px]"
                                  )}
                                  style={{ flexGrow: slot.width * 10, flexBasis: 0 }}
                                >
                                  <BrickFace type={slot.type} seed={courseIdx * 5 + si} />
                                </motion.div>
                              );
                            }

                            return (
                              <div
                                key={slotId}
                                role="button"
                                aria-label={`Slot lapisan ${courseIdx + 1}, kedudukan ${si + 1}`}
                                onPointerDown={(e) => {
                                  e.preventDefault();
                                  paintingRef.current = true;
                                  attemptPlace(courseIdx, si);
                                }}
                                onPointerEnter={() => {
                                  if (paintingRef.current) attemptPlace(courseIdx, si);
                                }}
                                className={cn(
                                  "group relative flex h-10 touch-none items-center justify-center rounded-[3px] border-2 border-dashed transition-colors select-none sm:h-12",
                                  slot.type === "Q" ? "min-w-[10px] sm:min-w-[18px]" : slot.type === "H" ? "min-w-[14px] sm:min-w-[22px]" : "min-w-[26px] sm:min-w-[34px]",
                                  isLocked
                                    ? "cursor-not-allowed border-[#b3a07d]/50 bg-[#e0d2b2]"
                                    : "cursor-pointer border-[#b84a2b]/35 bg-[#efe5cf] hover:border-[#b84a2b] hover:bg-[#f8eed3]",
                                  isHint && "animate-hint border-amber-500 bg-amber-100",
                                  isWrong && "animate-shake border-red-500 bg-red-100"
                                )}
                                style={{ flexGrow: slot.width * 10, flexBasis: 0 }}
                              >
                                {isLocked ? (
                                  <Lock size={13} className="text-[#a68f68]" />
                                ) : slot.type === "Q" ? (
                                  <span className="text-[10px] font-extrabold text-[#a68f68]">½</span>
                                ) : (
                                  <Plus size={14} className="text-[#b3a07d] transition group-hover:opacity-0" />
                                )}

                                {/* ghost preview of selected brick */}
                                {!isLocked && (
                                  <div
                                    className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[2px] opacity-0 transition-opacity duration-100 group-hover:opacity-55"
                                    style={{ backgroundColor: brickColor(selectedBrick, si) }}
                                  >
                                    <span className="text-xs font-black text-white drop-shadow">
                                      {selectedBrick === "S" ? "S" : selectedBrick === "H" ? "H" : "½"}
                                    </span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* foundation */}
                  <div className="mt-1 flex h-7 items-center justify-center rounded-md bg-[#a8a29a] text-[10px] font-extrabold tracking-[0.2em] text-[#57534e] ring-1 ring-black/10">
                    ASAS KONKRIT · MULA DARI LAPISAN BAWAH
                  </div>
                </div>

                {/* confetti */}
                {completed && (
                  <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                    {confettiPieces.map((p) => (
                      <span
                        key={p.id}
                        className="confetti-piece absolute top-0"
                        style={{
                          left: p.left,
                          width: p.w,
                          height: p.h,
                          backgroundColor: p.bg,
                          borderRadius: p.radius,
                          animationDelay: p.delay,
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* completion modal */}
                <AnimatePresence>
                  {showModal && finalResult && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 flex items-center justify-center bg-[#201812]/70 p-4 backdrop-blur-[2px]"
                    >
                      <motion.div
                        initial={{ scale: 0.85, y: 24, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                        className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl"
                      >
                        <div className="animate-bob mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-400 shadow-lg">
                          <Trophy size={30} className="text-[#7c4a00]" />
                        </div>
                        <h3 className="font-display mt-3 text-2xl font-black text-[#33261a]">Dinding Siap!</h3>
                        <p className="text-sm font-semibold text-[#8a755a]">
                          {bond.nameMalay} ({bond.nameEnglish}) · {bond.courses} lapisan berjaya dibina
                        </p>

                        <div className="mt-3 flex justify-center gap-1">
                          {[1, 2, 3].map((i) => (
                            <motion.span
                              key={i}
                              initial={{ scale: 0, rotate: -30 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ delay: 0.25 + i * 0.18, type: "spring", stiffness: 300, damping: 14 }}
                            >
                              <Star
                                size={38}
                                className={i <= finalResult.stars ? "fill-amber-400 text-amber-500" : "fill-[#e9dfc9] text-[#d3c2a0]"}
                              />
                            </motion.span>
                          ))}
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2">
                          <div className="rounded-xl bg-[#f8f3e7] p-2.5 ring-1 ring-[#eadfc6]">
                            <p className="text-[10px] font-extrabold tracking-widest text-[#8a755a] uppercase">Skor</p>
                            <p className="font-display text-lg font-extrabold text-[#b84a2b]">{finalResult.score}</p>
                          </div>
                          <div className="rounded-xl bg-[#f8f3e7] p-2.5 ring-1 ring-[#eadfc6]">
                            <p className="text-[10px] font-extrabold tracking-widest text-[#8a755a] uppercase">Masa</p>
                            <p className="font-display text-lg font-extrabold text-[#33261a]">{formatTime(finalResult.timeSeconds)}</p>
                          </div>
                          <div className="rounded-xl bg-[#f8f3e7] p-2.5 ring-1 ring-[#eadfc6]">
                            <p className="text-[10px] font-extrabold tracking-widest text-[#8a755a] uppercase">Ketepatan</p>
                            <p className="font-display text-lg font-extrabold text-green-700">{finalResult.accuracy}%</p>
                          </div>
                        </div>
                        <p className="mt-2 text-xs font-semibold text-[#8a755a]">
                          Termasuk bonus siap +100{finalResult.timeBonus > 0 ? ` dan bonus masa +${finalResult.timeBonus}` : ""} ·
                          kesilapan {errors} · petunjuk {hintsUsed}
                        </p>

                        <div className="mt-5 flex gap-2">
                          <button
                            onClick={() => {
                              resetGame(selectedBondId);
                              if (soundOn) playClick();
                            }}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#b84a2b] px-4 py-3 text-sm font-extrabold text-white shadow transition hover:bg-[#a03e21]"
                          >
                            <RotateCcw size={16} /> Main Lagi
                          </button>
                          <button
                            onClick={() => {
                              setShowModal(false);
                              document.getElementById("pilih-ikatan")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-extrabold text-[#6b4a2f] ring-2 ring-[#e7dcc2] transition hover:bg-[#f8f3e7]"
                          >
                            <Layers size={16} /> Tukar Ikatan
                          </button>
                        </div>
                        <button
                          onClick={() => setShowModal(false)}
                          className="mt-2 text-xs font-bold text-[#a0805a] underline-offset-2 hover:underline"
                        >
                          Lihat dinding saya dahulu
                        </button>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* brick tray */}
              <div className="mt-4 rounded-2xl bg-[#33261a] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-[#f7f0dd]">
                    <Hand size={16} className="text-[#e0a05a]" /> DULANG BATA — pilih bata, kemudian klik slot
                  </p>
                  <p className="hidden text-[11px] font-semibold text-[#cbb691] md:block">
                    Seret merentasi slot untuk susun pantas · Kekunci papan: 1 / 2 / 3 · H = petunjuk
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-end justify-center gap-4 sm:gap-8">
                  {bond.palette.map((t, idx) => {
                    const info = BRICK_INFO[t];
                    const isSel = selectedBrick === t;
                    const need = remainingInCurrent[t];
                    return (
                      <button
                        key={t}
                        onClick={() => {
                          setSelectedBrick(t);
                          if (soundOn) playClick();
                        }}
                        className="group flex w-40 flex-col items-center gap-1.5"
                      >
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-extrabold text-[#e8dcc0] ring-1 ring-white/15">
                          Kekunci {idx + 1}
                        </span>
                        <div
                          className={cn("h-11 transition-all duration-150", isSel ? "-translate-y-1.5" : "group-hover:-translate-y-0.5")}
                          style={{
                            width: t === "S" ? 150 : t === "H" ? 78 : 42,
                            filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.4))",
                          }}
                        >
                          <div
                            className="h-full w-full rounded-[4px]"
                            style={isSel ? { boxShadow: "0 0 0 3px #fbbf24" } : { boxShadow: "0 0 0 2px rgba(255,255,255,0.12)" }}
                          >
                            <BrickFace type={t} seed={idx * 3 + 1} showLabel />
                          </div>
                        </div>
                        <span className={cn("text-sm font-extrabold", isSel ? "text-amber-300" : "text-white")}>
                          {info.labelMalay}
                        </span>
                        <span className="-mt-1 text-[11px] font-semibold text-[#cbb691]">
                          {info.labelEnglish} · {info.points} mata
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#e8dcc0]">
                          {info.widthLabel}
                        </span>
                        {currentCourse !== null &&
                          (need > 0 ? (
                            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold text-[#33261a]">
                              Perlu {need} lagi lapisan ini
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-[#8a755a]">Tidak perlu lapisan ini</span>
                          ))}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* controls */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  onClick={handleHint}
                  disabled={completed || currentCourse === null}
                  className="flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-[#33261a] shadow-sm transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Lightbulb size={16} /> Petunjuk{mode === "cabaran" ? " (−15)" : ""}
                </button>
                <button
                  onClick={handleUndo}
                  disabled={history.length === 0 || completed}
                  className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#6b4a2f] ring-1 ring-[#e7dcc2] transition hover:bg-[#f8f3e7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Undo2 size={16} /> Buang Bata Terakhir
                </button>
                <button
                  onClick={() => {
                    resetGame(selectedBondId);
                    if (soundOn) playClick();
                  }}
                  className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#6b4a2f] ring-1 ring-[#e7dcc2] transition hover:bg-[#f8f3e7]"
                >
                  <RotateCcw size={16} /> Mula Semula
                </button>
                <button
                  onClick={() => {
                    setShowGuide((g) => !g);
                    if (soundOn) playClick();
                  }}
                  className={cn(
                    "ml-auto flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold ring-1 transition",
                    showGuide
                      ? "bg-[#33261a] text-[#f7f0dd] ring-[#33261a]"
                      : "bg-white text-[#6b4a2f] ring-[#e7dcc2] hover:bg-[#f8f3e7]"
                  )}
                >
                  {showGuide ? <Eye size={16} /> : <EyeOff size={16} />} Panduan: {showGuide ? "Hidup" : "Mati"}
                </button>
              </div>
            </div>

            {/* ----- Right: guide ----- */}
            <div className="space-y-5">
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dcc2]">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#bc5233] text-white">
                    <BookOpen size={18} />
                  </span>
                  <div>
                    <h3 className="font-display text-base leading-tight font-extrabold text-[#33261a]">Panduan Corak</h3>
                    <p className="text-xs font-bold text-[#8a755a]">
                      {bond.nameMalay} · {bond.nameEnglish}
                    </p>
                  </div>
                </div>

                {showGuide ? (
                  <>
                    <div className="mt-4">
                      <MiniWall
                        bondId={selectedBondId}
                        highlightCourseFromBottom={currentCourse ?? undefined}
                        completedCoursesFromBottom={completedCoursesSet}
                        rowHeight={15}
                        showLabels
                      />
                      <p className="mt-1.5 text-center text-[11px] font-semibold text-[#8a755a]">
                        Lapisan 1 di bawah · Lapisan 5 di atas — bar oren = lapisan semasa
                      </p>
                    </div>

                    <div className="mt-3">
                      <BrickLegend types={bond.palette} />
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#5c4a36]">{bond.description}</p>

                    <ul className="mt-3 space-y-1.5">
                      {bond.characteristics.map((c) => (
                        <li key={c} className="flex gap-2 text-[13px] leading-snug font-medium text-[#5c4a36]">
                          <Check size={15} strokeWidth={3} className="mt-0.5 shrink-0 text-green-700" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4">
                      <p className="mb-1.5 text-[11px] font-extrabold tracking-widest text-[#8a755a] uppercase">
                        Susunan lapisan (bawah → atas)
                      </p>
                      <div className="space-y-1.5">
                        {courses.map((_, ci) => {
                          const info = getCourseInfo(selectedBondId, ci);
                          const isCur = ci === currentCourse;
                          const isDone = completedCoursesSet.has(ci);
                          return (
                            <div
                              key={ci}
                              className={cn(
                                "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-bold",
                                isCur
                                  ? "bg-[#fdeeda] text-[#9a3d1f] ring-1 ring-[#b84a2b]/50"
                                  : isDone
                                    ? "bg-[#edf5e3] text-green-800"
                                    : "bg-[#f8f3e7] text-[#7a6a52]"
                              )}
                            >
                              <span className="flex items-center gap-1.5">
                                {isDone && <Check size={13} strokeWidth={3} />}
                                Lapisan {ci + 1}
                                {isCur && <span className="rounded-full bg-[#b84a2b] px-1.5 py-px text-[9px] text-white">SEKARANG</span>}
                              </span>
                              <span className="text-[10px] font-semibold opacity-80">{info.sequenceText}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 rounded-xl bg-[#f8f3e7] p-3 ring-1 ring-[#eadfc6]">
                      <p className="text-[10px] font-extrabold tracking-widest text-[#8a755a] uppercase">Kegunaan</p>
                      <p className="mt-0.5 text-[13px] font-semibold text-[#5c4a36]">{bond.uses}</p>
                    </div>
                  </>
                ) : (
                  <div className="mt-4 text-center">
                    <EyeOff size={36} className="mx-auto text-[#cbb691]" />
                    <p className="mt-2 text-sm leading-relaxed font-semibold text-[#6b5843]">
                      Panduan disembunyikan — uji ingatan anda tentang corak {bond.nameMalay}!
                    </p>
                    <button
                      onClick={() => setShowGuide(true)}
                      className="mt-3 rounded-xl bg-[#33261a] px-4 py-2 text-sm font-extrabold text-[#f7f0dd] transition hover:bg-[#4a3826]"
                    >
                      Tunjukkan Panduan
                    </button>
                  </div>
                )}
              </div>

              {/* how to play */}
              <div className="rounded-3xl bg-[#33261a] p-5 text-[#f7f0dd] shadow-sm">
                <h3 className="flex items-center gap-2 font-display text-base font-extrabold">
                  <MousePointerClick size={18} className="text-[#e0a05a]" /> Cara Bermain
                </h3>
                <ol className="mt-3 space-y-2.5 text-[13px] leading-snug font-medium text-[#e8dcc0]">
                  {[
                    "Pilih jenis ikatan (English, Flemish atau Head Bond) di atas.",
                    "Pilih bata di dulang: Penjang (S), Kepala (H) atau Separuh (½).",
                    "Klik — atau seret — pada slot kosong di lapisan semasa.",
                    "Siapkan semua 5 lapisan dari bawah ke atas tanpa menyelaraskan sendi menegak!",
                  ].map((step, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[#bc5233] text-[11px] font-extrabold text-white">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-[#cbb691]">
                  Petua: tahan klik dan seret merentasi slot untuk menyusun banyak bata header dengan pantas.
                  Kekunci 1/2/3 menukar bata, H untuk petunjuk, Backspace untuk buang bata terakhir.
                </p>
              </div>

              {/* records */}
              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dcc2]">
                <h3 className="flex items-center gap-2 font-display text-base font-extrabold text-[#33261a]">
                  <Trophy size={17} className="text-amber-600" /> Rekod Anda
                </h3>
                <div className="mt-3 space-y-2">
                  {BOND_ORDER.map((id) => {
                    const rec = best[id];
                    return (
                      <div
                        key={id}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3 py-2 ring-1",
                          id === selectedBondId ? "bg-[#fdeeda] ring-[#b84a2b]/40" : "bg-[#f8f3e7] ring-[#eadfc6]"
                        )}
                      >
                        <span className="text-[13px] font-extrabold text-[#4a3a28]">{BONDS[id].shortLabel}</span>
                        {rec ? (
                          <span className="flex items-center gap-2">
                            <Stars value={rec.stars} size={13} />
                            <span className="text-xs font-extrabold text-[#8a6a3b]">{rec.bestScore} mata</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-[#b3a07d]">Belum siap</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= Learn section ================= */}
        <section id="belajar" className="mt-12 scroll-mt-24">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#33261a] text-[#f2c94c]">
              <GraduationCap size={19} />
            </span>
            <div>
              <h2 className="font-display text-xl leading-tight font-extrabold text-[#33261a]">Kenali Tiga Jenis Ikatan Bata</h2>
              <p className="text-xs font-semibold text-[#8a755a]">Perhatikan perbezaan corak — kemudian uji diri anda dalam permainan di atas</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {BOND_ORDER.map((id) => {
              const b = BONDS[id];
              return (
                <div key={id} className="flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dcc2]">
                  <MiniWall bondId={id} rowHeight={13} />
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-extrabold text-[#33261a]">{b.nameMalay}</h3>
                    <span className="text-[10px] font-extrabold tracking-widest text-[#a0805a] uppercase">{b.nameEnglish}</span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#5c4a36]">{b.description}</p>
                  <ul className="mt-2.5 flex-1 space-y-1.5">
                    {b.characteristics.map((c) => (
                      <li key={c} className="flex gap-2 text-xs leading-snug font-medium text-[#6b5843]">
                        <Check size={13} strokeWidth={3} className="mt-0.5 shrink-0 text-[#b84a2b]" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 rounded-xl bg-[#f8f3e7] p-2.5 text-xs font-semibold text-[#6b5843] ring-1 ring-[#eadfc6]">
                    <span className="font-extrabold text-[#4a3a28]">Kegunaan: </span>
                    {b.uses}
                  </div>
                  <button
                    onClick={() => handleSelectBond(id, true)}
                    className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#b84a2b] px-4 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#a03e21]"
                  >
                    <Hammer size={15} /> Main Ikatan {b.shortLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ================= Share modal ================= */}
      <AnimatePresence>
        {showShare && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#201812]/70 p-4 backdrop-blur-[2px]"
            onClick={() => setShowShare(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-[#33261a]">
                    <Share2 size={21} />
                  </span>
                  <div>
                    <h3 className="font-display text-lg leading-tight font-extrabold text-[#33261a]">Kongsi Permainan Ini</h3>
                    <p className="text-xs font-semibold text-[#8a755a]">Share this brick-bond game with anyone</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowShare(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4eee1] text-[#6b5843] transition hover:bg-[#efe5cf]"
                  aria-label="Tutup"
                >
                  <X size={16} />
                </button>
              </div>

              {isLocalFile && (
                <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed font-semibold text-amber-800 ring-1 ring-amber-200">
                  ⚠️ Anda membuka fail ini dari komputer anda (file://). Pautan di bawah hanya akan berfungsi
                  selepas permainan ini dimuat naik ke internet (contoh: Netlify, Vercel atau GitHub Pages) —
                  atau hantar terus fail <strong>index.html</strong> kepada rakan anda.
                </div>
              )}

              <label className="mt-4 block text-[11px] font-extrabold tracking-widest text-[#8a755a] uppercase">
                Pautan permainan / Game link
              </label>
              <div className="mt-1.5 flex gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-[#f8f3e7] px-3 py-2.5 ring-1 ring-[#eadfc6]">
                  <Link2 size={15} className="shrink-0 text-[#b84a2b]" />
                  <span className="truncate text-xs font-semibold text-[#6b5843]">{shareUrl}</span>
                </div>
                <button
                  onClick={() => void copyShareLink()}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#b84a2b] px-3.5 py-2.5 text-xs font-extrabold text-white transition hover:bg-[#a03e21]"
                >
                  {linkCopied ? <Check size={15} strokeWidth={3} /> : <Copy size={15} />}
                  {linkCopied ? "Disalin!" : "Salin"}
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 py-3 text-sm font-extrabold text-white transition hover:brightness-95"
                >
                  <MessageCircle size={17} /> WhatsApp
                </a>
                <a
                  href={telegramLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#229ed9] px-4 py-3 text-sm font-extrabold text-white transition hover:brightness-95"
                >
                  <Send size={17} /> Telegram
                </a>
                <a
                  href={facebookLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-4 py-3 text-sm font-extrabold text-white transition hover:brightness-95"
                >
                  <span className="font-display text-base leading-none font-black">f</span> Facebook
                </a>
                <button
                  onClick={() => void nativeShare()}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#33261a] px-4 py-3 text-sm font-extrabold text-[#f7f0dd] transition hover:bg-[#4a3826]"
                >
                  <Share2 size={17} /> Kongsi Lain…
                </button>
              </div>

              <p className="mt-4 text-center text-[11px] leading-relaxed font-semibold text-[#a0805a]">
                Tips untuk guru: muat naik permainan ini sekali (Netlify Drop / Vercel adalah percuma),
                kemudian kongsi satu pautan itu sahaja kepada semua pelajar.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="border-t border-[#e7dcc2] bg-[#efe7d3]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs font-semibold text-[#8a755a]">
          <p className="flex items-center gap-1.5">
            <BrickWall size={14} className="text-[#b84a2b]" /> Permainan pembelajaran ikatan bata — bina dari lapisan bawah, anjakkan sendi, dinding kekal kuat.
          </p>
          <div className="flex items-center gap-3">
            <p>English Bond · Flemish Bond · Head Bond</p>
            <button
              onClick={() => setShowShare(true)}
              className="flex items-center gap-1.5 rounded-full bg-[#33261a] px-3 py-1.5 text-[11px] font-extrabold text-[#f7f0dd] transition hover:bg-[#4a3826]"
            >
              <Share2 size={12} /> Kongsi / Share
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
