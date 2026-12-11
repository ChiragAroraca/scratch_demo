export type Category = "Motion" | "Looks" | "Control";

export type BlockKind =
  | { type: "MoveSteps"; steps: number }
  | { type: "TurnDegrees"; degrees: number }
  | { type: "GoToXY"; x: number; y: number }
  | { type: "SayFor"; text: string; seconds: number }
  | { type: "ThinkFor"; text: string; seconds: number }
  | { type: "Repeat"; count: number; children: Block[] };

export interface Block {
  id: string;
  kind: BlockKind;
}

export type BubbleKind = "Say" | "Think";

export interface Bubble {
  kind: BubbleKind;
  text: string;
  expiresAt: number;
}

export type SpriteCostume = "Cat" | "Dog" | "Robot" | "Rocket" | "Dino";

export interface Sprite {
  id: string;
  name: string;
  costume: SpriteCostume;
  x: number;
  y: number;
  direction: number; // degrees: 0 = right, 90 = down, 180 = left, 270 = up
  blocks: Block[];
  bubble?: Bubble;
}

export type DragSource =
  | { source: "Palette"; kind: BlockKind }
  | { source: "Workspace"; blockId: string; parentId?: string };

export interface CollisionEvent {
  spriteAName: string;
  spriteBName: string;
  timestamp: number;
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function categoryColor(cat: Category): string {
  switch (cat) {
    case "Motion":
      return "bg-blue-500 border-blue-600";
    case "Looks":
      return "bg-purple-500 border-purple-600";
    case "Control":
      return "bg-amber-500 border-amber-600";
  }
}

export function blockCategory(kind: BlockKind): Category {
  switch (kind.type) {
    case "MoveSteps":
    case "TurnDegrees":
    case "GoToXY":
      return "Motion";
    case "SayFor":
    case "ThinkFor":
      return "Looks";
    case "Repeat":
      return "Control";
  }
}

export function cloneBlockKind(kind: BlockKind): Block {
  if (kind.type === "Repeat") {
    return {
      id: newId(),
      kind: {
        type: "Repeat",
        count: kind.count,
        children: kind.children.map((c) => cloneBlockKind(c.kind)),
      },
    };
  }
  return { id: newId(), kind: { ...kind } };
}
