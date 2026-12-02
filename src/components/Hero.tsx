import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, FileDown } from 'lucide-react';
import { apiDownloadPublicPdf, type CvDataView, type SiteContentView } from '../lib/api';

const marqueeItems = [
  'Operations Management',
  'Financial Accounting',
  'Network Infrastructure',
  'Computer Maintenance',
  'CCTV Systems',
  'Customer Service Leadership',
];

interface HeroProps {
  siteContent: SiteContentView;
  cvData: CvDataView;
}

export function Hero({ siteContent, cvData }: HeroProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [siteContent.portraitUrl]);

  const phoneRaw = siteContent.phone.replace(/\s+/g, '');

  return (
    <section id="top" className="relative overflow-hidden border-b border-slate-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Typographic Hierarchy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-sm font-medium text-teal-700 dark:text-teal-400 tracking-tight mb-5">
                {siteContent.location} <span aria-hidden="true" className="mx-1.5 text-slate-400 dark:text-zinc-600">·</span> {siteContent.headline}
              </p>

              <h1 className="font-display text-[clamp(2.35rem,4.5vw,3.85rem)] font-bold leading-[1.06] tracking-tight text-slate-950 dark:text-zinc-50 text-balance mb-6">
                {siteContent.heroTitle}
              </h1>

              <p className="max-w-xl text-base md:text-lg leading-relaxed text-slate-600 dark:text-zinc-300 mb-9">
                {siteContent.summary}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#portfolio"
                  className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <span>Explore Selected Work</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href={cvData.downloadUrl}
                  download={cvData.cvFileLabel}
                  onClick={(e) => {
                    e.preventDefault();
                    void apiDownloadPublicPdf(cvData.downloadUrl, cvData.cvFileLabel);
                  }}
                  className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-white dark:bg-zinc-900 px-5 py-3 text-sm font-medium text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  <FileDown className="h-4 w-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>Download CV</span>
                </a>
              </div>
            </div>

            {/* Subtle editorial signoff inside left column */}
            <div className="mt-10 pt-6 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-zinc-400">
              <span>
                Email:{' '}
                <a
                  href={`mailto:${siteContent.email}`}
                  className="font-medium text-slate-800 dark:text-zinc-200 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                >
                  {siteContent.email}
                </a>
              </span>
              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-zinc-700">/</span>
              <span>
                Direct:{' '}
                <a
                  href={`tel:${phoneRaw}`}
                  className="font-mono tabular-nums font-medium text-slate-800 dark:text-zinc-200 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                >
                  {siteContent.phone}
                </a>
              </span>
            </div>
          </motion.div>

          {/* Right Column: Portrait Image Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full min-h-[380px] lg:min-h-[470px] overflow-hidden rounded-2xl border border-slate-200 dark:border-zinc-800 bg-[#3f6764]">
              {!imgError ? (
                <img
                  src={siteContent.portraitUrl}
                  alt={`${siteContent.brandName} — ${siteContent.headline}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-white">
                  <span className="font-display text-4xl font-bold tracking-tight">PK</span>
                  <span className="mt-2 text-sm text-teal-100">{siteContent.brandName}</span>
                </div>
              )}

              {/* Measured bottom contrast scrim for caption */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 pt-16">
                <p className="font-display text-base font-semibold text-white">
                  {siteContent.brandName}
                </p>
                <p className="text-xs text-zinc-200 mt-0.5">
                  {siteContent.portraitCaption}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Career Strip Below Hero Split */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900/70 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-zinc-800 overflow-hidden"
        >
          {cvData.highlights.map((item, idx) => (
            <div key={`${item.label}-${idx}`} className="p-5 md:p-6">
              <div className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 tabular-nums">
                {item.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-800 dark:text-zinc-200">
                {item.label}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                {item.detail}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Subtle Animated Marquee Ribbon Divider */}
      <div
        aria-hidden="true"
        className="border-t border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900/50 py-3 overflow-hidden"
      >
        <div className="animate-marquee flex items-center gap-8 text-xs font-medium text-slate-600 dark:text-zinc-400">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={`${item}-${idx}`} className="flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-teal-700 dark:text-teal-400">·</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
