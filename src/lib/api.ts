export type ResourceCategory = 'Document' | 'Book' | 'Application' | 'Program';
export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface LibraryItemView {
  id: string;
  title: string;
  category: ResourceCategory;
  description: string;
  version: string;
  fileSize: string;
  isFree: boolean;
  priceRwf: number;
  unlocked: boolean;
  publicDownload?: boolean;
  paymentStatus: PaymentStatus | null;
  createdAt: string;
}

export interface MomoInfo {
  provider: string;
  phone: string;
  accountName: string;
}

export interface GalleryItemView {
  id: string;
  title: string;
  caption?: string;
  location: string;
  year: string;
  imageUrl?: string;
}

export interface MomoPaymentRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  itemId: string;
  itemTitle: string;
  amountRwf: number;
  momoPhone: string;
  transactionRef: string;
  status: PaymentStatus;
  createdAt: string;
}

export interface ProgramRequestRecord {
  id: string;
  requesterName: string;
  contact: string;
  programType: string;
  projectTitle: string;
  details: string;
  createdAt: string;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json()) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiSignup(name: string, email: string, password: string) {
  const res = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  return parseJson<{ token: string; user: AuthUser }>(res);
}

export async function apiLogin(email: string, password: string) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson<{
    token?: string;
    user?: AuthUser;
    needsAdminSetup?: boolean;
    email?: string;
  }>(res);
}

export async function apiClaimAdmin(email: string, password: string) {
  const res = await fetch('/api/auth/claim-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parseJson<{ token: string; user: AuthUser }>(res);
}

export async function apiFetchLibrary(token: string | null) {
  const res = await fetch('/api/library', {
    headers: authHeaders(token),
  });
  return parseJson<{ items: LibraryItemView[]; momo: MomoInfo }>(res);
}

export async function apiDownloadResource(
  token: string | null,
  itemId: string,
  fallbackName: string
) {
  const res = await fetch(`/api/library/${encodeURIComponent(itemId)}/download`, {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Download failed.');
  }
  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^";]+)"?/i);
  let fileName = match?.[1]?.trim() || fallbackName;
  const contentType = res.headers.get('Content-Type') || '';
  if (contentType.includes('application/pdf') && !fileName.toLowerCase().endsWith('.pdf')) {
    fileName = `${fileName.replace(/\.[^.]+$/, '')}.pdf`;
  }
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

export async function apiDownloadPublicPdf(
  downloadUrl = '/api/cv/download',
  fallbackName = 'Pascal_Kubwimana_CV.pdf'
) {
  try {
    const res = await fetch(downloadUrl, { cache: 'no-store' });
    if (!res.ok) {
      throw new Error('Download failed.');
    }
    const blob = await res.blob();
    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="?([^";]+)"?/i);
    let fileName = match?.[1]?.trim() || fallbackName;
    const contentType = res.headers.get('Content-Type') || '';
    if (contentType.includes('application/pdf') && !fileName.toLowerCase().endsWith('.pdf')) {
      fileName = `${fileName.replace(/\.[^.]+$/, '')}.pdf`;
    }
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch {
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = fallbackName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}

export async function apiFetchGallery(token: string | null) {
  const res = await fetch('/api/gallery', {
    headers: authHeaders(token),
  });
  return parseJson<{ locked: boolean; totalCount: number; items: GalleryItemView[] }>(res);
}

export async function apiSubmitMomoPayment(
  token: string,
  payload: { itemId: string; momoPhone: string; transactionRef: string }
) {
  const res = await fetch('/api/payments/momo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ payment: MomoPaymentRecord }>(res);
}

export async function apiSubmitProgramRequest(payload: {
  requesterName: string;
  contact: string;
  programType: string;
  projectTitle: string;
  details: string;
}) {
  const res = await fetch('/api/program-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ request: ProgramRequestRecord }>(res);
}

export async function apiAdminCreateLibraryItem(
  token: string,
  payload: {
    title: string;
    category: ResourceCategory;
    description: string;
    version: string;
    isFree: boolean;
    priceRwf: number;
    fileName?: string;
    fileBase64?: string;
    inlineContent?: string;
  }
) {
  const res = await fetch('/api/admin/library', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ item: LibraryItemView }>(res);
}

export async function apiAdminUpdateLibraryItem(
  token: string,
  id: string,
  payload: { isFree?: boolean; priceRwf?: number; title?: string; description?: string }
) {
  const res = await fetch(`/api/admin/library/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ item: LibraryItemView }>(res);
}

export async function apiAdminDeleteLibraryItem(token: string, id: string) {
  const res = await fetch(`/api/admin/library/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJson<{ ok: boolean }>(res);
}

export async function apiAdminFetchPayments(token: string) {
  const res = await fetch('/api/admin/payments', {
    headers: authHeaders(token),
  });
  return parseJson<{ payments: MomoPaymentRecord[] }>(res);
}

export async function apiAdminUpdatePayment(
  token: string,
  id: string,
  status: 'approved' | 'rejected'
) {
  const res = await fetch(`/api/admin/payments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify({ status }),
  });
  return parseJson<{ payment: MomoPaymentRecord }>(res);
}

export async function apiAdminAddGalleryItem(
  token: string,
  payload: {
    title: string;
    caption: string;
    location: string;
    year: string;
    fileName?: string;
    fileBase64?: string;
  }
) {
  const res = await fetch('/api/admin/gallery', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ item: GalleryItemView }>(res);
}

export async function apiAdminDeleteGalleryItem(token: string, id: string) {
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseJson<{ ok: boolean }>(res);
}

export interface SiteContentView {
  brandName: string;
  headline: string;
  heroTitle: string;
  summary: string;
  location: string;
  email: string;
  phone: string;
  aboutHeading: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  portraitCaption: string;
  portraitUrl: string;
  logoUrl: string;
  contactIntro: string;
}

export async function apiFetchSiteContent() {
  const res = await fetch('/api/site-content');
  return parseJson<{ siteContent: SiteContentView }>(res);
}

export async function apiAdminUpdateSiteContent(
  token: string,
  payload: Partial<SiteContentView> & {
    portraitFileName?: string;
    portraitFileBase64?: string;
    resetPortrait?: boolean;
    logoFileName?: string;
    logoFileBase64?: string;
    resetLogo?: boolean;
  }
) {
  const res = await fetch('/api/admin/site-content', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ siteContent: SiteContentView }>(res);
}

export interface CvHighlight {
  value: string;
  label: string;
  detail: string;
}

export interface CvExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  focus: string;
  highlights: string[];
}

export interface CvEducationItem {
  id: string;
  credential: string;
  institution: string;
  location: string;
  period: string;
  detail: string;
}

export interface CvSkillGroup {
  id: string;
  title: string;
  skills: string[];
}

export interface CvLanguageItem {
  name: string;
  proficiency: string;
}

export interface CvDataView {
  highlights: CvHighlight[];
  experience: CvExperienceItem[];
  education: CvEducationItem[];
  skills: CvSkillGroup[];
  languages: CvLanguageItem[];
  cvFileLabel: string;
  hasCustomFile: boolean;
  downloadUrl: string;
  summaryDownloadUrl: string;
}

export async function apiFetchCv() {
  const res = await fetch('/api/cv');
  return parseJson<{ cv: CvDataView }>(res);
}

export async function apiAdminUpdateCv(
  token: string,
  payload: {
    highlights?: CvHighlight[];
    experience?: CvExperienceItem[];
    education?: CvEducationItem[];
    skills?: CvSkillGroup[];
    languages?: CvLanguageItem[];
    cvFileName?: string;
    cvFileBase64?: string;
    resetCvFile?: boolean;
  }
) {
  const res = await fetch('/api/admin/cv', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(payload),
  });
  return parseJson<{ cv: CvDataView }>(res);
}

export async function apiAdminFetchRequests(token: string) {
  const res = await fetch('/api/admin/requests', {
    headers: authHeaders(token),
  });
  return parseJson<{ requests: ProgramRequestRecord[] }>(res);
}
