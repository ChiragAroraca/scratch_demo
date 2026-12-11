import { useState } from "react";
import type { Sprite, SpriteCostume } from "../../types/types";
import { SpriteAssets } from "./SpriteAssets";

interface SpriteListProps {
  sprites: Sprite[];
  selectedSpriteId: string;
  onSelectSprite: (id: string) => void;
  onAddSprite: (costume: SpriteCostume) => void;
  onDeleteSprite: (id: string) => void;
  onUpdateSpriteProps: (
    id: string,
    name: string,
    x: number,
    y: number,
    direction: number
  ) => void;
}

const COSTUMES: SpriteCostume[] = ["Cat", "Dog", "Robot", "Rocket", "Dino"];

function parseNum(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function SpriteList({
  sprites,
  selectedSpriteId,
  onSelectSprite,
  onAddSprite,
  onDeleteSprite,
  onUpdateSpriteProps,
}: SpriteListProps) {
  const [showPicker, setShowPicker] = useState(false);
  const selected = sprites.find((s) => s.id === selectedSpriteId);

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      {selected && (
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs">
          <div className="grid grid-cols-4 gap-2 items-center text-xs">
            <div className="col-span-2 flex items-center gap-1.5">
              <span className="text-slate-400 font-semibold">Sprite</span>
              <input
                type="text"
                value={selected.name}
                onChange={(e) =>
                  onUpdateSpriteProps(
                    selected.id,
                    e.target.value,
                    selected.x,
                    selected.y,
                    selected.direction
                  )
                }
                className="w-full px-2 py-1 rounded-md border border-slate-200 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-semibold">X</span>
              <input
                type="number"
                value={Math.round(selected.x)}
                onChange={(e) =>
                  onUpdateSpriteProps(
                    selected.id,
                    selected.name,
                    parseNum(e.target.value, selected.x),
                    selected.y,
                    selected.direction
                  )
                }
                className="w-full px-1.5 py-1 rounded-md border border-slate-200 text-slate-800 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-slate-400 font-semibold">Y</span>
              <input
                type="number"
                value={Math.round(selected.y)}
                onChange={(e) =>
                  onUpdateSpriteProps(
                    selected.id,
                    selected.name,
                    selected.x,
                    parseNum(e.target.value, selected.y),
                    selected.direction
                  )
                }
                className="w-full px-1.5 py-1 rounded-md border border-slate-200 text-slate-800 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-semibold">Direction°</span>
              <input
                type="number"
                value={Math.round(selected.direction)}
                onChange={(e) =>
                  onUpdateSpriteProps(
                    selected.id,
                    selected.name,
                    selected.x,
                    selected.y,
                    parseNum(e.target.value, selected.direction)
                  )
                }
                className="w-16 px-1.5 py-1 rounded-md border border-slate-200 text-slate-800 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <span className="text-[11px] text-slate-400">
              {selected.blocks.length} blocks in script
            </span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs flex-1 min-h-0 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Sprites ({sprites.length})
          </span>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              + Add Sprite
            </button>
            {showPicker && (
              <div className="absolute right-0 bottom-full mb-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-40 grid grid-cols-3 gap-1.5">
                {COSTUMES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      onAddSprite(c);
                      setShowPicker(false);
                    }}
                    className="flex flex-col items-center gap-1 p-1.5 rounded-lg hover:bg-indigo-50 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <SpriteAssets costume={c} size={32} />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 overflow-y-auto pt-1">
          {sprites.map((s) => {
            const isSelected = s.id === selectedSpriteId;
            return (
              <div
                key={s.id}
                onClick={() => onSelectSprite(s.id)}
                className={`relative group flex flex-col items-center gap-1 p-2 rounded-xl border-2 cursor-pointer transition-all ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/50 shadow-xs"
                    : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
                }`}
              >
                {sprites.length > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSprite(s.id);
                    }}
                    title="Delete sprite"
                    className="opacity-0 group-hover:opacity-100 absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center cursor-pointer"
                  >
                    ×
                  </button>
                )}
                <SpriteAssets costume={s.costume} size={38} />
                <span className="text-[11px] font-semibold text-slate-700 truncate w-full text-center">
                  {s.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
