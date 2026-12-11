import type { CollisionEvent, Sprite } from "../types/types";
import { flattenBlocks, type FlatStep } from "./blockHelpers";

export interface RunnerState {
  steps: FlatStep[];
  pc: number;
  waitUntil: number;
}

export interface EngineState {
  runners: Map<string, RunnerState>;
  activeCollisions: Set<string>;
  cooldowns: Map<string, number>;
}

const COLLISION_RADIUS = 48;

function clamp(v: number, minV: number, maxV: number): number {
  return Math.max(minV, Math.min(maxV, v));
}

function pairKey(idA: string, idB: string): string {
  return idA < idB ? `${idA}::${idB}` : `${idB}::${idA}`;
}

export function initEngine(sprites: Sprite[]): EngineState {
  const runners = new Map<string, RunnerState>();
  for (const s of sprites) {
    runners.set(s.id, {
      steps: flattenBlocks(s.blocks),
      pc: 0,
      waitUntil: 0,
    });
  }
  return {
    runners,
    activeCollisions: new Set(),
    cooldowns: new Map(),
  };
}

export function stepTick(
  sprites: Sprite[],
  engine: EngineState,
  now: number
): {
  nextSprites: Sprite[];
  nextEngine: EngineState;
  collisionEvent?: CollisionEvent;
  anyActive: boolean;
} {
  const nextRunners = new Map<string, RunnerState>();
  let anyActive = false;

  const movedSprites: Sprite[] = sprites.map((s) => {
    const runner = engine.runners.get(s.id) ?? {
      steps: flattenBlocks(s.blocks),
      pc: 0,
      waitUntil: 0,
    };

    const currentBubble =
      s.bubble && now >= s.bubble.expiresAt ? undefined : s.bubble;

    if (runner.pc >= runner.steps.length) {
      nextRunners.set(s.id, runner);
      return { ...s, bubble: currentBubble };
    }

    if (now < runner.waitUntil) {
      anyActive = true;
      nextRunners.set(s.id, runner);
      return { ...s, bubble: currentBubble };
    }

    anyActive = true;
    const step = runner.steps[runner.pc];
    const nextPc = runner.pc + 1;

    let nextX = s.x;
    let nextY = s.y;
    let nextDir = s.direction;
    let nextBubble = currentBubble;
    let nextWait = 0;

    switch (step.type) {
      case "DoMove": {
        const rad = (s.direction * Math.PI) / 180;
        nextX = clamp(s.x + step.steps * Math.cos(rad), -220, 220);
        nextY = clamp(s.y - step.steps * Math.sin(rad), -160, 160);
        break;
      }
      case "DoTurn":
        nextDir = (s.direction + step.degrees) % 360;
        break;
      case "DoGoTo":
        nextX = clamp(step.x, -220, 220);
        nextY = clamp(step.y, -160, 160);
        break;
      case "DoSay": {
        const expiresAt = now + step.seconds * 1000;
        nextBubble = { kind: "Say", text: step.text, expiresAt };
        nextWait = expiresAt;
        break;
      }
      case "DoThink": {
        const expiresAt = now + step.seconds * 1000;
        nextBubble = { kind: "Think", text: step.text, expiresAt };
        nextWait = expiresAt;
        break;
      }
    }

    if (nextPc < runner.steps.length || nextWait > now) {
      anyActive = true;
    }

    nextRunners.set(s.id, {
      steps: runner.steps,
      pc: nextPc,
      waitUntil: nextWait,
    });

    return {
      ...s,
      x: nextX,
      y: nextY,
      direction: nextDir,
      bubble: nextBubble,
    };
  });

  const nextCollisions = new Set<string>();
  const nextCooldowns = new Map<string, number>();
  const swappedSprites = [...movedSprites];
  let latestEvent: CollisionEvent | undefined = undefined;

  for (let i = 0; i < swappedSprites.length; i++) {
    for (let j = i + 1; j < swappedSprites.length; j++) {
      const a = swappedSprites[i];
      const b = swappedSprites[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      const key = pairKey(a.id, b.id);

      const prevCooldown = engine.cooldowns.get(key) ?? 0;
      const currentCooldown = prevCooldown > 0 ? prevCooldown - 1 : 0;
      if (currentCooldown > 0) {
        nextCooldowns.set(key, currentCooldown);
      }

      if (dist < COLLISION_RADIUS) {
        nextCollisions.add(key);
        const wasColliding = engine.activeCollisions.has(key);

        if (!wasColliding && currentCooldown === 0) {
          const [nx, ny] = dist < 0.001 ? [-1, 0] : [dx / dist, dy / dist];
          const push = (COLLISION_RADIUS - dist) / 2 + 2;

          const nextAX = clamp(a.x + nx * push, -220, 220);
          const nextAY = clamp(a.y + ny * push, -160, 160);
          const nextBX = clamp(b.x - nx * push, -220, 220);
          const nextBY = clamp(b.y - ny * push, -160, 160);

          const aBlocks = a.blocks;
          const bBlocks = b.blocks;

          swappedSprites[i] = { ...a, x: nextAX, y: nextAY, blocks: bBlocks };
          swappedSprites[j] = { ...b, x: nextBX, y: nextBY, blocks: aBlocks };

          nextRunners.set(a.id, {
            steps: flattenBlocks(bBlocks),
            pc: 0,
            waitUntil: 0,
          });
          nextRunners.set(b.id, {
            steps: flattenBlocks(aBlocks),
            pc: 0,
            waitUntil: 0,
          });

          nextCooldowns.set(key, 6);
          anyActive = true;
          latestEvent = {
            spriteAName: a.name,
            spriteBName: b.name,
            timestamp: now,
          };
        }
      }
    }
  }

  return {
    nextSprites: swappedSprites,
    nextEngine: {
      runners: nextRunners,
      activeCollisions: nextCollisions,
      cooldowns: nextCooldowns,
    },
    collisionEvent: latestEvent,
    anyActive,
  };
}
