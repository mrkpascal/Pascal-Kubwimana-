import { useState } from 'react';
import { motion } from 'motion/react';
import { FileDown } from 'lucide-react';
import { apiDownloadPublicPdf, type CvDataView, type SiteContentView } from '../lib/api';

type CareerTab = 'experience' | 'education';

interface AboutExperienceProps {
  siteContent: SiteContentView;
  cvData: CvDataView;
}

export function AboutExperience({ siteContent, cvData }: AboutExperienceProps) {
  const [activeTab, setActiveTab] = useState<CareerTab>('experience');

  return (
    <section id="about" className="py-20 lg:py-24 border-b border-slate-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6">
        {/* About Me & CV Competency Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-16 border-b border-slate-200 dark:border-zinc-800">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
              01. About Me
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance mb-6">
              {siteContent.aboutHeading}
            </h2>

            <div className="space-y-4 text-[15px] leading-relaxed text-slate-600 dark:text-zinc-300">
              <p>{siteContent.aboutParagraph1}</p>
              <p>{siteContent.aboutParagraph2}</p>
            </div>

            {/* Languages Strip */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-zinc-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-3">
                Languages
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {cvData.languages.map((lang, idx) => (
                  <div
                    key={`${lang.name}-${idx}`}
                    className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 px-4 py-3"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {lang.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                      {lang.proficiency} Proficiency
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Dynamic Skills Matrix from CV */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between"
          >
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-zinc-800">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                    Core Capabilities from CV
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
                    Verified operational, financial, and technical skill sets.
                  </p>
                </div>

                <a
                  href={cvData.downloadUrl}
                  download={cvData.cvFileLabel}
                  onClick={(e) => {
                    e.preventDefault();
                    void apiDownloadPublicPdf(cvData.downloadUrl, cvData.cvFileLabel);
                  }}
                  className="neon-rainbow-btn inline-flex items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>Download CV (PDF)</span>
                </a>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-zinc-800">
                {cvData.skills.map((group, idx) => (
                  <div key={group.id} className="py-5 first:pt-6 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
                      <span className="font-display text-base font-semibold text-slate-900 dark:text-zinc-100">
                        0{idx + 1}. {group.title}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-zinc-500">
                        {group.skills.length} competencies
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-600 dark:text-zinc-300">
                      {group.skills.map((skill, sIdx) => (
                        <span key={`${skill}-${sIdx}`} className="inline-flex items-center gap-3">
                          <span>{skill}</span>
                          {sIdx < group.skills.length - 1 && (
                            <span aria-hidden="true" className="text-slate-300 dark:text-zinc-700">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Professional Experience & Education Section */}
        <div id="experience" className="pt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
                02. Career &amp; Academic Record
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance">
                Professional Experience &amp; Education
              </h2>
            </div>

            {/* Interactive Segmented Tab Control */}
            <div
              role="tablist"
              aria-label="Career record view"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 p-1.5 self-start md:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'experience'}
                onClick={() => setActiveTab('experience')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'experience'
                    ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
              >
                Work Experience ({cvData.experience.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'education'}
                onClick={() => setActiveTab('education')}
                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === 'education'
                    ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
              >
                Education ({cvData.education.length})
              </button>
            </div>
          </div>

          {activeTab === 'experience' ? (
            <div className="divide-y divide-slate-200 dark:divide-zinc-800 border-t border-b border-slate-200 dark:border-zinc-800">
              {cvData.experience.map((exp, index) => (
                <article
                  key={exp.id}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
                >
                  <div className="lg:col-span-4">
                    <div className="font-mono text-xs tabular-nums text-teal-700 dark:text-teal-400 font-medium">
                      {exp.period}
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mt-2">
                      {exp.role}
                    </h3>
                    <p className="text-sm font-medium text-slate-600 dark:text-zinc-400 mt-1">
                      {exp.organization} <span aria-hidden="true">·</span> {exp.location}
                    </p>
                  </div>

                  <div className="lg:col-span-8">
                    <div className="text-xs font-semibold text-slate-500 dark:text-zinc-400 mb-3">
                      0{index + 1}. Focus: {exp.focus}
                    </div>
                    <ul className="space-y-2.5 text-[15px] leading-relaxed text-slate-700 dark:text-zinc-300">
                      {exp.highlights.map((bullet, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-zinc-800 border-t border-b border-slate-200 dark:border-zinc-800">
              {cvData.education.map((edu, index) => (
                <article
                  key={edu.id}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
                >
                  <div className="lg:col-span-4">
                    <div className="font-mono text-xs tabular-nums text-teal-700 dark:text-teal-400 font-medium">
                      {edu.period}
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mt-2">
                      {edu.credential}
                    </h3>
                    <p className="text-sm font-medium text-slate-600 dark:text-zinc-400 mt-1">
                      {edu.institution} <span aria-hidden="true">·</span> {edu.location}
                    </p>
                  </div>

                  <div className="lg:col-span-8 flex items-center">
                    <p className="text-[15px] leading-relaxed text-slate-700 dark:text-zinc-300">
                      <span className="font-mono text-xs text-slate-400 dark:text-zinc-500 mr-2">
                        0{index + 1}.
                      </span>
                      {edu.detail}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
