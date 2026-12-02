/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutExperience } from './components/AboutExperience';
import { PortfolioSection } from './components/PortfolioSection';
import { GallerySection } from './components/GallerySection';
import { LibrarySection } from './components/LibrarySection';
import { BlogSection } from './components/BlogSection';
import { AuthModal } from './components/AccountAdminSection';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { QuickLinksPopup } from './components/QuickLinksPopup';
import {
  careerHighlights,
  cvProfile,
  educationHistory,
  languagesList,
  professionalExperience,
  skillGroups,
} from './data/cvData';
import {
  apiFetchCv,
  apiFetchGallery,
  apiFetchLibrary,
  apiFetchSiteContent,
  type AuthUser,
  type CvDataView,
  type GalleryItemView,
  type LibraryItemView,
  type MomoInfo,
  type SiteContentView,
} from './lib/api';

const defaultMomoInfo: MomoInfo = {
  provider: 'MTN Mobile Money',
  phone: '+250781301598',
  accountName: 'Pascal Kubwimana',
};

const defaultSiteContent: SiteContentView = {
  brandName: cvProfile.name,
  headline: cvProfile.headline,
  heroTitle: cvProfile.heroTitle,
  summary: cvProfile.summary,
  location: cvProfile.location,
  email: cvProfile.email,
  phone: cvProfile.phone,
  aboutHeading: 'Practical management grounded in financial accuracy and IT literacy.',
  aboutParagraph1: cvProfile.aboutParagraphs[0],
  aboutParagraph2: cvProfile.aboutParagraphs[1],
  portraitCaption: 'Operations Leadership · Accounting · IT Support',
  portraitUrl: cvProfile.portraitPath,
  logoUrl: '/assets/aistudio/file_00000000ccd881fa913b0e6b2869ee62_7425131c.webp',
  contactIntro:
    'Available for business management, operational accounting, IT support, and networking roles in Kigali and beyond. Reach out directly through the form or via any channel below.',
};

const defaultCvData: CvDataView = {
  highlights: careerHighlights,
  experience: professionalExperience,
  education: educationHistory,
  skills: skillGroups,
  languages: languagesList,
  cvFileLabel: 'Pascal_Kubwimana_CV.pdf',
  hasCustomFile: false,
  downloadUrl: '/api/cv/download',
  summaryDownloadUrl: '/api/cv/download-summary',
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });
  const [linksPopupOpen, setLinksPopupOpen] = useState(false);

  // Page view ('site' vs dedicated 'admin' dashboard page)
  const [currentView, setCurrentView] = useState<'site' | 'admin'>('site');

  // Auth session held strictly in React state memory (Bearer token)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [redirectAdminAfterAuth, setRedirectAdminAfterAuth] = useState(false);

  // Dynamic Site Content, CV, Library & Gallery state from Express API
  const [siteContent, setSiteContent] = useState<SiteContentView>(defaultSiteContent);
  const [cvData, setCvData] = useState<CvDataView>(defaultCvData);
  const [libraryItems, setLibraryItems] = useState<LibraryItemView[]>([]);
  const [momoInfo, setMomoInfo] = useState<MomoInfo>(defaultMomoInfo);
  const [galleryItems, setGalleryItems] = useState<GalleryItemView[]>([]);
  const [galleryLocked, setGalleryLocked] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('pk-theme', theme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [theme]);

  const refreshAll = useCallback(
    async (overrideToken?: string | null) => {
      const activeToken = overrideToken !== undefined ? overrideToken : token;
      try {
        const [contentRes, cvRes, libRes, galRes] = await Promise.all([
          apiFetchSiteContent(),
          apiFetchCv(),
          apiFetchLibrary(activeToken),
          apiFetchGallery(activeToken),
        ]);
        setSiteContent(contentRes.siteContent);
        setCvData(cvRes.cv);
        setLibraryItems(libRes.items);
        setMomoInfo(libRes.momo);
        setGalleryItems(galRes.items);
        setGalleryLocked(galRes.locked);
      } catch {
        // Keep UI graceful if API call temporarily fails
      }
    },
    [token]
  );

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const openAuthModal = (mode: 'login' | 'signup', redirectAdmin = false) => {
    setAuthModalMode(mode);
    setRedirectAdminAfterAuth(redirectAdmin);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (newToken: string, loggedInUser: AuthUser) => {
    setToken(newToken);
    setUser(loggedInUser);
    if (loggedInUser.role === 'admin' && redirectAdminAfterAuth) {
      setCurrentView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    void refreshAll(newToken);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setCurrentView('site');
    void refreshAll(null);
  };

  const handleNavigateView = (view: 'site' | 'admin') => {
    if (view === 'admin' && user?.role !== 'admin') return;
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showAdminPage = currentView === 'admin' && user?.role === 'admin' && Boolean(token);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-200">
        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          brandName={siteContent.brandName}
          logoUrl={siteContent.logoUrl}
          user={user}
          currentView={showAdminPage ? 'admin' : 'site'}
          onNavigateView={handleNavigateView}
          onOpenAuth={(mode) => openAuthModal(mode, true)}
          onLogout={handleLogout}
        />
        <main className="flex-1">
          {showAdminPage && token && user ? (
            <AdminDashboardPage
              user={user}
              token={token}
              siteContent={siteContent}
              cvData={cvData}
              libraryItems={libraryItems}
              galleryItems={galleryItems}
              momo={momoInfo}
              onBackToSite={() => handleNavigateView('site')}
              onRefreshAll={() => refreshAll()}
            />
          ) : (
            <>
              <Hero siteContent={siteContent} cvData={cvData} />
              <AboutExperience siteContent={siteContent} cvData={cvData} />
              <PortfolioSection />
              <GallerySection
                user={user}
                token={token}
                items={galleryItems}
                locked={galleryLocked}
                onRequestAuth={() => openAuthModal('login', false)}
              />
              <LibrarySection
                user={user}
                token={token}
                items={libraryItems}
                momo={momoInfo}
                onRequestAuth={() => openAuthModal('login', false)}
                onRefreshLibrary={() => refreshAll()}
              />
              <BlogSection />
              <ContactSection
                onOpenLinksPopup={() => setLinksPopupOpen(true)}
                siteContent={siteContent}
              />
            </>
          )}
        </main>
        <Footer siteContent={siteContent} cvData={cvData} />
        <QuickLinksPopup
          open={linksPopupOpen}
          onToggle={() => setLinksPopupOpen((prev) => !prev)}
          onClose={() => setLinksPopupOpen(false)}
        />
        <AuthModal
          open={authModalOpen}
          initialMode={authModalMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    </MotionConfig>
  );
}
