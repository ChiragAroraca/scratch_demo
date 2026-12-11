import type { Block, BlockKind } from "../types/types";

export function removeBlockById(
  blocks: Block[],
  targetId: string
): [Block[], Block | undefined] {
  let removed: Block | undefined = undefined;

  const next = blocks
    .map((b): Block | null => {
      if (b.id === targetId) {
        removed = b;
        return null;
      }
      if (b.kind.type === "Repeat") {
        const [nextChildren, foundInChild] = removeBlockById(
          b.kind.children,
          targetId
        );
        if (foundInChild !== undefined) {
          removed = foundInChild;
        }
        return {
          ...b,
          kind: { ...b.kind, children: nextChildren },
        };
      }
      return b;
    })
    .filter((b): b is Block => b !== null);

  return [next, removed];
}

export function updateBlockKind(
  blocks: Block[],
  targetId: string,
  newKind: BlockKind
): Block[] {
  return blocks.map((b) => {
    if (b.id === targetId) {
      return { ...b, kind: newKind };
    }
    if (b.kind.type === "Repeat") {
      return {
        ...b,
        kind: {
          ...b.kind,
          children: updateBlockKind(b.kind.children, targetId, newKind),
        },
      };
    }
    return b;
  });
}

export function insertBlockAt(
  blocks: Block[],
  blockToInsert: Block,
  targetParentId?: string,
  index?: number
): Block[] {
  if (targetParentId === undefined) {
    const idx =
      index !== undefined
        ? Math.min(Math.max(0, index), blocks.length)
        : blocks.length;
    return [...blocks.slice(0, idx), blockToInsert, ...blocks.slice(idx)];
  }

  return blocks.map((b) => {
    if (b.id === targetParentId && b.kind.type === "Repeat") {
      return {
        ...b,
        kind: {
          ...b.kind,
          children: insertBlockAt(b.kind.children, blockToInsert, undefined, index),
        },
      };
    }
    if (b.kind.type === "Repeat") {
      return {
        ...b,
        kind: {
          ...b.kind,
          children: insertBlockAt(
            b.kind.children,
            blockToInsert,
            targetParentId,
            index
          ),
        },
      };
    }
    return b;
  });
}

export function containsBlockId(b: Block, targetId: string): boolean {
  if (b.id === targetId) return true;
  if (b.kind.type === "Repeat") {
    return b.kind.children.some((child) => containsBlockId(child, targetId));
  }
  return false;
}

export type FlatStep =
  | { type: "DoMove"; steps: number }
  | { type: "DoTurn"; degrees: number }
  | { type: "DoGoTo"; x: number; y: number }
  | { type: "DoSay"; text: string; seconds: number }
  | { type: "DoThink"; text: string; seconds: number };

export function flattenBlocks(blocks: Block[]): FlatStep[] {
  const result: FlatStep[] = [];

  for (const b of blocks) {
    switch (b.kind.type) {
      case "MoveSteps":
        result.push({ type: "DoMove", steps: b.kind.steps });
        break;
      case "TurnDegrees":
        result.push({ type: "DoTurn", degrees: b.kind.degrees });
        break;
      case "GoToXY":
        result.push({ type: "DoGoTo", x: b.kind.x, y: b.kind.y });
        break;
      case "SayFor":
        result.push({
          type: "DoSay",
          text: b.kind.text,
          seconds: b.kind.seconds,
        });
        break;
      case "ThinkFor":
        result.push({
          type: "DoThink",
          text: b.kind.text,
          seconds: b.kind.seconds,
        });
        break;
      case "Repeat": {
        const clamped = Math.min(Math.max(0, b.kind.count), 500);
        const inner = flattenBlocks(b.kind.children);
        for (let i = 0; i < clamped; i++) {
          result.push(...inner);
        }
        break;
      }
    }
  }

  return result;
}
