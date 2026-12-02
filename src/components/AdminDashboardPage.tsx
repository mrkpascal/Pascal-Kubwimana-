import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  FileDown,
  ImagePlus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  apiAdminAddGalleryItem,
  apiAdminCreateLibraryItem,
  apiAdminDeleteGalleryItem,
  apiAdminDeleteLibraryItem,
  apiAdminFetchPayments,
  apiAdminFetchRequests,
  apiAdminUpdateCv,
  apiAdminUpdateLibraryItem,
  apiAdminUpdatePayment,
  apiAdminUpdateSiteContent,
  apiDownloadPublicPdf,
  type AuthUser,
  type CvDataView,
  type CvEducationItem,
  type CvExperienceItem,
  type CvHighlight,
  type CvLanguageItem,
  type CvSkillGroup,
  type GalleryItemView,
  type LibraryItemView,
  type MomoInfo,
  type MomoPaymentRecord,
  type ProgramRequestRecord,
  type ResourceCategory,
  type SiteContentView,
} from '../lib/api';

interface AdminDashboardPageProps {
  user: AuthUser;
  token: string;
  siteContent: SiteContentView;
  cvData: CvDataView;
  libraryItems: LibraryItemView[];
  galleryItems: GalleryItemView[];
  momo: MomoInfo;
  onBackToSite: () => void;
  onRefreshAll: () => Promise<void>;
}

type AdminTab = 'content' | 'cv' | 'library' | 'payments' | 'gallery' | 'requests';

export function AdminDashboardPage({
  user,
  token,
  siteContent,
  cvData,
  libraryItems,
  galleryItems,
  momo,
  onBackToSite,
  onRefreshAll,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('content');
  const [payments, setPayments] = useState<MomoPaymentRecord[]>([]);
  const [requests, setRequests] = useState<ProgramRequestRecord[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Site Content & Portrait Editor state
  const [brandName, setBrandName] = useState(siteContent.brandName);
  const [headline, setHeadline] = useState(siteContent.headline);
  const [heroTitle, setHeroTitle] = useState(siteContent.heroTitle);
  const [summary, setSummary] = useState(siteContent.summary);
  const [location, setLocation] = useState(siteContent.location);
  const [email, setEmail] = useState(siteContent.email);
  const [phone, setPhone] = useState(siteContent.phone);
  const [aboutHeading, setAboutHeading] = useState(siteContent.aboutHeading);
  const [aboutParagraph1, setAboutParagraph1] = useState(siteContent.aboutParagraph1);
  const [aboutParagraph2, setAboutParagraph2] = useState(siteContent.aboutParagraph2);
  const [portraitCaption, setPortraitCaption] = useState(siteContent.portraitCaption);
  const [contactIntro, setContactIntro] = useState(siteContent.contactIntro);
  const [portraitFileName, setPortraitFileName] = useState('');
  const [portraitFileBase64, setPortraitFileBase64] = useState('');
  const [logoFileName, setLogoFileName] = useState('');
  const [logoFileBase64, setLogoFileBase64] = useState('');
  const [savingContent, setSavingContent] = useState(false);

  // Library Upload state
  const [resTitle, setResTitle] = useState('');
  const [resCategory, setResCategory] = useState<ResourceCategory>('Document');
  const [resVersion, setResVersion] = useState('v1.0');
  const [resDescription, setResDescription] = useState('');
  const [resIsFree, setResIsFree] = useState(true);
  const [resPrice, setResPrice] = useState('5000');
  const [resInlineContent, setResInlineContent] = useState('');
  const [resFileName, setResFileName] = useState('');
  const [resFileBase64, setResFileBase64] = useState('');
  const [uploadingRes, setUploadingRes] = useState(false);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // CV & Experience Editor state
  const [cvHighlights, setCvHighlights] = useState<CvHighlight[]>(cvData.highlights);
  const [cvExperience, setCvExperience] = useState<CvExperienceItem[]>(cvData.experience);
  const [cvEducation, setCvEducation] = useState<CvEducationItem[]>(cvData.education);
  const [cvSkills, setCvSkills] = useState<CvSkillGroup[]>(cvData.skills);
  const [cvLanguages, setCvLanguages] = useState<CvLanguageItem[]>(cvData.languages);
  const [cvFileName, setCvFileName] = useState('');
  const [cvFileBase64, setCvFileBase64] = useState('');
  const [savingCv, setSavingCv] = useState(false);

  // Gallery Upload state
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galLocation, setGalLocation] = useState(siteContent.location);
  const [galYear, setGalYear] = useState('2026');
  const [galFileName, setGalFileName] = useState('');
  const [galFileBase64, setGalFileBase64] = useState('');
  const [uploadingGal, setUploadingGal] = useState(false);

  useEffect(() => {
    setBrandName(siteContent.brandName);
    setHeadline(siteContent.headline);
    setHeroTitle(siteContent.heroTitle);
    setSummary(siteContent.summary);
    setLocation(siteContent.location);
    setEmail(siteContent.email);
    setPhone(siteContent.phone);
    setAboutHeading(siteContent.aboutHeading);
    setAboutParagraph1(siteContent.aboutParagraph1);
    setAboutParagraph2(siteContent.aboutParagraph2);
    setPortraitCaption(siteContent.portraitCaption);
    setContactIntro(siteContent.contactIntro);
  }, [siteContent]);

  useEffect(() => {
    setCvHighlights(cvData.highlights);
    setCvExperience(cvData.experience);
    setCvEducation(cvData.education);
    setCvSkills(cvData.skills);
    setCvLanguages(cvData.languages);
  }, [cvData]);

  useEffect(() => {
    let active = true;
    Promise.all([apiAdminFetchPayments(token), apiAdminFetchRequests(token)])
      .then(([payRes, reqRes]) => {
        if (!active) return;
        setPayments(payRes.payments);
        setRequests(reqRes.requests);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token, libraryItems]);

  const handleFileChange = (
    e: ChangeEvent<HTMLInputElement>,
    target: 'portrait' | 'logo' | 'cv' | 'library' | 'gallery'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (target === 'portrait') {
        setPortraitFileName(file.name);
        setPortraitFileBase64(result);
      } else if (target === 'logo') {
        setLogoFileName(file.name);
        setLogoFileBase64(result);
      } else if (target === 'cv') {
        setCvFileName(file.name);
        setCvFileBase64(result);
      } else if (target === 'library') {
        setResFileName(file.name);
        setResFileBase64(result);
      } else {
        setGalFileName(file.name);
        setGalFileBase64(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSiteContent = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSavingContent(true);
    try {
      await apiAdminUpdateSiteContent(token, {
        brandName,
        headline,
        heroTitle,
        summary,
        location,
        email,
        phone,
        aboutHeading,
        aboutParagraph1,
        aboutParagraph2,
        portraitCaption,
        contactIntro,
        portraitFileName: portraitFileName || undefined,
        portraitFileBase64: portraitFileBase64 || undefined,
        logoFileName: logoFileName || undefined,
        logoFileBase64: logoFileBase64 || undefined,
      });
      setPortraitFileName('');
      setPortraitFileBase64('');
      setLogoFileName('');
      setLogoFileBase64('');
      setStatusMsg('Personal website texts, portrait, and logo updated live.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save website changes.');
    } finally {
      setSavingContent(false);
    }
  };

  const handleResetPortrait = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setSavingContent(true);
    try {
      await apiAdminUpdateSiteContent(token, { resetPortrait: true });
      setPortraitFileName('');
      setPortraitFileBase64('');
      setStatusMsg('Hero portrait restored to default studio photo.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset portrait.');
    } finally {
      setSavingContent(false);
    }
  };

  const handleResetLogo = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setSavingContent(true);
    try {
      await apiAdminUpdateSiteContent(token, { resetLogo: true });
      setLogoFileName('');
      setLogoFileBase64('');
      setStatusMsg('Website logo restored to default KP emblem.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset logo.');
    } finally {
      setSavingContent(false);
    }
  };

  const handleSaveCv = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSavingCv(true);
    try {
      await apiAdminUpdateCv(token, {
        highlights: cvHighlights,
        experience: cvExperience,
        education: cvEducation,
        skills: cvSkills,
        languages: cvLanguages,
        cvFileName: cvFileName || undefined,
        cvFileBase64: cvFileBase64 || undefined,
      });
      setCvFileName('');
      setCvFileBase64('');
      setStatusMsg('CV records and downloadable file updated live.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save CV updates.');
    } finally {
      setSavingCv(false);
    }
  };

  const handleResetCvFile = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setSavingCv(true);
    try {
      await apiAdminUpdateCv(token, { resetCvFile: true });
      setCvFileName('');
      setCvFileBase64('');
      setStatusMsg('Downloadable CV restored to original PDF.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reset CV file.');
    } finally {
      setSavingCv(false);
    }
  };

  const handleCreateResource = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setUploadingRes(true);
    try {
      await apiAdminCreateLibraryItem(token, {
        title: resTitle,
        category: resCategory,
        description: resDescription,
        version: resVersion,
        isFree: resIsFree,
        priceRwf: resIsFree ? 0 : Number(resPrice) || 5000,
        fileName: resFileName || undefined,
        fileBase64: resFileBase64 || undefined,
        inlineContent: resInlineContent || undefined,
      });
      setResTitle('');
      setResDescription('');
      setResInlineContent('');
      setResFileName('');
      setResFileBase64('');
      setStatusMsg('Resource uploaded to the library.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingRes(false);
    }
  };

  const handleTogglePricing = async (item: LibraryItemView) => {
    setErrorMsg(null);
    setStatusMsg(null);
    const nextFree = !item.isFree;
    const draftPrice = Number(priceDrafts[item.id] ?? (item.priceRwf || 5000));
    try {
      await apiAdminUpdateLibraryItem(token, item.id, {
        isFree: nextFree,
        priceRwf: nextFree ? 0 : Math.max(500, draftPrice || 5000),
      });
      setStatusMsg(
        `"${item.title}" updated to ${nextFree ? 'Free' : `${Math.max(500, draftPrice || 5000).toLocaleString()} RWF`}.`
      );
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not update pricing.');
    }
  };

  const handleDeleteResource = async (id: string) => {
    setErrorMsg(null);
    try {
      await apiAdminDeleteLibraryItem(token, id);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not delete resource.');
    }
  };

  const handlePaymentDecision = async (id: string, status: 'approved' | 'rejected') => {
    setErrorMsg(null);
    try {
      await apiAdminUpdatePayment(token, id, status);
      const payRes = await apiAdminFetchPayments(token);
      setPayments(payRes.payments);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update payment status.');
    }
  };

  const handleAddGalleryItem = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setUploadingGal(true);
    try {
      await apiAdminAddGalleryItem(token, {
        title: galTitle,
        caption: galCaption,
        location: galLocation,
        year: galYear,
        fileName: galFileName || undefined,
        fileBase64: galFileBase64 || undefined,
      });
      setGalTitle('');
      setGalCaption('');
      setGalFileName('');
      setGalFileBase64('');
      setStatusMsg('Photo added to the gallery.');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not add gallery item.');
    } finally {
      setUploadingGal(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    setErrorMsg(null);
    try {
      await apiAdminDeleteGalleryItem(token, id);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not delete gallery photo.');
    }
  };

  return (
    <section className="py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-6">
        {/* Dashboard Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate-200 dark:border-zinc-800">
          <div>
            <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-1">
              Personal Admin Dashboard · {user.email}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-slate-950 dark:text-zinc-50">
              Website &amp; Resource Management
            </h1>
          </div>

          <button
            type="button"
            onClick={onBackToSite}
            className="neon-rainbow-btn inline-flex min-h-10 items-center gap-2 rounded-xl bg-white dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Website</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin dashboard sections"
          className="mt-8 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 p-1.5"
        >
          {(
            [
              ['content', 'Website Texts & Picture'],
              ['cv', 'CV & Experience'],
              ['library', `Library & Pricing (${libraryItems.length})`],
              ['payments', `MoMo Payments (${payments.length})`],
              ['gallery', `Gallery (${galleryItems.length})`],
              ['requests', `Program Requests (${requests.length})`],
            ] as [AdminTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => {
                setActiveTab(key);
                setErrorMsg(null);
                setStatusMsg(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === key
                  ? 'neon-rainbow-btn bg-white dark:bg-zinc-900 text-slate-950 dark:text-zinc-50 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {statusMsg && (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/30 px-4 py-3 text-sm text-teal-900 dark:text-teal-200">
            <Check className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Tab 1: Personal Website Texts & Portrait Picture */}
        {activeTab === 'content' && (
          <form onSubmit={handleSaveSiteContent} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 mb-4">
                  Hero Profile Picture
                </h2>

                <div className="h-64 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800 bg-[#3f6764] mb-4">
                  <img
                    src={portraitFileBase64 || siteContent.portraitUrl}
                    alt="Current Hero Portrait"
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
                  Upload New Personal Picture
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileChange(e, 'portrait')}
                  className="block w-full text-xs text-slate-600 dark:text-zinc-400 file:mr-3 file:rounded-lg file:border file:border-slate-300 dark:file:border-zinc-700 file:bg-slate-100 dark:file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                />
                {portraitFileName && (
                  <p className="mt-2 text-xs text-teal-700 dark:text-teal-400">
                    Ready to save: {portraitFileName}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleResetPortrait}
                  disabled={savingContent}
                  className="mt-4 neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset to Default Photo</span>
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6">
                <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 mb-4">
                  Website Logo
                </h2>

                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={logoFileBase64 || siteContent.logoUrl}
                    alt="Current Website Logo"
                    className="h-16 w-16 rounded-xl object-cover border border-slate-200 dark:border-zinc-800"
                  />
                  <div className="text-xs text-slate-500 dark:text-zinc-400">
                    Displayed in the top navigation bar, browser tab, and footer.
                  </div>
                </div>

                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
                  Upload New Logo (PNG, JPG, WebP)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleFileChange(e, 'logo')}
                  className="block w-full text-xs text-slate-600 dark:text-zinc-400 file:mr-3 file:rounded-lg file:border file:border-slate-300 dark:file:border-zinc-700 file:bg-slate-100 dark:file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                />
                {logoFileName && (
                  <p className="mt-2 text-xs text-teal-700 dark:text-teal-400">
                    Ready to save: {logoFileName}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleResetLogo}
                  disabled={savingContent}
                  className="mt-4 neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset to Default KP Logo</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8 space-y-5">
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                Personal Website Texts
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Website Brand Name
                  </label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Role Headline
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Hero Main Headline
                </label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Hero Summary Description
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Portrait Photo Caption
                </label>
                <input
                  type="text"
                  value={portraitCaption}
                  onChange={(e) => setPortraitCaption(e.target.value)}
                  className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  About Me Heading
                </label>
                <input
                  type="text"
                  value={aboutHeading}
                  onChange={(e) => setAboutHeading(e.target.value)}
                  className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    About Paragraph 1
                  </label>
                  <textarea
                    rows={4}
                    value={aboutParagraph1}
                    onChange={(e) => setAboutParagraph1(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                    About Paragraph 2
                  </label>
                  <textarea
                    rows={4}
                    value={aboutParagraph2}
                    onChange={(e) => setAboutParagraph2(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                  Contact Section Intro Text
                </label>
                <textarea
                  rows={2}
                  value={contactIntro}
                  onChange={(e) => setContactIntro(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingContent}
                  className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>{savingContent ? 'Saving...' : 'Save Personal Website Changes'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Tab 1B: CV & Experience Editor */}
        {activeTab === 'cv' && (
          <form onSubmit={handleSaveCv} className="mt-8 space-y-8">
            {/* Downloadable CV File Card */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                  Downloadable CV Document (PDF)
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300">
                  Active PDF: <span className="font-mono font-semibold">{cvData.cvFileLabel}</span>{' '}
                  {cvData.hasCustomFile
                    ? '(Custom uploaded PDF)'
                    : '(Always delivered to visitors as PDF)'}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <a
                    href={cvData.downloadUrl}
                    download={cvData.cvFileLabel}
                    onClick={(e) => {
                      e.preventDefault();
                      void apiDownloadPublicPdf(cvData.downloadUrl, cvData.cvFileLabel);
                    }}
                    className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-slate-950 dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Current CV (PDF)</span>
                  </a>
                  {cvData.hasCustomFile && (
                    <button
                      type="button"
                      onClick={handleResetCvFile}
                      disabled={savingCv}
                      className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Restore Original PDF</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full lg:w-80">
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-2">
                  Replace CV with Custom PDF (.pdf)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => handleFileChange(e, 'cv')}
                  className="block w-full text-xs text-slate-600 dark:text-zinc-400 file:mr-3 file:rounded-lg file:border file:border-slate-300 dark:file:border-zinc-700 file:bg-slate-100 dark:file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                />
                {cvFileName && (
                  <p className="mt-2 text-xs text-teal-700 dark:text-teal-400">
                    Ready to publish: {cvFileName}
                  </p>
                )}
              </div>
            </div>

            {/* Work Experience Editor */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                    Work Experience ({cvExperience.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Add, edit, or remove positions and bullet points shown on the website.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCvExperience((prev) => [
                      {
                        id: `exp-${Date.now()}`,
                        role: '',
                        organization: '',
                        location: siteContent.location,
                        period: '',
                        focus: '',
                        highlights: [''],
                      },
                      ...prev,
                    ])
                  }
                  className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Experience</span>
                </button>
              </div>

              <div className="space-y-5">
                {cvExperience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                        Experience #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCvExperience((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-800 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Role / Title (e.g. Manager)"
                        value={exp.role}
                        onChange={(e) =>
                          setCvExperience((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, role: e.target.value } : item))
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Organization"
                        value={exp.organization}
                        onChange={(e) =>
                          setCvExperience((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, organization: e.target.value } : item
                            )
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g. May 2024 – June 2025)"
                        value={exp.period}
                        onChange={(e) =>
                          setCvExperience((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, period: e.target.value } : item
                            )
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={exp.location}
                        onChange={(e) =>
                          setCvExperience((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, location: e.target.value } : item
                            )
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Focus Area"
                        value={exp.focus}
                        onChange={(e) =>
                          setCvExperience((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, focus: e.target.value } : item))
                          )
                        }
                        className="sm:col-span-2 h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                          Key Achievements / Bullet Points
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCvExperience((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, highlights: [...item.highlights, ''] }
                                  : item
                              )
                            )
                          }
                          className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                        >
                          + Add Bullet
                        </button>
                      </div>
                      {exp.highlights.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Achievement or responsibility..."
                            value={bullet}
                            onChange={(e) =>
                              setCvExperience((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        highlights: item.highlights.map((h, hi) =>
                                          hi === bIdx ? e.target.value : h
                                        ),
                                      }
                                    : item
                                )
                              )
                            }
                            className="flex-1 h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setCvExperience((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        highlights: item.highlights.filter((_, hi) => hi !== bIdx),
                                      }
                                    : item
                                )
                              )
                            }
                            aria-label="Remove bullet"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Education Editor */}
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 md:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-950 dark:text-zinc-50">
                    Education &amp; Credentials ({cvEducation.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    Add, update, or remove academic credentials.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setCvEducation((prev) => [
                      {
                        id: `edu-${Date.now()}`,
                        credential: '',
                        institution: '',
                        location: siteContent.location,
                        period: '',
                        detail: '',
                      },
                      ...prev,
                    ])
                  }
                  className="neon-rainbow-btn inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Education</span>
                </button>
              </div>

              <div className="space-y-4">
                {cvEducation.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">
                        Education #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCvEducation((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-800 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder="Credential / Degree"
                        value={edu.credential}
                        onChange={(e) =>
                          setCvEducation((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, credential: e.target.value } : item
                            )
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Institution"
                        value={edu.institution}
                        onChange={(e) =>
                          setCvEducation((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, institution: e.target.value } : item
                            )
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={edu.location}
                        onChange={(e) =>
                          setCvEducation((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, location: e.target.value } : item
                            )
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Period"
                        value={edu.period}
                        onChange={(e) =>
                          setCvEducation((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, period: e.target.value } : item))
                          )
                        }
                        className="h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Summary detail"
                      value={edu.detail}
                      onChange={(e) =>
                        setCvEducation((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, detail: e.target.value } : item))
                        )
                      }
                      className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Groups & Languages Editor */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
                    Skill Categories ({cvSkills.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setCvSkills((prev) => [
                        ...prev,
                        { id: `skill-${Date.now()}`, title: '', skills: [] },
                      ])
                    }
                    className="neon-rainbow-btn inline-flex items-center gap-1 rounded-lg bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Group</span>
                  </button>
                </div>

                {cvSkills.map((grp, idx) => (
                  <div
                    key={grp.id}
                    className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Category title"
                        value={grp.title}
                        onChange={(e) =>
                          setCvSkills((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            )
                          )
                        }
                        className="flex-1 h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => setCvSkills((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove skill group"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                        Skills (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={grp.skills.join(', ')}
                        onChange={(e) =>
                          setCvSkills((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    skills: e.target.value
                                      .split(',')
                                      .map((s) => s.trim()),
                                  }
                                : item
                            )
                          )
                        }
                        placeholder="e.g. Accounting, Networking, Leadership"
                        className="w-full h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 space-y-6">
                {/* Languages */}
                <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
                      Languages ({cvLanguages.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setCvLanguages((prev) => [...prev, { name: '', proficiency: 'Advanced' }])
                      }
                      className="neon-rainbow-btn inline-flex items-center gap-1 rounded-lg bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Language</span>
                    </button>
                  </div>

                  {cvLanguages.map((lang, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Language"
                        value={lang.name}
                        onChange={(e) =>
                          setCvLanguages((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                        className="flex-1 h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Proficiency"
                        value={lang.proficiency}
                        onChange={(e) =>
                          setCvLanguages((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, proficiency: e.target.value } : item
                            )
                          )
                        }
                        className="w-28 h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setCvLanguages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        aria-label="Remove language"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Career Highlights Strip */}
                <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
                      Hero Career Cards ({cvHighlights.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        setCvHighlights((prev) => [
                          ...prev,
                          { value: '', label: '', detail: '' },
                        ])
                      }
                      className="neon-rainbow-btn inline-flex items-center gap-1 rounded-lg bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Card</span>
                    </button>
                  </div>

                  {cvHighlights.map((hl, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Stat / Value"
                          value={hl.value}
                          onChange={(e) =>
                            setCvHighlights((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, value: e.target.value } : item
                              )
                            )
                          }
                          className="w-28 h-8 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          placeholder="Card label"
                          value={hl.label}
                          onChange={(e) =>
                            setCvHighlights((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, label: e.target.value } : item
                              )
                            )
                          }
                          className="flex-1 h-8 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setCvHighlights((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove highlight card"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="Short detail"
                        value={hl.detail}
                        onChange={(e) =>
                          setCvHighlights((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, detail: e.target.value } : item
                            )
                          )
                        }
                        className="w-full h-8 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingCv}
                className="neon-rainbow-btn inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savingCv ? 'Saving CV...' : 'Save All CV Changes'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Library Upload & Free/Paid Controls */}
        {activeTab === 'library' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 mb-4">
                Upload Document, Book, App or Program
              </h2>
              <form onSubmit={handleCreateResource} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Resource title"
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Category
                    </label>
                    <select
                      value={resCategory}
                      onChange={(e) => setResCategory(e.target.value as ResourceCategory)}
                      className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                    >
                      <option value="Document">Document</option>
                      <option value="Book">Book</option>
                      <option value="Application">Application</option>
                      <option value="Program">Program</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Version
                    </label>
                    <input
                      type="text"
                      value={resVersion}
                      onChange={(e) => setResVersion(e.target.value)}
                      className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={resDescription}
                    onChange={(e) => setResDescription(e.target.value)}
                    placeholder="Describe what is included..."
                    className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Access Pricing
                    </label>
                    <select
                      value={resIsFree ? 'free' : 'paid'}
                      onChange={(e) => setResIsFree(e.target.value === 'free')}
                      className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                    >
                      <option value="free">Free Download</option>
                      <option value="paid">Paid (MTN MoMo)</option>
                    </select>
                  </div>

                  {!resIsFree && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                        Price (RWF)
                      </label>
                      <input
                        type="number"
                        min={500}
                        step={500}
                        value={resPrice}
                        onChange={(e) => setResPrice(e.target.value)}
                        className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm font-mono tabular-nums"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Attach File (PDF, ZIP, EXE, CSV, TXT, etc.)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(e, 'library')}
                    className="block w-full text-xs text-slate-600 dark:text-zinc-400 file:mr-3 file:rounded-lg file:border file:border-slate-300 dark:file:border-zinc-700 file:bg-slate-100 dark:file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                  />
                  {resFileName && (
                    <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">
                      Selected: {resFileName}
                    </p>
                  )}
                </div>

                {!resFileName && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Or Text / Code Content
                    </label>
                    <textarea
                      rows={2}
                      value={resInlineContent}
                      onChange={(e) => setResInlineContent(e.target.value)}
                      placeholder="Optional downloadable text/script content if no file is attached"
                      className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-xs font-mono"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={uploadingRes}
                  className="neon-rainbow-btn w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{uploadingRes ? 'Uploading...' : 'Publish to Library'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50">
                Manage Uploaded Resources
              </h2>
              {libraryItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {item.category} · {item.version} ·{' '}
                      <span
                        className={
                          item.isFree
                            ? 'font-semibold text-teal-700 dark:text-teal-400'
                            : 'font-semibold text-amber-600 dark:text-amber-400'
                        }
                      >
                        {item.isFree ? 'Free' : `${item.priceRwf.toLocaleString()} RWF`}
                      </span>
                    </div>
                    <div className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 truncate mt-0.5">
                      {item.title}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {item.id === 'lib-cv-pascal' ? (
                      <span className="inline-flex h-9 items-center rounded-lg border border-teal-600/30 bg-teal-600/10 px-3 text-xs font-semibold text-teal-700 dark:text-teal-300">
                        Always Public · Unprotected PDF
                      </span>
                    ) : (
                      <>
                        {item.isFree && (
                          <input
                            type="number"
                            min={500}
                            step={500}
                            aria-label={`Price in RWF for ${item.title}`}
                            value={priceDrafts[item.id] ?? '5000'}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [item.id]: e.target.value,
                              }))
                            }
                            className="w-24 h-9 rounded-lg border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 text-xs font-mono tabular-nums"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => handleTogglePricing(item)}
                          className="neon-rainbow-btn h-9 rounded-lg bg-white dark:bg-zinc-900 px-3 text-xs font-semibold text-slate-900 dark:text-zinc-100 cursor-pointer whitespace-nowrap"
                        >
                          {item.isFree ? 'Make Paid' : 'Make Free'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: MTN Mobile Money Payment Approvals */}
        {activeTab === 'payments' && (
          <div className="mt-8 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100/80 dark:bg-zinc-900/60 px-4 py-3 text-xs text-slate-600 dark:text-zinc-300">
              Receiving Account: <span className="font-semibold">{momo.provider}</span> ·{' '}
              <span className="font-mono font-bold">{momo.phone}</span> ({momo.accountName})
            </div>
            {payments.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                No MTN Mobile Money payment confirmations submitted yet.
              </div>
            ) : (
              payments.map((pay) => (
                <div
                  key={pay.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {pay.userName} ({pay.userEmail}) · MoMo:{' '}
                      <span className="font-mono">{pay.momoPhone}</span> · Ref:{' '}
                      <span className="font-mono font-semibold">{pay.transactionRef}</span>
                    </div>
                    <div className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 mt-1">
                      {pay.itemTitle} —{' '}
                      <span className="font-mono tabular-nums">
                        {pay.amountRwf.toLocaleString()} RWF
                      </span>
                    </div>
                    <div className="text-xs mt-1 font-semibold capitalize text-teal-700 dark:text-teal-400">
                      Status: {pay.status}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePaymentDecision(pay.id, 'approved')}
                      className="neon-rainbow-btn h-9 rounded-lg bg-slate-950 dark:bg-zinc-900 px-3.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      Approve Access
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePaymentDecision(pay.id, 'rejected')}
                      className="h-9 rounded-lg border border-slate-300 dark:border-zinc-700 px-3 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 4: Gallery Manager */}
        {activeTab === 'gallery' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 mb-4">
                Add Photo to Gallery
              </h2>
              <form onSubmit={handleAddGalleryItem} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    placeholder="Photo title"
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Caption
                  </label>
                  <input
                    type="text"
                    required
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    placeholder="Short description"
                    className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={galLocation}
                      onChange={(e) => setGalLocation(e.target.value)}
                      className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                      Year
                    </label>
                    <input
                      type="text"
                      value={galYear}
                      onChange={(e) => setGalYear(e.target.value)}
                      className="w-full h-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                    Image File (PNG, JPG, WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleFileChange(e, 'gallery')}
                    className="block w-full text-xs text-slate-600 dark:text-zinc-400 file:mr-3 file:rounded-lg file:border file:border-slate-300 dark:file:border-zinc-700 file:bg-slate-100 dark:file:bg-zinc-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadingGal}
                  className="neon-rainbow-btn w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 dark:bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  <span>{uploadingGal ? 'Adding...' : 'Add to Gallery'}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {galleryItems.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-zinc-400">
                      {g.location} · {g.year}
                    </div>
                    <div className="font-display text-base font-bold text-slate-950 dark:text-zinc-50 truncate">
                      {g.title}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteGalleryItem(g.id)}
                    aria-label={`Delete ${g.title}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-zinc-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Program Requests */}
        {activeTab === 'requests' && (
          <div className="mt-8 space-y-4">
            {requests.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
                No custom program requests submitted yet.
              </div>
            ) : (
              requests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
                    <span>
                      {r.requesterName} · {r.contact}
                    </span>
                    <span>{r.programType}</span>
                  </div>
                  <h4 className="font-display text-lg font-bold text-slate-950 dark:text-zinc-50 mt-1">
                    {r.projectTitle}
                  </h4>
                  <p className="mt-2 text-sm text-slate-600 dark:text-zinc-300">
                    {r.details}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
