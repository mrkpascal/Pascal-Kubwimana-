export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  focus: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  credential: string;
  institution: string;
  location: string;
  period: string;
  detail: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  skills: string[];
}

export interface LanguageItem {
  name: string;
  proficiency: string;
}

export type PortfolioCategory =
  | 'All'
  | 'Operations & Growth'
  | 'Finance & Reporting'
  | 'IT & Networking'
  | 'Security & Hardware';

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  category: Exclude<PortfolioCategory, 'All'>;
  year: string;
  organization: string;
  role: string;
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  metrics: { label: string; value: string }[];
  deliverables: string[];
  featured?: boolean;
  visualVariant: 'operations' | 'finance' | 'network' | 'cctv' | 'maintenance' | 'digital';
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  body: string[];
  keyTakeaways: string[];
}

export interface ExternalLink {
  id: string;
  label: string;
  handle: string;
  href: string;
  category: 'Social' | 'Direct' | 'Document' | 'Website';
}

export const cvProfile = {
  name: 'Pascal Kubwimana',
  shortName: 'Pascal Kubwimana',
  headline: 'Manager with Advanced Computer Proficiency',
  heroTitle: 'Business leadership backed by hands-on technical mastery.',
  summary:
    'A technologically skilled business manager who effectively combines computer expertise with leadership and organizational abilities to run and grow a business.',
  aboutParagraphs: [
    'Based in Kigali City, Rwanda, I bring together operational leadership, disciplined financial accounting, and practical IT proficiency. My career spans front-line digital community support, fast-paced financial reporting, and end-to-end team and business management.',
    'At LOAF Bakery, I progressed from Accountant & Service to Manager, aligning daily co-worker coordination, customer service standards, and product quality to outperform local competitors. Earlier, at New Technology Cyber Cafe, I guided community members through everyday digital workflows and computer literacy.',
  ],
  location: 'Kigali City, Rwanda',
  email: 'pascalproog@gmail.com',
  phone: '+250 781 301 598',
  phoneRaw: '+250781301598',
  linkedinName: 'Mr. K. Pascal',
  linkedinUrl: 'https://www.linkedin.com/search/results/all/?keywords=Pascal%20Kubwimana',
  portraitPath: '/assets/aistudio/DSC_0001_b86f3b5d.jpg',
  cvPdfPath: '/api/cv/download',
};

export const careerHighlights = [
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
];

export const professionalExperience: ExperienceItem[] = [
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
];

export const educationHistory: EducationItem[] = [
  {
    id: 'esecom-rucano',
    credential: 'Advanced Level (High School)',
    institution: 'ESECOM-RUCANO',
    location: 'Ngororero, Rwanda',
    period: 'January 2018 – July 2021',
    detail: 'Completed upper secondary education with strong foundational analytical and organizational skills.',
  },
  {
    id: 'gs-karama',
    credential: 'Ordinary Level',
    institution: 'Groupe Scolaire Karama',
    location: 'Kigali, Rwanda',
    period: 'January 2015 – November 2017',
    detail: 'Completed foundational secondary studies in Kigali City.',
  },
];

export const skillGroups: SkillGroup[] = [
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
];

export const languagesList: LanguageItem[] = [
  { name: 'Kinyarwanda', proficiency: 'Advanced' },
  { name: 'English', proficiency: 'Medium' },
];

export const portfolioCategories: PortfolioCategory[] = [
  'All',
  'Operations & Growth',
  'Finance & Reporting',
  'IT & Networking',
  'Security & Hardware',
];

export const portfolioProjects: PortfolioProject[] = [
  {
    id: 'loaf-operations-playbook',
    index: '01',
    title: 'LOAF Bakery Operations & Quality Turnaround',
    category: 'Operations & Growth',
    year: '2024–2025',
    organization: 'LOAF Bakery, Kigali City',
    role: 'Manager',
    featured: true,
    visualVariant: 'operations',
    summary:
      'Structured shift planning, staff coordination, and service standards designed to grow loyal foot traffic and outpace competing bakeries.',
    challenge:
      'Daily production and customer service needed tighter coordination so product presentation and turnaround speed remained consistent during peak hours.',
    approach:
      'Established clear daily planning checklists, aligned team responsibilities around opening and rush windows, and paired quality reviews with customer feedback.',
    outcome:
      'Elevated service consistency across the team, strengthened repeat customer trust, and positioned the bakery as a dependable local choice.',
    metrics: [
      { label: 'Tenure', value: '14 Months' },
      { label: 'Focus', value: 'Team & Quality' },
      { label: 'Location', value: 'Kigali City' },
    ],
    deliverables: [
      'Daily Shift & Task Schedules',
      'Customer Service Standards',
      'Competitor Quality Benchmarking',
    ],
  },
  {
    id: 'bakery-financial-reporting',
    index: '02',
    title: 'Daily Financial Reconciliation & Reporting System',
    category: 'Finance & Reporting',
    year: '2023–2024',
    organization: 'LOAF Bakery, Kigali City',
    role: 'Accountant & Service',
    featured: false,
    visualVariant: 'finance',
    summary:
      'Fast, accurate daily ledger tracking and timely management reporting linking point-of-sale activity with inventory expenses.',
    challenge:
      'High-volume daily transactions required quick reconciliation without sacrificing accuracy or delaying front-counter customer attention.',
    approach:
      'Streamlined end-of-day tally sheets and categorized daily inflows and outflows into clear summary reports delivered to management on schedule.',
    outcome:
      'Gave ownership reliable visibility into daily cash position, reduced reporting delays, and maintained smooth counter service.',
    metrics: [
      { label: 'Cycle', value: 'Daily Close' },
      { label: 'Tenure', value: '12 Months' },
      { label: 'Accuracy', value: 'On-Time Reports' },
    ],
    deliverables: [
      'Daily Cash & Sales Ledger',
      'Expense Categorization',
      'Management Summary Reports',
    ],
  },
  {
    id: 'cyber-cafe-networking',
    index: '03',
    title: 'Multi-Workstation LAN & Connectivity Architecture',
    category: 'IT & Networking',
    year: '2022–2023',
    organization: 'New Technology Cyber Cafe',
    role: 'Service & Technical Support',
    featured: false,
    visualVariant: 'network',
    summary:
      'Reliable local network setup, bandwidth stability, and client workstation troubleshooting for public computing access.',
    challenge:
      'Shared public workstations experience frequent configuration drift, cable wear, and connection drops when multiple users work simultaneously.',
    approach:
      'Standardized network diagnostics, organized switch and router patching, and documented rapid recovery steps for common client connectivity faults.',
    outcome:
      'Minimized workstation downtime for visitors relying on internet access for education, business registration, and communication.',
    metrics: [
      { label: 'Scope', value: 'LAN & Clients' },
      { label: 'Support', value: 'Walk-in Public' },
      { label: 'Tenure', value: '12 Months' },
    ],
    deliverables: [
      'LAN Cabling & Router Diagnostics',
      'Workstation Configuration',
      'Printer & Peripheral Sharing',
    ],
  },
  {
    id: 'cctv-site-monitoring',
    index: '04',
    title: 'Commercial Premises CCTV & Surveillance Setup',
    category: 'Security & Hardware',
    year: '2024',
    organization: 'Retail & Office Environments',
    role: 'Technical Specialist',
    featured: false,
    visualVariant: 'cctv',
    summary:
      'Camera placement planning, DVR/NVR configuration, and continuous visibility checks for point-of-sale and entry security.',
    challenge:
      'Small retail spaces often suffer from blind spots around cash counters, stock entrances, and storage areas.',
    approach:
      'Mapped critical sightlines covering counters and doorways, verified storage retention windows, and configured clean cabling runs.',
    outcome:
      'Improved operational accountability and physical asset oversight without disrupting daily customer movement.',
    metrics: [
      { label: 'Coverage', value: 'POS & Entry' },
      { label: 'System', value: 'DVR / NVR' },
      { label: 'Mode', value: '24/7 Retention' },
    ],
    deliverables: [
      'Sightline & Coverage Mapping',
      'Recorder & Storage Setup',
      'Routine Health Inspection',
    ],
  },
  {
    id: 'preventive-pc-maintenance',
    index: '05',
    title: 'Preventive Computer Maintenance & Recovery Kit',
    category: 'Security & Hardware',
    year: '2023',
    organization: 'Small Business & Cyber Workstations',
    role: 'IT Maintenance',
    featured: false,
    visualVariant: 'maintenance',
    summary:
      'Hands-on hardware diagnostics, OS hygiene, driver updates, and thermal cleaning workflows to extend workstation lifespan.',
    challenge:
      'Dust buildup, unpatched software, and storage clutter slowly degrade performance on everyday business PCs.',
    approach:
      'Built a repeatable preventive checklist covering hardware inspection, malware cleanup, backup verification, and startup optimization.',
    outcome:
      'Restored responsiveness on aging desktop units and prevented unexpected mid-week hardware interruptions.',
    metrics: [
      { label: 'Focus', value: 'Hardware & OS' },
      { label: 'Impact', value: 'Extended Life' },
      { label: 'Cadence', value: 'Preventive' },
    ],
    deliverables: [
      'Hardware Cleaning & Diagnostics',
      'OS & Driver Maintenance',
      'Data Backup Routines',
    ],
  },
  {
    id: 'community-digital-onboarding',
    index: '06',
    title: 'Community Digital Literacy & e-Services Desk',
    category: 'IT & Networking',
    year: '2022–2023',
    organization: 'New Technology Cyber Cafe, Kigali',
    role: 'Service Specialist',
    featured: false,
    visualVariant: 'digital',
    summary:
      'Guided hands-on assistance helping local residents adopt everyday digital tools, online portals, and document workflows.',
    challenge:
      'Many first-time visitors felt intimidated by web portals, digital forms, and file formatting requirements.',
    approach:
      'Paired patient, step-by-step demonstrations in Kinyarwanda and English with practical document preparation support.',
    outcome:
      'Empowered visitors to complete essential online tasks independently and recognize how digital tools serve their daily goals.',
    metrics: [
      { label: 'Languages', value: 'RW / EN' },
      { label: 'Audience', value: 'Local Community' },
      { label: 'Impact', value: 'Digital Access' },
    ],
    deliverables: [
      '1-on-1 Digital Guidance',
      'Document Formatting & Submissions',
      'Safe Browsing Coaching',
    ],
  },
];

export const blogArticles: BlogArticle[] = [
  {
    id: 'case-study-daily-accounting',
    title: 'Why Timely Daily Financial Reports Transform Small Business Decisions',
    category: 'Finance & Operations',
    publishedAt: 'May 2025',
    readTime: '4 min read',
    excerpt:
      'Lessons from managing daily bakery accounting in Kigali: how closing the books accurately each day prevents guesswork and improves customer service.',
    body: [
      'In a busy retail environment like a bakery, financial clarity cannot wait until the end of the month. Every morning brings ingredient purchases, customer orders, staff shifts, and cash-flow movement.',
      'During my year as Accountant & Service at LOAF Bakery, the biggest shift came from treating financial reconciliation as part of the daily rhythm rather than an afterthought. When sales receipts, expenses, and stock counts are verified cleanly on the same day, anomalies are spotted immediately while details are still fresh.',
      'Delivering reports on time gave management a calm, factual basis for restocking, pricing, and scheduling decisions. Equally important, pairing financial accuracy with warm counter service proved that strong back-office discipline and great customer hospitality reinforce one another.',
    ],
    keyTakeaways: [
      'Same-day reconciliation eliminates end-of-month surprises.',
      'Clear financial summaries help managers act early on inventory and margins.',
      'Consistent communication between counter staff and accounting keeps records clean.',
    ],
  },
  {
    id: 'case-study-tech-enabled-manager',
    title: 'The Advantage of Being a Tech-Savvy Manager in Traditional Businesses',
    category: 'Management & Strategy',
    publishedAt: 'April 2025',
    readTime: '5 min read',
    excerpt:
      'Combining people leadership with computer literacy, networking, and CCTV oversight removes operational bottlenecks before they slow down a team.',
    body: [
      'Modern businesses—even neighborhood bakeries and service shops—rely on technology every hour. Point-of-sale terminals, spreadsheets, network routers, printers, and security cameras all sit at the center of daily reliability.',
      'When a manager understands both team dynamics and technical infrastructure, small disruptions do not turn into full-day stoppages. Instead of waiting days for outside assistance on routine computer maintenance or network checks, issues can be diagnosed quickly and documented clearly.',
      'At the same time, technology is only a tool. Planning shifts, coaching co-workers, and setting high product quality standards remain human responsibilities. Combining both disciplines lets a manager protect operational uptime while keeping the team focused on serving customers well.',
    ],
    keyTakeaways: [
      'Basic networking and hardware maintenance literacy prevents costly downtime.',
      'Digital tools work best when paired with clear team communication and accountability.',
      'CCTV and financial tracking together build transparent, trustworthy workplaces.',
    ],
  },
  {
    id: 'case-study-digital-literacy-kigali',
    title: 'Bridging Everyday Technology Gaps at the Community Level',
    category: 'IT & Community',
    publishedAt: 'February 2025',
    readTime: '4 min read',
    excerpt:
      'Reflections from a year at New Technology Cyber Cafe helping residents navigate online services, computers, and rapidly evolving digital tools.',
    body: [
      'Technology advances quickly, but its real value is measured by how comfortably everyday people can use it. Working at New Technology Cyber Cafe in Kigali placed me face-to-face with students, entrepreneurs, and families trying to navigate digital tools for the first time.',
      'Many visitors did not lack motivation; they simply needed a clear, patient explanation of how systems work—how to organize files, verify email security, format a CV, or complete an online service portal accurately.',
      'Teaching others reinforced one of my core professional habits: never hide behind technical jargon. Whether explaining a spreadsheet to a co-worker or guiding a customer at a workstation, clarity and patience build lasting confidence.',
    ],
    keyTakeaways: [
      'Clear, jargon-free guidance accelerates digital adoption across communities.',
      'Patience and active listening are essential technical support skills.',
      'Reliable local infrastructure opens doors for education and small enterprise.',
    ],
  },
];

export const externalLinks: ExternalLink[] = [
  {
    id: 'link-whatsapp',
    label: 'WhatsApp',
    handle: '+250 781 301 598',
    href: 'https://wa.me/+250781301598',
    category: 'Direct',
  },
  {
    id: 'link-email',
    label: 'Direct Email',
    handle: 'pascalproog@gmail.com',
    href: 'mailto:pascalproog@gmail.com',
    category: 'Direct',
  },
  {
    id: 'link-linkedin',
    label: 'LinkedIn Profile',
    handle: 'Mr. K. Pascal',
    href: 'https://www.linkedin.com/search/results/all/?keywords=Pascal%20Kubwimana',
    category: 'Social',
  },
  {
    id: 'link-blog',
    label: 'Personal Blog',
    handle: 'mrkpascal.blogspot.com',
    href: 'https://mrkpascal.blogspot.com/?m=1',
    category: 'Website',
  },
  {
    id: 'link-funding',
    label: 'GoGetFunding',
    handle: 'Help With Anything',
    href: 'https://gogetfunding.com/help-with-anything/',
    category: 'Website',
  },
  {
    id: 'link-cv',
    label: 'Curriculum Vitae (CV)',
    handle: 'Download Full CV',
    href: '/api/cv/download',
    category: 'Document',
  },
  {
    id: 'link-x',
    label: 'X (Twitter)',
    handle: '@PascalKubwimana',
    href: 'https://x.com',
    category: 'Social',
  },
];
