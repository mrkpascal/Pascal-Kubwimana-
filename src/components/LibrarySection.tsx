import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  Layers,
  Lock,
  MessageCircle,
  Terminal,
  X,
} from 'lucide-react';
import {
  apiDownloadPublicPdf,
  apiDownloadResource,
  apiSubmitMomoPayment,
  apiSubmitProgramRequest,
  type AuthUser,
  type LibraryItemView,
  type MomoInfo,
  type ResourceCategory,
} from '../lib/api';

interface LibrarySectionProps {
  user: AuthUser | null;
  token: string | null;
  items: LibraryItemView[];
  momo: MomoInfo;
  onRequestAuth: () => void;
  onRefreshLibrary: () => Promise<void>;
}

type LibraryFilter = 'All' | ResourceCategory;

const filterCategories: LibraryFilter[] = [
  'All',
  'Document',
  'Book',
  'Application',
  'Program',
];

const programTypes = [
  'Desktop Program',
  'Web Application',
  'Accounting & Ledger Tool',
  'Network / CCTV Utility',
  'Custom Automation Script',
];

function getCategoryIcon(category: ResourceCategory) {
  switch (category) {
    case 'Document':
      return FileText;
    case 'Book':
      return BookOpen;
    case 'Application':
      return Layers;
    case 'Program':
      return Terminal;
  }
}

export function LibrarySection({
  user,
  token,
  items,
  momo,
  onRequestAuth,
  onRefreshLibrary,
}: LibrarySectionProps) {
  const [filter, setFilter] = useState<LibraryFilter>('All');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // MTN Mobile Money modal state
  const [paymentItem, setPaymentItem] = useState<LibraryItemView | null>(null);
  const [momoPhone, setMomoPhone] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [copiedMomo, setCopiedMomo] = useState(false);

  // Custom Program Request state
  const [requesterName, setRequesterName] = useState('');
  const [contact, setContact] = useState('');
  const [programType, setProgramType] = useState(programTypes[0]);
  const [projectTitle, setProjectTitle] = useState('');
  const [details, setDetails] = useState('');
  const [reqError, setReqError] = useState<string | null>(null);
  const [reqSubmitted, setReqSubmitted] = useState(false);
  const [submittingReq, setSubmittingReq] = useState(false);

  const filteredItems =
    filter === 'All' ? items : items.filter((item) => item.category === filter);

  const handleDownload = async (item: LibraryItemView) => {
    if (!item.publicDownload && (!user || !token)) {
      onRequestAuth();
      return;
    }

    if (!item.unlocked) {
      setPaymentItem(item);
      setPaymentSubmitted(false);
      setPaymentError(null);
      return;
    }

    setActionError(null);
    setDownloadingId(item.id);
    try {
      const fallback = item.publicDownload ? 'Pascal_Kubwimana_CV.pdf' : `${item.id}.txt`;
      await apiDownloadResource(token, item.id, fallback);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to download resource.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCopyMomo = async () => {
    try {
      await navigator.clipboard.writeText(momo.phone);
      setCopiedMomo(true);
      window.setTimeout(() => setCopiedMomo(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handlePaymentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!paymentItem || !token) return;

    if (!momoPhone.trim() || !transactionRef.trim()) {
      setPaymentError('Enter the MTN MoMo phone number used and your transaction reference.');
      return;
    }

    setPaymentError(null);
    setSubmittingPayment(true);
    try {
      await apiSubmitMomoPayment(token, {
        itemId: paymentItem.id,
        momoPhone: momoPhone.trim(),
        transactionRef: transactionRef.trim(),
      });
      setPaymentSubmitted(true);
      await onRefreshLibrary();
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Failed to record payment confirmation.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleProgramRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!requesterName.trim() || !contact.trim() || !projectTitle.trim() || !details.trim()) {
      setReqError('Please fill in your name, phone or email, project title, and program details.');
      return;
    }

    setReqError(null);
    setSubmittingReq(true);
    try {
      await apiSubmitProgramRequest({
        requesterName: requesterName.trim(),
        contact: contact.trim(),
        programType,
        projectTitle: projectTitle.trim(),
        details: details.trim(),
      });
      setReqSubmitted(true);
    } catch (err) {
      setReqError(err instanceof Error ? err.message : 'Could not save program request.');
    } finally {
      setSubmittingReq(false);
    }
  };

  const programWhatsAppHref = `https://wa.me/+250781301598?text=${encodeURIComponent(
    `Hello Pascal Kubwimana, I would like to request a custom ${programType}.\n\nName: ${requesterName.trim()}\nContact: ${contact.trim()}\nProject: ${projectTitle.trim()}\nDetails: ${details.trim()}`
  )}`;

  return (
    <section id="library" className="py-20 lg:py-24 border-b border-slate-200 dark:border-zinc-800">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-3">
              05. Digital Library &amp; Software Hub
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50 text-balance">
              Documents, Books, Applications &amp; Programs
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] text-slate-600 dark:text-zinc-400">
              Download Pascal&apos;s CV as a PDF anytime with no sign-in required. Sign in to access other free downloads or unlock premium resources via MTN Mobile Money ({momo.phone} · {momo.accountName}).
            </p>
          </div>

          {/* Filter Tabs */}
          <div
            role="group"
            aria-label="Filter library resources"
            className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 p-1.5 self-start lg:self-auto"
          >
            {filterCategories.map((cat) => {
              const active = filter === cat;
              const label = cat === 'All' ? 'All' : `${cat}s`;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  aria-pressed={active}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Library Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredItems.map((item) => {
            const Icon = getCategoryIcon(item.category);
            const isPublicCv = Boolean(item.publicDownload || item.id === 'lib-cv-pascal');
            const isPaidLocked = !isPublicCv && user && !item.unlocked;
            const isPending = item.paymentStatus === 'pending';

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                      <Icon className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
                      <span className="font-semibold text-slate-800 dark:text-zinc-200">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.version}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.fileSize}</span>
                    </div>

                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isPublicCv || item.isFree
                          ? 'text-teal-700 dark:text-teal-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {isPublicCv || item.isFree ? 'Free' : `${item.priceRwf.toLocaleString()} RWF`}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mt-3">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    {isPublicCv
                      ? 'Public instant PDF download (no login required)'
                      : !user
                        ? 'Login required to download'
                        : item.unlocked
                          ? 'Ready for download'
                          : isPending
                            ? 'MoMo payment pending approval'
                            : 'MTN MoMo payment required'}
                  </div>

                  {isPublicCv ? (
                    <a
                      href={
                        item.id === 'lib-cv-pascal'
                          ? '/api/cv/download'
                          : `/api/library/${encodeURIComponent(item.id)}/download`
                      }
                      download={
                        item.id === 'lib-cv-pascal'
                          ? 'Pascal_Kubwimana_CV.pdf'
                          : `${item.id}.pdf`
                      }
                      onClick={(e) => {
                        e.preventDefault();
                        const url =
                          item.id === 'lib-cv-pascal'
                            ? '/api/cv/download'
                            : `/api/library/${encodeURIComponent(item.id)}/download`;
                        const fallback =
                          item.id === 'lib-cv-pascal'
                            ? 'Pascal_Kubwimana_CV.pdf'
                            : `${item.id}.pdf`;
                        void apiDownloadPublicPdf(url, fallback);
                      }}
                      className="neon-rainbow-btn inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  ) : !user ? (
                    <button
                      type="button"
                      onClick={onRequestAuth}
                      className="neon-rainbow-btn inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign In to Access</span>
                    </button>
                  ) : isPaidLocked ? (
                    <button
                      type="button"
                      onClick={() => handleDownload(item)}
                      className="neon-rainbow-btn inline-flex min-h-10 items-center gap-2 rounded-xl bg-white dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <span>
                        {isPending
                          ? 'View MoMo Status'
                          : `Pay ${item.priceRwf.toLocaleString()} RWF (MoMo)`}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={downloadingId === item.id}
                      onClick={() => handleDownload(item)}
                      className="neon-rainbow-btn inline-flex min-h-10 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{downloadingId === item.id ? 'Downloading...' : 'Download'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Request a Program -> Direct WhatsApp Integration */}
        <div className="mt-14 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-2">
                Custom Builds &amp; Technical Requests
              </p>
              <h3 className="font-display text-2xl md:text-3xl font-bold text-slate-950 dark:text-zinc-50 text-balance">
                Request a Program or Application
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                Need a custom business tracker, desktop program, web tool, or network setup? Describe what you need below and send your request directly to Pascal Kubwimana on WhatsApp.
              </p>
              <div className="mt-6 pt-5 border-t border-slate-200 dark:border-zinc-800 text-xs text-slate-500 dark:text-zinc-400 space-y-1.5">
                <div>
                  WhatsApp Direct:{' '}
                  <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">
                    +250781301598
                  </span>
                </div>
                <div>
                  MTN Mobile Money:{' '}
                  <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">
                    {momo.phone}
                  </span>{' '}
                  ({momo.accountName})
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              {reqSubmitted ? (
                <div className="py-4">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-teal-700/10 dark:bg-teal-400/15 text-teal-700 dark:text-teal-400 mb-4">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h4 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                    Program Request Prepared
                  </h4>
                  <p className="mt-2 text-sm text-slate-600 dark:text-zinc-300">
                    Your request for <span className="font-semibold">{projectTitle}</span> has been saved. Click below to send it straight to Pascal on WhatsApp.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a
                      href={programWhatsAppHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send Request on WhatsApp</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setReqSubmitted(false);
                        setProjectTitle('');
                        setDetails('');
                      }}
                      className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-zinc-100 cursor-pointer"
                    >
                      New Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProgramRequestSubmit} noValidate className="space-y-4">
                  {reqError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
                    >
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{reqError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="req-name" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Your Name
                      </label>
                      <input
                        id="req-name"
                        type="text"
                        value={requesterName}
                        onChange={(e) => setRequesterName(e.target.value)}
                        placeholder="Full name"
                        className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="req-contact" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Phone or Email
                      </label>
                      <input
                        id="req-contact"
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="+250... or email"
                        className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="req-type" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Program Type
                      </label>
                      <select
                        id="req-type"
                        value={programType}
                        onChange={(e) => setProgramType(e.target.value)}
                        className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none"
                      >
                        {programTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="req-title" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                        Program Title
                      </label>
                      <input
                        id="req-title"
                        type="text"
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="e.g. Bakery Inventory & Sales App"
                        className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="req-details" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                      Requirements &amp; Notes
                    </label>
                    <textarea
                      id="req-details"
                      rows={3}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Describe the features, platform, or workflow you want built..."
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 dark:focus:border-teal-400 focus:outline-none resize-y"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={submittingReq}
                      className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{submittingReq ? 'Preparing...' : 'Submit & Send to WhatsApp'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MTN Mobile Money Payment Modal */}
      {paymentItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="momo-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 dark:bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setPaymentItem(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-zinc-800">
              <div>
                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  {momo.provider} Payment
                </div>
                <h3
                  id="momo-modal-title"
                  className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50 mt-1"
                >
                  {paymentItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaymentItem(null)}
                aria-label="Close payment window"
                className="neon-rainbow-btn inline-flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-amber-300/70 dark:border-amber-700/50 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600 dark:text-zinc-400">Amount Due</span>
                <span className="font-mono font-bold text-slate-950 dark:text-zinc-50 tabular-nums">
                  {paymentItem.priceRwf.toLocaleString()} RWF
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600 dark:text-zinc-400">Recipient Name</span>
                <span className="font-semibold text-slate-950 dark:text-zinc-50">
                  {momo.accountName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600 dark:text-zinc-400">MTN MoMo Number</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-950 dark:text-zinc-50 tabular-nums">
                    {momo.phone}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMomo}
                    className="neon-rainbow-btn inline-flex items-center gap-1 rounded-lg bg-white dark:bg-zinc-900 px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-zinc-200 cursor-pointer"
                  >
                    {copiedMomo ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedMomo ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>

            {paymentSubmitted || paymentItem.paymentStatus === 'pending' ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 p-4 text-sm text-teal-900 dark:text-teal-200">
                  Payment confirmation submitted! Once Pascal verifies your MTN Mobile Money transfer, the download unlocks automatically in your Library.
                </div>
                <a
                  href={`https://wa.me/+250781301598?text=${encodeURIComponent(
                    `Hello Pascal Kubwimana, I paid ${paymentItem.priceRwf.toLocaleString()} RWF via MTN MoMo for "${paymentItem.title}". My MoMo number: ${momoPhone || 'N/A'}, Ref: ${transactionRef || 'Submitted on website'}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neon-rainbow-btn inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Notify Pascal on WhatsApp</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handlePaymentSubmit} className="mt-5 space-y-4">
                {paymentError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="momo-phone" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Your MTN MoMo Phone Number
                  </label>
                  <input
                    id="momo-phone"
                    type="text"
                    required
                    value={momoPhone}
                    onChange={(e) => setMomoPhone(e.target.value)}
                    placeholder="+250 78..."
                    className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="momo-ref" className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Transaction ID / Reference
                  </label>
                  <input
                    id="momo-ref"
                    type="text"
                    required
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="e.g. MP260512.1422..."
                    className="w-full h-11 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3.5 text-sm text-slate-900 dark:text-zinc-100 focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="neon-rainbow-btn w-full min-h-11 rounded-xl bg-slate-950 dark:bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {submittingPayment ? 'Submitting...' : 'Submit MoMo Payment Confirmation'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
