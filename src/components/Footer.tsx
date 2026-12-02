import { ArrowUp } from 'lucide-react';
import { apiDownloadPublicPdf, type CvDataView, type SiteContentView } from '../lib/api';

interface FooterProps {
  siteContent: SiteContentView;
  cvData: CvDataView;
}

export function Footer({ siteContent, cvData }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-zinc-950 py-10">
      <div className="mx-auto max-w-6xl px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <img
            src={siteContent.logoUrl}
            alt={`${siteContent.brandName} logo`}
            className="h-9 w-9 rounded-lg object-cover border border-slate-300/80 dark:border-zinc-700/80 shrink-0"
          />
          <div>
            <div className="font-display text-base font-bold text-slate-950 dark:text-zinc-50">
              {siteContent.brandName}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              © 2026 {siteContent.brandName} <span aria-hidden="true">·</span> {siteContent.location}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-zinc-400">
          <a href="#about" className="hover:text-slate-950 dark:hover:text-zinc-50 transition-colors">
            About
          </a>
          <a href="#gallery" className="hover:text-slate-950 dark:hover:text-zinc-50 transition-colors">
            Gallery
          </a>
          <a href="#library" className="hover:text-slate-950 dark:hover:text-zinc-50 transition-colors">
            Library
          </a>
          <a href="#contact" className="hover:text-slate-950 dark:hover:text-zinc-50 transition-colors">
            Contact
          </a>
          <a
            href={cvData.downloadUrl}
            download={cvData.cvFileLabel}
            onClick={(e) => {
              e.preventDefault();
              void apiDownloadPublicPdf(cvData.downloadUrl, cvData.cvFileLabel);
            }}
            className="hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
          >
            Download CV
          </a>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
