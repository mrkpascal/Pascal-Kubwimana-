import { useEffect, useState } from 'react';
import { Lock, Maximize2, X } from 'lucide-react';
import type { AuthUser, GalleryItemView } from '../lib/api';

interface GallerySectionProps {
  user: AuthUser | null;
  token: string | null;
  items: GalleryItemView[];
  locked: boolean;
  onRequestAuth: () => void;
}

function AuthenticatedImage({
  src,
  alt,
  token,
  className,
}: {
  src: string;
  alt: string;
  token: string | null;
  className?: string;
}) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    src.startsWith('/api/') ? '' : src
  );

  useEffect(() => {
    if (!src.startsWith('/api/')) {
      setResolvedSrc(src);
      return;
    }
    if (!token) return;

    let active = true;
    let objectUrl = '';

    fetch(src, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Image fetch failed');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setResolvedSrc(objectUrl);
      })
      .catch(() => {
        if (active) setResolvedSrc('');
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [src, token]);

  if (!resolvedSrc) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-200 dark:bg-zinc-900 text-xs text-slate-500 dark:text-zinc-400">
        Loading image...
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
    />
  );
}

export function GallerySection({
  user,
  token,
  items,
  locked,
  onRequestAuth,
}: GallerySectionProps) {
  const [lightboxItem, setLightboxItem] = useState<GalleryItemView | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section id="gallery" className="py-20 lg:py-24 border-b border-slate-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
              04. Personal Photography &amp; Visual Archive
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance">
              Pascal Kubwimana Gallery
            </h2>
            <p className="mt-3 max-w-xl text-[15px] text-slate-600 dark:text-zinc-400">
              Curated portraits, workspace highlights, and career moments. Member sign-in is required to view full-resolution gallery imagery.
            </p>
          </div>

          {!user && (
            <button
              type="button"
              onClick={onRequestAuth}
              className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign In to Unlock Gallery</span>
            </button>
          )}
        </div>

        {locked || !user ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 flex flex-col justify-between"
              >
                <div className="relative h-60 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 flex flex-col items-center justify-center p-6 text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 mb-3">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-zinc-100">
                    Members-Only Gallery Frame
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 max-w-xs">
                    Log in or create a free account to unlock full-resolution access.
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
                      0{idx + 1} · {item.year}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 truncate mt-0.5">
                      {item.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={onRequestAuth}
                    className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Unlock</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, idx) => (
              <article
                key={item.id}
                className="group rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 flex flex-col justify-between"
              >
                <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800 bg-[#3f6764]">
                  {item.imageUrl && (
                    <AuthenticatedImage
                      src={item.imageUrl}
                      alt={item.title}
                      token={token}
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </div>

                <div className="mt-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      <span className="font-mono tabular-nums">0{idx + 1}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{item.location}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="font-mono tabular-nums">{item.year}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 mt-1">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    aria-label={`Inspect ${item.title}`}
                    className="neon-rainbow-btn inline-flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 dark:bg-black/85 backdrop-blur-sm p-4 md:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 md:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  {lightboxItem.location} · <span className="font-mono tabular-nums">{lightboxItem.year}</span>
                </div>
                <h3
                  id="gallery-lightbox-title"
                  className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mt-1"
                >
                  {lightboxItem.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close gallery viewer"
                className="neon-rainbow-btn inline-flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shrink-0 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 max-h-[68vh] overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800 bg-[#3f6764]">
              {lightboxItem.imageUrl && (
                <AuthenticatedImage
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  token={token}
                  className="w-full max-h-[68vh] object-contain mx-auto"
                />
              )}
            </div>

            {lightboxItem.caption && (
              <p className="mt-4 text-sm text-slate-600 dark:text-zinc-300">
                {lightboxItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
