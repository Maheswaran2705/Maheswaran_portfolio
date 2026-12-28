/* Everything the site says lives in this file. Edit here, not in the components. */

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const person = {
  name: "Maheswaran M",
  role: "Full stack developer",
  city: "Bengaluru",
  email: "maheswaran2527@gmail.com",
  resume: "/Maheswaran-M-Resume.pdf",
  intro:
    "I design, build and ship production-ready applications with Next.js, FastAPI and MySQL, turning business needs into reliable, real-world products.",
  now: "Associate Fullstack Developer at MakeMyStay Realty",
  links: [
    { label: "GitHub", href: "https://github.com/Maheswaran2705" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/mahes27/" },
    { label: "LeetCode", href: "https://leetcode.com/Mahes-M" },
    { label: "HackerRank", href: "https://hackerrank.com/Mahes-M" },
  ],
};

/* Each group is one row of keys on the 3D keyboard, top to bottom. */
export const skills = [
  {
    id: "frontend",
    title: "Frontend",
    text: "I build reusable React and Next.js components: responsive pages, filters, dashboards and admin tools. I have also built Flutter screens for an app on both stores.",
    tools: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Flutter", "Dart"],
  },
  {
    id: "backend",
    title: "Backend",
    text: "I write FastAPI services, and Go APIs for a mobile app, with authentication, validation, middleware and proper error handling, so every request gets a clear answer.",
    tools: ["Python", "FastAPI", "Go", "Pydantic", "REST APIs", "JWT", "OAuth2"],
  },
  {
    id: "databases",
    title: "Databases",
    text: "I design the tables, manage migrations with Alembic, and optimise the queries that dashboards and reports depend on.",
    tools: ["MySQL", "PostgreSQL", "MongoDB", "SQLAlchemy", "SQLModel", "Alembic"],
  },
  {
    id: "integrations",
    title: "Integrations",
    text: "I connect products to outside services: Razorpay payments, partner APIs and XML webhooks, with validation and scheduled syncs.",
    tools: ["Razorpay", "Webhooks", "Housing.com", "99acres", "Axios"],
  },
  {
    id: "cloud",
    title: "Cloud and DevOps",
    text: "I run production on AWS EC2 and S3 behind Nginx and ship through CI/CD pipelines. I have also worked with Kubernetes and Terraform.",
    tools: ["AWS", "Docker", "Kubernetes", "Terraform", "Nginx", "GitHub Actions", "Linux", "Sentry"],
  },
  {
    id: "ai",
    title: "AI",
    text: "I build with AI coding agents: I set the project rules and skills they follow, then review and test what they write. I also prepare websites for AI search.",
    tools: ["AI coding agents", "Agent skills", "Prompting", "GEO", "AEO", "llms.txt"],
  },
] as const;

/*
 * Each project gets a card on the home page and its own page at /projects/<slug>.
 * Images are 1280 x 800, phone images 624 x 1312, all in public/work.
 */
export type Project = {
  slug: string;
  name: string;
  kind: string;
  text: string;
  tools: string[];
  built: string[];
  images: string[];
  phone?: string;
  /** Built with a team: the page says "What we built". */
  team?: boolean;
  /** A short line under the introduction, for example why there is no code link. */
  note?: string;
  live?: string;
  /** App store links. */
  stores?: { label: string; href: string }[];
  code?: string;
};

export const projects: Project[] = [
  {
    slug: "makemystay",
    name: "MakeMyStay",
    kind: "Production real-estate platform",
    text: "A platform for PG, rental, buying and plot listings. I built and deployed it from the ground up: the public site, the admin and employee apps, and the backend and servers behind them.",
    tools: ["React", "Next.js", "TypeScript", "Python", "FastAPI", "SQLAlchemy", "MySQL", "AWS", "Docker", "Nginx"],
    built: [
      "Listing pages with filtering and pagination, plus dashboards and admin tools, from reusable React and Next.js components.",
      "The company’s own CRM and employee portal, each with its own page here.",
      "Razorpay payments: order creation, verification, webhooks and transaction records.",
      "Integrations with Housing.com APIs and 99acres XML webhooks, synced on a schedule.",
      "SEO at scale: programmatic landing pages, JSON-LD, sitemaps, and Next.js caching and revalidation.",
      "Production on AWS EC2 and S3 behind Nginx, shipped with Docker and CI/CD.",
    ],
    images: ["/work/makemystay.webp", "/work/makemystay-2.webp"],
    live: "https://makemystay.ai",
  },
  {
    slug: "makemystay-crm",
    name: "MakeMyStay CRM",
    kind: "Company CRM, built in-house",
    text: "The CRM our sales teams work in. It takes a lead from the first enquiry to the booking and move-in, and shows each person who to call next.",
    tools: ["Next.js", "TypeScript", "TanStack Query", "FastAPI", "SQLAlchemy", "Alembic", "MySQL", "Playwright"],
    team: true,
    note: "This is an internal company app, so the code is private. The screens show made-up sample data.",
    built: [
      "Leads that arrive by webhook from the website, 99acres and Housing.com, or from a spreadsheet import with a trial run before anything is saved.",
      "Duplicate checks on every new lead, and an alert when someone enquires again.",
      "My Day: one queue of overdue calls, visits and new leads, so nobody has to guess who to ring next.",
      "Follow-up plans that create the next call or message by themselves and move it into working hours.",
      "Deals, a site-visit calendar, bookings and move-ins, plus reports on sources, teams and revenue.",
      "Access by role and team, an audit log, two-factor support access, and automated tests in CI.",
    ],
    images: ["/work/crm.webp", "/work/crm-2.webp", "/work/crm-3.webp", "/work/crm-4.webp"],
  },
  {
    slug: "employee-portal",
    name: "Employee Portal",
    kind: "Team and performance tracking",
    text: "The company’s employee tracking portal. Managers see revenue, targets and incentives for every person and team, and look after staff accounts in one place.",
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Recharts", "Zod", "FastAPI", "SQLAlchemy", "MySQL"],
    team: true,
    note: "This is an internal company app, so the code is private. The screens show made-up sample data.",
    built: [
      "A performance dashboard with daily and monthly revenue, target achievement, team results and a leaderboard.",
      "An incentive engine on the server that works out each payout from targets and slabs kept in the database.",
      "Target periods with approval, and team history by date, so past results stay right when people change teams.",
      "Live sales figures read from Google Sheets and cached, so pages never wait for the sheet.",
      "An employee hub with bulk import, search, login reports, password resets and an audit log.",
      "Property management with a step-by-step form, photos and share cards for the sales team.",
    ],
    images: ["/work/portal.webp", "/work/portal-2.webp", "/work/portal-3.webp"],
  },
  {
    slug: "bb-app",
    name: "BB App",
    kind: "Lifestyle app for iPhone and Android",
    text: "One app for salon bookings, café orders, beauty shopping, donations and rewards, with 10K+ downloads on Google Play. I worked on the Flutter app and its Go backend at Percyben.",
    tools: ["Flutter", "Dart", "Go", "Kubernetes", "React", "Next.js"],
    note: "This is a company app, so the code is private. The pictures here are illustrations. The real screens are on the store pages.",
    built: [
      "Flutter screens, from one codebase for iPhone and Android.",
      "APIs in Go for the app, on a backend that runs on Kubernetes.",
      "New features and bug fixes on an app that customers were already using.",
      "Work on the React and Next.js admin portal behind it.",
    ],
    images: ["/work/bb-app.webp"],
    phone: "/work/bb-app-phone.webp",
    stores: [
      { label: "App Store", href: "https://apps.apple.com/in/app/bb-app/id6753562270" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=app.bbcloud.mobile" },
    ],
  },
  {
    slug: "zenalpha-media",
    name: "ZenAlpha Media",
    kind: "Marketing agency website",
    text: "A website for a performance marketing agency in Chennai, built to turn visitors into enquiries.",
    tools: ["React", "React Router", "Tailwind CSS", "Framer Motion", "Vite", "Vercel"],
    built: [
      "Home, services, about and contact pages, with a separate page for every service.",
      "A reusable SEO hook that sets the title, description, canonical URL and social tags on each page.",
      "Structured data, a sitemap and a robots file, so search engines can read the site properly.",
      "Enquiry forms, case studies, testimonials and an FAQ on the home page.",
    ],
    images: ["/work/zenalpha.webp", "/work/zenalpha-2.webp"],
    phone: "/work/zenalpha-phone.webp",
    live: "https://zen-alpha-media.vercel.app",
    code: "https://github.com/Maheswaran2705/zen-alpha-media",
  },
  {
    slug: "purplix",
    name: "Purplix",
    kind: "Web studio website",
    text: "The website for Purplix, a two-person web studio I’m part of.",
    tools: ["React", "TypeScript", "React Router", "Tailwind CSS", "Vite", "Vercel"],
    built: [
      "Seven pages: home, about, services, portfolio, case studies, blog and contact.",
      "All services, portfolio items and team members come from one typed content file, so updates don’t touch the layout.",
      "Scroll reveals built on the browser’s own Intersection Observer, with no animation library.",
      "Page titles and descriptions set for every page by a small custom hook.",
    ],
    images: ["/work/purplix.webp", "/work/purplix-2.webp"],
    phone: "/work/purplix-phone.webp",
    live: "https://purplix-site.vercel.app",
    code: "https://github.com/Maheswaran2705/purplix-site",
  },
  {
    slug: "eighteen-siddhars",
    name: "Eighteen Siddhars",
    kind: "Coconut products website",
    text: "A product website for a coconut trader, showing the range and bringing in enquiries.",
    tools: ["React", "React Router", "Tailwind CSS", "EmailJS", "Vite", "GitHub Actions"],
    built: [
      "Home, services, products and contact pages that work on any screen size.",
      "Reusable product, service and testimonial cards.",
      "A contact form that sends enquiries straight to the owner’s inbox with EmailJS, without a backend.",
      "A GitHub Actions workflow for deployment.",
    ],
    images: ["/work/coconut.webp"],
    phone: "/work/coconut-phone.webp",
    code: "https://github.com/Maheswaran2705/coco-site",
  },
  {
    slug: "college-pass",
    name: "College Pass",
    kind: "QR-based out-pass system",
    text: "A system for my college that moves out-pass and on-duty requests online, from the student’s form to the final approval.",
    tools: ["Node.js", "Express", "EJS", "MongoDB", "Razorpay", "bcrypt"],
    built: [
      "Separate logins and dashboards for students, advisors, department staff, the principal and admins.",
      "Out-pass and on-duty forms that move through each approver, with status tracking and history.",
      "A QR code for each pass, which students can download.",
      "Print orders for the campus copy shop, with document details, payment and a dashboard for shop owners.",
    ],
    images: ["/work/college-pass.webp", "/work/college-pass-2.webp"],
  },
  {
    slug: "food-base",
    name: "Food Base",
    kind: "Food truck REST API",
    text: "A backend that serves a food truck’s menu, takes its orders and reports its revenue.",
    tools: ["Python", "FastAPI", "Pydantic", "MySQL"],
    built: [
      "Eight endpoints covering starters, desserts, drinks, the full menu, orders and revenue.",
      "Pydantic models that validate every request and shape every response.",
      "A login check on placing orders and on reading revenue.",
      "Revenue totals calculated in SQL, straight from the orders table.",
    ],
    images: ["/work/food-api.webp", "/work/food-api-2.webp"],
    code: "https://github.com/Maheswaran2705/Food_management",
  },
];

export const moreProjects = [
  { name: "Advocate website", text: "A one-page site for a law practice in Chennai and Coimbatore, with WhatsApp and call booking.", tools: "React, TypeScript, Framer Motion", href: "https://github.com/Maheswaran2705/joel-portfolio" },
  { name: "Amazon-style storefront", text: "Product grid, cart, checkout and order tracking pages, written without a framework.", tools: "JavaScript, HTML, CSS", href: "https://github.com/Maheswaran2705/amazon-project" },
];

/* The architecture diagram. Every node talks to the API, so a step is a node and a direction. */
export const nodes = {
  site: "Public site",
  admin: "Admin app",
  staff: "Employee app",
  mysql: "MySQL",
  s3: "AWS S3",
  razorpay: "Razorpay",
  housing: "Housing.com",
  acres: "99acres",
} as const;
export type NodeId = keyof typeof nodes;
export type Flow = { title: string; steps: { node: NodeId; to: "api" | "node"; text: string }[] };

export const flows: Flow[] = [
  {
    title: "A customer pays",
    steps: [
      { node: "site", to: "api", text: "The customer confirms, and FastAPI validates the request" },
      { node: "razorpay", to: "node", text: "An order is created with Razorpay" },
      { node: "razorpay", to: "api", text: "The payment webhook comes back and is verified" },
      { node: "mysql", to: "node", text: "The transaction is recorded" },
      { node: "admin", to: "node", text: "Admins can see the payment" },
    ],
  },
  {
    title: "A lead arrives",
    steps: [
      { node: "acres", to: "api", text: "99acres sends an XML webhook, which is parsed and validated" },
      { node: "mysql", to: "node", text: "Duplicates are caught and the lead is saved" },
      { node: "staff", to: "node", text: "The lead is assigned to an employee" },
    ],
  },
  {
    title: "A listing goes live",
    steps: [
      { node: "admin", to: "api", text: "A listing is added, and FastAPI validates it" },
      { node: "mysql", to: "node", text: "The details are stored" },
      { node: "s3", to: "node", text: "The images go to S3" },
      { node: "site", to: "node", text: "Next.js revalidates the public page" },
    ],
  },
];

/* Shown under the introduction. Keep these true: recruiters do ask. */
export const stats = [
  { value: "1.5+", label: "Year of experience" },
  { value: "10+", label: "Projects" },
  { value: "7+", label: "Live websites" },
];

export const about = [
  "I’m an Associate Fullstack Developer at MakeMyStay Realty in Bengaluru, and I work across the whole stack there: the interface, the API, the database and the servers.",
  "Before that I worked on BB App, a Flutter app with a Go backend and 10K+ downloads on Google Play. I like taking a messy business process, such as leads, payments or listings, and turning it into software people can rely on.",
];

export const experience = [
  {
    company: "MakeMyStay Realty",
    place: "Bengaluru",
    roles: [
      { title: "Associate Fullstack Developer", dates: "Mar 2026 to now" },
      { title: "Full Stack Developer Intern", dates: "Feb to Mar 2026" },
    ],
    points: [
      "Built and deployed a production real-estate platform from the ground up, across frontend, backend and cloud.",
      "Built the company’s own CRM with the team: lead intake, duplicate checks, assignment, follow-ups and reports.",
      "Built the employee portal: targets, incentives, revenue dashboards and staff accounts.",
      "Connected Razorpay, Housing.com and 99acres.",
      "Run production on AWS and fix what breaks, from API routing to caching.",
    ],
  },
  {
    company: "Percyben (OPC) Private Limited",
    place: "India",
    roles: [{ title: "Software / Full Stack Developer Intern", dates: "Sep 2025 to Jan 2026" }],
    points: [
      "Worked on BB App: Flutter screens, Go APIs, new features and bug fixes, and its React and Next.js admin portal.",
      "Created CI/CD pipelines, and worked with Kubernetes and Terraform.",
    ],
  },
  {
    company: "Gateway Software Solutions",
    place: "India",
    roles: [{ title: "Full Stack Development Intern", dates: "Jun 2023" }],
    points: ["A 20-day internship in React, Tailwind CSS, FastAPI and MySQL."],
  },
];

export const education = {
  degree: "B.E. Computer Science and Engineering",
  school: "Kalaignar Karunanidhi Institute of Technology (KIT)",
  detail: "Graduated May 2025, CGPA 7.5 out of 10",
};

export const certificates = [
  { name: "AWS Cloud Learning & Certifications", by: "AWS" },
  { name: "JavaScript Specialist Certification", by: "HackerRank" },
  { name: "Applied AI With DeepLearning", by: "IBM" },
  { name: "Bits and Bytes of Computer Networking", by: "Google" },
  { name: "Data Science Course", by: "Besant Technologies" },
  { name: "Intro to Programming Using Python", by: "Infosys Springboard" },
];
