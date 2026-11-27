/**
 * Verified Technical Skills extracted directly from github.com/aryaagowda-sudo repositories:
 * - user_feedback_synthesizer (FeedbackIQ)
 * - ecosentry (EcoSentry)
 * - app_update_age (AppGuard)
 * - Weather-Watch
 */

export const SKILL_CATEGORIES = [
  {
    id: 'programming',
    title: 'Programming',
    description: 'Core languages used across ML backends, web clients, and native Android apps.',
    items: [
      { name: 'Python', source: 'FeedbackIQ (FastAPI & ML pipeline)' },
      { name: 'JavaScript', source: 'EcoSentry & FeedbackIQ frontends' },
      { name: 'Kotlin', source: 'AppGuard native Android app' },
      { name: 'SQL / PLpgSQL', source: 'Supabase RLS schemas & migrations' },
    ],
  },
  {
    id: 'ai-ml',
    title: 'AI / ML',
    description: 'NLP, supervised fine-tuning, embeddings, drift monitoring, and generative AI APIs.',
    items: [
      { name: 'PyTorch', source: 'DistilBERT fine-tuning pipeline' },
      { name: 'Hugging Face Transformers', source: 'Sentiment classification (DistilBERT)' },
      { name: 'SentenceTransformers', source: '384-d semantic clustering (MiniLM)' },
      { name: 'Scikit-learn', source: 'K-Means, TF-IDF & Logistic Regression' },
      { name: 'Pandas & NumPy', source: 'Dataset preprocessing & vector ops' },
      { name: 'Google Gemini API', source: 'FeedbackIQ Copilot & AppGuard Insights' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend & 3D',
    description: 'Component architecture, data visualization, spatial rendering, and responsive styling.',
    items: [
      { name: 'React', source: 'FeedbackIQ (v18) & EcoSentry (v19)' },
      { name: 'Three.js / React Three Fiber', source: 'EcoSentry 3D terrain & mesh simulation' },
      { name: 'Tailwind CSS', source: 'FeedbackIQ & modern UI systems' },
      { name: 'Recharts', source: 'FeedbackIQ analytics & training curves' },
      { name: 'HTML & CSS', source: 'Web interfaces & Weather-Watch' },
    ],
  },
  {
    id: 'backend-mobile',
    title: 'Backend & Mobile',
    description: 'Asynchronous APIs, client-server contracts, and native Android system integrations.',
    items: [
      { name: 'FastAPI & Uvicorn', source: 'FeedbackIQ async REST API' },
      { name: 'REST APIs & Pydantic', source: 'Typed inference & analytics endpoints' },
      { name: 'Jetpack Compose (Material 3)', source: 'AppGuard multi-screen mobile UI' },
      { name: 'Android SDK & WorkManager', source: 'UsageStatsManager & background scans' },
    ],
  },
  {
    id: 'database',
    title: 'Database & Cloud',
    description: 'Managed relational storage, role-based auth, and mobile push infrastructure.',
    items: [
      { name: 'Supabase (PostgreSQL & Auth)', source: 'FeedbackIQ RLS & EcoSentry RBAC' },
      { name: 'Firebase (FCM)', source: 'AppGuard notifications & EcoSentry services' },
    ],
  },
  {
    id: 'tools',
    title: 'Tools & DevOps',
    description: 'Version control, automated testing, CI pipelines, and cloud deployment.',
    items: [
      { name: 'Git & GitHub', source: 'Version control & collaborative workflows' },
      { name: 'GitHub Actions', source: 'FeedbackIQ CI test & Bandit security checks' },
      { name: 'Vite', source: 'Frontend bundling & dev server' },
      { name: 'Vercel & Render', source: 'Live production web & API deployments' },
      { name: 'Pytest & JUnit', source: 'Automated ML & Android unit testing' },
    ],
  },
];
