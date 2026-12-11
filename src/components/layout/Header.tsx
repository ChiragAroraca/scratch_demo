interface HeaderProps {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  onResetDemo: () => void;
}

export function Header({ isPlaying, onPlay, onStop, onResetDemo }: HeaderProps) {
  return (
    <header className="h-14 bg-indigo-600 text-white px-5 flex items-center justify-between shadow-sm shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center font-black text-lg">
          S
        </div>
        <div>
          <h1 className="text-base font-bold leading-tight tracking-tight">
            Scratch Editor
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onPlay}
          disabled={isPlaying}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-bold shadow-xs transition-all cursor-pointer ${
            isPlaying
              ? "bg-emerald-400/50 text-white/80 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-400 text-white active:scale-95"
          }`}
        >
          <span>▶</span>
          <span>Play All</span>
        </button>

        <button
          type="button"
          onClick={onStop}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
        >
          <span>■</span>
          <span>Stop</span>
        </button>

        <button
          type="button"
          onClick={onResetDemo}
          className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          Reset Collision Demo
        </button>
      </div>
    </header>
  );
}
