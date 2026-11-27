/**
 * Centralized Project Inventory & Reusable Case-Study Data.
 * All facts, architectures, file references, and technologies are verified directly
 * against https://github.com/aryaagowda-sudo repositories.
 *
 * To add a new project: append an object following this schema to PROJECTS.
 */

export const PROJECTS = [
  {
    id: 'feedbackiq',
    number: '01',
    slug: 'feedbackiq',
    title: 'FeedbackIQ',
    repoName: 'user_feedback_synthesizer',
    tagline: 'AI-Powered Customer Feedback Intelligence & ML Retraining Platform',
    category: 'AI / ML · Full-Stack SaaS',
    year: '2026',
    featuredLayout: 'wide',
    previewType: 'feedbackiq-ui',
    screenshot: null,
    githubUrl: 'https://github.com/aryaagowda-sudo/user_feedback_synthesizer',
    liveUrl: 'https://feedbackiq-wheat.vercel.app',
    shortDescription:
      'Full-stack NLP and ML governance platform transforming unstructured customer feedback into prioritized engineering insights, RAG copilot answers, and supervised DistilBERT retraining pipelines.',
    techStack: [
      'Python',
      'FastAPI',
      'PyTorch',
      'DistilBERT',
      'SentenceTransformers',
      'Scikit-learn',
      'React',
      'Tailwind CSS',
      'Supabase',
    ],
    highlights: [
      '384-d semantic clustering + K-Means theme discovery',
      'DistilBERT fine-tuning with early stopping & JSD/PSI drift tracking',
      'RAG Copilot grounded in customer quotes & Supabase RLS',
    ],
    caseStudy: {
      overview:
        'FeedbackIQ (repository: user_feedback_synthesizer) is an end-to-end customer feedback intelligence SaaS built to convert raw multi-channel feedback—app store reviews, support tickets, community messages, and surveys—into structured, evidence-backed engineering priorities. It pairs a React 18 + Tailwind + Recharts web workspace with a FastAPI asynchronous Python backend running transformer embeddings, supervised fine-tuning, drift detection, and a retrieval-augmented conversational copilot.',
      problemStatement:
        'Product and engineering teams routinely drown in fragmented qualitative feedback across channels. Naive keyword dashboards miss semantic intent, while zero-shot LLM wrappers hallucinate priorities without statistical rigor, ground-truth auditing, or protection against data drift and training leakage.',
      proposedSolution:
        'Designed a dual-engine architecture combining deterministic NLP/ML governance with grounded generative AI. Incoming feedback is embedded via all-MiniLM-L6-v2, clustered into themes, scored for severity, persisted in Supabase PostgreSQL with Row Level Security (plus zero-config local JSON fallback), and paired with an interactive ML Model Lab for leak-free DistilBERT fine-tuning and controlled candidate promotion.',
      keyFeatures: [
        'Asynchronous 6-stage CSV & batch feedback ingestion pipeline with real-time job status polling',
        'Semantic clustering via 384-dimensional SentenceTransformers (all-MiniLM-L6-v2) and Scikit-learn K-Means',
        'RAG Feedback Copilot answering product questions with exact supporting customer quotes',
        'Supervised ML Model Lab comparing TF-IDF + Logistic Regression baselines against SentenceTransformer neural classifiers and fine-tuned DistilBERT',
        'Multidimensional covariate drift monitoring (Jensen-Shannon Divergence, PSI, embedding centroid shift, OOV vocabulary)',
        'Human-in-the-loop label correction pool with benchmark gating (Δ Macro F1 ≥ -0.005) and one-click model rollback',
      ],
      technicalArchitecture: {
        summary:
          'Decoupled React SPA on Vercel communicating over REST with a FastAPI/Uvicorn backend on Render, backed by Supabase PostgreSQL (RLS multi-tenant isolation) and a modular ML pipeline.',
        layers: [
          {
            layer: 'Frontend Workspace',
            detail:
              'React 18 + Vite + Tailwind CSS Linear-inspired dark UI, Recharts analytics (sentiment donut, velocity trends), Feedback Explorer, AI Copilot chat, and ML Model Lab.',
          },
          {
            layer: 'API & Async Orchestration',
            detail:
              'FastAPI + Pydantic schemas exposing /analytics, /upload, /summarize, /chat, and /ml/* endpoints with dual-mounted /api routes and dynamic CORS.',
          },
          {
            layer: 'NLP & Supervised ML Core',
            detail:
              'PyTorch DistilBERT fine-tuning with AdamW, linear warmup, class weighting, early stopping; Scikit-learn baselines; NumPy/Pandas dataset leakage guards.',
          },
          {
            layer: 'Persistence & CI/CD',
            detail:
              'Supabase PostgreSQL schema (profiles, analyses, feedback, themes, analysis_history) with RLS policies, GitHub Actions CI running Pytest, Bandit security scans, and Vite build.',
          },
        ],
      },
      technologiesUsed: [
        { group: 'AI / ML', items: ['PyTorch', 'Hugging Face Transformers (DistilBERT)', 'SentenceTransformers (all-MiniLM-L6-v2)', 'Scikit-learn', 'Pandas', 'NumPy', 'Gemini / OpenAI API'] },
        { group: 'Backend', items: ['Python 3.10–3.13', 'FastAPI', 'Uvicorn', 'Pydantic', 'HTTPX', 'Pytest', 'Bandit'] },
        { group: 'Frontend', items: ['React 18', 'Vite', 'Tailwind CSS', 'Recharts', 'Axios', 'Lucide React'] },
        { group: 'Database & Infra', items: ['Supabase PostgreSQL (RLS)', 'GitHub Actions', 'Vercel', 'Render'] },
      ],
      contribution:
        'Sole author across full-stack implementation, ML pipeline design, database schema & RLS migrations, GitHub Actions CI/CD workflow, Bandit security remediation, and production Vercel/Render deployment.',
      challengesAndDetails: [
        'Leak-Free Dataset Partitioning: Implemented normalized SHA-256 deduplication prior to stratified and temporal (70/15/15) splits with verify_no_leakage() assertions across train/val/test sets.',
        'Resilient Production Demo & Offline Mode: Added automatic local JSON storage fallback (local_db.json) and extractive NLP/Copilot fallbacks so the platform stays functional without external API keys or cold-start database failures.',
        'Model Governance Over Hype: Designed champion selection to benchmark TF-IDF + Logistic Regression against Transformer neural classifiers on Macro F1 and inference latency rather than blindly deploying heavier models.',
      ],
    },
  },
  {
    id: 'ecosentry',
    number: '02',
    slug: 'ecosentry',
    title: 'EcoSentry',
    repoName: 'ecosentry',
    tagline: '3D Forest Conservation & Acoustic Mesh Network Tactical Simulator',
    category: '3D Spatial · Systems & Web',
    year: '2026',
    featuredLayout: 'standard',
    previewType: 'ecosentry-ui',
    screenshot: null,
    githubUrl: 'https://github.com/aryaagowda-sudo/ecosentry',
    liveUrl: 'https://ecosentry-topaz.vercel.app',
    shortDescription:
      'Interactive 3D forest telemetry and anti-poaching command center featuring React Three Fiber terrain, acoustic threat triangulation, and Dijkstra self-healing mesh routing.',
    techStack: [
      'React 19',
      'Three.js',
      'React Three Fiber',
      'Drei',
      'Dijkstra Routing',
      'Supabase RBAC',
      'Firebase',
      'EmailJS',
    ],
    highlights: [
      'Interactive 3D forest terrain with GLB vegetation & sensor nodes',
      'Real-time Dijkstra shortest-path mesh routing around failed nodes',
      'Supabase RBAC authentication with split-screen command UI',
    ],
    caseStudy: {
      overview:
        'EcoSentry is a web-based 3D spatial monitoring and tactical mesh-routing command console built for forest conservation and wildlife protection scenarios. Built with React 19, Three.js (@react-three/fiber & @react-three/drei), and a custom JavaScript mesh-network simulation engine, it enables rangers and operators to place acoustic/camera sensors, trigger simulated threats, visualize multi-hop packet routing, and manage role-based access.',
      problemStatement:
        'Protected forest reserves span vast terrain where cellular coverage is sparse and sensor nodes frequently drop offline. Operators need spatial situational awareness to understand acoustic detection coverage, triangulate threat origins, and verify how telemetry packets re-route through surviving mesh nodes.',
      proposedSolution:
        'Created an interactive dual-mode 3D spatial console combining a photorealistic terrain canvas (with procedural elevation helpers, HDRI lighting, and GLB flora assets) and a Tactical Wireframe Routing View. Acoustic incidents are detected by nearby sensors sorted by 3D Euclidean distance, fused to estimate source coordinates, and routed to the base station via Dijkstra shortest-path computation.',
      keyFeatures: [
        '3D Forest Canvas built with React Three Fiber, PBR ground textures, HDRI lighting, and 3D vegetation models',
        'Tactical Mesh Routing View visualizing communication ranges, mesh links, animated packets, and node failures',
        'Dijkstra shortest-path engine excluding failed nodes and disabled edges to compute resilient multi-hop routes to BASE',
        'Drag-and-drop Incident Toolbox for testing acoustic events, wildlife detections, and multi-sensor source localization',
        'Role-Based Access Control (RBAC) backed by Supabase authentication and backend role verification',
        'Configurable EmailJS alert controls (disabled by default with persistent tactical readout state) and analytics views',
      ],
      technicalArchitecture: {
        summary:
          'Client-side 3D rendering and graph simulation engine paired with Supabase authentication/persistence and Firebase/EmailJS notification services.',
        layers: [
          {
            layer: '3D Spatial & Tactical Rendering',
            detail:
              'React 19 + Three.js + @react-three/fiber + @react-three/drei powering ForestCanvas, Terrain, WildlifeModel3D, TacticalWireframeTerrain, and TacticalPackets3D.',
          },
          {
            layer: 'Mesh Network & Acoustic Engine',
            detail:
              'Pure JS simulation modules (sensorTopology.js, graphBuilder.js, dijkstra.js, acousticDetection.js, incidentFusion.js, packetSimulator.js) computing 3D distances and packet hops.',
          },
          {
            layer: 'Auth & Persistence',
            detail:
              'Supabase Auth + RBAC verification (authService.js, dbService.js) with split-screen ranger/guest login and resilient session recovery.',
          },
          {
            layer: 'Alerting & Telemetry Views',
            detail:
              'Overview KPI cards, IncidentHistoryTable, SensorManagementView, AnalyticsView, and opt-in EmailJS notification pipeline.',
          },
        ],
      },
      technologiesUsed: [
        { group: '3D & Visualization', items: ['Three.js', 'React Three Fiber', '@react-three/drei', 'GLB 3D Assets & HDRI'] },
        { group: 'Frontend & Algorithms', items: ['React 19', 'Vite', 'CSS3', 'Dijkstra Graph Routing', '3D Euclidean Acoustic Fusion'] },
        { group: 'Backend Services', items: ['Supabase Auth & DB (RBAC)', 'Firebase', 'EmailJS'] },
        { group: 'Testing & Quality', items: ['Node Test Runner', 'ESLint'] },
      ],
      contribution:
        'Designed and implemented the 3D forest and tactical routing views, custom mesh routing and acoustic detection modules, Supabase RBAC login/session verification flow, and Vercel production deployment.',
      challengesAndDetails: [
        'Dynamic Mesh Re-Routing on Node Failure: Implemented handleSensorFailureOnPackets and resumeQueuedPackets so active telemetry packets gracefully recalculate lowest-cost paths when intermediate sensors go offline.',
        'Production Auth Hardening: Removed prefilled credentials and added resilient backend role verification and session persistence across production deployments.',
        'Interactive 3D Placement Accuracy: Built terrainHelper coordinate transforms and DragPlacementController so operators can drop incidents directly onto 3D elevation meshes and map them to simulated lat/lng zones.',
      ],
    },
  },
  {
    id: 'appguard',
    number: '03',
    slug: 'appguard',
    title: 'AppGuard',
    repoName: 'app_update_age',
    tagline: 'Smart Android App Health Monitor & Gemini Lifecycle Intelligence',
    category: 'Android · Applied AI',
    year: '2026',
    featuredLayout: 'standard',
    previewType: 'image',
    screenshot: '/images/projects/appguard.png',
    githubUrl: 'https://github.com/aryaagowda-sudo/app_update_age',
    liveUrl: null,
    shortDescription:
      'Native Kotlin and Jetpack Compose Android utility built at Daemon Hour Hackathon (Team The-Outliers) to audit app update staleness, device resources, and Gemini AI maintenance insights.',
    techStack: [
      'Kotlin',
      'Jetpack Compose',
      'Material 3',
      'Gemini 3.1 Flash-Lite',
      'Firebase Messaging',
      'WorkManager',
      'UsageStatsManager',
      'JUnit',
    ],
    highlights: [
      'Built for Daemon Hour Hackathon with Team The-Outliers',
      'Google Gemini 3.1 Flash-Lite analysis + offline contextual fallback',
      '34+ unit tests covering analysis engine, usage stats, and notifications',
    ],
    caseStudy: {
      overview:
        'AppGuard (repository: app_update_age) is a native Android application developed by Team The-Outliers for the Daemon Hour Hackathon. It monitors installed application update age, system memory/battery/storage telemetry, and potential permission risks—pairing deterministic device diagnostics with on-demand Google Gemini AI lifecycle insights inside a polished Material 3 Jetpack Compose interface.',
      problemStatement:
        'Mobile users accumulate dozens of outdated or stale applications that silently introduce unpatched security risks, background battery drain, and OS compatibility issues, yet Android offers no unified health index or plain-language explanation of app maintenance posture.',
      proposedSolution:
        'Engineered an MVVM Android application querying PackageManager, UsageStatsManager, ActivityManager, and BatteryManager to compute a 0–100 AppGuard Health Index and classify apps into Healthy (0–30d), Aging (31–60d), Warning (61–89d), and Needs Attention (90+d) tiers, enriched by Gemini 3.1 Flash-Lite lifecycle assessments and WorkManager scan reminders.',
      keyFeatures: [
        'Real-time AppGuard Health Index gauge evaluating all installed packages (e.g. 249 apps audited)',
        'System Diagnostics tracking RAM consumption, internal storage, battery temperature/level, and network state',
        'Gemini 3.1 Flash-Lite AI App Insights evaluating update recency, compatibility, and maintenance state with automatic offline fallback',
        'App Security Scanner highlighting suspicious background behavior and permission posture',
        'Background health scan scheduling via Android WorkManager and push notifications via Firebase Cloud Messaging',
        'Custom Jetpack Compose UI featuring a floating glassmorphic nav dock, directional page transitions, and an AnimatedOwl mascot',
      ],
      technicalArchitecture: {
        summary:
          'Clean MVVM Android architecture written in Kotlin 2.2 with Jetpack Compose UI, system service monitors, local scan history repositories, and Gemini REST integration.',
        layers: [
          {
            layer: 'UI & Motion Layer',
            detail:
              'Jetpack Compose + Material 3 screens (DashboardScreen, AppsScreen, AnalyticsScreen, InsightsScreen, SystemDiagnosticsScreen, HistoryScreen) with CyberFloatingNavBar and MotionUtils.',
          },
          {
            layer: 'Domain & AI Analysis',
            detail:
              'AppAnalysisEngine for update-age classification and health scoring; GeminiAppAnalysisService calling Gemini 3.1 Flash-Lite via BuildConfig key resolution with deterministic on-device fallback.',
          },
          {
            layer: 'System Monitors & Background Workers',
            detail:
              'AppUsageService, AppSecurityScanner, SystemHealthMonitor, HealthScanReminderWorker (WorkManager), and AppGuardMessagingService (FCM).',
          },
          {
            layer: 'Verification & Testing',
            detail:
              'Unit test suites (AppAnalysisEngineTest, AppUsageServiceTest, NotificationPayloadTest, AppGuardNotificationHelperTest) validating edge cases and notifications.',
          },
        ],
      },
      technologiesUsed: [
        { group: 'Language & UI', items: ['Kotlin 2.2', 'Jetpack Compose', 'Material 3', 'AndroidX Lifecycle'] },
        { group: 'AI & Cloud', items: ['Google Gemini 3.1 Flash-Lite API', 'Firebase Cloud Messaging (FCM)'] },
        { group: 'Android Platform', items: ['UsageStatsManager', 'PackageManager', 'ActivityManager', 'BatteryManager', 'WorkManager'] },
        { group: 'Testing & Build', items: ['Gradle Kotlin DSL (AGP 9.5)', 'JUnit 4', 'Espresso'] },
      ],
      contribution:
        'Contributed core Android architecture, Gemini 3.1 Flash-Lite integration with secure BuildConfig key handling, WorkManager + FCM notification pipeline, Jetpack Compose motion/UI upgrades, and comprehensive unit test coverage.',
      challengesAndDetails: [
        'Clock-Skew & Missing Timestamp Hardening: AppAnalysisEngine clamps future install/update timestamps against system clock skew and falls back gracefully from lastUpdateTime to firstInstallTime.',
        'Resilient AI Execution: GeminiAppAnalysisService executes network calls on Dispatchers.IO and seamlessly falls back to generateOnDeviceInsight() when offline or when no API key is configured.',
        'Security Hygiene: Removed hardcoded fallback API key strings from build.gradle.kts in favor of secure BuildConfig injection.',
      ],
    },
  },
];

export function getProjectBySlug(slug) {
  return PROJECTS.find((p) => p.slug === slug) || null;
}
