import type { PortfolioProject } from '../data/cvData';

interface ProjectVisualProps {
  variant: PortfolioProject['visualVariant'];
  featured?: boolean;
}

export function ProjectVisual({ variant, featured = false }: ProjectVisualProps) {
  const heightClass = featured ? 'h-56 md:h-64' : 'h-44';

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 flex items-center justify-center p-5`}
    >
      {variant === 'operations' && (
        <svg
          viewBox="0 0 360 160"
          className="w-full h-full max-w-[340px]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="16"
            y="22"
            width="96"
            height="116"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <rect
            x="132"
            y="22"
            width="96"
            height="116"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-teal-600/60 dark:stroke-teal-400/60"
            strokeWidth="1.5"
          />
          <rect
            x="248"
            y="22"
            width="96"
            height="116"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <rect x="28" y="38" width="44" height="8" rx="4" className="fill-slate-300 dark:fill-zinc-700" />
          <rect x="28" y="56" width="70" height="10" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="28" y="74" width="58" height="10" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="28" y="92" width="66" height="10" rx="4" className="fill-teal-600/25 dark:fill-teal-400/25" />

          <rect x="144" y="38" width="52" height="8" rx="4" className="fill-teal-700 dark:fill-teal-400" />
          <rect x="144" y="56" width="72" height="14" rx="4" className="fill-teal-600/15 dark:fill-teal-400/15" />
          <rect x="144" y="78" width="64" height="14" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="144" y="100" width="72" height="14" rx="4" className="fill-slate-200 dark:fill-zinc-800" />

          <rect x="260" y="38" width="48" height="8" rx="4" className="fill-slate-300 dark:fill-zinc-700" />
          <circle cx="296" cy="90" r="24" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="5" strokeDasharray="110 42" />
          <path d="M287 90l6 6 12-13" className="stroke-slate-700 dark:stroke-zinc-200" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {variant === 'finance' && (
        <svg
          viewBox="0 0 320 150"
          className="w-full h-full max-w-[300px]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="20"
            y="18"
            width="280"
            height="114"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <line x1="20" y1="46" x2="300" y2="46" className="stroke-slate-200 dark:stroke-zinc-800" strokeWidth="1" />
          <rect x="36" y="29" width="68" height="7" rx="3.5" className="fill-slate-400 dark:fill-zinc-600" />
          <rect x="234" y="28" width="48" height="9" rx="4.5" className="fill-teal-700/20 dark:fill-teal-400/20" />

          <rect x="44" y="96" width="22" height="22" rx="3" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="78" y="82" width="22" height="36" rx="3" className="fill-slate-300 dark:fill-zinc-700" />
          <rect x="112" y="70" width="22" height="48" rx="3" className="fill-teal-700/40 dark:fill-teal-400/40" />
          <rect x="146" y="60" width="22" height="58" rx="3" className="fill-teal-700 dark:fill-teal-400" />

          <rect x="190" y="62" width="90" height="10" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="190" y="80" width="72" height="10" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="190" y="98" width="84" height="10" rx="4" className="fill-teal-600/25 dark:fill-teal-400/25" />
        </svg>
      )}

      {variant === 'network' && (
        <svg
          viewBox="0 0 320 150"
          className="w-full h-full max-w-[300px]"
          fill="none"
          aria-hidden="true"
        >
          <path d="M160 40L72 104M160 40L160 104M160 40L248 104" className="stroke-slate-300 dark:stroke-zinc-700" strokeWidth="2" />
          <rect
            x="122"
            y="22"
            width="76"
            height="32"
            rx="8"
            className="fill-white dark:fill-zinc-900 stroke-teal-700 dark:stroke-teal-400"
            strokeWidth="1.75"
          />
          <rect x="136" y="34" width="48" height="8" rx="4" className="fill-teal-700/30 dark:fill-teal-400/30" />

          {[44, 132, 220].map((x) => (
            <g key={x}>
              <rect
                x={x}
                y="94"
                width="56"
                height="36"
                rx="6"
                className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
                strokeWidth="1.5"
              />
              <rect x={x + 10} y="104" width="36" height="14" rx="2" className="fill-slate-200 dark:fill-zinc-800" />
            </g>
          ))}
        </svg>
      )}

      {variant === 'cctv' && (
        <svg
          viewBox="0 0 320 150"
          className="w-full h-full max-w-[300px]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="24"
            y="20"
            width="272"
            height="110"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <line x1="160" y1="20" x2="160" y2="130" className="stroke-slate-200 dark:stroke-zinc-800" strokeWidth="1" />
          <line x1="24" y1="75" x2="296" y2="75" className="stroke-slate-200 dark:stroke-zinc-800" strokeWidth="1" />
          <circle cx="92" cy="48" r="12" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.5" />
          <circle cx="92" cy="48" r="4" className="fill-teal-700 dark:fill-teal-400" />
          <path d="M192 52h56M192 42h36" className="stroke-slate-300 dark:stroke-zinc-700" strokeWidth="3" strokeLinecap="round" />
          <path d="M56 104l24-14 22 10 26-14" className="stroke-slate-400 dark:stroke-zinc-600" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="192" y="94" width="68" height="16" rx="4" className="fill-teal-700/15 dark:fill-teal-400/15" />
        </svg>
      )}

      {variant === 'maintenance' && (
        <svg
          viewBox="0 0 320 150"
          className="w-full h-full max-w-[300px]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="48"
            y="22"
            width="224"
            height="106"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <rect x="70" y="42" width="76" height="66" rx="6" className="stroke-teal-700 dark:stroke-teal-400 fill-teal-600/10 dark:fill-teal-400/10" strokeWidth="1.5" />
          <path d="M94 75l10 10 20-22" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="164" y="44" width="84" height="10" rx="4" className="fill-slate-300 dark:fill-zinc-700" />
          <rect x="164" y="64" width="72" height="10" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="164" y="84" width="84" height="10" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
        </svg>
      )}

      {variant === 'digital' && (
        <svg
          viewBox="0 0 320 150"
          className="w-full h-full max-w-[300px]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="32"
            y="24"
            width="160"
            height="102"
            rx="10"
            className="fill-white dark:fill-zinc-900 stroke-slate-300 dark:stroke-zinc-700"
            strokeWidth="1.5"
          />
          <rect x="48" y="42" width="128" height="12" rx="4" className="fill-teal-700/20 dark:fill-teal-400/20" />
          <rect x="48" y="64" width="96" height="8" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="48" y="80" width="112" height="8" rx="4" className="fill-slate-200 dark:fill-zinc-800" />
          <rect x="48" y="96" width="84" height="8" rx="4" className="fill-slate-200 dark:fill-zinc-800" />

          <circle
            cx="244"
            cy="75"
            r="34"
            className="fill-white dark:fill-zinc-900 stroke-teal-700 dark:stroke-teal-400"
            strokeWidth="1.75"
          />
          <path d="M232 75h24M244 63v24" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
}
