export type WebsiteCategory =
  | 'Business'
  | 'Portfolio'
  | 'Restaurant'
  | 'Coaching institute'
  | 'Personal'
  | 'Other';

export interface ServiceItem {
  id: string;
  title: string;
  category: WebsiteCategory;
  shortTag: string;
  description: string;
  accentHex: string;
  emblem: 'cube' | 'prism' | 'plate' | 'pillars' | 'bolt' | 'orbit';
}

export interface PortfolioDemoItem {
  id: string;
  title: string;
  category: WebsiteCategory;
  categoryLabel: string;
  filterKey: 'Restaurant' | 'Business' | 'Coaching' | 'Portfolio';
  description: string;
  imageSrc: string;
  imageAlt: string;
  demoBrand: string;
  demoHeadline: string;
  demoSubline: string;
  demoAccent: string;
  demoTabs: { label: string; heading: string; detail: string; items: string[] }[];
}

export interface ProcessStepItem {
  number: string;
  title: string;
  description: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'business',
    title: 'Business Websites',
    category: 'Business',
    shortTag: 'Company Presence',
    description:
      'Clean, credible websites for local businesses, agencies, and startups built to turn visitors into enquiries.',
    accentHex: '#397BFF',
    emblem: 'cube',
  },
  {
    id: 'portfolio',
    title: 'Portfolio Websites',
    category: 'Portfolio',
    shortTag: 'Creative Showcases',
    description:
      'High-impact visual showcases for designers, photographers, editors, and freelancers who want work to stand out.',
    accentHex: '#9B5CFF',
    emblem: 'prism',
  },
  {
    id: 'restaurant',
    title: 'Restaurant Websites',
    category: 'Restaurant',
    shortTag: 'Dining & Menus',
    description:
      'Appetizing one-page experiences with digital menus, atmosphere highlights, opening hours, and direct WhatsApp ordering.',
    accentHex: '#42E8FF',
    emblem: 'plate',
  },
  {
    id: 'coaching',
    title: 'Coaching Institute Websites',
    category: 'Coaching institute',
    shortTag: 'Courses & Admissions',
    description:
      'Structured course overviews, batch timings, faculty highlights, and instant student admission enquiry links.',
    accentHex: '#397BFF',
    emblem: 'pillars',
  },
  {
    id: 'landing',
    title: 'Landing Pages',
    category: 'Business',
    shortTag: 'Focused Conversion',
    description:
      'Sharp single-goal pages for product launches, events, or campaigns engineered around clear storytelling and action.',
    accentHex: '#9B5CFF',
    emblem: 'bolt',
  },
  {
    id: 'personal',
    title: 'Personal Websites',
    category: 'Personal',
    shortTag: 'Digital Identity',
    description:
      'Memorable personal sites for students, creators, and professionals to present their story, links, and contact details.',
    accentHex: '#42E8FF',
    emblem: 'orbit',
  },
];

export const PORTFOLIO_DEMOS: PortfolioDemoItem[] = [
  {
    id: 'demo-restaurant',
    title: 'Aura Fine Dining',
    category: 'Restaurant',
    categoryLabel: 'Modern Restaurant Website',
    filterKey: 'Restaurant',
    description:
      'Atmospheric dark-mode dining showcase featuring curated tasting menus, chef story, and direct table enquiry.',
    imageSrc: '/src/assets/images/demo_restaurant_website_1796662516900.jpg',
    imageAlt: 'Demonstration preview of Aura Fine Dining modern restaurant website',
    demoBrand: 'Aura Kitchen',
    demoHeadline: 'Crafted Flavors. Evening Atmosphere.',
    demoSubline: 'Seasonal tasting plates, wood-fired specialties, and instant table reservations.',
    demoAccent: '#F59E0B',
    demoTabs: [
      {
        label: 'Starters',
        heading: 'Evening Small Plates',
        detail: 'Prepared fresh daily with local herbs and cold-pressed oils.',
        items: ['Roasted Tomato & Basil Velouté — ₹240', 'Charred Paneer Tikka Crostini — ₹290', 'Crispy Lotus Stem Glaze — ₹270'],
      },
      {
        label: 'Mains',
        heading: 'Signature Entrées',
        detail: 'Slow-cooked house recipes balanced for dine-in and takeaway.',
        items: ['Smoked Dal & Garlic Naan Platter — ₹360', 'Herb-Crusted Mushroom Risotto — ₹420', 'Wood-Fired Margherita — ₹380'],
      },
      {
        label: 'Hours & Location',
        heading: 'Visit & Reserve',
        detail: 'Open Tuesday to Sunday from 12:00 PM to 11:30 PM.',
        items: ['Direct WhatsApp Table Booking', 'Takeaway Pickup Available', 'Central City Dining District'],
      },
    ],
  },
  {
    id: 'demo-business',
    title: 'Nexus Advisory',
    category: 'Business',
    categoryLabel: 'Premium Business Website',
    filterKey: 'Business',
    description:
      'Structured corporate consultancy layout built for clear service positioning, trust, and fast client contact.',
    imageSrc: '/src/assets/images/demo_business_website_1796662518098.jpg',
    imageAlt: 'Demonstration preview of Nexus Advisory business website',
    demoBrand: 'Nexus Advisory',
    demoHeadline: 'Clear Strategy for Growing Teams.',
    demoSubline: 'Helping local enterprises organize operations, digital presence, and client acquisition.',
    demoAccent: '#397BFF',
    demoTabs: [
      {
        label: 'Advisory',
        heading: 'Business Operations',
        detail: 'Practical planning frameworks tailored for small and mid-sized companies.',
        items: ['Quarterly Growth Roadmaps', 'Process & Workflow Audits', 'Team Onboarding Playbooks'],
      },
      {
        label: 'Digital',
        heading: 'Brand Positioning',
        detail: 'Messaging and web architecture that communicate value in seconds.',
        items: ['Service Offer Structuring', 'Customer Enquiry Funnels', 'Mobile-First Presence'],
      },
      {
        label: 'Contact',
        heading: 'Book a Consultation',
        detail: 'Reach our team directly via WhatsApp or email for project scheduling.',
        items: ['Monday – Saturday Consultation Slots', 'Clear Scope Proposals', 'Dedicated Point of Contact'],
      },
    ],
  },
  {
    id: 'demo-coaching',
    title: 'Lead Academy',
    category: 'Coaching institute',
    categoryLabel: 'Coaching Institute Website',
    filterKey: 'Coaching',
    description:
      'Clean educational portal highlighting structured study tracks, mentor profiles, and instant batch enquiries.',
    imageSrc: '/src/assets/images/demo_coaching_website_1796662518191.jpg',
    imageAlt: 'Demonstration preview of Lead Academy coaching institute website',
    demoBrand: 'Lead Academy',
    demoHeadline: 'Focused Mentorship. Clear Results.',
    demoSubline: 'Structured classroom and online batches designed for board and competitive preparation.',
    demoAccent: '#42E8FF',
    demoTabs: [
      {
        label: 'Science Track',
        heading: 'Foundation & Senior Batches',
        detail: 'Concept-first classes with weekly practice tests and doubt sessions.',
        items: ['Mathematics & Physics Core', 'Weekly Concept Assessments', 'Small Batch Attention'],
      },
      {
        label: 'Commerce & Skills',
        heading: 'Applied Career Modules',
        detail: 'Practical accounting, communication, and digital literacy tracks.',
        items: ['Accountancy & Economics', 'Spreadsheet & Data Essentials', 'Interview Readiness'],
      },
      {
        label: 'Admissions',
        heading: 'New Batch Schedule',
        detail: 'Morning and evening timings available for school and college students.',
        items: ['Free Demo Class Registration', 'Direct WhatsApp Counselling', 'Printed & Digital Study Notes'],
      },
    ],
  },
  {
    id: 'demo-portfolio',
    title: 'Aurora Creative',
    category: 'Portfolio',
    categoryLabel: 'Personal Portfolio Website',
    filterKey: 'Portfolio',
    description:
      'Editorial dark-canvas personal showcase engineered with bold typography and distraction-free gallery framing.',
    imageSrc: '/src/assets/images/demo_portfolio_website_1796662519788.jpg',
    imageAlt: 'Demonstration preview of Aurora Creative personal portfolio website',
    demoBrand: 'Aurora Creative',
    demoHeadline: 'Imagine. Create. Refine.',
    demoSubline: 'Independent visual designer crafting brand identities, motion studies, and web experiences.',
    demoAccent: '#9B5CFF',
    demoTabs: [
      {
        label: 'Identity',
        heading: 'Visual Systems',
        detail: 'Cohesive logos, typography guides, and editorial layouts for emerging brands.',
        items: ['Spectrum Visual Identity', 'Mono Architecture Monograph', 'Brand Guidelines System'],
      },
      {
        label: 'Motion',
        heading: 'Interactive Direction',
        detail: 'Rhythmic transitions and scroll-driven storytelling for modern web launches.',
        items: ['Product Launch Visuals', 'Typography Motion Studies', '3D Art Direction'],
      },
      {
        label: 'Collaborate',
        heading: 'Commission a Project',
        detail: 'Available for select creative collaborations and freelance design work.',
        items: ['Direct Social & WhatsApp Links', 'Fast Turnaround Briefs', 'Transparent Project Scope'],
      },
    ],
  },
];

export const PRICING_INCLUDED = [
  'One-page responsive website',
  'Modern professional design',
  'Mobile and desktop compatibility',
  'Basic animations',
  'Contact section',
  'WhatsApp contact button',
  'One agreed revision',
];

export const PROCESS_STEPS: ProcessStepItem[] = [
  {
    number: '01',
    title: 'Apply',
    description: 'Tell me what kind of website you need.',
  },
  {
    number: '02',
    title: 'Discuss',
    description: 'We discuss your requirements and design.',
  },
  {
    number: '03',
    title: 'Create',
    description: 'I build your website and share a preview.',
  },
  {
    number: '04',
    title: 'Deliver',
    description: 'After approval, I deliver the completed project.',
  },
];
