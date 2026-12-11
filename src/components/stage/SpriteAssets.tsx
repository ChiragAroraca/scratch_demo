import type { SpriteCostume } from "../../types/types";

interface SpriteAssetsProps {
  costume: SpriteCostume;
  size?: number;
  isWaving?: boolean;
  isThinking?: boolean;
}

function WavingHand({ color, stroke }: { color: string; stroke: string }) {
  return (
    <g className="animate-wave-hand">
      <path
        d="M46 40 Q56 32 57 22"
        stroke={stroke}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M46 40 Q56 32 57 22"
        stroke={color}
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="57" cy="20" r="4.5" fill={color} stroke={stroke} strokeWidth="1.5" />
      <path
        d="M53 12 Q57 10 60 12"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

export function SpriteAssets({
  costume,
  size = 64,
  isWaving = false,
  isThinking = false,
}: SpriteAssetsProps) {
  switch (costume) {
    case "Cat":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <polygon points="14,24 18,8 28,18" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <polygon points="50,24 46,8 36,18" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <circle cx="32" cy="34" r="18" fill="#FB923C" stroke="#C2410C" strokeWidth="2" />
          <circle cx="25" cy={isThinking ? 29 : 31} r="3" fill="#1E293B" />
          <circle cx="39" cy={isThinking ? 29 : 31} r="3" fill="#1E293B" />
          {!isThinking && (
            <>
              <circle cx="26" cy="30" r="1" fill="#FFFFFF" />
              <circle cx="40" cy="30" r="1" fill="#FFFFFF" />
            </>
          )}
          <polygon points="30,36 34,36 32,39" fill="#EA580C" />
          {isWaving ? (
            <ellipse cx="32" cy="43" rx="3.5" ry="2.5" fill="#7C2D12" />
          ) : (
            <path d="M27 41 Q32 45 37 41" stroke="#7C2D12" strokeWidth="2" strokeLinecap="round" fill="none" />
          )}
          <line x1="10" y1="34" x2="20" y2="35" stroke="#9A3412" strokeWidth="1.5" />
          <line x1="10" y1="39" x2="20" y2="38" stroke="#9A3412" strokeWidth="1.5" />
          <line x1="44" y1="35" x2="54" y2="34" stroke="#9A3412" strokeWidth="1.5" />
          <line x1="44" y1="38" x2="54" y2="39" stroke="#9A3412" strokeWidth="1.5" />
          {isWaving && <WavingHand color="#FB923C" stroke="#C2410C" />}
        </svg>
      );

    case "Dog":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <ellipse cx="14" cy="32" rx="6" ry="12" fill="#92400E" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="50" cy="32" rx="6" ry="12" fill="#92400E" stroke="#78350F" strokeWidth="2" />
          <circle cx="32" cy="34" r="17" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="32" cy="39" rx="9" ry="7" fill="#FDE68A" />
          <circle cx="25" cy="29" r="3" fill="#1E293B" />
          <circle cx="39" cy="29" r="3" fill="#1E293B" />
          <ellipse cx="32" cy="36" rx="4" ry="2.5" fill="#1E293B" />
          {isWaving ? (
            <ellipse cx="32" cy="43" rx="3" ry="2.2" fill="#78350F" />
          ) : (
            <path d="M28 42 Q32 45 36 42" stroke="#78350F" strokeWidth="2" strokeLinecap="round" fill="none" />
          )}
          {isWaving && <WavingHand color="#D97706" stroke="#78350F" />}
        </svg>
      );

    case "Robot":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <line x1="32" y1="8" x2="32" y2="16" stroke="#475569" strokeWidth="3" />
          <circle cx="32" cy="7" r="3.5" fill={isWaving || isThinking ? "#22C55E" : "#EF4444"} />
          <rect x="14" y="16" width="36" height="32" rx="8" fill="#64748B" stroke="#334155" strokeWidth="2" />
          <rect x="19" y="24" width="26" height="10" rx="4" fill="#0F172A" />
          <circle cx="26" cy="29" r="2.8" fill="#38BDF8" />
          <circle cx="38" cy="29" r="2.8" fill="#38BDF8" />
          {isWaving ? (
            <rect x="23" y="38" width="18" height="6" rx="3" fill="#38BDF8" />
          ) : (
            <rect x="23" y="39" width="18" height="4" rx="2" fill="#CBD5E1" />
          )}
          {isWaving && <WavingHand color="#94A3B8" stroke="#334155" />}
        </svg>
      );

    case "Rocket":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <polygon points="10,27 2,32 10,37" fill="#F59E0B" />
          <polygon points="18,20 12,12 26,20" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          <polygon points="18,44 12,52 26,44" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
          <path d="M14 22 H40 Q54 32 40 42 H14 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <circle cx="34" cy="32" r="5" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
          {isWaving && <WavingHand color="#E2E8F0" stroke="#475569" />}
        </svg>
      );

    case "Dino":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          <polygon points="18,16 22,10 26,16" fill="#16A34A" />
          <polygon points="27,14 31,8 35,14" fill="#16A34A" />
          <rect x="16" y="16" width="32" height="30" rx="12" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
          <ellipse cx="34" cy="39" rx="10" ry="6" fill="#BBF7D0" />
          <circle cx="28" cy="26" r="3" fill="#1E293B" />
          <circle cx="40" cy="26" r="3" fill="#1E293B" />
          <circle cx="29" cy="25" r="1" fill="#FFFFFF" />
          <circle cx="41" cy="25" r="1" fill="#FFFFFF" />
          {isWaving ? (
            <ellipse cx="34" cy="33" rx="3.5" ry="2.2" fill="#14532D" />
          ) : (
            <path d="M26 33 Q34 37 42 32" stroke="#14532D" strokeWidth="2" strokeLinecap="round" fill="none" />
          )}
          {isWaving && <WavingHand color="#22C55E" stroke="#15803D" />}
        </svg>
      );
  }
}
