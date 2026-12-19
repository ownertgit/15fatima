export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#B58D46]/65" />
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="text-[#B58D46] shrink-0"
      >
        <path
          d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4L8 1Z"
          fill="currentColor"
          fillOpacity="0.82"
        />
      </svg>
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#B58D46]/65" />
    </div>
  );
}

export function CornerSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      className={`text-[#B58D46]/55 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path d="M2 2H26" stroke="currentColor" strokeWidth="1" />
      <path d="M2 2V26" stroke="currentColor" strokeWidth="1" />
      <path
        d="M8 8C13 8 16 11 16 16C11 16 8 13 8 8Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <circle cx="2" cy="2" r="2" fill="currentColor" />
    </svg>
  );
}
