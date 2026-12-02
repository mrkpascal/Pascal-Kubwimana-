import { useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { blogArticles, type BlogArticle } from '../data/cvData';

export function BlogSection() {
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArticle(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section id="journal" className="py-20 lg:py-24 border-b border-slate-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
              06. Journal &amp; Field Notes
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance">
              Recent Case Studies &amp; Reflections
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <p className="max-w-sm text-sm text-slate-600 dark:text-zinc-400">
              Practical notes on running daily business operations, keeping financial records sharp, and supporting everyday workplace technology.
            </p>
            <a
              href="https://mrkpascal.blogspot.com/?m=1"
              target="_blank"
              rel="noopener noreferrer"
              className="neon-rainbow-btn inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-white dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Visit Blogspot</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blogArticles.map((article, idx) => (
            <article
              key={article.id}
              className="group rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 flex flex-col justify-between hover:border-teal-600/50 dark:hover:border-teal-400/50 transition-colors duration-200"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                  <span className="font-mono tabular-nums text-teal-700 dark:text-teal-400 font-medium">
                    0{idx + 1}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime}</span>
                </div>

                <h3 className="font-display text-xl font-bold leading-snug text-slate-950 dark:text-zinc-50 mt-3 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                  {article.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                  {article.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-4">
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-zinc-400">
                  {article.publishedAt}
                </span>

                <button
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 rounded-sm"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 dark:bg-black/80 backdrop-blur-sm p-4 md:p-6"
          onClick={() => setSelectedArticle(null)}
        >
          <article
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                  <span>{selectedArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{selectedArticle.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.readTime}</span>
                </div>
                <h3
                  id="article-modal-title"
                  className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-zinc-50 mt-2 text-balance"
                >
                  {selectedArticle.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label="Close article"
                className="neon-rainbow-btn inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-slate-700 dark:text-zinc-300">
              {selectedArticle.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/60 p-5">
              <h4 className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50 mb-3">
                Key Takeaways
              </h4>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-zinc-300">
                {selectedArticle.keyTakeaways.map((takeaway, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0"
                    />
                    <span>{takeaway}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
