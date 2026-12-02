import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  portfolioCategories,
  portfolioProjects,
  type PortfolioCategory,
  type PortfolioProject,
} from '../data/cvData';
import { ProjectVisual } from './ProjectVisual';

export function PortfolioSection() {
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategory>('All');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const filteredProjects =
    selectedCategory === 'All'
      ? portfolioProjects
      : portfolioProjects.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section id="portfolio" className="py-20 lg:py-24 border-b border-slate-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
              03. Selected Works &amp; Initiatives
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance">
              Portfolio Gallery
            </h2>
            <p className="mt-3 max-w-xl text-[15px] text-slate-600 dark:text-zinc-400">
              Applied management, financial reporting, networking, and hardware initiatives drawn from real operational environments.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="group"
            aria-label="Filter portfolio projects by discipline"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 p-1.5 self-start lg:self-auto"
          >
            {portfolioCategories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={isActive}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-600 ${
                    isActive
                      ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bento / Responsive Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, index) => {
            const isFeatured = selectedCategory === 'All' && project.featured;
            return (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className={`${
                  isFeatured ? 'md:col-span-2' : 'col-span-1'
                } group rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 md:p-6 flex flex-col justify-between hover:border-teal-600/50 dark:hover:border-teal-400/50 transition-colors duration-200`}
              >
                <div>
                  <ProjectVisual variant={project.visualVariant} featured={isFeatured} />

                  <div className="mt-5 flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                    <span className="font-mono tabular-nums text-teal-700 dark:text-teal-400 font-medium">
                      {project.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{project.year}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mt-2.5 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                    {project.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 truncate">
                    {project.organization}
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 rounded-sm"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Case Study Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 dark:bg-black/80 backdrop-blur-sm p-4 md:p-6"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                  <span className="font-mono tabular-nums text-teal-700 dark:text-teal-400 font-semibold">
                    {activeProject.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.organization}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{activeProject.year}</span>
                </div>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-zinc-50 mt-2"
                >
                  {activeProject.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close case study"
                className="neon-rainbow-btn inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6">
              <ProjectVisual variant={activeProject.visualVariant} featured />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 border border-slate-200 dark:border-zinc-800 rounded-xl p-4 bg-slate-50 dark:bg-zinc-900/50">
              {activeProject.metrics.map((m) => (
                <div key={m.label}>
                  <div className="text-xs text-slate-500 dark:text-zinc-400">{m.label}</div>
                  <div className="font-display text-sm md:text-base font-bold text-slate-950 dark:text-zinc-50 mt-0.5 tabular-nums">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-slate-700 dark:text-zinc-300">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50 mb-1.5">
                  Operational Context
                </h4>
                <p>{activeProject.challenge}</p>
              </div>
              <div>
                <h4 className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50 mb-1.5">
                  Execution Approach
                </h4>
                <p>{activeProject.approach}</p>
              </div>
              <div>
                <h4 className="font-display text-sm font-bold text-slate-950 dark:text-zinc-50 mb-1.5">
                  Verified Outcome
                </h4>
                <p>{activeProject.outcome}</p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-zinc-800">
              <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-2">
                Key Deliverables
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-800 dark:text-zinc-200">
                {activeProject.deliverables.map((d, idx) => (
                  <span key={d} className="inline-flex items-center gap-3">
                    <span>{d}</span>
                    {idx < activeProject.deliverables.length - 1 && (
                      <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
