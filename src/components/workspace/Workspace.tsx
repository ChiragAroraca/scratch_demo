import { useState } from "react";
import type { BlockKind, DragSource, Sprite } from "../../types/types";
import { BlockView } from "./BlockView";

interface WorkspaceProps {
  sprite: Sprite;
  onUpdateKind: (blockId: string, newKind: BlockKind) => void;
  onDelete: (blockId: string) => void;
  onClearAll: () => void;
  onDragStart: (source: DragSource) => void;
  onDropAt: (targetParentId?: string, index?: number) => void;
}

export function Workspace({
  sprite,
  onUpdateKind,
  onDelete,
  onClearAll,
  onDragStart,
  onDropAt,
}: WorkspaceProps) {
  const [isOver, setIsOver] = useState(false);

  return (
    <div className="flex flex-col h-full bg-slate-50 border-r border-slate-200 flex-1 min-w-0">
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Script for
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
            {sprite.name}
          </span>
          <span className="text-xs text-slate-400">
            ({sprite.blocks.length} top-level blocks)
          </span>
        </div>
        {sprite.blocks.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer"
          >
            Clear Script
          </button>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsOver(false);
          onDropAt(undefined, undefined);
        }}
        className={`flex-1 p-5 overflow-y-auto transition-colors ${
          isOver ? "bg-indigo-50/50" : "bg-slate-50"
        }`}
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        {sprite.blocks.length === 0 ? (
          <div
            className={`h-full min-h-48 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center p-6 transition-colors ${
              isOver
                ? "border-indigo-400 bg-indigo-50/70"
                : "border-slate-300 bg-white/60"
            }`}
          >
            <div className="text-sm font-semibold text-slate-600 mb-1">
              Drop blocks here for {sprite.name}
            </div>
            <div className="text-xs text-slate-400 max-w-xs">
              Drag Motion, Looks, or Control blocks from the left palette, or click + Add to build your script.
            </div>
          </div>
        ) : (
          <div className="max-w-md flex flex-col">
            {sprite.blocks.map((blk, idx) => (
              <BlockView
                key={blk.id}
                block={blk}
                parentId={undefined}
                index={idx}
                onUpdateKind={onUpdateKind}
                onDelete={onDelete}
                onDragStart={onDragStart}
                onDropAt={onDropAt}
              />
            ))}
            <div className="h-16" />
          </div>
        )}
      </div>
    </div>
  );
}
