import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Mail,
  MapPin,
  Phone,
  Send,
  AlertCircle,
} from 'lucide-react';
import { externalLinks } from '../data/cvData';
import { apiDownloadPublicPdf, type SiteContentView } from '../lib/api';
import { getLinkIcon } from './QuickLinksPopup';

interface ContactSectionProps {
  onOpenLinksPopup: () => void;
  siteContent: SiteContentView;
}

const inquiryTopics = [
  'Business Management',
  'Accounting & Operations',
  'IT & Networking',
  'General Inquiry',
];

export function ContactSection({ onOpenLinksPopup, siteContent }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(inquiryTopics[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const phoneRaw = siteContent.phone.replace(/\s+/g, '');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteContent.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setError('Please complete your name, email address, and message before sending.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address so Pascal can reply.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const mailtoHref = `mailto:${siteContent.email}?subject=${encodeURIComponent(
    `[${topic}] Message from ${name.trim() || 'Website Visitor'}`
  )}&body=${encodeURIComponent(
    `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`
  )}`;

  const handleReset = () => {
    setName('');
    setEmail('');
    setTopic(inquiryTopics[0]);
    setMessage('');
    setError(null);
    setSubmitted(false);
  };

  return (
    <section id="contact" className="py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Direct Channels & Circular Links Hub */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
                07. Contact &amp; Links
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance">
                Let’s work together.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-600 dark:text-zinc-300">
                {siteContent.contactIntro}
              </p>

              {/* Direct Contact Information */}
              <div className="mt-8 space-y-4 border-t border-b border-slate-200 dark:border-zinc-800 py-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Mail className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${siteContent.email}`}
                      className="text-sm font-medium text-slate-900 dark:text-zinc-100 hover:text-teal-700 dark:hover:text-teal-400 truncate transition-colors"
                    >
                      {siteContent.email}
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
                  <a
                    href={`tel:${phoneRaw}`}
                    className="font-mono tabular-nums text-sm font-medium text-slate-900 dark:text-zinc-100 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                  >
                    {siteContent.phone}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
                  <span className="text-sm text-slate-700 dark:text-zinc-300">
                    {siteContent.location}
                  </span>
                </div>
              </div>

              {/* Grounded Circular Social & Quick Links */}
              <div className="mt-8">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                    Quick Links &amp; Social Channels
                  </h3>
                  <button
                    type="button"
                    onClick={onOpenLinksPopup}
                    className="neon-rainbow-btn inline-flex items-center rounded-full bg-white dark:bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Links Pop-Up
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3.5">
                  {externalLinks.map((item) => {
                    const Icon = getLinkIcon(item.id);
                    const isDownload = item.category === 'Document';
                    const isExternal = item.href.startsWith('http');
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        download={isDownload ? 'Pascal_Kubwimana_CV.pdf' : undefined}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        onClick={
                          isDownload
                            ? (e) => {
                                e.preventDefault();
                                void apiDownloadPublicPdf(item.href, 'Pascal_Kubwimana_CV.pdf');
                              }
                            : undefined
                        }
                        aria-label={`${item.label}: ${item.handle}`}
                        title={`${item.label} — ${item.handle}`}
                        className="neon-rainbow-btn inline-flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-100 hover:scale-105 transition-transform duration-150 shrink-0"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8">
              {submitted ? (
                <div className="py-8">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700/10 dark:bg-teal-400/15 text-teal-700 dark:text-teal-400 mb-5">
                    <Check className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-slate-950 dark:text-zinc-50">
                    Message Ready for Pascal
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-zinc-300 max-w-lg">
                    Thank you, <span className="font-semibold text-slate-900 dark:text-zinc-100">{name}</span>. Your inquiry regarding <span className="font-semibold text-slate-900 dark:text-zinc-100">{topic}</span> has been prepared. Click below to send directly via your email client or reach out on WhatsApp.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <a
                      href={mailtoHref}
                      className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>Open in Email App</span>
                    </a>

                    <a
                      href={`https://wa.me/+250781301598?text=${encodeURIComponent(
                        `Hello Pascal, my name is ${name}. (${topic}) ${message}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-white dark:bg-zinc-900 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Send via WhatsApp</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100 transition-colors cursor-pointer"
                    >
                      Write Another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                      Send a Direct Message
                    </h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                      Questions about opportunities, management, accounting, or technical support.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
                    >
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
                      Inquiry Focus
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {inquiryTopics.map((item) => {
                        const active = topic === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setTopic(item)}
                            aria-pressed={active}
                            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 font-semibold'
                                : 'border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share details about your organization, role, or project..."
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-600 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none transition-colors resize-y"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-slate-500 dark:text-zinc-400">
                      Replies sent directly from {siteContent.email}
                    </span>

                    <button
                      type="submit"
                      className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
