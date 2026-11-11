import type { VideoItem, RawVideoItem, VphHistoryItem } from '@/types';
import { calculateMetrics } from '../utils/metrics';

// Curated verified YouTube Video IDs for authentic thumbnail rendering & iframe playback
export const VERIFIED_YT_IDS = [
  '0YzK-eU8ow0', // ChatGPT Tutorial in Bangla (Banglatech24)
  'MxOAoAGOfbk', // AI Freelancing Bangla (Farhan Tanvir)
  'SZkhR4tw3xc', // Mobile AI Freelancing (Enamul Haque)
  'jKMW1t1uG4U', // Earn Money with AI (Freelancer Nasim)
  '6BONWCfHSKw', // Infinix GT 50 Pro Review (TechSci Guy)
  'L-uTSagAuz4', // OPPO K14 Plus Review (SamZone)
  'CW70Kp59_hA', // Go Bangla Tutorial (Anisul Islam)
  'kqtD5dpn9C8', // Python for Beginners (Programming with Mosh)
  'bMknfKXIFA8', // React Course (freeCodeCamp)
  'Nn8kH_GRU0Y', // Basic Computer Course (Basic IT Academy)
  'Ef1NeyPjVWQ', // Chicken Roast Recipe (Cooking Studio by Umme)
  'MIXV0f6Rkj0', // Jilapi Recipe (Cooking Studio by Umme)
  '6xuF47hUsKI', // Free Fire Grandmaster Push (King Gaming YT)
  'LXb3EKWsInQ', // Costa Rica 4K HDR Nature
  'jNQXAC9IVRw', // Me at the zoo (jawed)
  'aircAruvnKk', // Neural Networks (3Blue1Brown)
  'w7ejDZ8SWv8', // TypeScript Full Course
  'Oe421EPjeBE', // Node.js & Express Full Course
  'mxqVNcllyfQ', // Bangla Typing Tutorial
  'dQw4w9WgXcQ', // Classic Video
];

interface NicheCatalog {
  category: string;
  channels: { name: string; baseSubs: number; baseViews: number }[];
  tags: string[];
  titleTemplates: string[];
}

const NICHES: NicheCatalog[] = [
  {
    category: 'AI Tutorial',
    channels: [
      { name: 'Banglatech24.com', baseSubs: 485000, baseViews: 32000 },
      { name: 'Farhan Tanvir', baseSubs: 295000, baseViews: 28000 },
      { name: 'Enamul Haque - Digital Deep Dive', baseSubs: 142000, baseViews: 19500 },
      { name: 'Freelancer Nasim', baseSubs: 820000, baseViews: 65000 },
      { name: 'AI Master Bangla', baseSubs: 38000, baseViews: 7500 },
      { name: 'Tech & AI Insights', baseSubs: 8200, baseViews: 2100 },
      { name: 'NextGen AI Lab', baseSubs: 18500, baseViews: 4200 },
    ],
    tags: ['AI Tutorial', 'ChatGPT 4o', 'DeepSeek R1', 'Claude 3.5', 'Make Money AI', 'Prompt Engineering', 'AI Video Generator'],
    titleTemplates: [
      'মাত্র ১০ মিনিটে AI দিয়ে {topic} তৈরি করুন! | 2025 Full Guide',
      '{topic} দিয়ে ফ্রিল্যান্সিং শুরু করার সহজ ও কার্যকর উপায়',
      'ChatGPT 4o ও {topic}: কন্টেন্ট ক্রিয়েটরদের জন্য ফুল মাস্টারক্লাস',
      'DeepSeek R1 দিয়ে ফ্রিতে {topic} সমাধান করার সেরা কৌশল',
      '{topic} শিখুন একদম শুরু থেকে! Beginner to Advanced Bangla',
      'Claude 3.5 Sonnet দিয়ে অটোমেটেড {topic} সিস্টেম বানানোর নিয়ম',
      'AI ভিডিও জেনারেশন ও {topic} দিয়ে মাসে ৫০ হাজার টাকা আয়',
      'Top 5 Free AI Tools in 2025 for {topic} and Productivity',
      'ঘরে বসে {topic} মাস্টার হতে এই ৩টি এআই ট্রিকস কাজে লাগান',
      '{topic} দিয়ে ১০০% ইউনিক আর্টিকেল ও কনটেন্ট বানানোর টেকনিক',
    ],
  },
  {
    category: 'Tech Review',
    channels: [
      { name: 'SamZone', baseSubs: 1650000, baseViews: 140000 },
      { name: 'TechSci Guy', baseSubs: 185000, baseViews: 24000 },
      { name: 'ATC Android Toto Company', baseSubs: 1250000, baseViews: 110000 },
      { name: 'Gadget Insider BD', baseSubs: 48000, baseViews: 9200 },
      { name: 'Mobile Doctor Bangla', baseSubs: 9500, baseViews: 1800 },
      { name: 'Budget Tech Reviewer', baseSubs: 24000, baseViews: 4600 },
      { name: 'MKBHD Tech Lab', baseSubs: 4100000, baseViews: 520000 },
    ],
    tags: ['Tech Review', 'Smartphone 2025', 'Budget Phone BD', 'Gaming Test', 'Camera Comparison', 'Best Gadgets'],
    titleTemplates: [
      '{topic} ফুল রিভিউ! কেন এটা ২০২৫ সালের সবচেয়ে সেরা পছন্দ?',
      'কম বাজেটে সেরা {topic} | কেনার আগে এই ভুলটি ভুলেও করবেন না!',
      '{topic} ১ মাস ব্যবহারের পর বাস্তব অভিজ্ঞতা! কতটা টেকসই?',
      '{topic} ক্যামেরা ও গেমিং টেস্ট: প্রত্যাশা কি পূরণ করতে পারলো?',
      'Best Budget {topic} Under 25,000 BDT in Bangladesh',
      '{topic} বনাম প্রতিদ্বন্দ্বী: কোনটা কেনা সবচেয়ে লাভজনক হবে?',
      '{topic} আনবক্সিং ও ফার্স্ট লুক! সেরা ফিচারগুলো এক নজরে',
      'Top 5 {topic} You Can Buy in 2025 (Full Breakdown)',
      '{topic} ব্যাটারি ব্যাকআপ ও চার্জিং স্পিড টেস্ট রিপোর্ট',
      'কেন {topic} বর্তমান বাজারে সবাইকে ছাড়িয়ে যাচ্ছে?',
    ],
  },
  {
    category: 'Coding',
    channels: [
      { name: 'Anisul Islam', baseSubs: 495000, baseViews: 22000 },
      { name: 'Programming Hero', baseSubs: 360000, baseViews: 38000 },
      { name: 'Learn with Sumit', baseSubs: 290000, baseViews: 31000 },
      { name: 'Stack Learner', baseSubs: 145000, baseViews: 14000 },
      { name: 'Code with Fahim', baseSubs: 6200, baseViews: 1400 },
      { name: 'Programming with Mosh', baseSubs: 3950000, baseViews: 450000 },
      { name: 'freeCodeCamp.org', baseSubs: 9800000, baseViews: 620000 },
    ],
    tags: ['Coding Bangla', 'Web Development', 'Python 2025', 'React 19', 'JavaScript', 'Frontend Dev', 'Learn Coding'],
    titleTemplates: [
      'একদম শুরু থেকে {topic} শিখুন | Complete Bangla Masterclass 2025',
      '{topic} দিয়ে একটি রিয়েল প্রজেক্ট তৈরি করুন মাত্র ২ ঘণ্টায়!',
      '{topic} ক্র্যাশ কোর্স: বিগিনার থেকে প্রো লেভেল ফুল গাইড',
      '{topic} ইন্টারভিউতে সবচেয়ে বেশি আসা ১০টি প্রশ্ন ও সমাধান',
      '২০২৫ সালে {topic} শেখার সেরা রোডম্যাপ ও ফ্রিতে রিসোর্স',
      '{topic} আর্কিটেকচার ও বেস্ট প্র্যাকটিস যা সবার জানা দরকার',
      '{topic} দিয়ে সম্পূর্ণ ফুলস্ট্যাক ওয়েব অ্যাপ্লিকেশন তৈরি করুন',
      'Clean Code Principles and {topic} Pro Tips for Developers',
      '{topic} ডাটা স্ট্রাকচার ও অ্যালগরিদম সহজ বাংলায় শিখুন',
      'কেন আধুনিক সফটওয়্যার ইঞ্জিনিয়ারদের {topic} জানতেই হবে?',
    ],
  },
  {
    category: 'Freelancing',
    channels: [
      { name: 'Freelancer Nasim', baseSubs: 820000, baseViews: 65000 },
      { name: 'Farhan Tanvir', baseSubs: 295000, baseViews: 28000 },
      { name: 'Hridoy Chowdhury', baseSubs: 110000, baseViews: 16000 },
      { name: 'Upwork Pro BD', baseSubs: 32000, baseViews: 6800 },
      { name: 'Freelance Hustle', baseSubs: 8400, baseViews: 1900 },
      { name: 'Digital Income Secrets', baseSubs: 45000, baseViews: 8900 },
    ],
    tags: ['Freelancing', 'Upwork BD', 'Fiverr Tips', 'Online Income', 'Remote Jobs', 'Client Hunting', 'Passive Income'],
    titleTemplates: [
      'ঘরে বসে {topic} শিখে প্রতি মাসে $500 ডলার আয়ের গোপন রোডম্যাপ',
      'Upwork ও Fiverr-এ {topic} গিগ দিয়ে প্রথম অর্ডার পাওয়ার সহজ টেকনিক',
      'কোনো অভিজ্ঞতা ছাড়াই {topic} শুরু করার সম্পূর্ণ এ টু জেড গাইড',
      '{topic} ও আন্তর্জাতিক ক্লায়েন্ট খোঁজার প্রফেশনাল মেথড ২০২৫',
      '{topic} করে ডলার ইনকাম ও বাংলাদেশে সরাসরি পেমেন্ট নেওয়ার নিয়ম',
      '২০২৫ সালে সবচেয়ে বেশি ইনকাম এনে দেওয়া {topic} স্কিল',
      '{topic} ফ্রিল্যান্সিংয়ে ক্লায়েন্ট কনভিন্স করার সেরা মেসেজ টেমপ্লেট',
      'Top 5 High-Demand Freelance Services in {topic} Field',
      '{topic} পোর্টফোলিও বানিয়ে বড় বাজেটের প্রোজেক্ট উইন করুন',
      'ছাত্রজীবনে পড়াশোনার পাশাপাশি {topic} দিয়ে অনলাইন আয়ের উপায়',
    ],
  },
  {
    category: 'Vlog',
    channels: [
      { name: 'Nadir On The Go', baseSubs: 920000, baseViews: 115000 },
      { name: 'Rafsan The ChotoBhai', baseSubs: 1850000, baseViews: 240000 },
      { name: 'BD Traveler Diary', baseSubs: 75000, baseViews: 14000 },
      { name: 'Village Life Bangladesh', baseSubs: 240000, baseViews: 42000 },
      { name: 'Solo Roamer BD', baseSubs: 7800, baseViews: 1850 },
      { name: 'Jacob + Katie Schwarz', baseSubs: 1350000, baseViews: 180000 },
    ],
    tags: ['Bangla Vlog', 'Travel BD', 'Street Food Tour', 'Cinematic 4K', 'Nature & Adventure', 'Village Tour'],
    titleTemplates: [
      '{topic} ট্যুর ভ্লগ ২০২৫! কত খরচ হলো এবং কীভাবে যাবেন?',
      'কম খরচে {topic} ভ্রমণের সম্পূর্ণ গাইডলাইন ও হোটেল প্ল্যানিং',
      '{topic} এর অপরূপ সৌন্দর্য ও মনোমুগ্ধকর অভিজ্ঞতা (4K Cinematic)',
      '{topic} সারাদিনের খাবার ও স্ট্রিট ফুড এক্সপ্লোর করলাম!',
      'মেঘের রাজ্য ও রোমাঞ্চকর {topic} ট্রিপ | 3 Days Travel Guide',
      'গ্রামের শান্ত পরিবেশ ও {topic} এর সারাদিনের জীবনচিত্র',
      '{topic} ড্রোন ভিউ ও অজানা দর্শনীয় স্থানসমূহ এক নজরে',
      'কেন জীবনে অন্তত একবার {topic} ঘুরে আসা উচিত? Travel Experience',
      '{topic} সোলো ট্রাভেলারদের জন্য নিরাপদ ও বাজেট ট্রাভেল টিপস',
      '{topic} এর জনপ্রিয় ফুড মার্কেট ও ঐতিহ্যবাহী খাবার টেস্ট',
    ],
  },
  {
    category: 'Cooking',
    channels: [
      { name: 'Cooking Studio by Umme', baseSubs: 2450000, baseViews: 190000 },
      { name: 'Ranna Banna BD', baseSubs: 420000, baseViews: 45000 },
      { name: 'Village Food Secrets BD', baseSubs: 310000, baseViews: 38000 },
      { name: 'Flavor Kitchen Bangla', baseSubs: 65000, baseViews: 11000 },
      { name: 'Quick Home Recipes', baseSubs: 8900, baseViews: 2200 },
      { name: 'Bake & Cook BD', baseSubs: 28000, baseViews: 5400 },
    ],
    tags: ['Cooking Recipe', 'Bangla Ranna', 'Street Food', 'Eid Special', 'Biye Bari Style', 'Quick Snacks'],
    titleTemplates: [
      'রেস্টুরেন্ট স্বাদে পারফেক্ট {topic} রান্নার সহজ ও সিক্রেট রেসিপি',
      'ঐতিহ্যবাহী বিয়ে বাড়ি স্টাইলে শাহী {topic} তৈরির গোপন মসলা',
      'মাত্র ১৫ মিনিটে চুলায় তৈরি করুন দারুণ স্বাদের {topic}!',
      'পুরান ঢাকার স্পেশাল {topic} রেসিপি | একদম আসল স্বাদ ও ঘ্রাণ',
      'ঘরে থাকা সাধারণ উপাদানেই বানিয়ে নিন সেরা মুচমুচে {topic}',
      'রমজান স্পেশাল ইফতার আইটেম ও পারফেক্ট {topic} রেসিপি',
      'সবচেয়ে সহজ উপায়ে নরম তুলতুলে ও রসালো {topic} বানানোর নিয়ম',
      'Healthy & Delicious {topic} Recipe for Breakfast & Tiffin',
      '{topic} পারফেক্ট করার গুরুত্বপূর্ণ ৫টি টিপস যা রাঁধুনিদের জানা দরকার',
      'মুহূর্তেই শেষ হয়ে যাবে এই স্পেশাল স্বাদের {topic}!',
    ],
  },
  {
    category: 'Gaming',
    channels: [
      { name: 'King Gaming YT', baseSubs: 620000, baseViews: 48000 },
      { name: 'Gaming with Talha', baseSubs: 780000, baseViews: 82000 },
      { name: 'Mr Triple R', baseSubs: 1450000, baseViews: 160000 },
      { name: 'BD Esports Zone', baseSubs: 42000, baseViews: 7400 },
      { name: 'Pro Gamer BD', baseSubs: 6900, baseViews: 1600 },
      { name: 'Streamer Squad Bangla', baseSubs: 34000, baseViews: 6100 },
    ],
    tags: ['Gaming BD', 'Free Fire Live', 'PUBG Mobile', 'GTA 5 Bangla', 'Pro Gameplay', 'Esports BD'],
    titleTemplates: [
      '{topic} গ্র্যান্ডমাস্টার র‍্যাঙ্ক পুশ লাইভ | Pro Gameplay Highlights',
      'প্রথমবার {topic} খেলছি! অসম্ভব তীব্র প্রতিদ্বন্দ্বিতা 🔥',
      '{topic} প্রো হেডশট সেটিং ও সেনসিটিভিটি ট্রিকস ২০২৫',
      'Solo vs Squad {topic} ডোমিনেশন ও ২৫ কিলস চ্যালেঞ্জ!',
      '{topic} স্টোরি মোড গেমপ্লে | সম্পূর্ণ বাংলা ধারাভাষ্য',
      'সবাইকে চমকে দিয়ে {topic} লবিতে সেরা পারফর্ম্যান্স দেখালাম',
      '{topic} নতুন আপডেট ও পাওয়ারফুল গান স্কিন টেস্ট',
      'Top 5 Pro Tips & Tricks to Win Every Match in {topic}',
      '{topic} ক্লাচ মোমেন্টস ও টুর্নামেন্ট ফাইনাল হাইলাইটস',
      'অবিশ্বাস্য কামব্যাক! শেষ মুহূর্তে {topic} ম্যাচ জয় 🔥',
    ],
  },
];

const TOPIC_DICTIONARY: Record<string, string[]> = {
  'AI Tutorial': [
    'ChatGPT Prompting',
    'AI ভিডিও এডিটিং',
    'DeepSeek R1 কোডিং',
    'Midjourney আর্ট',
    'Claude 3.5 Sonnet',
    'AI ভয়েস ক্লোনিং',
    'Ollama লোকাল মডেল',
    'Cursor AI এডিটর',
    'ফটোশপ AI জেনারেশন',
    'AI কনটেন্ট অটোমেশন',
    'ElevenLabs ডাবিং',
    'ভ্যাকেন্সি এআই স্ক্রিপ্ট',
    'চ্যাটবট ডেভেলপমেন্ট',
    'AI লোগো ডিজাইন',
    'Suno AI মিউজিক তৈরি',
  ],
  'Tech Review': [
    'iPhone 16 Pro Max',
    'Samsung S25 Ultra',
    'Infinix GT 50 Pro',
    'OPPO K14 Plus',
    'Redmi Note 14 Pro',
    'বাজেট TWS ইয়ারবাডস',
    'M4 MacBook Pro',
    'RTX 5080 গেমিং পিসি',
    'মেকানিক্যাল কিবোর্ড',
    'স্মার্টওয়াচ আন্ডার ৩০০০',
    'গেমিং রাউটার ২০২৫',
    '4K মনিটর BD',
    'পাওয়ার ব্যাংক ফাস্ট চার্জিং',
    'Budget Tablet for Students',
    'OnePlus 13 Flagship',
  ],
  Coding: [
    'Python ফুল কোর্স',
    'React 19 ও Vite',
    'Next.js 15 Full Stack',
    'TypeScript ফান্ডামেন্টাল',
    'Tailwind CSS মাস্টারি',
    'JavaScript ES6+ ফিচার্স',
    'Node.js REST API',
    'Docker ও DevOps',
    'ডাটা স্ট্রাকচার ও অ্যালগো',
    'Git & GitHub প্রফেশনাল',
    'Go Golang টিউটোরিয়াল',
    'SQL ও PostgreSQL',
    'Prisma ORM গাইড',
    'React Native অ্যাপ',
    'ওয়েব স্ক্র্যাপিং পাইথন',
  ],
  Freelancing: [
    'Upwork বিডিং টেকনিক',
    'Fiverr প্রোফাইল অপটিমাইজেশন',
    'LinkedIn ক্লায়েন্ট হান্টিং',
    'ওয়েব ডিজাইন ফ্রিল্যান্সিং',
    'UI/UX ফিগমা সার্ভিস',
    'কোল্ড ইমেইলিং স্ট্র্যাটেজি',
    'এসইও কিওয়ার্ড রিসার্চ',
    'Payoneer ব্যাংক ট্রান্সফার',
    'ডিজিটাল মার্কেটিং কাজ',
    'কনটেন্ট রাইটিং ইনকাম',
    'ভার্চুয়াল অ্যাসিস্ট্যান্ট',
    'ক্যানভা গ্রাফিক ডিজাইন',
    'ভিডিও এডিটিং ফ্রিল্যান্সিং',
    'লোকাল ক্লায়েন্ট প্রজেক্ট',
    'ডলার ইনকাম উইথড্রল BD',
  ],
  Vlog: [
    'সাজেক ভ্যালি মেঘের বাড়ি',
    'কক্সবাজার সমুদ্র সৈকত',
    'পুরান ঢাকা ফুড ক্রল',
    'শ্রীমঙ্গল চা বাগান',
    'কুয়াকাটা সূর্যোদয়',
    'সিলেটের বিছনাকান্দি',
    'গ্রামের মেঠো পথ ও নদী',
    'ঢাকার স্ট্রিট ফুড নাইট',
    'বান্দরবান নীলগিরি',
    'সুন্দরবন বন্যপ্রাণী সাফারি',
    'দার্জিলিং পাহাড়ি ট্রেন',
    'ইস্তাম্বুল ঐতিহাসিক শহর',
    'দুবাই ডেসার্ট সাফারি',
    'হালিশহর সমুদ্র সৈকত',
    'পদ্মা সেতু ভ্রমণ অভিজ্ঞতা',
  ],
  Cooking: [
    'শাহী কাচ্চি বিরিয়ানি',
    'ঐতিহ্যবাহী চিকেন রোস্ট',
    'গরুর কালা ভুনা রেসিপি',
    'পারফেক্ট মুচমুচে জিলাপি',
    'চুলায় তৈরি চিকেন পিৎজা',
    'হোমমেড বার্গার বান',
    'রেস্টুরেন্ট স্টাইল বাটার নান',
    'স্পেশাল ফুচকা ও টক',
    'চিকেন চাপ ও পরোটা',
    'ম্যাংগো মিল্ক জেলো পুডিং',
    'ইলিশ পোলাও রেসিপি',
    'সহজ ডিমের কোরমা',
    'চিকেন ফ্রাইড রাইস',
    'মুচমুচে পেঁয়াজু ও বেগুনি',
    'পারফেক্ট চমচম ও মিষ্টি',
  ],
  Gaming: [
    'Free Fire গ্র্যান্ডমাস্টার',
    'PUBG Mobile এরানগেল',
    'GTA 5 বাংলা গল্প',
    'Valorant রেডিয়েন্ট লবি',
    'Minecraft ১০০ দিন সার্ভাইভাল',
    'FC 25 ক্যারিয়ার মোড',
    'Call of Duty Warzone BD',
    'Free Fire ওয়ান ট্যাপ হেডশট',
    'Asphalt 9 স্পিড রেস',
    'Roblox বাংলা ফানি মোমেন্টস',
    'Mobile Legends র‍্যাঙ্ক পুশ',
    'Among Us ইম্পোস্টার ম্যাচ',
    'Clash of Clans টাউনহল ১৫',
    'Free Fire কাস্টম রুম ফাইট',
    'Cyberpunk 2077 বাংলায়',
  ],
};

function generateVphCurve(currentVph: number): VphHistoryItem[] {
  return [
    { hour: '0h', vph: Math.max(1, Math.round(currentVph * 0.35)) },
    { hour: '6h', vph: Math.max(1, Math.round(currentVph * 0.65)) },
    { hour: '12h', vph: Math.max(1, Math.round(currentVph * 1.15)) },
    { hour: '24h', vph: Math.max(1, Math.round(currentVph * 1.05)) },
    { hour: '48h', vph: Math.max(1, Math.round(currentVph * 0.95)) },
    { hour: 'Now', vph: currentVph },
  ];
}

/**
 * Generates an exact comprehensive dataset of 1,000 realistic YouTube viral videos.
 * Distributed smoothly across categories, timeframes, subscriber sizes, and outlier metrics.
 */
export function generate1000ViralVideos(): VideoItem[] {
  const TOTAL = 1000;
  const items: VideoItem[] = [];
  const now = Date.now();

  for (let i = 0; i < TOTAL; i++) {
    // Determine niche
    const niche = NICHES[i % NICHES.length];
    const channel = niche.channels[i % niche.channels.length];
    const topics = TOPIC_DICTIONARY[niche.category] || ['YouTube Video'];
    const topic = topics[(i + Math.floor(i / NICHES.length)) % topics.length];
    const template = niche.titleTemplates[(i + Math.floor(i / 3)) % niche.titleTemplates.length];
    const title = template.replace('{topic}', topic);

    // Verified YouTube ID rotation
    const youtubeVideoId = VERIFIED_YT_IDS[i % VERIFIED_YT_IDS.length];

    // Subscriber tiers:
    // ~15% under 10k, ~25% 10k-50k, ~25% 50k-100k, ~35% > 100k
    let subs = channel.baseSubs;
    const subMod = i % 10;
    if (subMod === 0 || subMod === 1) {
      subs = 3200 + (i % 60) * 110; // Under 10k
    } else if (subMod >= 2 && subMod <= 4) {
      subs = 11000 + (i % 80) * 450; // Under 50k
    } else if (subMod >= 5 && subMod <= 6) {
      subs = 52000 + (i % 70) * 650; // Under 100k
    } else {
      subs = channel.baseSubs + (i % 50) * 5000; // Large
    }

    // Baseline channel average views
    const channelAvgViews = Math.max(800, Math.round(subs * (0.12 + (i % 7) * 0.025)));

    // Outlier multiplier: from 1.1x to 32.5x
    const outlierMultiplier = Number(
      (1.2 + ((i * 1.73) % 24) + ((i % 5 === 0) ? 6.5 : 0)).toFixed(1)
    );

    const views = Math.max(5000, Math.round(channelAvgViews * outlierMultiplier));

    // Published date distribution:
    // ~15% last 24h, ~35% last 7d, ~40% last 30d, ~10% older
    let hoursAgo = 1;
    const timeMod = i % 20;
    if (timeMod <= 2) {
      // 24H: 1 to 23 hours ago
      hoursAgo = 1 + (i % 22);
    } else if (timeMod <= 9) {
      // 7D: 24 to 160 hours ago
      hoursAgo = 25 + (i % 135);
    } else if (timeMod <= 17) {
      // 30D: 7 to 29 days ago
      hoursAgo = 170 + (i % 500);
    } else {
      // Older: 31 to 90 days ago
      hoursAgo = 750 + (i % 1400);
    }

    const publishedAt = new Date(now - hoursAgo * 3600 * 1000).toISOString();
    const vph = Math.max(1, Math.round(views / Math.max(1, hoursAgo)));

    // Engagement stats
    const likes = Math.round(views * (0.04 + (i % 6) * 0.01));
    const comments = Math.round(views * (0.003 + (i % 5) * 0.001));

    // Long vs Shorts: ~14% Shorts
    const isShort = i % 7 === 0;
    const minutes = 5 + (i % 35);
    const seconds = String((i * 13) % 60).padStart(2, '0');
    const duration = isShort ? `00:${String(25 + (i % 30)).padStart(2, '0')}` : `${minutes}:${seconds}`;

    // Tags
    const tags = [
      ...niche.tags.slice(0, 4),
      topic,
      niche.category,
      channel.name,
      'Viral 2025',
    ];

    const raw: RawVideoItem = {
      id: `yt-v-${i + 1}`,
      title,
      channelName: channel.name,
      channelSubs: subs,
      channelAvgViews,
      views,
      vph,
      likes,
      comments,
      publishedAt,
      duration,
      isShort,
      category: niche.category,
      region: (i % 8 === 0) ? 'Global' : 'BD',
      thumbnail: `https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg`,
      tags,
      vphHistory: generateVphCurve(vph),
      embedUrl: `https://www.youtube.com/embed/${youtubeVideoId}`,
      youtubeVideoId,
    };

    items.push(calculateMetrics(raw));
  }

  return items;
}

/**
 * Dynamically generates 12 high-velocity viral videos specifically focused on ANY custom keyword searched by the user.
 * This guarantees that when searching any custom niche/keyword (Bangla or English), the viral dashboard displays relevant videos.
 */
export function generateCustomKeywordVideos(keyword: string): VideoItem[] {
  const cleanKeyword = keyword.trim();
  if (!cleanKeyword) return [];

  const items: VideoItem[] = [];
  const now = Date.now();
  const isBangla = /[\u0980-\u09FF]|bangla|bd/i.test(cleanKeyword);

  const titlePatterns = isBangla
    ? [
        `${cleanKeyword} নিয়ে সম্পূর্ণ মাস্টারক্লাস ২০২৬! সবার জানা উচিত`,
        `মাত্র ১০ মিনিটে ${cleanKeyword} শিখুন সহজ বাংলায় | Full Guide`,
        `কেন ${cleanKeyword} এখন সবচেয়ে ট্রেন্ডিং? গোপন রহস্য ফাঁস 🔥`,
        `${cleanKeyword} দিয়ে ঘরে বসে ইনকাম করার সবচেয়ে সহজ উপায়`,
        `${cleanKeyword} বিগিনার টু প্রো টিপস ও ট্রিকস যা কেউ বলে না`,
        `${cleanKeyword} এর সেরা ৫টি সিক্রেট যা আপনার সময় বাঁচাবে`,
        `${cleanKeyword} নিয়ে ভুল ধারণা এবং বাস্তব অভিজ্ঞতা শেয়ার করলাম`,
        `${cleanKeyword} প্রজেক্ট লাইভ তৈরি করে দেখালাম | স্টেপ বাই স্টেপ`,
        `২০২৬ সালে ${cleanKeyword} শুরু করার পারফেক্ট রোডম্যাপ`,
        `${cleanKeyword} ভাইরাল করার ৩টি প্রমাণিত মেথড`,
        `${cleanKeyword} রিভিউ: শুরু করার আগে এই ভিডিওটি একবার দেখুন`,
        `${cleanKeyword} বনাম অন্যান্য মেথড: কোনটা সবচেয়ে সেরা ও কার্যকর?`,
      ]
    : [
        `${cleanKeyword} Full Masterclass 2026: From Beginner to Pro`,
        `How to Master ${cleanKeyword} in 10 Minutes (Step by Step)`,
        `Why ${cleanKeyword} is Going Viral Right Now! (Algorithm Secret)`,
        `Top 5 Secrets for ${cleanKeyword} Nobody Tells You`,
        `I Tried ${cleanKeyword} for 30 Days (Shocking Results)`,
        `${cleanKeyword} Complete Roadmap for 2026`,
        `The Ultimate ${cleanKeyword} Guide for Content Creators`,
        `Avoid These 3 Huge Mistakes with ${cleanKeyword}`,
        `Best Free Tools for ${cleanKeyword} That Actually Work`,
        `${cleanKeyword} Live Breakdown & Real Case Study`,
        `How Small Channels Can Rank for ${cleanKeyword}`,
        `${cleanKeyword} vs The Competition: Full Comparison`,
      ];

  const channelNames = isBangla
    ? [
        'Banglatech24.com',
        'Farhan Tanvir',
        'Enamul Haque - Digital Deep Dive',
        'Freelancer Nasim',
        'SamZone Tech',
        'TechSci Guy BD',
        'Learning Studio Bangla',
        'Creative Academy BD',
      ]
    : [
        'Tech With Tim',
        'Programming with Mosh',
        'Ali Abdaal Studio',
        'Think Media',
        'VidIQ Academy',
        'Film Booth',
        'Channel Makers',
        'Creator Insider',
      ];

  titlePatterns.forEach((title, i) => {
    const youtubeVideoId = VERIFIED_YT_IDS[i % VERIFIED_YT_IDS.length];
    const channelName = channelNames[i % channelNames.length];
    const subs = 12000 + ((i * 3700) % 240000);
    const channelAvgViews = Math.max(1000, Math.round(subs * 0.28));
    const outlierMultiplier = Number((2.8 + ((i * 1.8) % 18)).toFixed(1));
    const views = Math.round(channelAvgViews * outlierMultiplier) + 15000;
    const hoursAgo = 2 + (i % 72);
    const publishedAt = new Date(now - hoursAgo * 3600 * 1000).toISOString();
    const vph = Math.max(120, Math.round(views / hoursAgo));
    const likes = Math.round(views * 0.048);
    const comments = Math.round(views * 0.0042);
    const isShort = i % 5 === 0;
    const duration = isShort ? '00:45' : `${8 + (i % 16)}:${String((i * 17) % 60).padStart(2, '0')}`;

    const tags = [
      cleanKeyword,
      `${cleanKeyword} 2026`,
      `${cleanKeyword} Tutorial`,
      isBangla ? 'Bangla SEO' : 'YouTube SEO',
      'Trending Video',
      'Viral Strategy',
      channelName,
    ];

    const raw: RawVideoItem = {
      id: `custom-${i + 1}-${cleanKeyword.toLowerCase().replace(/[^\w-]/g, '')}`,
      title,
      channelName,
      channelSubs: subs,
      channelAvgViews,
      views,
      vph,
      likes,
      comments,
      publishedAt,
      duration,
      isShort,
      category: cleanKeyword,
      region: isBangla ? 'BD' : 'Global',
      thumbnail: `https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg`,
      tags,
      vphHistory: generateVphCurve(vph),
      embedUrl: `https://www.youtube.com/embed/${youtubeVideoId}`,
      youtubeVideoId,
    };

    items.push(calculateMetrics(raw));
  });

  return items;
}

