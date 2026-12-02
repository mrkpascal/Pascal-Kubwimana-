import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  FileDown,
  Globe,
  HeartHandshake,
  Link2,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { cvProfile, externalLinks } from '../data/cvData';
import { apiDownloadPublicPdf } from '../lib/api';

interface QuickLinksPopupProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function getLinkIcon(id: string) {
  switch (id) {
    case 'link-whatsapp':
      return MessageCircle;
    case 'link-email':
      return Mail;
    case 'link-linkedin':
      return Linkedin;
    case 'link-blog':
      return BookOpen;
    case 'link-funding':
      return HeartHandshake;
    case 'link-cv':
      return FileDown;
    case 'link-x':
      return Globe;
    default:
      return Link2;
  }
}

export function QuickLinksPopup({ open, onToggle, onClose }: QuickLinksPopupProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    if (open) {
      document.addEventListener('mousedown', onClickOutside);
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open, onClose]);

  const popupItems = [
    ...externalLinks,
    {
      id: 'link-phone',
      label: 'Call Direct',
      handle: cvProfile.phone,
      href: `tel:${cvProfile.phoneRaw}`,
      category: 'Direct' as const,
    },
  ];

  return (
    <div ref={containerRef} className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Quick contact and social links"
            className="mb-3 w-76 max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <div className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50">
                  Connect with Pascal
                </div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  Direct channels &amp; website links
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close links popup"
                className="neon-rainbow-btn inline-flex h-8 w-8 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5">
              {popupItems.map((item) => {
                const Icon = item.id === 'link-phone' ? Phone : getLinkIcon(item.id);
                const isDownload = item.category === 'Document';
                const isExternal = item.href.startsWith('http');

                return (
                  <a
                    key={item.id}
                    href={item.href}
                    download={isDownload ? 'Pascal_Kubwimana_CV.pdf' : undefined}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    onClick={(e) => {
                      if (isDownload) {
                        e.preventDefault();
                        void apiDownloadPublicPdf(item.href, 'Pascal_Kubwimana_CV.pdf');
                      }
                      onClose();
                    }}
                    className="group flex items-center gap-3 rounded-xl p-1.5 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors"
                  >
                    <span className="neon-rainbow-btn inline-flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-900 dark:text-zinc-50 transition-transform duration-150 group-hover:scale-105 shrink-0">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                        {item.label}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-zinc-400 truncate">
                        {item.handle}
                      </span>
                    </span>
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grounded Circular Pop-Up Link Trigger Button with Neon Rainbow Light */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? 'Close quick links menu' : 'Open quick links menu'}
        className="neon-rainbow-btn inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 dark:bg-zinc-900 text-white shadow-lg transition-transform duration-150 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Link2 className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
