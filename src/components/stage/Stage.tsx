import { useRef, useState } from "react";
import type { CollisionEvent, Sprite } from "../../types/types";
import { SpriteAssets } from "./SpriteAssets";

interface StageProps {
  sprites: Sprite[];
  selectedSpriteId: string;
  isPlaying: boolean;
  lastCollision?: CollisionEvent;
  onSelectSprite: (id: string) => void;
  onMoveSprite: (id: string, x: number, y: number) => void;
}

const STAGE_WIDTH = 480;
const STAGE_HEIGHT = 360;

function clamp(v: number, minV: number, maxV: number): number {
  return Math.max(minV, Math.min(maxV, v));
}

export function Stage({
  sprites,
  selectedSpriteId,
  isPlaying,
  lastCollision,
  onSelectSprite,
  onMoveSprite,
}: StageProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggingId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const scaleX = STAGE_WIDTH / rect.width;
    const scaleY = STAGE_HEIGHT / rect.height;
    const localX = (e.clientX - rect.left) * scaleX;
    const localY = (e.clientY - rect.top) * scaleY;
    const x = clamp(Math.round(localX - STAGE_WIDTH / 2), -220, 220);
    const y = clamp(Math.round(STAGE_HEIGHT / 2 - localY), -160, 160);
    onMoveSprite(draggingId, x, y);
  };

  const stopDrag = () => setDraggingId(null);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Stage
          </span>
          {isPlaying && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Running
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowGrid((g) => !g)}
          className="text-xs text-slate-500 hover:text-slate-700 px-2 py-0.5 rounded border border-slate-200 bg-white cursor-pointer"
        >
          {showGrid ? "Hide Grid" : "Show Grid"}
        </button>
      </div>

      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className="relative w-[480px] h-[360px] bg-white rounded-xl border-2 border-slate-200 shadow-sm overflow-hidden select-none"
      >
        {showGrid && (
          <>
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)",
                backgroundSize: "40px 40px",
                backgroundPosition: "center center",
              }}
            />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-300/70 pointer-events-none" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-slate-300/70 pointer-events-none" />
          </>
        )}

        {lastCollision && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5 pointer-events-none whitespace-nowrap">
            <span>
              Collision: {lastCollision.spriteAName} &amp; {lastCollision.spriteBName} swapped scripts
            </span>
          </div>
        )}

        {sprites.map((s) => {
          const leftPx = STAGE_WIDTH / 2 + s.x;
          const topPx = STAGE_HEIGHT / 2 - s.y;
          const isSelected = s.id === selectedSpriteId;
          const isDraggingThis = draggingId === s.id;
          const isWaving = s.bubble?.kind === "Say";
          const isThinking = s.bubble?.kind === "Think";

          return (
            <div
              key={s.id}
              onMouseDown={(e) => {
                e.stopPropagation();
                onSelectSprite(s.id);
                setDraggingId(s.id);
              }}
              style={{
                left: `${leftPx}px`,
                top: `${topPx}px`,
                transform: "translate(-50%, -50%)",
              }}
              className={`absolute cursor-grab active:cursor-grabbing ${
                isDraggingThis ? "" : "transition-[left,top] duration-100 ease-linear"
              } ${isSelected ? "z-20" : "z-10"}`}
            >
              {s.bubble && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 pointer-events-none animate-pop-in">
                  {s.bubble.kind === "Say" ? (
                    <div className="relative bg-white border-2 border-slate-700 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-2xl shadow-md whitespace-nowrap max-w-[180px] truncate flex items-center gap-1">
                      <span>👋</span>
                      <span>{s.bubble.text}</span>
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white border-r-2 border-b-2 border-slate-700 rotate-45 -mt-1.5" />
                    </div>
                  ) : (
                    <div className="relative flex flex-col items-center">
                      <div className="bg-white border-2 border-purple-500 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-full shadow-md whitespace-nowrap max-w-[180px] truncate">
                        {s.bubble.text}
                      </div>
                      <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-purple-500 mt-0.5" />
                      <div className="w-1.5 h-1.5 rounded-full bg-white border border-purple-500 mt-0.5" />
                    </div>
                  )}
                </div>
              )}

              <div className={isPlaying && !isDraggingThis ? "animate-sprite-bob" : ""}>
                <div
                  style={{ transform: `rotate(${s.direction}deg)` }}
                  className={`rounded-full p-1 transition-transform duration-100 ease-linear ${
                    isSelected ? "ring-2 ring-indigo-500/70 bg-indigo-50/30" : ""
                  }`}
                >
                  <SpriteAssets
                    costume={s.costume}
                    size={56}
                    isWaving={isWaving}
                    isThinking={isThinking}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
