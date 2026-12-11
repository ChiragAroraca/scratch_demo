import { useState } from "react";
import {
  blockCategory,
  categoryColor,
  type Block,
  type BlockKind,
  type DragSource,
} from "../../types/types";

interface BlockViewProps {
  block: Block;
  parentId?: string;
  index: number;
  onUpdateKind: (blockId: string, newKind: BlockKind) => void;
  onDelete: (blockId: string) => void;
  onDragStart: (source: DragSource) => void;
  onDropAt: (targetParentId?: string, index?: number) => void;
}

function parseNum(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function BlockView({
  block,
  parentId,
  index,
  onUpdateKind,
  onDelete,
  onDragStart,
  onDropAt,
}: BlockViewProps) {
  const [isOverBefore, setIsOverBefore] = useState(false);
  const [isOverInside, setIsOverInside] = useState(false);

  const cat = blockCategory(block.kind);
  const colorClass = categoryColor(cat);

  const inputClass =
    "w-14 px-1.5 py-0.5 rounded-full bg-white text-slate-900 text-xs font-semibold text-center focus:outline-none focus:ring-2 focus:ring-white/80";
  const textInputClass =
    "w-24 px-2 py-0.5 rounded-full bg-white text-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-white/80";

  const renderContent = () => {
    switch (block.kind.type) {
      case "MoveSteps": {
        const { steps } = block.kind;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Move</span>
            <input
              type="number"
              value={steps}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "MoveSteps",
                  steps: parseNum(e.target.value, 0),
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
            <span>steps</span>
          </div>
        );
      }

      case "TurnDegrees": {
        const { degrees } = block.kind;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Turn</span>
            <input
              type="number"
              value={degrees}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "TurnDegrees",
                  degrees: parseNum(e.target.value, 0),
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
            <span>degrees</span>
          </div>
        );
      }

      case "GoToXY": {
        const { x, y } = block.kind;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Go to x:</span>
            <input
              type="number"
              value={x}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "GoToXY",
                  x: parseNum(e.target.value, 0),
                  y,
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
            <span>y:</span>
            <input
              type="number"
              value={y}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "GoToXY",
                  x,
                  y: parseNum(e.target.value, 0),
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
          </div>
        );
      }

      case "SayFor": {
        const { text, seconds } = block.kind;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Say</span>
            <input
              type="text"
              value={text}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "SayFor",
                  text: e.target.value,
                  seconds,
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={textInputClass}
            />
            <span>for</span>
            <input
              type="number"
              min={0.1}
              step={0.5}
              value={seconds}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "SayFor",
                  text,
                  seconds: Math.max(0.1, parseNum(e.target.value, 1)),
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
            <span>secs</span>
          </div>
        );
      }

      case "ThinkFor": {
        const { text, seconds } = block.kind;
        return (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>Think</span>
            <input
              type="text"
              value={text}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "ThinkFor",
                  text: e.target.value,
                  seconds,
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={textInputClass}
            />
            <span>for</span>
            <input
              type="number"
              min={0.1}
              step={0.5}
              value={seconds}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "ThinkFor",
                  text,
                  seconds: Math.max(0.1, parseNum(e.target.value, 1)),
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
            <span>secs</span>
          </div>
        );
      }

      case "Repeat": {
        const { count, children } = block.kind;
        return (
          <div className="flex items-center gap-1.5">
            <span>Repeat</span>
            <input
              type="number"
              min={1}
              max={500}
              value={count}
              onChange={(e) =>
                onUpdateKind(block.id, {
                  type: "Repeat",
                  count: Math.max(1, Math.floor(parseNum(e.target.value, 1))),
                  children,
                })
              }
              onMouseDown={(e) => e.stopPropagation()}
              className={inputClass}
            />
            <span>times</span>
          </div>
        );
      }
    }
  };

  return (
    <div className="flex flex-col">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOverBefore(true);
        }}
        onDragLeave={() => setIsOverBefore(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOverBefore(false);
          onDropAt(parentId, index);
        }}
        className={`h-2 rounded transition-all ${
          isOverBefore ? "bg-indigo-400 h-3 my-0.5" : "bg-transparent"
        }`}
      />

      {block.kind.type === "Repeat" ? (
        <div
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", "scratch-block");
            onDragStart({ source: "Workspace", blockId: block.id, parentId });
          }}
          className="rounded-lg border-l-4 border-amber-600 bg-amber-500/15 p-1 shadow-sm"
        >
          <div
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md border-b-2 text-white text-sm font-medium cursor-grab active:cursor-grabbing ${colorClass}`}
          >
            {renderContent()}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(block.id);
              }}
              title="Remove block"
              className="text-white/75 hover:text-white hover:bg-black/15 rounded px-1.5 py-0.5 text-xs font-bold cursor-pointer"
            >
              ×
            </button>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsOverInside(true);
            }}
            onDragLeave={(e) => {
              e.stopPropagation();
              setIsOverInside(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsOverInside(false);
              onDropAt(block.id, undefined);
            }}
            className={`ml-3 pl-2 py-2 min-h-12 rounded-b-md border-l-2 border-dashed transition-colors flex flex-col ${
              isOverInside
                ? "border-amber-600 bg-amber-100/70"
                : "border-amber-400/70 bg-white/70"
            }`}
          >
            {block.kind.children.length === 0 ? (
              <div className="text-xs text-amber-700/70 italic py-2 px-2">
                Drop blocks inside Repeat
              </div>
            ) : (
              block.kind.children.map((child, childIdx) => (
                <BlockView
                  key={child.id}
                  block={child}
                  parentId={block.id}
                  index={childIdx}
                  onUpdateKind={onUpdateKind}
                  onDelete={onDelete}
                  onDragStart={onDragStart}
                  onDropAt={onDropAt}
                />
              ))
            )}
          </div>

          <div className="h-2.5 bg-amber-500 rounded-b-md border-b-2 border-amber-600" />
        </div>
      ) : (
        <div
          draggable
          onDragStart={(e) => {
            e.stopPropagation();
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", "scratch-block");
            onDragStart({ source: "Workspace", blockId: block.id, parentId });
          }}
          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border-b-4 text-white text-sm font-medium shadow-sm cursor-grab active:cursor-grabbing select-none ${colorClass}`}
        >
          {renderContent()}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(block.id);
            }}
            title="Remove block"
            className="text-white/75 hover:text-white hover:bg-black/15 rounded px-1.5 py-0.5 text-xs font-bold cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
