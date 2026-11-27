/**
 * Verified Milestones & Experience Timeline.
 * Add new internships, hackathons, or certifications directly to this array.
 *
 * Example entry template:
 * {
 *   id: 'unique-id',
 *   period: 'Month YYYY — Month YYYY',
 *   type: 'Internship' | 'Hackathon' | 'Education' | 'Certification' | 'Engineering',
 *   title: 'Role or Achievement Title',
 *   organization: 'Company, Event, or Institution',
 *   location: 'City / Remote',
 *   summary: 'Concise factual summary of impact and stack.',
 *   tags: ['Tag 1', 'Tag 2'],
 *   link: 'https://github.com/aryaagowda-sudo/...',
 * }
 */

export const EXPERIENCE_ITEMS = [
  {
    id: 'daemon-hour-hackathon',
    period: 'November 2026',
    type: 'Hackathon',
    title: 'Daemon Hour Hackathon — Built AppGuard',
    organization: 'Team The-Outliers',
    location: 'Bengaluru, India',
    summary:
      'Engineered an intelligent Android App Health Monitor in Kotlin and Jetpack Compose integrating UsageStatsManager diagnostics, WorkManager background scans, Firebase Cloud Messaging, and Gemini 3.1 Flash-Lite lifecycle insights with 34 unit tests.',
    tags: ['Kotlin', 'Jetpack Compose', 'Gemini API', 'Firebase'],
    link: 'https://github.com/aryaagowda-sudo/app_update_age',
  },
  {
    id: 'full-stack-ai-deployments',
    period: 'October — November 2026',
    type: 'Engineering',
    title: 'Full-Stack AI & 3D Product Engineering',
    organization: 'Independent Builds (FeedbackIQ & EcoSentry)',
    location: 'Bengaluru, India',
    summary:
      'Architected, tested, and shipped two live production web platforms to Vercel: FeedbackIQ (FastAPI + DistilBERT/SentenceTransformers + RAG Copilot + Supabase) and EcoSentry (React Three Fiber 3D forest telemetry + Dijkstra mesh routing + Supabase RBAC).',
    tags: ['Python', 'FastAPI', 'React', 'Three.js', 'Supabase'],
    link: 'https://github.com/aryaagowda-sudo',
  },
  {
    id: 'nhce-education',
    period: 'Ongoing',
    type: 'Education',
    title: 'Bachelor of Engineering (B.E.)',
    organization: 'New Horizon College of Engineering',
    location: 'Bengaluru, India',
    summary:
      'Undergraduate engineering studies focused on artificial intelligence, machine learning pipelines, data structures, and practical full-stack software development.',
    tags: ['AI / ML', 'Software Engineering', 'Computer Science'],
    link: null,
  },
];
