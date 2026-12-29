import networkMlopsImg from '../assets/images/project_network_mlops_1798470181072.jpg';
import ragDocqaImg from '../assets/images/project_rag_docqa_1798470179687.jpg';
import sqlAssistantImg from '../assets/images/project_sql_assistant_1798470181785.jpg';

export interface SocialLinks {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  leetcode: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  thumbnail?: string;
  thumbnailAlt: string;
  techStack: string[];
  githubUrl: string;
  liveDemoUrl?: string;
  details: {
    overview: string;
    highlights: string[];
  };
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  items: string[];
}

export interface AchievementItem {
  id: string;
  headline: string;
  title: string;
  issuer: string;
  summary: string;
  meta: string;
}

export interface TimelineItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  type: 'Education' | 'Certification';
  summary: string;
  meta?: string;
}

export const PROFILE = {
  name: 'Preeti Kumari',
  firstName: 'Preeti',
  greeting: "Hi, I'm Preeti Kumari.",
  tagline: 'Building intelligent solutions, one project at a time.',
  heroBio:
    'Computer Science and Artificial Intelligence undergraduate at NSUT with interests in Machine Learning, Generative AI, MLOps, and software development.',
  location: 'New Delhi, India',
  institution: 'Netaji Subhas University of Technology (NSUT)',
  degree: 'B.Tech in Computer Science and Artificial Intelligence',
  batch: '2023 – 2027',
  cgpa: '8.36',
  portrait: '/assets/aistudio/my_professional_photo_2e5d14eb.jpeg',
  resumePdfUrl: '/assets/aistudio/Resume_amazon___Copy__c4aa7380.pdf',
  social: {
    email: 'preetikumari24445@gmail.com',
    phone: '+91-9311210611',
    github: 'https://github.com/preeti9311',
    linkedin: 'https://www.linkedin.com/in/preeti-kumari-7707722a3/',
    leetcode: 'https://leetcode.com/u/1234preeti/',
  } satisfies SocialLinks,
  about: [
    'I am a B.Tech student in Computer Science and Artificial Intelligence at Netaji Subhas University of Technology (NSUT), currently maintaining an 8.36 CGPA. I enjoy turning theoretical ideas in machine learning and software engineering into clean, dependable systems people can actually use.',
    'My core interests span Machine Learning, Generative AI, Model Context Protocol (MCP) tooling, MLOps, and backend development — from building MCP servers and retrieval-augmented PDF assistants to designing reproducible training and deployment pipelines. Outside coursework, I stay sharp through regular algorithmic problem solving and exploring practical ways AI can simplify everyday workflows.',
  ],
  focusAreas: [
    { label: 'Education', value: 'NSUT · B.Tech CSAI' },
    { label: 'Academic Standing', value: '8.36 CGPA (2023–2027)' },
    { label: 'Problem Solving', value: '500+ on LeetCode' },
    { label: 'Target Roles', value: 'AI/ML · GenAI · SDE' },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'repolens-mcp',
    title: 'RepoLens – MCP Codebase Assistant',
    category: 'MCP & Developer Tooling',
    shortDescription:
      'A Model Context Protocol (MCP) server with 9 tools to help developers explore unfamiliar codebases, inspect history, and simplify onboarding.',
    thumbnailAlt:
      'Minimal geometric illustration representing RepoLens MCP server and codebase analysis tools',
    techStack: ['Python', 'FastMCP', 'Docker', 'Pytest', 'uv'],
    githubUrl: 'https://github.com/preeti9311/repoLens',
    details: {
      overview:
        'Built to help developers understand unfamiliar repositories quickly by exposing structured exploration, search, and code-health tools directly through the Model Context Protocol.',
      highlights: [
        'Implemented 9 MCP tools covering repository exploration, code search, dependency analysis, Git history inspection, and pattern-based code health checks.',
        'Added repository access restrictions and integrated with Claude Desktop to generate Markdown onboarding reports using MCP tool results.',
        'Tested using Pytest and MCP Inspector, and published the package on PyPI and Docker Hub.',
      ],
    },
  },
  {
    id: 'rag-document-qa',
    title: 'RAG-Powered PDF Chat Assistant',
    category: 'Generative AI',
    shortDescription:
      'A Retrieval-Augmented Generation (RAG) chat app enabling users to upload PDFs and ask context-grounded conversational follow-up questions.',
    thumbnail: ragDocqaImg,
    thumbnailAlt:
      'Layered crisp white cotton paper folios with translucent bookmark tabs representing document retrieval',
    techStack: ['Python', 'LangChain', 'Gemini', 'ChromaDB', 'Streamlit'],
    githubUrl: 'https://github.com/preeti9311/Rag_QA',
    details: {
      overview:
        'Built to make dense PDFs easier to query through natural conversation while grounding every answer in relevant retrieved passages.',
      highlights: [
        'Implemented recursive document chunking, gemini-embedding-001 embeddings, and ChromaDB similarity search for accurate retrieval.',
        'Integrated Gemini 3.6 Flash for context-aware answer generation with history-aware query rewriting for multi-turn follow-ups.',
        'Delivered through a clean, responsive Streamlit interface for uploading and chatting with documents.',
      ],
    },
  },
  {
    id: 'network-security-mlops',
    title: 'Network Security MLOps Platform',
    category: 'MLOps & Security',
    shortDescription:
      'An end-to-end ML pipeline for network threat detection with experiment tracking, FastAPI batch inference, Docker, and automated CI/CD.',
    thumbnail: networkMlopsImg,
    thumbnailAlt:
      'Minimalist translucent frosted blocks representing modular MLOps and network security layers',
    techStack: ['Python', 'FastAPI', 'Docker', 'MongoDB', 'MLflow', 'GitHub Actions'],
    githubUrl: 'https://github.com/preeti9311/Network_Security_ML',
    details: {
      overview:
        'Structured the complete network threat detection lifecycle — from cloud database ingestion to automated CI/CD deployment — outside standalone notebooks.',
      highlights: [
        'Ingested data from MongoDB Atlas and preprocessed with KNN imputation; evaluated 5 classification models via GridSearchCV with Random Forest reaching ~94% test accuracy.',
        'Integrated MLflow and DagsHub for model logging and tracking precision, recall, and F1-score, served via a FastAPI backend for batch predictions.',
        'Containerized with Docker and configured a GitHub Actions CI/CD workflow for build verification and deployment on Render.',
      ],
    },
  },
  {
    id: 'conversational-sql-assistant',
    title: 'Conversational SQL Database Assistant',
    category: 'Applied AI & Databases',
    shortDescription:
      'A natural-language database assistant allowing users to query SQLite and MySQL databases safely without writing SQL manually.',
    thumbnail: sqlAssistantImg,
    thumbnailAlt:
      'Aligned porcelain cubes in a clean relational grid representing structured SQL databases',
    techStack: ['Python', 'LangChain', 'Groq', 'SQLAlchemy', 'Streamlit'],
    githubUrl: 'https://github.com/preeti9311/SQL_BOT',
    details: {
      overview:
        'Enables everyday plain-English exploration across relational tables through a tool-calling SQL agent that inspects schemas, runs queries, and explains results.',
      highlights: [
        'Integrated GPT-OSS-120B via Groq with a LangChain tool-calling SQL agent for schema inspection, query generation, execution, and interpretation.',
        'Built a Streamlit chat interface supporting dynamic database selection and multi-turn chat history.',
        'Enforced read-only access for SQLite databases to keep querying safe and predictable.',
      ],
    },
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Languages',
    description: 'Core languages for algorithmic problem solving, AI systems, and backend code.',
    items: ['C++', 'Python', 'SQL'],
  },
  {
    id: 'ml-genai',
    title: 'AI / ML & Generative AI',
    description: 'Modeling, retrieval-augmented generation, MCP servers, and reproducible ML workflows.',
    items: ['LangChain', 'FastMCP (MCP)', 'RAG', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy'],
  },
  {
    id: 'backend',
    title: 'Backend & MLOps',
    description: 'APIs, experiment tracking, automated testing, and containerized deployments.',
    items: ['FastAPI', 'SQLAlchemy', 'MLflow', 'DagsHub', 'Streamlit', 'Pytest', 'uv'],
  },
  {
    id: 'databases-tools',
    title: 'Databases & Developer Tools',
    description: 'Relational, document, and vector stores alongside modern CI/CD tooling.',
    items: ['MySQL', 'ChromaDB', 'MongoDB Atlas', 'SQLite', 'Git', 'Docker', 'GitHub Actions', 'Render'],
  },
  {
    id: 'core-cs',
    title: 'Core Computer Science',
    description: 'Foundational engineering principles practiced across coursework and projects.',
    items: ['DSA', 'OOP', 'DBMS', 'Computer Networks (CN)', 'Operating Systems (OS)'],
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'nptel-data-analytics',
    headline: 'Top 1%',
    title: 'NPTEL Data Analytics with Python',
    issuer: 'NPTEL · IIT Certification',
    summary:
      'Ranked among the top 1% of candidates nationwide in the proctored Data Analytics with Python certification course.',
    meta: 'National Percentile Distinction',
  },
  {
    id: 'nptel-ethical-hacking',
    headline: 'Top 2%',
    title: 'NPTEL Ethical Hacking (90% Score)',
    issuer: 'IIT Kharagpur · NPTEL–SWAYAM',
    summary:
      'Secured a 90% overall score and ranked in the top 2% among 8,000+ certified candidates nationwide in Ethical Hacking.',
    meta: 'July – Oct 2025',
  },
  {
    id: 'leetcode-500',
    headline: '500+',
    title: 'LeetCode Problems Solved',
    issuer: 'Algorithmic Problem Solving',
    summary:
      'Consistent practice across arrays, graphs, dynamic programming, trees, and core data structures to strengthen coding fundamentals.',
    meta: 'Continuous Practice',
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    id: 'nsut-btech',
    period: '2023 – 2027',
    role: 'B.Tech in Computer Science and Artificial Intelligence',
    organization: 'Netaji Subhas University of Technology (NSUT)',
    location: 'New Delhi',
    type: 'Education',
    summary:
      'Core coursework in DSA, OOP, DBMS, Computer Networks, Operating Systems, and Artificial Intelligence.',
    meta: 'CGPA: 8.36 / 10.0',
  },
  {
    id: 'adobe-ai-scholastics',
    period: 'Workshop',
    role: 'Adobe AI Scholastics Program – Diffusion Models (Session 1)',
    organization: 'Adobe India',
    location: 'India',
    type: 'Certification',
    summary:
      'Participated in Session 1 of the Adobe AI Scholastics Program focused on diffusion models and generative AI foundations.',
  },
  {
    id: 'nptel-ethical-hacking-cert',
    period: 'July – Oct 2025',
    role: 'NPTEL Certification – Ethical Hacking (Top 2%)',
    organization: 'IIT Kharagpur (NPTEL–SWAYAM)',
    location: 'India',
    type: 'Certification',
    summary:
      'Secured 90% overall score and ranked in the top 2% among 8,000+ certified candidates nationwide.',
  },
  {
    id: 'cbse-12',
    period: '2022',
    role: 'CBSE (Class XII)',
    organization: 'GGSSS Kakrola',
    location: 'New Delhi',
    type: 'Education',
    summary: 'Completed Senior Secondary education with strong academic performance.',
    meta: 'Score: 94.4%',
  },
  {
    id: 'cbse-10',
    period: '2020',
    role: 'CBSE (Class X)',
    organization: 'GSKV Mohan Garden',
    location: 'New Delhi',
    type: 'Education',
    summary: 'Completed Secondary education.',
    meta: 'Score: 89.6%',
  },
];

export const SUGGESTED_AI_QUESTIONS: string[] = [
  'Tell me about RepoLens and her MCP work.',
  'What accuracy did her Network Security model achieve?',
  'What are her education details and scores?',
  'Which certifications and skills does she have?',
];
