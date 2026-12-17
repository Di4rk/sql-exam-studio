export function BrandLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <div
      className={`${className} relative flex items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 p-1.5 shadow-md shadow-indigo-500/25`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-full w-full text-white" stroke="currentColor" strokeWidth="2">
        <ellipse cx="12" cy="5.5" rx="7" ry="2.5" />
        <path d="M5 5.5v6c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-6" />
        <path d="M5 11.5v6c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-6" />
      </svg>
    </div>
  );
}
