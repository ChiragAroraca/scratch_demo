import { useEffect, useRef, useState } from "react";
import { Header } from "./components/layout/Header";
import { BlockPalette } from "./components/palette/BlockPalette";
import { SpriteList } from "./components/stage/SpriteList";
import { Stage } from "./components/stage/Stage";
import { Workspace } from "./components/workspace/Workspace";
import {
  cloneBlockKind,
  newId,
  type Block,
  type BlockKind,
  type CollisionEvent,
  type DragSource,
  type Sprite,
  type SpriteCostume,
} from "./types/types";
import {
  containsBlockId,
  insertBlockAt,
  removeBlockById,
  updateBlockKind,
} from "./utils/blockHelpers";
import { initEngine, stepTick } from "./utils/engine";

function makeInitialSprites(): Sprite[] {
  return [
    {
      id: "sprite_cat",
      name: "Cat",
      costume: "Cat",
      x: -110,
      y: 0,
      direction: 0,
      blocks: [
        {
          id: "init_rep_1",
          kind: {
            type: "Repeat",
            count: 25,
            children: [
              { id: "init_move_1", kind: { type: "MoveSteps", steps: 10 } },
            ],
          },
        },
      ],
    },
    {
      id: "sprite_dino",
      name: "Dino",
      costume: "Dino",
      x: 110,
      y: 0,
      direction: 0,
      blocks: [
        {
          id: "init_rep_2",
          kind: {
            type: "Repeat",
            count: 25,
            children: [
              { id: "init_move_2", kind: { type: "MoveSteps", steps: -10 } },
            ],
          },
        },
      ],
    },
  ];
}

export default function App() {
  const [sprites, setSprites] = useState<Sprite[]>(() => makeInitialSprites());
  const [selectedSpriteId, setSelectedSpriteId] = useState("sprite_cat");
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastCollision, setLastCollision] = useState<CollisionEvent | undefined>(
    undefined
  );

  const dragSourceRef = useRef<DragSource | null>(null);
  const spritesRef = useRef(sprites);
  spritesRef.current = sprites;
  const engineRef = useRef(initEngine(sprites));

  useEffect(() => {
    if (!isPlaying) return;

    const timerId = window.setInterval(() => {
      const now = Date.now();
      const { nextSprites, nextEngine, collisionEvent, anyActive } = stepTick(
        spritesRef.current,
        engineRef.current,
        now
      );
      engineRef.current = nextEngine;
      setSprites(nextSprites);

      if (collisionEvent) {
        setLastCollision(collisionEvent);
      }
      if (!anyActive) {
        setIsPlaying(false);
      }
    }, 110);

    return () => window.clearInterval(timerId);
  }, [isPlaying]);

  useEffect(() => {
    if (!lastCollision) return;
    const t = window.setTimeout(() => setLastCollision(undefined), 3000);
    return () => window.clearTimeout(t);
  }, [lastCollision]);

  const activeSprite =
    sprites.find((s) => s.id === selectedSpriteId) ?? sprites[0];

  const updateSelectedBlocks = (updater: (blocks: Block[]) => Block[]) => {
    setSprites((prev) =>
      prev.map((s) =>
        s.id === activeSprite.id ? { ...s, blocks: updater(s.blocks) } : s
      )
    );
  };

  const handleQuickAdd = (kind: BlockKind) => {
    const blk = cloneBlockKind(kind);
    updateSelectedBlocks((blocks) => insertBlockAt(blocks, blk));
  };

  const handleUpdateBlockKind = (blockId: string, newKind: BlockKind) => {
    updateSelectedBlocks((blocks) => updateBlockKind(blocks, blockId, newKind));
  };

  const handleDeleteBlock = (blockId: string) => {
    updateSelectedBlocks((blocks) => removeBlockById(blocks, blockId)[0]);
  };

  const handleDropAt = (targetParentId?: string, index?: number) => {
    const src = dragSourceRef.current;
    if (!src) return;

    if (src.source === "Palette") {
      const blk = cloneBlockKind(src.kind);
      updateSelectedBlocks((blocks) =>
        insertBlockAt(blocks, blk, targetParentId, index)
      );
      dragSourceRef.current = null;
      return;
    }

    const draggedId = src.blockId;
    updateSelectedBlocks((blocks) => {
      const [without, removed] = removeBlockById(blocks, draggedId);
      if (!removed) return blocks;
      if (targetParentId && containsBlockId(removed, targetParentId)) {
        return blocks;
      }
      return insertBlockAt(without, removed, targetParentId, index);
    });
    dragSourceRef.current = null;
  };

  const handlePlay = () => {
    setLastCollision(undefined);
    const cleanSprites = sprites.map((s) => ({ ...s, bubble: undefined }));
    setSprites(cleanSprites);
    engineRef.current = initEngine(cleanSprites);
    setIsPlaying(true);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setSprites((prev) => prev.map((s) => ({ ...s, bubble: undefined })));
  };

  const handleResetDemo = () => {
    setIsPlaying(false);
    setLastCollision(undefined);
    const fresh = makeInitialSprites();
    setSprites(fresh);
    setSelectedSpriteId("sprite_cat");
    engineRef.current = initEngine(fresh);
  };

  const handleAddSprite = (costume: SpriteCostume) => {
    const count = sprites.length + 1;
    const id = newId();
    const offset = ((count * 35) % 140) - 70;
    const newSprite: Sprite = {
      id,
      name: `${costume} ${count}`,
      costume,
      x: offset,
      y: offset / 2,
      direction: 0,
      blocks: [],
    };
    setSprites((prev) => [...prev, newSprite]);
    setSelectedSpriteId(id);
  };

  const handleDeleteSprite = (id: string) => {
    if (sprites.length <= 1) return;
    const next = sprites.filter((s) => s.id !== id);
    setSprites(next);
    if (selectedSpriteId === id) {
      setSelectedSpriteId(next[0].id);
    }
  };

  const handleMoveSprite = (id: string, x: number, y: number) => {
    setSprites((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  };

  const handleUpdateSpriteProps = (
    id: string,
    name: string,
    x: number,
    y: number,
    direction: number
  ) => {
    setSprites((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name, x, y, direction } : s))
    );
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 text-slate-900 overflow-hidden">
      <Header
        isPlaying={isPlaying}
        onPlay={handlePlay}
        onStop={handleStop}
        onResetDemo={handleResetDemo}
      />

      <main className="flex-1 flex min-h-0">
        <BlockPalette
          onDragStart={(src) => {
            dragSourceRef.current = src;
          }}
          onQuickAdd={handleQuickAdd}
        />

        <Workspace
          sprite={activeSprite}
          onUpdateKind={handleUpdateBlockKind}
          onDelete={handleDeleteBlock}
          onClearAll={() => updateSelectedBlocks(() => [])}
          onDragStart={(src) => {
            dragSourceRef.current = src;
          }}
          onDropAt={handleDropAt}
        />

        <div className="w-[512px] shrink-0 p-4 bg-slate-100 flex flex-col gap-4 overflow-y-auto">
          <Stage
            sprites={sprites}
            selectedSpriteId={activeSprite.id}
            isPlaying={isPlaying}
            lastCollision={lastCollision}
            onSelectSprite={setSelectedSpriteId}
            onMoveSprite={handleMoveSprite}
          />

          <SpriteList
            sprites={sprites}
            selectedSpriteId={activeSprite.id}
            onSelectSprite={setSelectedSpriteId}
            onAddSprite={handleAddSprite}
            onDeleteSprite={handleDeleteSprite}
            onUpdateSpriteProps={handleUpdateSpriteProps}
          />
        </div>
      </main>
    </div>
  );
}
