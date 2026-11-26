export const personalInfo = {
  name: "Mayank Sahu",
  initials: "MS",
  title: "AI/ML Developer | Software Engineer | Problem Solver",
  tagline: "I build intelligent applications, explore machine learning, and turn ideas into practical digital products.",
  bio: "I am a Computer Science and Engineering student driven by a curiosity for how intelligent systems operate and evolve. Rather than simply studying theoretical frameworks, I focus on building practical software solutions, evaluating machine learning models, and turning real-world problem statements into usable digital products.",
  status: "Available for internships & collaborations",
  location: "Prayagraj, India",
  email: "mayanksahu2136@gmail.com",
  socials: {
    github: "https://github.com/mayanksahu2136",
    linkedin: "https://www.linkedin.com/in/mayank-sahu-27a971343/",
    instagram: "https://www.instagram.com/mayank_sahu_798",
    leetcode: "https://leetcode.com/u/mayanksahu2136/",
  },
  focusAreas: [
    {
      title: "Artificial Intelligence & ML",
      description: "Developing predictive models, supervised learning pipelines, AutoAI experimentation, and natural language workflows."
    },
    {
      title: "Software Engineering",
      description: "Writing clean, maintainable, modular code with strong architectural fundamentals and rigorous testing."
    },
    {
      title: "Web Application Development",
      description: "Creating responsive, fast, and accessible user interfaces powered by robust backend APIs and micro-services."
    },
    {
      title: "Data Analytics & Insights",
      description: "Extracting actionable insights from messy datasets through exploratory analysis, feature engineering, and statistical evaluation."
    },
    {
      title: "Cybersecurity Fundamentals",
      description: "Understanding application security principles, defensive patterns, secure authentication, and threat surface minimization."
    },
    {
      title: "Algorithmic Problem Solving",
      description: "Deepening algorithmic efficiency, data structures, and edge-case handling across complex computational problems."
    }
  ]
};

export const skillsData = {
  categories: [
    {
      id: "languages",
      title: "Programming Languages",
      description: "Core languages used for systems, scripting, and application logic",
      skills: [
        { name: "Python", highlight: true, note: "Primary language for AI/ML & backend" },
        { name: "Java", highlight: false, note: "Object-oriented systems & DSA" },
        { name: "JavaScript", highlight: true, note: "Frontend interfaces & web APIs" },
        { name: "C", highlight: false, note: "System-level foundations" },
        { name: "SQL", highlight: true, note: "Relational queries & data modeling" }
      ]
    },
    {
      id: "web",
      title: "Web Development",
      description: "Modern frontend and backend frameworks for full-stack engineering",
      skills: [
        { name: "React", highlight: true, note: "Component architecture & state" },
        { name: "HTML5", highlight: false, note: "Semantic and accessible markup" },
        { name: "CSS3", highlight: false, note: "Responsive layouts & custom animations" },
        { name: "Django", highlight: false, note: "Python web framework & ORM" },
        { name: "Bootstrap", highlight: false, note: "Rapid responsive styling" },
        { name: "REST APIs", highlight: true, note: "Contract design & endpoint integration" }
      ]
    },
    {
      id: "aiml",
      title: "AI & Machine Learning",
      description: "Model design, pipeline evaluation, and intelligent feature extraction",
      skills: [
        { name: "Machine Learning", highlight: true, note: "Supervised algorithms & regression" },
        { name: "Predictive Modeling", highlight: true, note: "Forecasting & trend analysis" },
        { name: "Data Analysis", highlight: false, note: "EDA, cleaning & visualization" },
        { name: "NLP", highlight: true, note: "Text processing & rule-based scoring" },
        { name: "IBM AutoAI", highlight: true, note: "Automated pipeline optimization" }
      ]
    },
    {
      id: "tools",
      title: "Tools & Platforms",
      description: "Development environments, version control, and cloud AI platforms",
      skills: [
        { name: "Git", highlight: true, note: "Version control & branching" },
        { name: "GitHub", highlight: true, note: "Collaboration & open-source" },
        { name: "VS Code", highlight: false, note: "Primary IDE workflow" },
        { name: "IBM Watson Studio", highlight: true, note: "Data science experiments" },
        { name: "IBM Watsonx.ai", highlight: false, note: "Enterprise AI tools & models" }
      ]
    },
    {
      id: "cs",
      title: "Core Computer Science",
      description: "Academic bedrock and foundational engineering concepts",
      skills: [
        { name: "Data Structures & Algorithms", highlight: true, note: "Complexity, trees, graphs, sorting" },
        { name: "DBMS", highlight: true, note: "Normalization, transactions & indexing" }
      ]
    },
    {
      id: "design",
      title: "Design & Creativity",
      description: "User experience principles, layout composition, and presentation",
      skills: [
        { name: "Canva", highlight: false, note: "Visual assets & graphics" },
        { name: "UI Design", highlight: true, note: "Wireframing, spacing & visual hierarchy" },
        { name: "Presentation Design", highlight: false, note: "Technical pitch decks & documentation" }
      ]
    }
  ]
};

export const projectsData = [
  {
    id: "maygams-tools",
    name: "MaygamsTools",
    subtitle: "Multi-Tool Web Platform",
    tagline: "A unified web platform bringing essential productivity and file utilities into one cohesive interface.",
    description: "A full-featured web-based productivity and utility platform that brings multiple tools together in one interface. Built with a responsive React frontend and a Python-powered backend, it streamlines everyday workflows with user-friendly interactions, asynchronous API communication, and efficient file-processing pipelines.",
    problem: "Users often juggle fragmented single-purpose sites filled with intrusive ads and inconsistent interfaces just to handle quick file conversions, text utilities, and daily digital tasks.",
    solution: "MaygamsTools aggregates clean, ad-free utilities into a single responsive hub with clean API-driven processing and straightforward user controls.",
    highlights: [
      "Responsive, clean user interface built with React & Vite",
      "Multiple productivity utilities consolidated in one place",
      "Reliable file conversion workflows",
      "Tight frontend/backend integration via REST endpoints",
      "Optimized API-based processing"
    ],
    technologies: ["React", "Vite", "Tailwind CSS", "Python", "FastAPI", "REST APIs"],
    category: "Web Application",
    liveUrl: "https://maygamstool.vercel.app/",
    githubUrl: "https://github.com/mayanksahu2136/File-Conversion",
    statusBadge: "Live & Deployed",
    hasLiveDemo: true,
    hasGitHub: true,
    metrics: [
      { label: "Frontend", value: "React + Vite" },
      { label: "Backend", value: "FastAPI / Python" },
      { label: "Deployment", value: "Vercel" }
    ]
  },
  {
    id: "social-shield",
    name: "Social Shield",
    subtitle: "Fake Account & Scam Detection Platform",
    tagline: "A privacy-conscious intelligent system detecting suspicious social media indicators and scam profiles.",
    description: "A security and privacy-conscious project focused on identifying suspicious social media activity and potential scam indicators without invading user privacy or requesting unauthorized access. Built during UHACK 4.0 with team TECH TITANS, it blends NLP text analysis with OCR screenshot parsing to generate an explainable trust score.",
    problem: "Online scams, impersonation bots, and deceptive profiles propagate rapidly across public platforms, misleading users before conventional manual reporting can catch up.",
    solution: "Social Shield provides a multi-signal evaluation engine that inspects publicly visible profile attributes, text markers, and screenshot artifacts to provide users an instant risk breakdown.",
    highlights: [
      "Text analysis using NLP and rule-based scam detection algorithms",
      "OCR-based screenshot analysis to parse public profile captures",
      "Explainable Trust Score ranging from 0 to 100 with clear indicator breakdowns",
      "Profile classification into Genuine, Suspicious, or Fake risk tiers",
      "Privacy-first architecture respecting data boundaries without unauthorized account access"
    ],
    technologies: ["Python", "NLP", "OCR", "Flask/FastAPI", "HTML", "CSS", "JavaScript", "Tailwind CSS"],
    category: "AI & Security",
    liveUrl: null,
    githubUrl: null,
    contextBadge: "UHACK 4.0 Hackathon Finalist",
    statusBadge: "Prototype Concept",
    hasLiveDemo: false,
    hasGitHub: false,
    metrics: [
      { label: "Evaluation", value: "Trust Score 0-100" },
      { label: "Analysis", value: "NLP + OCR" },
      { label: "Hackathon", value: "UHACK 4.0 Finalist" }
    ]
  },
  {
    id: "pm25-air-quality",
    name: "PM2.5 Air Quality Prediction",
    subtitle: "Environmental Machine Learning Pipeline",
    tagline: "Machine learning predictive model forecasting PM2.5 particulate levels based on atmospheric variables.",
    description: "An environmental intelligence project that analyzes complex atmospheric and meteorological variables to forecast PM2.5 particulate concentration. Developed and tuned using IBM Watson Studio AutoAI to experiment across multiple algorithm pipelines, select optimal hyperparameters, and expose predictions via REST endpoints.",
    problem: "Airborne PM2.5 particles pose severe respiratory risks, but raw atmospheric data alone is difficult for communities and planners to anticipate without predictive modeling.",
    solution: "An end-to-end regression pipeline that correlates temperature, humidity, pressure, and ambient factors to deliver actionable particulate level forecasts.",
    highlights: [
      "Machine learning predictive modeling trained on historical air quality records",
      "Multi-variable feature inputs combining meteorological and atmospheric readings",
      "Automated pipeline experimentation and evaluation in IBM Watson Studio AutoAI",
      "Systematic comparison of regression pipelines for minimum error margin",
      "Model deployment and REST API integration for automated querying"
    ],
    technologies: ["Python", "Machine Learning", "IBM Watson Studio", "AutoAI", "REST APIs"],
    category: "Machine Learning",
    liveUrl: null,
    githubUrl: "https://github.com/mayanksahu2136/IBM-_PBEL_AutoAI_Model_Project",
    statusBadge: "Model Trained & Deployed",
    hasLiveDemo: false,
    hasGitHub: true,
    metrics: [
      { label: "Platform", value: "IBM Watson Studio" },
      { label: "Approach", value: "AutoAI Pipeline" },
      { label: "Interface", value: "REST API" }
    ]
  },
  {
    id: "house-price-prediction",
    name: "House Price Prediction System",
    subtitle: "Regression Modeling & Feature Engineering",
    tagline: "Data-driven real estate valuation model examining the relationship between property attributes and market prices.",
    description: "A machine learning project exploring how residential valuation is driven by underlying structural, geographic, and amenity parameters. Focuses on rigorous exploratory data analysis, outlier remediation, feature engineering, and model evaluation across various regression strategies.",
    problem: "Real estate valuations often suffer from erratic manual estimation, unstandardized property pricing, and subjective appraisals.",
    solution: "A mathematical regression model that systematically quantifies the influence of each architectural and spatial variable on property valuation.",
    highlights: [
      "Systematic data preparation, missing-value imputation, and outlier treatment",
      "Feature engineering factoring area, location, room counts, age, and amenities",
      "Regression modeling with evaluation against metrics like RMSE and R²",
      "Interpretability analysis identifying which property characteristics carry highest weight"
    ],
    technologies: ["Python", "Machine Learning", "Data Analysis", "Regression", "Feature Engineering"],
    category: "Machine Learning",
    liveUrl: null,
    githubUrl: null,
    statusBadge: "Research & Modeling",
    hasLiveDemo: false,
    hasGitHub: false,
    metrics: [
      { label: "Task", value: "Regression Analysis" },
      { label: "Features", value: "Area, Rooms, Age, Loc" },
      { label: "Focus", value: "Feature Engineering" }
    ]
  }
];

export const experienceData = [
  {
    id: "mnnit-internship",
    role: "AI/ML Intern",
    organization: "Innovation & Incubation Hub, MNNIT Foundation",
    location: "Prayagraj, India",
    duration: "May 2026 – June 2026",
    periodType: "Internship",
    description: "Worked on a machine learning project focused on house-price prediction, conducting end-to-end data preparation, regression modeling, and performance evaluation.",
    keyPoints: [
      "Developed a house-price prediction system using property-related features.",
      "Explored data cleaning, handling missing values, and feature engineering to optimize model inputs.",
      "Worked with regression models and model evaluation techniques to measure predictive accuracy.",
      "Investigated how different property characteristics influence predicted prices."
    ],
    technologies: ["Python", "Machine Learning", "Regression", "Data Analysis", "Feature Engineering"]
  }
];

export const educationData = [
  {
    id: "btech-ucer",
    degree: "Bachelor of Technology — Computer Science and Engineering",
    institution: "United College of Engineering and Research",
    location: "Prayagraj, India",
    duration: "2024 – Present",
    status: "Currently pursuing",
    details: "Foundational coursework covering Data Structures & Algorithms, Object-Oriented Programming, Database Management Systems, Operating Systems, and Applied Mathematics.",
    highlights: [
      "Active participant in technical hackathons and competitive coding",
      "Focusing on Artificial Intelligence, Machine Learning, and Web Architecture",
      "Engaged in hands-on prototype building and project engineering"
    ]
  },
  {
    id: "class-xii-afs",
    degree: "Senior Secondary (Class XII)",
    institution: "Air Force School Bamrauli",
    location: "Prayagraj, India",
    board: "CBSE",
    year: "2024",
    details: "Science stream with strong emphasis on Mathematics, Physics, and Chemistry, cultivating analytical and scientific thinking."
  },
  {
    id: "class-x-afs",
    degree: "Secondary School (Class X)",
    institution: "Air Force School Bamrauli",
    location: "Prayagraj, India",
    board: "CBSE",
    year: "2022",
    details: "General secondary education with distinction in Mathematics and Science, building the core foundation for analytical problem solving."
  }
];

export const achievementsData = [
  {
    id: "uhack-4",
    title: "Finalist — UHACK 4.0",
    organizer: "United Group of Institutions",
    type: "24-Hour Hackathon",
    description: "Built Social Shield with team TECH TITANS — an intelligent fake account and scam detection platform utilizing NLP and OCR under intense time constraints."
  },
  {
    id: "yukti-hackathon",
    title: "Finalist — YUKTI Hackathon",
    organizer: "BBS",
    type: "Hackathon Finalist",
    description: "Selected as a finalist for presenting an innovative tech-driven solution evaluated on real-world feasibility, architecture, and prototype implementation."
  },
  {
    id: "sankalp-2026",
    title: "Qualified for Prototype Development Sprint Round",
    organizer: "SANKALP 2026 National Summit on Innovation & Skills",
    type: "National Innovation Summit",
    description: "Successfully cleared the screening rounds to qualify for the high-intensity prototype development sprint at the national level."
  },
  {
    id: "gfg-syntax-clash",
    title: "Participant — GFG UIT Syntax Clash",
    organizer: "GeeksforGeeks Student Chapter",
    type: "Coding Competition",
    description: "Competed in speed-coding and algorithmic problem-solving challenges against regional collegiate programmers."
  },
  {
    id: "ecell-pitching",
    title: "Participant — E-Cell UCER Startup Pitching 2025",
    organizer: "Entrepreneurship Cell, UCER",
    type: "Entrepreneurship & Pitching",
    description: "Presented tech-enabled product concepts and project viability roadmaps to mentors and evaluators."
  }
];

export const certificationsData = [
  {
    id: "cert-eda",
    title: "Gold Certification — Exploratory Data Analysis (EDA)",
    issuer: "FutureSkills Prime",
    category: "Data & Analytics",
    badge: "Gold Award",
    description: "Mastery in data inspection, statistical profiling, distribution analysis, and data wrangling methodologies."
  },
  {
    id: "cert-daf",
    title: "Gold Certification — Digital Application Fundamentals",
    issuer: "FutureSkills Prime",
    category: "Software & Development",
    badge: "Gold Award",
    description: "Comprehensive foundation in digital application architectures, workflows, and core computing standards."
  },
  {
    id: "cert-ibm-pbel",
    title: "IBM PBEL AI Virtual Internship",
    issuer: "IBM",
    category: "AI & Machine Learning",
    badge: "Virtual Internship",
    description: "Practical project-based learning with IBM AI tools, Watson Studio, predictive model pipelines, and cloud APIs."
  },
  {
    id: "cert-hp-life",
    title: "Data Science & Analytics",
    issuer: "HP LIFE",
    category: "Data & Analytics",
    badge: "Professional Certificate",
    description: "Core methodologies for transforming raw data into actionable decision frameworks and quantitative narratives."
  },
  {
    id: "cert-google-cloud",
    title: "Google Cloud Trust & Security",
    issuer: "Google Cloud",
    category: "Cloud & Security",
    badge: "Cloud Credential",
    description: "Exploration of cloud security paradigms, trust frameworks, data protection, and enterprise governance."
  },
  {
    id: "cert-guvi-python",
    title: "Python Certification",
    issuer: "GUVI | HCL",
    category: "Software & Development",
    badge: "Technical Certificate",
    description: "Rigorous testing on Python programming idioms, modular design, object-oriented concepts, and algorithmic logic."
  },
  {
    id: "cert-microsoft",
    title: "Microsoft Learning Experience",
    issuer: "Microsoft",
    category: "Software & Development",
    badge: "Learning Experience",
    description: "Hands-on exposure to developer ecosystems, cloud fundamentals, and contemporary software workflows."
  },
  {
    id: "cert-tata-iq",
    title: "GenAI Data Analytics Simulation",
    issuer: "Tata iQ (Forage)",
    category: "AI & Machine Learning",
    badge: "Job Simulation",
    description: "Practical simulation exploring enterprise applications of generative AI and analytics in corporate data workflows."
  },
  {
    id: "cert-tcs-cyber",
    title: "Cybersecurity Analyst Simulation",
    issuer: "TCS (Forage)",
    category: "Cloud & Security",
    badge: "Job Simulation",
    description: "Realistic threat analysis simulation covering vulnerability assessment, incident mitigation, and system auditing."
  },
  {
    id: "cert-devtown-ml",
    title: "Machine Learning Bootcamp",
    issuer: "DevTown",
    category: "AI & Machine Learning",
    badge: "Bootcamp Certificate",
    description: "Intensive training on foundational ML algorithms, scikit-learn, supervised regression, and classification."
  },
  {
    id: "cert-ncc-b",
    title: "NCC Certificate 'B'",
    issuer: "1 UP CTR NCC Battalion, Prayagraj",
    category: "Leadership & Service",
    badge: "National Cadet Corps",
    description: "Demonstrated discipline, leadership, drill excellence, and teamwork through national cadet corps service."
  }
];

export const navLinks = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" }
];
