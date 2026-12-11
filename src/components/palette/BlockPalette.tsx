import { useState } from "react";
import {
  categoryColor,
  type BlockKind,
  type Category,
  type DragSource,
} from "../../types/types";

interface BlockPaletteProps {
  onDragStart: (source: DragSource) => void;
  onQuickAdd: (kind: BlockKind) => void;
}

const CATEGORIES: {
  cat: Category;
  name: string;
  dotColor: string;
  ringColor: string;
}[] = [
  { cat: "Motion", name: "Motion", dotColor: "bg-blue-500", ringColor: "ring-blue-300" },
  { cat: "Looks", name: "Looks", dotColor: "bg-purple-500", ringColor: "ring-purple-300" },
  { cat: "Control", name: "Control", dotColor: "bg-amber-500", ringColor: "ring-amber-300" },
];

const PALETTE_ITEMS: { cat: Category; label: string; kind: BlockKind }[] = [
  { cat: "Motion", label: "Move 10 steps", kind: { type: "MoveSteps", steps: 10 } },
  { cat: "Motion", label: "Turn 15 degrees", kind: { type: "TurnDegrees", degrees: 15 } },
  { cat: "Motion", label: "Go to x: 0 y: 0", kind: { type: "GoToXY", x: 0, y: 0 } },
  { cat: "Looks", label: "Say Hello! for 2 seconds", kind: { type: "SayFor", text: "Hello!", seconds: 2 } },
  { cat: "Looks", label: "Think Hmm... for 2 seconds", kind: { type: "ThinkFor", text: "Hmm...", seconds: 2 } },
  { cat: "Control", label: "Repeat 10 times", kind: { type: "Repeat", count: 10, children: [] } },
];

export function BlockPalette({ onDragStart, onQuickAdd }: BlockPaletteProps) {
  const [activeCat, setActiveCat] = useState<Category>("Motion");

  return (
    <div className="flex h-full bg-white border-r border-slate-200 select-none">
      <div className="w-20 border-r border-slate-200 bg-slate-50 flex flex-col items-center py-3 gap-3 shrink-0">
        {CATEGORIES.map(({ cat, name, dotColor, ringColor }) => {
          const isActive = activeCat === cat;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`flex flex-col items-center gap-1 w-16 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full ${dotColor} ${
                  isActive ? `ring-4 ${ringColor}` : ""
                }`}
              />
              <span>{name}</span>
            </button>
          );
        })}
      </div>

      <div className="w-60 p-3 overflow-y-auto flex flex-col gap-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {activeCat} Blocks
        </div>
        <div className="flex flex-col gap-2.5">
          {PALETTE_ITEMS.filter((item) => item.cat === activeCat).map(
            ({ cat, label, kind }) => (
              <div
                key={label}
                draggable
                onDragStart={(e) => {
                  e.stopPropagation();
                  e.dataTransfer.effectAllowed = "copy";
                  e.dataTransfer.setData("text/plain", "scratch-palette-block");
                  onDragStart({ source: "Palette", kind });
                }}
                onClick={() => onQuickAdd(kind)}
                title="Drag to workspace or click to add"
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border-b-4 text-white text-sm font-medium shadow-sm cursor-grab active:cursor-grabbing select-none transition-transform hover:scale-[1.02] ${categoryColor(
                  cat
                )}`}
              >
                <span>{label}</span>
                <span className="text-xs opacity-75 group-hover:opacity-100 bg-white/20 px-1.5 py-0.5 rounded">
                  + Add
                </span>
              </div>
            )
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed">
          Tip: Drag any block into the script area or inside a Repeat loop, or click + Add.
        </div>
      </div>
    </div>
  );
}
