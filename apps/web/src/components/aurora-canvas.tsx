export function AuroraCanvas({ className = '', subtle = false }: { className?: string; subtle?: boolean }) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden select-none z-0 ${
        subtle ? 'opacity-65 dark:opacity-45' : 'opacity-85 dark:opacity-65'
      } ${className}`}
      aria-hidden="true"
    >
      {/* Dynamic Aurora Sphere 1 - Vibrant Botanical Emerald */}
      <div
        className="aurora-sphere-1 absolute -top-[15%] left-[10%] h-[550px] w-[550px] rounded-full bg-gradient-to-tr from-emerald-400 via-teal-400 to-emerald-500 blur-[110px] md:h-[700px] md:w-[700px]"
      />

      {/* Dynamic Aurora Sphere 2 - Celestial Cyan & Sky Glow */}
      <div
        className="aurora-sphere-2 absolute top-[25%] -right-[10%] h-[500px] w-[500px] rounded-full bg-gradient-to-bl from-sky-400 via-cyan-400 to-teal-300 blur-[120px] md:h-[650px] md:w-[650px]"
      />

      {/* Dynamic Aurora Sphere 3 - Soft Sunset Peach & Violet Shimmer */}
      <div
        className="aurora-sphere-3 absolute -bottom-[10%] left-[30%] h-[450px] w-[450px] rounded-full bg-gradient-to-tl from-purple-400/80 via-pink-400/80 to-amber-300/80 blur-[110px] md:h-[600px] md:w-[600px]"
      />

      {/* Subtle Starry / Dewdrop Shimmer Overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:32px_32px] opacity-15" />
    </div>
  );
}
