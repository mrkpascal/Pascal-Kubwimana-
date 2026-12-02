import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const PUBLIC_ASSETS_DIR = path.resolve(__dirname, 'public', 'assets', 'aistudio');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const ADMIN_EMAILS = new Set([
  'pascaltechhub@gmail.com',
  'pascalproog@hotmail.com',
  'nipascalog@gmail.com',
  'pascalproog@gmail.com',
]);

const MOMO_RECIPIENT = {
  provider: 'MTN Mobile Money',
  phone: '+250781301598',
  accountName: 'Pascal Kubwimana',
};

type ResourceCategory = 'Document' | 'Book' | 'Application' | 'Program';
type PaymentStatus = 'pending' | 'approved' | 'rejected';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface LibraryItem {
  id: string;
  title: string;
  category: ResourceCategory;
  description: string;
  version: string;
  fileSize: string;
  isFree: boolean;
  priceRwf: number;
  storedFileName: string | null;
  publicAssetName: string | null;
  inlineContent: string | null;
  createdAt: string;
}

interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  location: string;
  year: string;
  imageUrl: string;
  storedFileName: string | null;
  createdAt: string;
}

interface MomoPayment {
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

interface ProgramRequest {
  id: string;
  requesterName: string;
  contact: string;
  programType: string;
  projectTitle: string;
  details: string;
  createdAt: string;
}

interface CvHighlight {
  value: string;
  label: string;
  detail: string;
}

interface CvExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  focus: string;
  highlights: string[];
}

interface CvEducationItem {
  id: string;
  credential: string;
  institution: string;
  location: string;
  period: string;
  detail: string;
}

interface CvSkillGroup {
  id: string;
  title: string;
  skills: string[];
}

interface CvLanguageItem {
  name: string;
  proficiency: string;
}

interface CvData {
  highlights: CvHighlight[];
  experience: CvExperienceItem[];
  education: CvEducationItem[];
  skills: CvSkillGroup[];
  languages: CvLanguageItem[];
  cvStoredFileName: string | null;
  cvFileLabel: string;
  cvCustomized?: boolean;
}

interface SiteContent {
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
  portraitStoredFileName: string | null;
  logoStoredFileName: string | null;
  contactIntro: string;
}

interface StoreData {
  adminPasswordHash: string | null;
  siteContent?: SiteContent;
  cv?: CvData;
  users: StoredUser[];
  library: LibraryItem[];
  gallery: GalleryItem[];
  payments: MomoPayment[];
  requests: ProgramRequest[];
}

interface AuthSessionUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

interface AuthenticatedRequest extends Request {
  user?: AuthSessionUser;
}

const ALLOWED_UPLOAD_EXT = new Set([
  '.pdf',
  '.txt',
  '.md',
  '.doc',
  '.docx',
  '.csv',
  '.xlsx',
  '.zip',
  '.exe',
  '.msi',
  '.sh',
  '.py',
  '.js',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function createInitialStore(): StoreData {
  const now = new Date().toISOString();
  return {
    adminPasswordHash: null,
    users: [],
    library: [
      {
        id: 'lib-cv-pascal',
        title: 'Pascal Kubwimana — Official Curriculum Vitae',
        category: 'Document',
        description:
          'Complete professional CV covering management experience at LOAF Bakery, financial accounting, networking, CCTV, and academic credentials.',
        version: '2025 Edition',
        fileSize: '420 KB',
        isFree: true,
        priceRwf: 0,
        storedFileName: null,
        publicAssetName: 'Mr._Pascal_s_CV_60b9cbe5.pdf',
        inlineContent: null,
        createdAt: now,
      },
      {
        id: 'lib-book-ops',
        title: 'Practical Operations & Daily Accounting Handbook',
        category: 'Book',
        description:
          'Step-by-step field manual on closing daily retail books, managing cash flow, organizing shift handovers, and maintaining service quality.',
        version: 'v1.2',
        fileSize: '18 KB',
        isFree: false,
        priceRwf: 5000,
        storedFileName: null,
        publicAssetName: null,
        inlineContent: [
          'PRACTICAL OPERATIONS & DAILY ACCOUNTING HANDBOOK',
          'Author: Pascal Kubwimana (Kigali City, Rwanda)',
          '',
          '1. Morning Readiness & Shift Planning',
          '- Verify opening inventory counts and float cash before customer arrival.',
          '- Assign clear counter, kitchen/production, and cleanliness roles.',
          '',
          '2. Same-Day Financial Reconciliation',
          '- Record every receipt and supplier outlay at the time of transaction.',
          '- Reconcile cash drawer vs. ledger totals before closing each shift.',
          '- Deliver a concise 1-page daily variance and margin summary to ownership.',
          '',
          '3. Customer Quality & Competitive Positioning',
          '- Inspect product consistency prior to display.',
          '- Track repeat customer feedback weekly to stay ahead of local competitors.',
        ].join('\n'),
        createdAt: now,
      },
      {
        id: 'lib-app-ledger',
        title: 'Small Business Daily Cashbook & Sales Tracker (CSV Template + Guide)',
        category: 'Application',
        description:
          'Ready-to-use structured accounting ledger workbook for bakeries, cafes, and retail shops to track daily sales, expenses, and net balance.',
        version: 'v2.0',
        fileSize: '12 KB',
        isFree: true,
        priceRwf: 0,
        storedFileName: null,
        publicAssetName: null,
        inlineContent: [
          'Date,Category,Description,Cash_In_RWF,Cash_Out_RWF,Recorded_By,Notes',
          '2025-06-01,Sales,Morning Counter Sales,185000,0,Pascal Kubwimana,Balanced',
          '2025-06-01,Supplies,Flour & Packaging Restock,0,64000,Pascal Kubwimana,Receipt #104',
          '2025-06-01,Utilities,Internet & Power Token,0,15000,Pascal Kubwimana,Prepaid',
        ].join('\n'),
        createdAt: now,
      },
      {
        id: 'lib-prog-netcheck',
        title: 'LAN & Workstation Maintenance Diagnostic Utility Pack',
        category: 'Program',
        description:
          'Cross-platform troubleshooting scripts and preventive maintenance checklist for office PCs, cyber cafes, routers, and CCTV NVR checks.',
        version: 'v1.4',
        fileSize: '14 KB',
        isFree: false,
        priceRwf: 10000,
        storedFileName: null,
        publicAssetName: null,
        inlineContent: [
          '#!/usr/bin/env bash',
          '# LAN & Workstation Diagnostic Utility Pack — Pascal Kubwimana',
          'echo "=== Network Connectivity Check ==="',
          'ping -c 3 8.8.8.8 || echo "WAN unreachable - inspect router uplink"',
          'echo "=== Disk Usage Summary ==="',
          'df -h',
          'echo "=== Checklist: Verify CCTV NVR recording retention & UPS battery status ==="',
        ].join('\n'),
        createdAt: now,
      },
    ],
    gallery: [
      {
        id: 'gal-studio-portrait',
        title: 'Official Studio Portrait',
        caption: 'Personal branding portrait of Pascal Kubwimana.',
        location: 'Kigali City, Rwanda',
        year: '2025',
        imageUrl: '/assets/aistudio/DSC_0001_b86f3b5d.jpg',
        storedFileName: null,
        createdAt: now,
      },
      {
        id: 'gal-cv-profile',
        title: 'Executive Profile Card',
        caption: 'Professional credential overview and leadership summary.',
        location: 'Kigali City, Rwanda',
        year: '2025',
        imageUrl: '/assets/aistudio/DSC_0001_b86f3b5d.jpg',
        storedFileName: null,
        createdAt: now,
      },
    ],
    payments: [],
    requests: [],
    siteContent: createDefaultSiteContent(),
    cv: createDefaultCvData(),
  };
}

function createDefaultCvData(): CvData {
  return {
    highlights: [
      {
        value: '2022–2025',
        label: 'Active Career Track',
        detail: 'Cyber Cafe, Accounting & Management',
      },
      {
        value: '10 Core',
        label: 'Verified Competencies',
        detail: 'Leadership, Accounting, IT & CCTV',
      },
      {
        value: '2 Languages',
        label: 'Bilingual Communication',
        detail: 'Kinyarwanda (Advanced) · English (Medium)',
      },
      {
        value: 'Kigali City',
        label: 'Rwanda Operations Base',
        detail: 'On-site & Hybrid Leadership Ready',
      },
    ],
    experience: [
      {
        id: 'loaf-manager',
        role: 'Manager',
        organization: 'LOAF Bakery',
        location: 'Kigali City, Rwanda',
        period: 'May 2024 – June 2025',
        focus: 'Operations Planning & Team Leadership',
        highlights: [
          'Planned daily operational schedules and led co-workers toward consistent execution and shared targets.',
          'Expanded customer retention by raising product consistency and service professionalism above local competitors.',
          'Coordinated supply readiness, staff accountability, and front-of-house quality checks.',
        ],
      },
      {
        id: 'loaf-accountant',
        role: 'Accountant & Service',
        organization: 'LOAF Bakery',
        location: 'Kigali City, Rwanda',
        period: 'April 2023 – April 2024',
        focus: 'Financial Tracking & Customer Service',
        highlights: [
          'Maintained sharp, rapid daily financial bookkeeping and cash-flow reconciliation for bakery operations.',
          'Prepared and delivered accurate financial reports to management ahead of deadlines.',
          'Combined financial oversight with attentive front-line customer service.',
        ],
      },
      {
        id: 'new-tech-service',
        role: 'Service Specialist',
        organization: 'New Technology Cyber Cafe',
        location: 'Kigali City, Rwanda',
        period: 'March 2022 – March 2023',
        focus: 'Digital Literacy & Technical Support',
        highlights: [
          'Assisted customers seeking digital knowledge, online applications, and reliable computer access.',
          'Demonstrated practical ways technology improves everyday communication, education, and local commerce.',
          'Supported workstation upkeep, connectivity troubleshooting, and customer onboarding.',
        ],
      },
    ],
    education: [
      {
        id: 'esecom-rucano',
        credential: 'Advanced Level (High School)',
        institution: 'ESECOM-RUCANO',
        location: 'Ngororero, Rwanda',
        period: 'January 2018 – July 2021',
        detail:
          'Completed upper secondary education with strong foundational analytical and organizational skills.',
      },
      {
        id: 'gs-karama',
        credential: 'Ordinary Level',
        institution: 'Groupe Scolaire Karama',
        location: 'Kigali, Rwanda',
        period: 'January 2015 – November 2017',
        detail: 'Completed foundational secondary studies in Kigali City.',
      },
    ],
    skills: [
      {
        id: 'management',
        title: 'Leadership & Operations',
        skills: ['Managing', 'Teamwork', 'Time Management', 'Customer Service', 'Communication'],
      },
      {
        id: 'technical',
        title: 'IT & Infrastructure',
        skills: ['Computer Literacy', 'Networking', 'Computer Maintenance', 'CCTV Systems'],
      },
      {
        id: 'finance',
        title: 'Business & Finance',
        skills: ['Accounting', 'Financial Reporting', 'Operational Planning'],
      },
    ],
    languages: [
      { name: 'Kinyarwanda', proficiency: 'Advanced' },
      { name: 'English', proficiency: 'Medium' },
    ],
    cvStoredFileName: null,
    cvFileLabel: 'Pascal_Kubwimana_CV.pdf',
    cvCustomized: false,
  };
}

function getEffectiveCvData(store: StoreData): CvData {
  const defaults = createDefaultCvData();
  const existing = store.cv;
  if (!existing) return defaults;
  return {
    highlights: Array.isArray(existing.highlights) ? existing.highlights : defaults.highlights,
    experience: Array.isArray(existing.experience) ? existing.experience : defaults.experience,
    education: Array.isArray(existing.education) ? existing.education : defaults.education,
    skills: Array.isArray(existing.skills) ? existing.skills : defaults.skills,
    languages: Array.isArray(existing.languages) ? existing.languages : defaults.languages,
    cvStoredFileName: existing.cvStoredFileName ?? null,
    cvFileLabel: existing.cvFileLabel || defaults.cvFileLabel,
    cvCustomized: Boolean(existing.cvCustomized),
  };
}

const DEFAULT_LOGO_PATH = '/assets/aistudio/file_00000000ccd881fa913b0e6b2869ee62_7425131c.webp';

function createDefaultSiteContent(): SiteContent {
  return {
    brandName: 'Pascal Kubwimana',
    headline: 'Manager with Advanced Computer Proficiency',
    heroTitle: 'Business leadership backed by hands-on technical mastery.',
    summary:
      'A technologically skilled business manager who effectively combines computer expertise with leadership and organizational abilities to run and grow a business.',
    location: 'Kigali City, Rwanda',
    email: 'pascalproog@gmail.com',
    phone: '+250 781 301 598',
    aboutHeading: 'Practical management grounded in financial accuracy and IT literacy.',
    aboutParagraph1:
      'Based in Kigali City, Rwanda, I bring together operational leadership, disciplined financial accounting, and practical IT proficiency. My career spans front-line digital community support, fast-paced financial reporting, and end-to-end team and business management.',
    aboutParagraph2:
      'At LOAF Bakery, I progressed from Accountant & Service to Manager, aligning daily co-worker coordination, customer service standards, and product quality to outperform local competitors. Earlier, at New Technology Cyber Cafe, I guided community members through everyday digital workflows and computer literacy.',
    portraitCaption: 'Operations Leadership · Accounting · IT Support',
    portraitStoredFileName: null,
    logoStoredFileName: null,
    contactIntro:
      'Available for business management, operational accounting, IT support, and networking roles in Kigali and beyond. Reach out directly through the form or via any channel below.',
  };
}

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2022\u00B7]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfString(input: string): string {
  return input.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapPdfLines(text: string, maxChars: number): string[] {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function generateCvPdfBuffer(site: SiteContent, cv: CvData): Buffer {
  const pages: string[][] = [[]];
  let pageIdx = 0;
  let y = 785;
  const leftMargin = 50;
  const bottomMargin = 55;

  const ensureSpace = (pts: number) => {
    if (y - pts < bottomMargin) {
      pages.push([]);
      pageIdx += 1;
      y = 785;
    }
  };

  const drawText = (
    text: string,
    opts: { font?: 'F1' | 'F2'; size?: number; indent?: number; leading?: number; color?: string } = {}
  ) => {
    const font = opts.font ?? 'F1';
    const size = opts.size ?? 10;
    const indent = opts.indent ?? 0;
    const leading = opts.leading ?? size + 4;
    const color = opts.color ?? '0.09 0.11 0.14';
    ensureSpace(leading);
    const clean = escapePdfString(sanitizePdfText(text));
    pages[pageIdx].push(
      `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${leftMargin + indent} ${y} Tm (${clean}) Tj ET`
    );
    y -= leading;
  };

  const drawRule = (gapAfter = 14) => {
    ensureSpace(gapAfter + 6);
    pages[pageIdx].push(`0.82 0.85 0.88 RG 0.75 w ${leftMargin} ${y} m 545 ${y} l S`);
    y -= gapAfter;
  };

  const drawSectionHeader = (title: string) => {
    y -= 6;
    ensureSpace(28);
    drawText(title, { font: 'F2', size: 11, leading: 15, color: '0.05 0.45 0.42' });
    drawRule(10);
  };

  // Header
  drawText(site.brandName.toUpperCase(), { font: 'F2', size: 18, leading: 22, color: '0.06 0.09 0.14' });
  drawText(site.headline, { font: 'F1', size: 11, leading: 16, color: '0.05 0.45 0.42' });
  drawText(`${site.location}  |  ${site.email}  |  ${site.phone}`, {
    font: 'F1',
    size: 9.5,
    leading: 14,
    color: '0.35 0.40 0.46',
  });
  y -= 4;
  drawRule(12);

  // Summary
  drawSectionHeader('PROFILE SUMMARY');
  for (const line of wrapPdfLines(site.summary, 86)) {
    drawText(line, { font: 'F1', size: 10, leading: 14 });
  }

  // Work Experience
  if (cv.experience.length > 0) {
    drawSectionHeader('WORK EXPERIENCE');
    for (const exp of cv.experience) {
      ensureSpace(34);
      drawText(`${exp.role} - ${exp.organization}`, { font: 'F2', size: 10.5, leading: 14 });
      drawText(`${exp.location}  |  ${exp.period}  |  Focus: ${exp.focus}`, {
        font: 'F1',
        size: 9,
        leading: 13,
        color: '0.35 0.40 0.46',
      });
      for (const bullet of exp.highlights) {
        const wrapped = wrapPdfLines(`- ${bullet}`, 82);
        for (const wLine of wrapped) {
          drawText(wLine, { font: 'F1', size: 9.5, indent: 10, leading: 13 });
        }
      }
      y -= 5;
    }
  }

  // Education
  if (cv.education.length > 0) {
    drawSectionHeader('EDUCATION');
    for (const edu of cv.education) {
      ensureSpace(28);
      drawText(`${edu.credential} - ${edu.institution}`, { font: 'F2', size: 10.5, leading: 14 });
      drawText(`${edu.location}  |  ${edu.period}`, {
        font: 'F1',
        size: 9,
        leading: 13,
        color: '0.35 0.40 0.46',
      });
      if (edu.detail) {
        for (const dLine of wrapPdfLines(edu.detail, 84)) {
          drawText(dLine, { font: 'F1', size: 9.5, indent: 10, leading: 13 });
        }
      }
      y -= 5;
    }
  }

  // Core Capabilities & Skills
  if (cv.skills.length > 0) {
    drawSectionHeader('CORE CAPABILITIES & SKILLS');
    for (const grp of cv.skills) {
      const lineText = `${grp.title}: ${grp.skills.join(', ')}`;
      const wrapped = wrapPdfLines(lineText, 85);
      for (let i = 0; i < wrapped.length; i += 1) {
        drawText(wrapped[i], {
          font: i === 0 ? 'F2' : 'F1',
          size: 9.5,
          leading: 13.5,
        });
      }
    }
  }

  // Languages
  if (cv.languages.length > 0) {
    drawSectionHeader('LANGUAGES');
    const langLine = cv.languages.map((l) => `${l.name} (${l.proficiency})`).join('   |   ');
    for (const line of wrapPdfLines(langLine, 85)) {
      drawText(line, { font: 'F1', size: 10, leading: 14 });
    }
  }

  // Assemble PDF 1.4 structure
  const objects: string[] = [];
  const pageCount = pages.length;
  const pageObjectIds: number[] = [];
  for (let i = 0; i < pageCount; i += 1) {
    pageObjectIds.push(5 + i * 2);
  }

  // 1: Catalog
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  // 2: Pages
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>\nendobj\n`
  );
  // 3: Helvetica
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  // 4: Helvetica-Bold
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  for (let i = 0; i < pageCount; i += 1) {
    const pageObjId = 5 + i * 2;
    const contentObjId = pageObjId + 1;
    const streamStr = pages[i].join('\n');
    const streamLen = Buffer.byteLength(streamStr, 'latin1');

    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObjId} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`
    );
  }

  let pdfStr = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdfStr, 'latin1'));
    pdfStr += obj;
  }
  const xrefOffset = Buffer.byteLength(pdfStr, 'latin1');
  pdfStr += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) {
    pdfStr += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdfStr += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdfStr, 'latin1');
}

function isGenuinePdfFile(filePath: string): boolean {
  if (path.extname(filePath).toLowerCase() !== '.pdf' || !fs.existsSync(filePath)) {
    return false;
  }
  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(5);
    const bytesRead = fs.readSync(fd, header, 0, 5, 0);
    return bytesRead === 5 && header.toString('latin1') === '%PDF-';
  } finally {
    fs.closeSync(fd);
  }
}

function sendCurrentCvPdf(store: StoreData, res: Response): void {
  const cv = getEffectiveCvData(store);
  const site = getEffectiveSiteContent(store);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (cv.cvStoredFileName) {
    const customPath = resolveInsideDir(UPLOADS_DIR, cv.cvStoredFileName);
    if (customPath && isGenuinePdfFile(customPath)) {
      const downloadName = cv.cvFileLabel.toLowerCase().endsWith('.pdf')
        ? cv.cvFileLabel
        : 'Pascal_Kubwimana_CV.pdf';
      res.download(customPath, downloadName, {
        headers: {
          'Content-Type': 'application/pdf',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-store',
        },
      });
      return;
    }
  }

  if (cv.cvCustomized) {
    const pdfBuf = generateCvPdfBuffer(site, cv);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Pascal_Kubwimana_CV.pdf"');
    res.send(pdfBuf);
    return;
  }

  const defaultCvPath = resolveInsideDir(PUBLIC_ASSETS_DIR, 'Mr._Pascal_s_CV_60b9cbe5.pdf');
  if (!defaultCvPath || !isGenuinePdfFile(defaultCvPath)) {
    const pdfBuf = generateCvPdfBuffer(site, cv);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Pascal_Kubwimana_CV.pdf"');
    res.send(pdfBuf);
    return;
  }
  res.download(defaultCvPath, 'Pascal_Kubwimana_CV.pdf', {
    headers: {
      'Content-Type': 'application/pdf',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
}

function getEffectiveSiteContent(store: StoreData): SiteContent {
  return {
    ...createDefaultSiteContent(),
    ...(store.siteContent ?? {}),
  };
}

function readStore(): StoreData {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as StoreData;
  if (!parsed.siteContent) {
    parsed.siteContent = createDefaultSiteContent();
  }
  if (!parsed.cv) {
    parsed.cv = createDefaultCvData();
  }
  return parsed;
}

function writeStore(store: StoreData): void {
  ensureDirectories();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

function verifyTimingSafeString(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(user: AuthSessionUser): string {
  const payloadObj = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): AuthSessionUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as AuthSessionUser & {
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    const isAdmin = ADMIN_EMAILS.has(parsed.email.toLowerCase());
    return {
      id: parsed.id,
      name: parsed.name,
      email: parsed.email,
      role: isAdmin ? 'admin' : 'user',
    };
  } catch {
    return null;
  }
}

function attachOptionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifySessionToken(token);
    if (verified) {
      req.user = verified;
    }
  }
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Access denied.' });
    return;
  }
  next();
}

function sanitizeSafeFileName(originalName: string): string | null {
  const base = path.basename(originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = path.extname(base).toLowerCase();
  if (!ext || !ALLOWED_UPLOAD_EXT.has(ext)) {
    return null;
  }
  const uniquePrefix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  return `${uniquePrefix}-${base}`;
}

function resolveInsideDir(baseDir: string, fileName: string): string | null {
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return null;
  }
  return resolved;
}

async function startServer(): Promise<void> {
  ensureDirectories();
  const app = express();
  app.use(express.json({ limit: '12mb' }));
  app.use(attachOptionalAuth);

  // Serve safely uploaded gallery images only via dedicated authenticated endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // --- Authentication Routes ---
  app.post('/api/auth/signup', (req: Request, res: Response) => {
    const body = req.body as { name?: unknown; email?: unknown; password?: unknown };
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!name || !email || password.length < 6) {
      res.status(400).json({
        error: 'Please provide your name, a valid email address, and a password of at least 6 characters.',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const store = readStore();
    if (ADMIN_EMAILS.has(email) || store.users.some((u) => u.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists. Please log in.' });
      return;
    }

    const newUser: StoredUser = {
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    writeStore(store);

    const sessionUser: AuthSessionUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: 'user',
    };
    const token = signSessionToken(sessionUser);
    res.status(201).json({ token, user: sessionUser });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const store = readStore();

    if (ADMIN_EMAILS.has(email)) {
      const envPass = process.env.ADMIN_PASSCODE?.trim();
      if (envPass) {
        if (!verifyTimingSafeString(password, envPass)) {
          res.status(401).json({ error: 'Invalid email or password.' });
          return;
        }
      } else if (store.adminPasswordHash) {
        if (!verifyPasswordHash(password, store.adminPasswordHash)) {
          res.status(401).json({ error: 'Invalid email or password.' });
          return;
        }
      } else {
        // First-run claim flow when ADMIN_PASSCODE env var is unset and not yet claimed
        res.status(200).json({ needsAdminSetup: true, email });
        return;
      }

      const sessionUser: AuthSessionUser = {
        id: `adm-${crypto.createHash('sha256').update(email).digest('hex').slice(0, 12)}`,
        name: 'Pascal Kubwimana',
        email,
        role: 'admin',
      };
      const token = signSessionToken(sessionUser);
      res.json({ token, user: sessionUser });
      return;
    }

    const foundUser = store.users.find((u) => u.email === email);
    if (!foundUser || !verifyPasswordHash(password, foundUser.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const sessionUser: AuthSessionUser = {
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      role: 'user',
    };
    const token = signSessionToken(sessionUser);
    res.json({ token, user: sessionUser });
  });

  app.post('/api/auth/claim-admin', (req: Request, res: Response) => {
    const body = req.body as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!ADMIN_EMAILS.has(email)) {
      res.status(403).json({ error: 'Unable to complete setup.' });
      return;
    }

    if (process.env.ADMIN_PASSCODE?.trim()) {
      res.status(409).json({ error: 'Account credentials are already configured.' });
      return;
    }

    const store = readStore();
    if (store.adminPasswordHash) {
      res.status(409).json({ error: 'Account credentials have already been initialized. Please log in.' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    store.adminPasswordHash = hashPassword(password);
    writeStore(store);

    const sessionUser: AuthSessionUser = {
      id: `adm-${crypto.createHash('sha256').update(email).digest('hex').slice(0, 12)}`,
      name: 'Pascal Kubwimana',
      email,
      role: 'admin',
    };
    const token = signSessionToken(sessionUser);
    res.status(201).json({ token, user: sessionUser });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.user });
  });

  // --- Public/Gated Library Endpoints ---
  const isPublicCvLibraryItem = (item: LibraryItem): boolean =>
    item.id === 'lib-cv-pascal' ||
    (item.category === 'Document' &&
      item.isFree &&
      /\b(cv|curriculum\s*vitae|resume)\b/i.test(item.title));

  app.get('/api/library', (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const user = req.user;
    const items = store.library.map((item) => {
      const isMainCv = item.id === 'lib-cv-pascal';
      const isPublicCv = isPublicCvLibraryItem(item);
      const userPayment = user
        ? store.payments.find(
            (p) => p.userId === user.id && p.itemId === item.id && p.status !== 'rejected'
          )
        : undefined;
      const unlocked = Boolean(
        isPublicCv ||
          (user && (user.role === 'admin' || item.isFree || userPayment?.status === 'approved'))
      );
      return {
        id: item.id,
        title: item.title,
        category: item.category,
        description: item.description,
        version: item.version,
        fileSize: item.fileSize,
        isFree: isMainCv ? true : item.isFree,
        priceRwf: isMainCv ? 0 : item.priceRwf,
        unlocked,
        publicDownload: isPublicCv,
        paymentStatus: isPublicCv ? null : userPayment?.status ?? null,
        createdAt: item.createdAt,
      };
    });

    res.json({
      items,
      momo: MOMO_RECIPIENT,
    });
  });

  app.get('/api/library/:id/download', (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const user = req.user;
    const item = store.library.find((entry) => entry.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Resource not found.' });
      return;
    }

    if (item.id === 'lib-cv-pascal') {
      sendCurrentCvPdf(store, res);
      return;
    }

    const isPublicCv = isPublicCvLibraryItem(item);
    if (!isPublicCv) {
      if (!user) {
        res.status(401).json({ error: 'Authentication required. Please log in to continue.' });
        return;
      }

      const approvedPayment = store.payments.find(
        (p) => p.userId === user.id && p.itemId === item.id && p.status === 'approved'
      );

      if (!item.isFree && user.role !== 'admin' && !approvedPayment) {
        res.status(403).json({
          error: `Payment of ${item.priceRwf.toLocaleString()} RWF via MTN Mobile Money (${MOMO_RECIPIENT.phone}) is required before downloading.`,
        });
        return;
      }
    }

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');

    if (item.storedFileName) {
      const safePath = resolveInsideDir(UPLOADS_DIR, item.storedFileName);
      if (!safePath || !fs.existsSync(safePath)) {
        res.status(404).json({ error: 'Uploaded file is missing.' });
        return;
      }
      res.download(safePath, item.storedFileName);
      return;
    }

    if (item.publicAssetName) {
      const safeAssetPath = resolveInsideDir(PUBLIC_ASSETS_DIR, item.publicAssetName);
      if (!safeAssetPath || !fs.existsSync(safeAssetPath)) {
        res.status(404).json({ error: 'Asset file is missing.' });
        return;
      }
      res.download(safeAssetPath, item.publicAssetName);
      return;
    }

    const fallbackText = item.inlineContent || `${item.title}\n\n${item.description}\n`;
    const safeSlug = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
    const ext = item.category === 'Application' ? 'csv' : item.category === 'Program' ? 'sh' : 'txt';
    res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}.${ext}"`);
    res.type('text/plain').send(fallbackText);
  });

  // --- Gated Gallery Endpoints ---
  app.get('/api/gallery', (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const isLoggedIn = Boolean(req.user);

    if (!isLoggedIn) {
      res.json({
        locked: true,
        totalCount: store.gallery.length,
        items: store.gallery.map((g) => ({
          id: g.id,
          title: g.title,
          location: g.location,
          year: g.year,
        })),
      });
      return;
    }

    res.json({
      locked: false,
      totalCount: store.gallery.length,
      items: store.gallery.map((g) => ({
        id: g.id,
        title: g.title,
        caption: g.caption,
        location: g.location,
        year: g.year,
        imageUrl: g.storedFileName ? `/api/gallery/image/${encodeURIComponent(g.storedFileName)}` : g.imageUrl,
      })),
    });
  });

  app.get('/api/gallery/image/:fileName', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const safeName = path.basename(req.params.fileName);
    const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(safePath);
  });

  // --- MTN Mobile Money Payment Submission ---
  app.post('/api/payments/momo', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;
    const body = req.body as { itemId?: unknown; momoPhone?: unknown; transactionRef?: unknown };
    const itemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
    const momoPhone = typeof body.momoPhone === 'string' ? body.momoPhone.trim() : '';
    const transactionRef = typeof body.transactionRef === 'string' ? body.transactionRef.trim() : '';

    if (!itemId || !momoPhone || !transactionRef) {
      res.status(400).json({ error: 'Item ID, MTN MoMo phone number, and transaction reference are required.' });
      return;
    }

    const store = readStore();
    const item = store.library.find((entry) => entry.id === itemId);
    if (!item) {
      res.status(404).json({ error: 'Selected resource not found.' });
      return;
    }

    const payment: MomoPayment = {
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      itemId: item.id,
      itemTitle: item.title,
      amountRwf: item.priceRwf,
      momoPhone,
      transactionRef,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    store.payments.unshift(payment);
    writeStore(store);

    res.status(201).json({ payment });
  });

  // --- Custom Program Request (stored + WhatsApp direct integration on client) ---
  app.post('/api/program-requests', (req: Request, res: Response) => {
    const body = req.body as {
      requesterName?: unknown;
      contact?: unknown;
      programType?: unknown;
      projectTitle?: unknown;
      details?: unknown;
    };
    const requesterName = typeof body.requesterName === 'string' ? body.requesterName.trim() : '';
    const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
    const programType = typeof body.programType === 'string' ? body.programType.trim() : 'Custom Program';
    const projectTitle = typeof body.projectTitle === 'string' ? body.projectTitle.trim() : '';
    const details = typeof body.details === 'string' ? body.details.trim() : '';

    if (!requesterName || !contact || !projectTitle || !details) {
      res.status(400).json({ error: 'Please complete your name, contact info, project title, and details.' });
      return;
    }

    const store = readStore();
    const requestRecord: ProgramRequest = {
      id: `req-${crypto.randomUUID().slice(0, 8)}`,
      requesterName,
      contact,
      programType,
      projectTitle,
      details,
      createdAt: new Date().toISOString(),
    };
    store.requests.unshift(requestRecord);
    writeStore(store);

    res.status(201).json({ request: requestRecord });
  });

  // --- Admin Dashboard Endpoints (Hidden Admin Only) ---
  app.post('/api/admin/library', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as {
      title?: unknown;
      category?: unknown;
      description?: unknown;
      version?: unknown;
      isFree?: unknown;
      priceRwf?: unknown;
      fileName?: unknown;
      fileBase64?: unknown;
      inlineContent?: unknown;
    };

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const categoryRaw = typeof body.category === 'string' ? body.category.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const version = typeof body.version === 'string' && body.version.trim() ? body.version.trim() : 'v1.0';
    const isFree = Boolean(body.isFree);
    const priceRwf = isFree ? 0 : Math.max(0, Math.round(Number(body.priceRwf) || 0));

    const validCategories: ResourceCategory[] = ['Document', 'Book', 'Application', 'Program'];
    if (!title || !description || !validCategories.includes(categoryRaw as ResourceCategory)) {
      res.status(400).json({ error: 'Title, valid category, and description are required.' });
      return;
    }

    if (!isFree && priceRwf <= 0) {
      res.status(400).json({ error: 'Please specify a price in RWF for paid items.' });
      return;
    }

    let storedFileName: string | null = null;
    let fileSize = '2 KB';

    if (typeof body.fileName === 'string' && typeof body.fileBase64 === 'string' && body.fileBase64) {
      const safeName = sanitizeSafeFileName(body.fileName);
      if (!safeName) {
        res.status(400).json({ error: 'Unsupported file type.' });
        return;
      }
      const base64Clean = body.fileBase64.includes(',')
        ? body.fileBase64.split(',')[1]
        : body.fileBase64;
      const fileBuf = Buffer.from(base64Clean, 'base64');
      if (fileBuf.length > 8 * 1024 * 1024) {
        res.status(400).json({ error: 'File size must be 8 MB or smaller.' });
        return;
      }
      const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
      if (!safePath) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }
      fs.writeFileSync(safePath, fileBuf);
      storedFileName = safeName;
      fileSize = fileBuf.length > 1024 * 1024
        ? `${(fileBuf.length / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(fileBuf.length / 1024))} KB`;
    }

    const inlineContent =
      !storedFileName && typeof body.inlineContent === 'string' && body.inlineContent.trim()
        ? body.inlineContent.trim()
        : null;

    const newItem: LibraryItem = {
      id: `lib-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category: categoryRaw as ResourceCategory,
      description,
      version,
      fileSize,
      isFree,
      priceRwf,
      storedFileName,
      publicAssetName: null,
      inlineContent,
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.library.unshift(newItem);
    writeStore(store);

    res.status(201).json({ item: newItem });
  });

  app.patch('/api/admin/library/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const item = store.library.find((entry) => entry.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Resource not found.' });
      return;
    }

    const body = req.body as { isFree?: unknown; priceRwf?: unknown; title?: unknown; description?: unknown };
    if (item.id === 'lib-cv-pascal') {
      item.isFree = true;
      item.priceRwf = 0;
    } else {
      if (typeof body.isFree === 'boolean') {
        item.isFree = body.isFree;
        if (item.isFree) {
          item.priceRwf = 0;
        }
      }
      if (body.priceRwf !== undefined && !item.isFree) {
        item.priceRwf = Math.max(500, Math.round(Number(body.priceRwf) || 5000));
      }
    }
    if (typeof body.title === 'string' && body.title.trim()) {
      item.title = body.title.trim();
    }
    if (typeof body.description === 'string' && body.description.trim()) {
      item.description = body.description.trim();
    }

    writeStore(store);
    res.json({ item });
  });

  app.delete('/api/admin/library/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    if (req.params.id === 'lib-cv-pascal') {
      res.status(400).json({ error: 'The public CV download entry cannot be removed from the library.' });
      return;
    }
    const store = readStore();
    const index = store.library.findIndex((entry) => entry.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: 'Resource not found.' });
      return;
    }
    const [removed] = store.library.splice(index, 1);
    if (removed.storedFileName) {
      const safePath = resolveInsideDir(UPLOADS_DIR, removed.storedFileName);
      if (safePath && fs.existsSync(safePath)) {
        fs.unlinkSync(safePath);
      }
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/payments', requireAuth, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    res.json({ payments: store.payments });
  });

  app.patch('/api/admin/payments/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as { status?: unknown };
    const status = body.status === 'approved' || body.status === 'rejected' ? body.status : null;
    if (!status) {
      res.status(400).json({ error: 'Status must be approved or rejected.' });
      return;
    }

    const store = readStore();
    const payment = store.payments.find((p) => p.id === req.params.id);
    if (!payment) {
      res.status(404).json({ error: 'Payment record not found.' });
      return;
    }
    payment.status = status;
    writeStore(store);
    res.json({ payment });
  });

  app.post('/api/admin/gallery', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as {
      title?: unknown;
      caption?: unknown;
      location?: unknown;
      year?: unknown;
      fileName?: unknown;
      fileBase64?: unknown;
    };

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const caption = typeof body.caption === 'string' ? body.caption.trim() : '';
    const location = typeof body.location === 'string' && body.location.trim() ? body.location.trim() : 'Kigali City, Rwanda';
    const year = typeof body.year === 'string' && body.year.trim() ? body.year.trim() : '2026';

    if (!title || !caption) {
      res.status(400).json({ error: 'Title and caption are required.' });
      return;
    }

    let storedFileName: string | null = null;
    if (typeof body.fileName === 'string' && typeof body.fileBase64 === 'string' && body.fileBase64) {
      const safeName = sanitizeSafeFileName(body.fileName);
      if (!safeName) {
        res.status(400).json({ error: 'Unsupported image format.' });
        return;
      }
      const ext = path.extname(safeName).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
        res.status(400).json({ error: 'Gallery uploads must be PNG, JPG, or WebP images.' });
        return;
      }
      const base64Clean = body.fileBase64.includes(',')
        ? body.fileBase64.split(',')[1]
        : body.fileBase64;
      const imgBuf = Buffer.from(base64Clean, 'base64');
      if (imgBuf.length > 8 * 1024 * 1024) {
        res.status(400).json({ error: 'Image size must be 8 MB or smaller.' });
        return;
      }
      const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
      if (!safePath) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }
      fs.writeFileSync(safePath, imgBuf);
      storedFileName = safeName;
    }

    const newPhoto: GalleryItem = {
      id: `gal-${crypto.randomUUID().slice(0, 8)}`,
      title,
      caption,
      location,
      year,
      imageUrl: '/assets/aistudio/DSC_0001_b86f3b5d.jpg',
      storedFileName,
      createdAt: new Date().toISOString(),
    };

    const store = readStore();
    store.gallery.unshift(newPhoto);
    writeStore(store);
    res.status(201).json({ item: newPhoto });
  });

  app.delete('/api/admin/gallery/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const idx = store.gallery.findIndex((g) => g.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    const [removed] = store.gallery.splice(idx, 1);
    if (removed.storedFileName) {
      const safePath = resolveInsideDir(UPLOADS_DIR, removed.storedFileName);
      if (safePath && fs.existsSync(safePath)) {
        fs.unlinkSync(safePath);
      }
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/requests', requireAuth, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    res.json({ requests: store.requests });
  });

  // --- Site Content & Personal Branding Endpoints ---
  app.get('/api/site-content', (_req: Request, res: Response) => {
    const store = readStore();
    const content = getEffectiveSiteContent(store);
    res.json({
      siteContent: {
        ...content,
        portraitUrl: content.portraitStoredFileName
          ? `/api/site-content/portrait/${encodeURIComponent(content.portraitStoredFileName)}`
          : '/assets/aistudio/DSC_0001_b86f3b5d.jpg',
        logoUrl: content.logoStoredFileName
          ? `/api/site-content/logo/${encodeURIComponent(content.logoStoredFileName)}`
          : DEFAULT_LOGO_PATH,
      },
    });
  });

  app.get('/api/site-content/portrait/:fileName', (req: Request, res: Response) => {
    const safeName = path.basename(req.params.fileName);
    const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Portrait image not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(safePath);
  });

  app.get('/api/site-content/logo/:fileName', (req: Request, res: Response) => {
    const safeName = path.basename(req.params.fileName);
    const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Logo image not found.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(safePath);
  });

  app.patch('/api/admin/site-content', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const current = getEffectiveSiteContent(store);
    const body = req.body as Partial<SiteContent> & {
      portraitFileName?: unknown;
      portraitFileBase64?: unknown;
      resetPortrait?: unknown;
      logoFileName?: unknown;
      logoFileBase64?: unknown;
      resetLogo?: unknown;
    };

    const stringFields: (keyof Omit<SiteContent, 'portraitStoredFileName' | 'logoStoredFileName'>)[] = [
      'brandName',
      'headline',
      'heroTitle',
      'summary',
      'location',
      'email',
      'phone',
      'aboutHeading',
      'aboutParagraph1',
      'aboutParagraph2',
      'portraitCaption',
      'contactIntro',
    ];

    const updated: SiteContent = { ...current };
    for (const key of stringFields) {
      const val = body[key];
      if (typeof val === 'string' && val.trim()) {
        updated[key] = val.trim();
      }
    }

    if (body.resetPortrait === true) {
      if (updated.portraitStoredFileName) {
        const oldPath = resolveInsideDir(UPLOADS_DIR, updated.portraitStoredFileName);
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updated.portraitStoredFileName = null;
    } else if (
      typeof body.portraitFileName === 'string' &&
      typeof body.portraitFileBase64 === 'string' &&
      body.portraitFileBase64
    ) {
      const safeName = sanitizeSafeFileName(body.portraitFileName);
      if (!safeName) {
        res.status(400).json({ error: 'Unsupported image format.' });
        return;
      }
      const ext = path.extname(safeName).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
        res.status(400).json({ error: 'Portrait must be PNG, JPG, or WebP.' });
        return;
      }
      const base64Clean = body.portraitFileBase64.includes(',')
        ? body.portraitFileBase64.split(',')[1]
        : body.portraitFileBase64;
      const imgBuf = Buffer.from(base64Clean, 'base64');
      if (imgBuf.length > 8 * 1024 * 1024) {
        res.status(400).json({ error: 'Portrait image must be 8 MB or smaller.' });
        return;
      }
      const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
      if (!safePath) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }
      if (updated.portraitStoredFileName) {
        const oldPath = resolveInsideDir(UPLOADS_DIR, updated.portraitStoredFileName);
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      fs.writeFileSync(safePath, imgBuf);
      updated.portraitStoredFileName = safeName;
    }

    if (body.resetLogo === true) {
      if (updated.logoStoredFileName) {
        const oldPath = resolveInsideDir(UPLOADS_DIR, updated.logoStoredFileName);
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updated.logoStoredFileName = null;
    } else if (
      typeof body.logoFileName === 'string' &&
      typeof body.logoFileBase64 === 'string' &&
      body.logoFileBase64
    ) {
      const safeName = sanitizeSafeFileName(body.logoFileName);
      if (!safeName) {
        res.status(400).json({ error: 'Unsupported logo image format.' });
        return;
      }
      const ext = path.extname(safeName).toLowerCase();
      if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) {
        res.status(400).json({ error: 'Logo must be PNG, JPG, or WebP.' });
        return;
      }
      const base64Clean = body.logoFileBase64.includes(',')
        ? body.logoFileBase64.split(',')[1]
        : body.logoFileBase64;
      const logoBuf = Buffer.from(base64Clean, 'base64');
      if (logoBuf.length > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'Logo image must be 4 MB or smaller.' });
        return;
      }
      const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
      if (!safePath) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }
      if (updated.logoStoredFileName) {
        const oldPath = resolveInsideDir(UPLOADS_DIR, updated.logoStoredFileName);
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      fs.writeFileSync(safePath, logoBuf);
      updated.logoStoredFileName = safeName;
    }

    store.siteContent = updated;
    writeStore(store);

    res.json({
      siteContent: {
        ...updated,
        portraitUrl: updated.portraitStoredFileName
          ? `/api/site-content/portrait/${encodeURIComponent(updated.portraitStoredFileName)}`
          : '/assets/aistudio/DSC_0001_b86f3b5d.jpg',
        logoUrl: updated.logoStoredFileName
          ? `/api/site-content/logo/${encodeURIComponent(updated.logoStoredFileName)}`
          : DEFAULT_LOGO_PATH,
      },
    });
  });

  // --- Public & Admin CV Management Endpoints ---
  app.get('/api/cv', (_req: Request, res: Response) => {
    const store = readStore();
    const cv = getEffectiveCvData(store);
    res.json({
      cv: {
        highlights: cv.highlights,
        experience: cv.experience,
        education: cv.education,
        skills: cv.skills,
        languages: cv.languages,
        cvFileLabel: cv.cvFileLabel.toLowerCase().endsWith('.pdf')
          ? cv.cvFileLabel
          : 'Pascal_Kubwimana_CV.pdf',
        hasCustomFile: Boolean(cv.cvStoredFileName),
        downloadUrl: '/api/cv/download',
        summaryDownloadUrl: '/api/cv/download-summary',
      },
    });
  });

  app.get('/api/cv/download', (_req: Request, res: Response) => {
    const store = readStore();
    sendCurrentCvPdf(store, res);
  });

  app.get('/cv.pdf', (_req: Request, res: Response) => {
    const store = readStore();
    sendCurrentCvPdf(store, res);
  });

  app.get('/api/cv/download-summary', (_req: Request, res: Response) => {
    const store = readStore();
    const site = getEffectiveSiteContent(store);
    const cv = getEffectiveCvData(store);
    const pdfBuf = generateCvPdfBuffer(site, cv);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Pascal_Kubwimana_CV.pdf"');
    res.send(pdfBuf);
  });

  app.patch('/api/admin/cv', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const store = readStore();
    const current = getEffectiveCvData(store);
    const body = req.body as {
      highlights?: unknown;
      experience?: unknown;
      education?: unknown;
      skills?: unknown;
      languages?: unknown;
      cvFileName?: unknown;
      cvFileBase64?: unknown;
      resetCvFile?: unknown;
    };

    const updated: CvData = {
      ...current,
    };

    if (Array.isArray(body.highlights)) {
      updated.highlights = body.highlights
        .slice(0, 12)
        .map((item) => {
          const obj = item as Partial<CvHighlight>;
          return {
            value: typeof obj.value === 'string' ? obj.value.trim() : '',
            label: typeof obj.label === 'string' ? obj.label.trim() : '',
            detail: typeof obj.detail === 'string' ? obj.detail.trim() : '',
          };
        })
        .filter((item) => item.value && item.label);
    }

    if (Array.isArray(body.experience)) {
      updated.experience = body.experience
        .slice(0, 25)
        .map((item, idx) => {
          const obj = item as Partial<CvExperienceItem>;
          const rawHighlights = Array.isArray(obj.highlights) ? obj.highlights : [];
          return {
            id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `exp-${Date.now()}-${idx}`,
            role: typeof obj.role === 'string' ? obj.role.trim() : '',
            organization: typeof obj.organization === 'string' ? obj.organization.trim() : '',
            location: typeof obj.location === 'string' ? obj.location.trim() : '',
            period: typeof obj.period === 'string' ? obj.period.trim() : '',
            focus: typeof obj.focus === 'string' ? obj.focus.trim() : '',
            highlights: rawHighlights
              .filter((h): h is string => typeof h === 'string' && Boolean(h.trim()))
              .map((h) => h.trim())
              .slice(0, 20),
          };
        })
        .filter((item) => item.role && item.organization);
    }

    if (Array.isArray(body.education)) {
      updated.education = body.education
        .slice(0, 25)
        .map((item, idx) => {
          const obj = item as Partial<CvEducationItem>;
          return {
            id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `edu-${Date.now()}-${idx}`,
            credential: typeof obj.credential === 'string' ? obj.credential.trim() : '',
            institution: typeof obj.institution === 'string' ? obj.institution.trim() : '',
            location: typeof obj.location === 'string' ? obj.location.trim() : '',
            period: typeof obj.period === 'string' ? obj.period.trim() : '',
            detail: typeof obj.detail === 'string' ? obj.detail.trim() : '',
          };
        })
        .filter((item) => item.credential && item.institution);
    }

    if (Array.isArray(body.skills)) {
      updated.skills = body.skills
        .slice(0, 20)
        .map((item, idx) => {
          const obj = item as Partial<CvSkillGroup>;
          const rawSkills = Array.isArray(obj.skills) ? obj.skills : [];
          return {
            id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `skill-${Date.now()}-${idx}`,
            title: typeof obj.title === 'string' ? obj.title.trim() : '',
            skills: rawSkills
              .filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
              .map((s) => s.trim())
              .slice(0, 40),
          };
        })
        .filter((item) => item.title);
    }

    if (Array.isArray(body.languages)) {
      updated.languages = body.languages
        .slice(0, 15)
        .map((item) => {
          const obj = item as Partial<CvLanguageItem>;
          return {
            name: typeof obj.name === 'string' ? obj.name.trim() : '',
            proficiency: typeof obj.proficiency === 'string' ? obj.proficiency.trim() : '',
          };
        })
        .filter((item) => item.name);
    }

    if (
      Array.isArray(body.highlights) ||
      Array.isArray(body.experience) ||
      Array.isArray(body.education) ||
      Array.isArray(body.skills) ||
      Array.isArray(body.languages)
    ) {
      updated.cvCustomized = true;
    }

    if (body.resetCvFile === true) {
      if (updated.cvStoredFileName) {
        const oldPath = resolveInsideDir(UPLOADS_DIR, updated.cvStoredFileName);
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      updated.cvStoredFileName = null;
      updated.cvCustomized = false;
      updated.cvFileLabel = 'Pascal_Kubwimana_CV.pdf';

      const libCv = store.library.find((item) => item.id === 'lib-cv-pascal');
      if (libCv) {
        libCv.fileSize = '420 KB';
      }
    } else if (
      typeof body.cvFileName === 'string' &&
      typeof body.cvFileBase64 === 'string' &&
      body.cvFileBase64
    ) {
      const safeName = sanitizeSafeFileName(body.cvFileName);
      if (!safeName) {
        res.status(400).json({ error: 'Unsupported CV file format.' });
        return;
      }
      const ext = path.extname(safeName).toLowerCase();
      if (ext !== '.pdf') {
        res.status(400).json({ error: 'Please upload your CV as a PDF document (.pdf).' });
        return;
      }
      const base64Clean = body.cvFileBase64.includes(',')
        ? body.cvFileBase64.split(',')[1]
        : body.cvFileBase64;
      const cvBuf = Buffer.from(base64Clean, 'base64');
      if (cvBuf.length > 8 * 1024 * 1024) {
        res.status(400).json({ error: 'CV file must be 8 MB or smaller.' });
        return;
      }
      if (cvBuf.subarray(0, 5).toString('latin1') !== '%PDF-') {
        res.status(400).json({ error: 'Uploaded file is not a valid PDF document.' });
        return;
      }
      const safePath = resolveInsideDir(UPLOADS_DIR, safeName);
      if (!safePath) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }
      if (updated.cvStoredFileName) {
        const oldPath = resolveInsideDir(UPLOADS_DIR, updated.cvStoredFileName);
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      fs.writeFileSync(safePath, cvBuf);
      updated.cvStoredFileName = safeName;
      const cleanLabel = path.basename(body.cvFileName).replace(/[^a-zA-Z0-9._-]/g, '_');
      updated.cvFileLabel = cleanLabel.toLowerCase().endsWith('.pdf')
        ? cleanLabel
        : 'Pascal_Kubwimana_CV.pdf';

      const libCv = store.library.find((item) => item.id === 'lib-cv-pascal');
      if (libCv) {
        libCv.fileSize =
          cvBuf.length > 1024 * 1024
            ? `${(cvBuf.length / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.max(1, Math.round(cvBuf.length / 1024))} KB`;
      }
    }

    store.cv = updated;
    writeStore(store);

    res.json({
      cv: {
        highlights: updated.highlights,
        experience: updated.experience,
        education: updated.education,
        skills: updated.skills,
        languages: updated.languages,
        cvFileLabel: updated.cvFileLabel,
        hasCustomFile: Boolean(updated.cvStoredFileName),
        downloadUrl: '/api/cv/download',
        summaryDownloadUrl: '/api/cv/download-summary',
      },
    });
  });

  // --- Vite Dev Middleware / Production Static Serving ---
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
