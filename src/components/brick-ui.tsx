import { cn } from "../utils/cn";
import {
  BRICK_INFO,
  brickColor,
  getAllCourses,
  type BondId,
  type BrickType,
} from "../lib/bonds";

/* ---------------- Brick face ---------------- */

export function BrickFace({
  type,
  seed = 0,
  className,
  showLabel = false,
}: {
  type: BrickType;
  seed?: number;
  className?: string;
  showLabel?: boolean;
}) {
  const color = brickColor(type, seed);
  // deterministic speckles
  const dots = [
    { left: "18%", top: "30%" },
    { left: "52%", top: "62%" },
    { left: "76%", top: "26%" },
    { left: "34%", top: "70%" },
  ];
  const dotsToShow = type === "S" ? dots : type === "H" ? dots.slice(0, 2) : dots.slice(0, 1);

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden rounded-[3px] select-none", className)}
      style={{
        backgroundColor: color,
        boxShadow:
          "inset 0 2px 0 rgba(255,255,255,0.28), inset 0 -3px 0 rgba(0,0,0,0.22), inset 2px 0 0 rgba(255,255,255,0.10), inset -2px 0 0 rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.25)",
        border: "1px solid rgba(60,20,8,0.35)",
      }}
    >
      {/* header end-grain lines */}
      {type === "H" && (
        <>
          <div className="absolute top-0 bottom-0 w-px bg-black/20" style={{ left: "33%" }} />
          <div className="absolute top-0 bottom-0 w-px bg-black/20" style={{ left: "66%" }} />
          <div className="absolute top-0 bottom-0 w-px bg-white/10" style={{ left: "36%" }} />
        </>
      )}
      {/* stretcher long grooves */}
      {type === "S" && (
        <>
          <div className="absolute left-[6%] right-[6%] top-[32%] h-px bg-black/15" />
          <div className="absolute left-[6%] right-[6%] top-[64%] h-px bg-white/10" />
        </>
      )}
      {/* half-brick hatch marks */}
      {type === "Q" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-[70%] w-px rotate-12 bg-black/25" />
        </div>
      )}
      {dotsToShow.map((d, i) => (
        <span
          key={i}
          className="absolute h-[5px] w-[5px] rounded-full bg-black/15"
          style={{ left: d.left, top: d.top }}
        />
      ))}
      {showLabel && (
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold tracking-wide text-white/90">
          {type === "S" ? "S" : type === "H" ? "H" : "½"}
        </span>
      )}
    </div>
  );
}

/* ---------------- Mini wall diagram ---------------- */

export function MiniWall({
  bondId,
  highlightCourseFromBottom,
  completedCoursesFromBottom,
  rowHeight = 12,
  showLabels = false,
  className,
}: {
  bondId: BondId;
  highlightCourseFromBottom?: number;
  completedCoursesFromBottom?: Set<number>;
  rowHeight?: number;
  showLabels?: boolean;
  className?: string;
}) {
  const courses = getAllCourses(bondId);
  // render top course first
  const order = courses.map((_, i) => i).reverse();

  return (
    <div className={cn("w-full rounded-lg bg-[#d8c8a6] p-2", className)} style={{ boxShadow: "inset 0 2px 6px rgba(0,0,0,0.15)" }}>
      <div className="flex flex-col gap-[3px]">
        {order.map((courseIdx) => {
          const slots = courses[courseIdx];
          const isHighlighted = highlightCourseFromBottom === courseIdx;
          const isCompleted = completedCoursesFromBottom?.has(courseIdx);
          return (
            <div key={courseIdx} className="flex items-center gap-2">
              {showLabels && (
                <span
                  className={cn(
                    "w-7 shrink-0 text-right text-[10px] font-bold",
                    isHighlighted ? "text-[#b84a2b]" : "text-[#7a6a52]"
                  )}
                >
                  L{courseIdx + 1}
                </span>
              )}
              <div
                className={cn(
                  "flex flex-1 gap-[2px] rounded-[3px] p-[2px]",
                  isHighlighted && "bg-[#b84a2b]/15 ring-2 ring-[#b84a2b]"
                )}
              >
                {slots.map((slot, si) => (
                  <div
                    key={si}
                    style={{
                      flexGrow: slot.width * 10,
                      flexBasis: 0,
                      height: rowHeight,
                      backgroundColor: brickColor(slot.type, courseIdx * 3 + si),
                      opacity: isCompleted || highlightCourseFromBottom === undefined ? 1 : isHighlighted ? 1 : 0.55,
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.2)",
                      border: "1px solid rgba(60,20,8,0.3)",
                    }}
                    className="rounded-[2px]"
                  />
                ))}
              </div>
              {showLabels && isHighlighted && (
                <span className="shrink-0 text-[10px] font-extrabold text-[#b84a2b]">← SEKARANG</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Legend ---------------- */

export function BrickLegend({ types }: { types: BrickType[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {types.map((t) => (
        <div key={t} className="flex items-center gap-2 rounded-full bg-[#f4eee1] py-1 pr-3 pl-1.5 ring-1 ring-[#e2d5bd]">
          <div style={{ width: t === "S" ? 34 : t === "H" ? 18 : 11, height: 14 }}>
            <BrickFace type={t} seed={t.charCodeAt(0)} />
          </div>
          <span className="text-xs font-bold text-[#4a3a28]">
            {BRICK_INFO[t].labelMalay} <span className="font-medium text-[#8a755a]">({BRICK_INFO[t].labelEnglish})</span>
          </span>
        </div>
      ))}
    </div>
  );
}
