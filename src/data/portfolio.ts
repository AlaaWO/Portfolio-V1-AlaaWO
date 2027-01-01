import ditherMoodImg from '../assets/images/mineral_moon_1798551947644.jpg';
import pythonLogoImg from '../assets/images/python_logo.png';
import surveySailPreviewImg from '../assets/images/surveysail_preview.png';

export interface SkillStickerItem {
  id: string;
  label: string;
  iconKey: string;
  imageSrc?: string;
  gradient: string;
  textColor?: string;
  tilt: number;
  category: 'language' | 'frontend' | 'ai' | 'tooling';
}

export interface CertificateStickerItem {
  id: string;
  issuer: string;
  title: string;
  subtitle: string;
  iconKey: 'codecademy' | 'huggingface' | 'google' | 'stanford';
  badgeTag?: string;
  credentialId?: string;
  imageSrc?: string;
  gradient: string;
  textColor?: string;
  tilt: number;
  url: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  stack: string[];
  year: string;
  accentFrom: string;
  accentTo: string;
  imageSrc?: string;
  demoUrl: string;
  repoUrl: string;
}

export const PORTFOLIO_CONFIG = {
  name: 'Alaa',
  greetingScript: 'Hello,',
  greetingMono: 'I am',
  scrollPrompt: 'scroll to dive in',
  aboutHeading: 'About Me',
  aboutTagline: 'Front-End Development · Machine Learning · Creative Systems',
  aboutParagraphs: [
    "I'm Alaa, a builder at the intersection of artificial intelligence, software engineering, and expressive human-computer interfaces.",
    'From multi-agent workflows in LangGraph and deep learning architectures in PyTorch to fluid front-end experiences in React and TypeScript, I care deeply about turning complex computation into tools that feel effortless and alive.',
    'This space is a living notebook of the systems I engineer, the models I train, and the craft I bring to every pixel.',
  ],
  ditherFooterImage: ditherMoodImg,
  links: {
    resume: './resume.pdf',
    github: 'https://github.com/AlaaWO',
    linkedin: 'https://www.linkedin.com/in/alaa-akilah-650a61232/',
    email: 'akeelaalaa@gmail.com',
  },
};

export const SKILL_STICKERS: SkillStickerItem[] = [
  {
    id: 'python',
    label: 'Python',
    iconKey: 'python',
    imageSrc: pythonLogoImg,
    gradient: 'linear-gradient(130deg, #2b5b84 0%, #3776ab 52%, #ffd43b 100%)',
    tilt: -3.2,
    category: 'language',
  },
  {
    id: 'react',
    label: 'React',
    iconKey: 'react',
    gradient: 'linear-gradient(130deg, #0b4f6c 0%, #0ea5e9 55%, #61dafb 100%)',
    tilt: 2.4,
    category: 'frontend',
  },
  {
    id: 'react-native',
    label: 'React Native',
    iconKey: 'react-native',
    gradient: 'linear-gradient(130deg, #312e81 0%, #4f46e5 50%, #38bdf8 100%)',
    tilt: -1.8,
    category: 'frontend',
  },
  {
    id: 'html',
    label: 'HTML',
    iconKey: 'html',
    gradient: 'linear-gradient(130deg, #c2410c 0%, #e34f26 55%, #fb923c 100%)',
    tilt: 3.1,
    category: 'frontend',
  },
  {
    id: 'css',
    label: 'CSS',
    iconKey: 'css',
    gradient: 'linear-gradient(130deg, #1d4ed8 0%, #264de4 52%, #60a5fa 100%)',
    tilt: -2.6,
    category: 'frontend',
  },
  {
    id: 'angular',
    label: 'Angular',
    iconKey: 'angular',
    gradient: 'linear-gradient(130deg, #881337 0%, #dd0031 55%, #fb7185 100%)',
    tilt: 1.9,
    category: 'frontend',
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    iconKey: 'javascript',
    gradient: 'linear-gradient(130deg, #ca8a04 0%, #f7df1e 65%, #fef08a 100%)',
    textColor: '#14121c',
    tilt: -2.1,
    category: 'language',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    iconKey: 'typescript',
    gradient: 'linear-gradient(130deg, #1e3a8a 0%, #3178c6 55%, #7dd3fc 100%)',
    tilt: 2.8,
    category: 'language',
  },
  {
    id: 'git',
    label: 'Git',
    iconKey: 'git',
    gradient: 'linear-gradient(130deg, #9a3412 0%, #f05032 55%, #fdba74 100%)',
    tilt: -3.4,
    category: 'tooling',
  },
  {
    id: 'github',
    label: 'GitHub',
    iconKey: 'github',
    gradient: 'linear-gradient(130deg, #111827 0%, #374151 55%, #9ca3af 100%)',
    tilt: 2.1,
    category: 'tooling',
  },
  {
    id: 'langgraph',
    label: 'LangGraph',
    iconKey: 'langgraph',
    gradient: 'linear-gradient(130deg, #065f46 0%, #10b981 52%, #38bdf8 100%)',
    tilt: -1.5,
    category: 'ai',
  },
  {
    id: 'pytorch',
    label: 'PyTorch',
    iconKey: 'pytorch',
    gradient: 'linear-gradient(130deg, #991b1b 0%, #ee4c2c 52%, #fb923c 100%)',
    tilt: 2.7,
    category: 'ai',
  },
  {
    id: 'keras',
    label: 'Keras',
    iconKey: 'keras',
    gradient: 'linear-gradient(130deg, #7f1d1d 0%, #d00000 55%, #f87171 100%)',
    tilt: -2.9,
    category: 'ai',
  },
  {
    id: 'tensorflow',
    label: 'TensorFlow',
    iconKey: 'tensorflow',
    gradient: 'linear-gradient(130deg, #c2410c 0%, #ff6f00 52%, #fcd34d 100%)',
    tilt: 1.6,
    category: 'ai',
  },
];

export const CERTIFICATE_STICKERS: CertificateStickerItem[] = [
  {
    id: 'cc-react-native',
    issuer: 'Codecademy',
    title: 'Learn React Native Course',
    subtitle: 'Codecademy',
    iconKey: 'codecademy',
    badgeTag: 'RN',
    gradient: 'linear-gradient(130deg, #10162f 0%, #3a10e5 60%, #7dd3fc 100%)',
    textColor: '#ffffff',
    tilt: -2.4,
    url: '',
  },
  {
    id: 'cc-react-2',
    issuer: 'Codecademy',
    title: 'Learn React.js: Part II Course',
    subtitle: 'Codecademy',
    iconKey: 'codecademy',
    badgeTag: 'REACT II',
    gradient: 'linear-gradient(130deg, #10162f 0%, #3a10e5 60%, #61dafb 100%)',
    textColor: '#ffffff',
    tilt: 1.9,
    url: '',
  },
  {
    id: 'cc-react',
    issuer: 'Codecademy',
    title: 'Learn React Course',
    subtitle: 'Codecademy',
    iconKey: 'codecademy',
    badgeTag: 'REACT',
    gradient: 'linear-gradient(130deg, #10162f 0%, #3a10e5 60%, #93c5fd 100%)',
    textColor: '#ffffff',
    tilt: -1.6,
    url: '',
  },
  {
    id: 'cc-angular',
    issuer: 'Codecademy',
    title: 'Learn Angular Course',
    subtitle: 'Codecademy',
    iconKey: 'codecademy',
    badgeTag: 'ANGULAR',
    gradient: 'linear-gradient(130deg, #10162f 0%, #3a10e5 60%, #fb7185 100%)',
    textColor: '#ffffff',
    tilt: 2.3,
    url: '',
  },
  {
    id: 'hf-mcp-unit-3',
    issuer: 'Hugging Face',
    title: 'MCP Course Unit 3: Automation in Production',
    subtitle: 'Hugging Face',
    iconKey: 'huggingface',
    badgeTag: 'MCP 3',
    credentialId: 'AlaaWO',
    gradient: 'linear-gradient(130deg, #b45309 0%, #f59e0b 52%, #fde047 100%)',
    textColor: '#1a1308',
    tilt: -2.1,
    url: './certificates/hf-mcp-unit-3.png',
  },
  {
    id: 'hf-mcp-fundamentals',
    issuer: 'Hugging Face',
    title: 'Fundamentals of MCP',
    subtitle: 'Hugging Face',
    iconKey: 'huggingface',
    badgeTag: 'MCP',
    credentialId: 'AlaaWO',
    gradient: 'linear-gradient(130deg, #c2410c 0%, #fb923c 48%, #facc15 100%)',
    textColor: '#1a1308',
    tilt: 1.7,
    url: './certificates/hf-mcp-fundamentals.png',
  },
  {
    id: 'hf-agents-course',
    issuer: 'Hugging Face',
    title: 'Hugging Face Agents Course',
    subtitle: 'Hugging Face',
    iconKey: 'huggingface',
    badgeTag: 'AGENTS',
    credentialId: 'AlaaWO',
    gradient: 'linear-gradient(130deg, #b45309 0%, #f59e0b 52%, #fde047 100%)',
    textColor: '#1a1308',
    tilt: -1.8,
    url: './certificates/hf-agents-course.png',
  },
  {
    id: 'hf-ai-agents-fundamentals',
    issuer: 'Hugging Face',
    title: 'AI Agents Fundamentals',
    subtitle: 'Hugging Face',
    iconKey: 'huggingface',
    badgeTag: 'AI',
    credentialId: 'AlaaWO',
    gradient: 'linear-gradient(130deg, #c2410c 0%, #fb923c 48%, #facc15 100%)',
    textColor: '#1a1308',
    tilt: 2.2,
    url: './certificates/hf-ai-agents-fundamentals.png',
  },
  {
    id: 'google-git-github',
    issuer: 'Google',
    title: 'Introduction to Git and GitHub',
    subtitle: 'Google',
    iconKey: 'google',
    badgeTag: 'GIT',
    credentialId: 'FR9V067MRP5O',
    gradient: 'linear-gradient(130deg, #1a73e8 0%, #34a853 50%, #fbbc05 100%)',
    textColor: '#ffffff',
    tilt: -2.0,
    url: 'https://www.coursera.org/account/accomplishments/verify/FR9V067MRP5O',
  },
  {
    id: 'stanford-ml-specialization',
    issuer: 'DeepLearning.AI, Stanford University',
    title: 'Machine Learning Specialization',
    subtitle: 'DeepLearning.AI · Stanford',
    iconKey: 'stanford',
    badgeTag: 'ML SPEC',
    credentialId: 'UZX2MA4VC5GE',
    gradient: 'linear-gradient(130deg, #5c0b0b 0%, #8c1515 55%, #d97706 100%)',
    textColor: '#ffffff',
    tilt: 1.6,
    url: 'https://www.coursera.org/account/accomplishments/specialization/UZX2MA4VC5GE',
  },
  {
    id: 'stanford-supervised-ml',
    issuer: 'DeepLearning.AI, Stanford University',
    title: 'Supervised Machine Learning: Regression and Classification',
    subtitle: 'DeepLearning.AI · Stanford',
    iconKey: 'stanford',
    badgeTag: 'SUPERV.',
    credentialId: 'GRBJ52F397XQ',
    gradient: 'linear-gradient(130deg, #5c0b0b 0%, #8c1515 55%, #d97706 100%)',
    textColor: '#ffffff',
    tilt: -2.3,
    url: 'https://www.coursera.org/account/accomplishments/verify/GRBJ52F397XQ',
  },
  {
    id: 'stanford-advanced-algorithms',
    issuer: 'DeepLearning.AI, Stanford University',
    title: 'Advanced Learning Algorithms',
    subtitle: 'DeepLearning.AI · Stanford',
    iconKey: 'stanford',
    badgeTag: 'ALGO',
    credentialId: 'J479Y6UMRBWV',
    gradient: 'linear-gradient(130deg, #5c0b0b 0%, #8c1515 55%, #d97706 100%)',
    textColor: '#ffffff',
    tilt: 2.0,
    url: '',
  },
  {
    id: 'stanford-unsupervised-rl',
    issuer: 'DeepLearning.AI, Stanford University',
    title: 'Unsupervised Learning, Recommenders, Reinforcement Learning',
    subtitle: 'DeepLearning.AI · Stanford',
    iconKey: 'stanford',
    badgeTag: 'UNSUP.',
    credentialId: 'XIEJAAOT4V22',
    gradient: 'linear-gradient(130deg, #5c0b0b 0%, #8c1515 55%, #d97706 100%)',
    textColor: '#ffffff',
    tilt: -1.5,
    url: 'https://www.coursera.org/account/accomplishments/verify/XIEJAAOT4V22',
  },
];

export const PLACEHOLDER_PROJECTS: ProjectItem[] = [
  {
    id: 'project-01',
    index: '01',
    title: 'SurveySail',
    subtitle: 'Accessible Survey Builder',
    description:
      'A three-step interactive survey configuration wizard built with accessibility and UX in mind. Configure metadata, craft dynamic questions across five input types or pre-configured templates, preview responses live, and export printable PDF sheets.',
    stack: ['React', 'TypeScript', 'CSS', 'Vite', 'Express'],
    year: '2026',
    accentFrom: '#2878f5',
    accentTo: '#78d7ff',
    imageSrc: surveySailPreviewImg,
    demoUrl: '#',
    repoUrl: 'https://github.com/AlaaWO/SurveySail',
  },
  {
    id: 'project-02',
    index: '02',
    title: 'Coming Soon',
    subtitle: 'Coming Soon',
    description:
      'Coming Soon.',
    stack: ['TensorFlow', 'Keras', 'TypeScript', 'React'],
    year: '202#',
    accentFrom: '#ff323c',
    accentTo: '#ff9628',
    demoUrl: '#',
    repoUrl: '#',
  },
  {
    id: 'project-03',
    index: '03',
    title: 'Coming Soon',
    subtitle: 'Coming Soon',
    description:
      'Coming Soon.',
    stack: ['React Native', 'TypeScript', 'CSS', 'Git'],
    year: '202#',
    accentFrom: '#ff5abe',
    accentTo: '#ffe464',
    demoUrl: '#',
    repoUrl: '#',
  },
  {
    id: 'project-04',
    index: '04',
    title: 'Coming Soon',
    subtitle: 'Coming Soon',
    description:
      'Coming Soon.',
    stack: ['Angular', 'JavaScript', 'HTML', 'Python'],
    year: '202#',
    accentFrom: '#0c2c96',
    accentTo: '#ff96e1',
    demoUrl: '#',
    repoUrl: '#',
  },
];
