import React, { useState, useEffect, useRef } from "react";
import { 
  GraduationCap, ArrowRight, Compass, ShieldCheck, Cpu, Star, ExternalLink, 
  Calendar, Users, Heart, Menu, X, Sun, Moon, Bell, ChevronRight, Award, 
  BookOpen, Quote, CheckCircle2, Microscope, Computer, Trophy, Bus, Tv, 
  HelpCircle, User, Mail, Phone, FileText, Calculator, Printer, Landmark, 
  ClipboardList, Info, Check, Eye, ZoomIn, Image as ImageIcon, ChevronDown 
} from "lucide-react";

// --- TYPES & DATA INTERFACES ---
interface QuickNotice {
  id: string;
  text: string;
  isImportant?: boolean;
}

interface StreamDetail {
  name: string;
  description: string;
  subjects: string[];
  careers: string[];
}

interface ClassFee {
  className: string;
  admissionFee: number;
  monthlyTuition: number;
  examFeePerTerm: number;
  labFeeAnnually?: number;
}

interface InquiryFormData {
  fullName: string;
  parentName: string;
  email: string;
  phone: string;
  classApplied: string;
  previousSchool?: string;
  notes?: string;
}

interface InquiryReceipt extends InquiryFormData {
  receiptNo: string;
  date: string;
}

interface Facility {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
}

interface GalleryItem {
  id: string;
  title: string;
  category: "campus" | "labs" | "sports" | "cultural";
  imageUrl: string;
  description: string;
}

// --- DATA DEFINITIONS ---
const notices: QuickNotice[] = [
  { id: "1", text: "Admissions Open for Session 2026-2027 (Nursery to Class XII). Apply online today!", isImportant: true },
  { id: "2", text: "Congratulations to BBSPIC toppers! 100% success rate in CBSE & UP Board Examinations.", isImportant: false },
  { id: "3", text: "Newly upgraded Robotics and Advanced AI laboratories inaugurated for modern child wings.", isImportant: false }
];

const streams: StreamDetail[] = [
  {
    name: "Science (PCM)",
    description: "Tailored for students aiming for premium careers in engineering, space tech, and coding.",
    subjects: ["Physics", "Chemistry", "Mathematics", "English Core", "Computer Science"],
    careers: ["B.Tech / B.E.", "Data Science & AI", "Defense Services (NDA)", "Architecture"]
  },
  {
    name: "Science (PCB)",
    description: "Designed for medical researchers, biotechnologists, and life science career wings.",
    subjects: ["Physics", "Chemistry", "Biology", "English Core", "Biotechnology"],
    careers: ["MBBS / BDS", "Biotechnology", "Pharmacy & Lab Science", "Genetic Engineering"]
  },
  {
    name: "Commerce",
    description: "Focuses on business finance, auditing, corporate law, economics, and administration.",
    subjects: ["Accountancy", "Business Studies", "Economics", "English Core", "Mathematics"],
    careers: ["Chartered Accountant (CA)", "Investment Banking", "Corporate Lawyer", "MBA / Business Admin"]
  },
  {
    name: "Humanities (Arts)",
    description: "For scholars interested in history, literature, civil services, and fine arts.",
    subjects: ["History", "Political Science", "Geography", "English Core", "Sociology / Hindi"],
    careers: ["Civil Services (UPSC)", "Journalism & Media", "Integrated Law (BA LLB)", "Sanskrit Scholars"]
  }
];

const classFees: ClassFee[] = [
  { className: "Nursery - UKG", admissionFee: 2500, monthlyTuition: 1500, examFeePerTerm: 400 },
  { className: "Class I - V", admissionFee: 3000, monthlyTuition: 1800, examFeePerTerm: 500 },
  { className: "Class VI - VIII", admissionFee: 3500, monthlyTuition: 2200, examFeePerTerm: 600 },
  { className: "Class IX - X", admissionFee: 4000, monthlyTuition: 2500, examFeePerTerm: 700 },
  { className: "Class XI - XII (Science)", admissionFee: 5000, monthlyTuition: 3200, examFeePerTerm: 1000, labFeeAnnually: 1500 },
  { className: "Class XI - XII (Commerce/Arts)", admissionFee: 4500, monthlyTuition: 2800, examFeePerTerm: 850 }
];

const galleryItems: GalleryItem[] = [
  {
    id: "1",
    title: "Administrative Block & Courtyard",
    category: "campus",
    imageUrl: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800",
    description: "The main gateway of Brij Behari Sahai Public Inter College Prayagraj, boasting clean spaces."
  },
  {
    id: "2",
    title: "Organic Chemistry Laboratory",
    category: "labs",
    imageUrl: "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=800",
    description: "High school scholars performing organic compound chemical analyses under expert staff safety."
  },
  {
    id: "3",
    title: "Annual Sports Turf Finals",
    category: "sports",
    imageUrl: "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=800",
    description: "BBSPIC Blue House champions lifting the intermediate league championship trophy."
  },
  {
    id: "4",
    title: "Saraswati Puja Cultural Dance",
    category: "cultural",
    imageUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=800",
    description: "Junior scholars staging classical dance assemblies honoring the divine spark of knowledge."
  },
  {
    id: "5",
    title: "Modern Robotics & AI Unit",
    category: "labs",
    imageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800",
    description: "Hands-on coding, microprocessors, and autonomous robotics workshops in the computer block."
  },
  {
    id: "6",
    title: "Smart Multimedia Interactive Class",
    category: "campus",
    imageUrl: "https://images.unsplash.com/photo-1576267423445-b2e0074d68a4?auto=format&fit=crop&q=80&w=800",
    description: "Advanced UHD interactive touchscreen screens rendering complex 3D molecular pathways."
  }
];

const faqs = [
  {
    question: "What are the school hours for different sections?",
    answer: "Primary Wings (Nursery to UKG) operate from 8:00 AM to 12:30 PM. Classes I to XII operate from 7:30 AM to 1:40 PM. Timing changes for weather are calibrated dynamically based on DM guidelines."
  },
  {
    question: "Is BBSPIC CBSE patterned?",
    answer: "Yes. BBSPIC follows strict CBSE curriculum blueprints for Nursery to Senior Secondary, preparing pupils for national entrance tests like JEE/NEET, under BBS Shiksha Samiti."
  },
  {
    question: "Is GPS secure transport available for distant sectors?",
    answer: "Absolutely. Our school maintains a private fleet of secure, GPS-linked buses covering Phaphamau, Katra, Shivkuti, Phulpur, and Teliyarganj, driven by certified pilots."
  },
  {
    question: "Does the school host periodic parent counseling sessions?",
    answer: "Yes, parent-teacher reviews are organized monthly after terminal tests. Counselor feedback is always available for personal child guidance."
  }
];

// --- 3D INTERACTIVE BACKDROP CANVAS ---
function Background3D({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: { x: number; y: number; z: number; color: string; size: number }[] = [];
    const count = 100;
    const colors = ["#1d4ed8", "#3b82f6", "#0d9488", "#d97706", "#6366f1"];

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const radius = 120 + Math.random() * 280;
      particles.push({
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.sin(phi) * Math.sin(theta),
        z: radius * Math.cos(phi),
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 2 + 1
      });
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    let rotateAngle = 0.0006;
    const render = () => {
      ctx.fillStyle = isDark ? "rgba(11, 15, 25, 0.2)" : "rgba(248, 250, 252, 0.2)";
      ctx.fillRect(0, 0, width, height);

      const scaleFov = 350;
      const projected = particles.map(p => {
        // Simple Y-rotation
        const cos = Math.cos(rotateAngle);
        const sin = Math.sin(rotateAngle);
        const rx = p.x * cos - p.z * sin;
        const rz = p.x * sin + p.z * cos;
        p.x = rx;
        p.z = rz;

        const scale = scaleFov / (scaleFov + rz + 150);
        return {
          x: rx * scale + width / 2,
          y: p.y * scale + height / 2,
          size: p.size * scale * 1.6,
          color: p.color,
          z: rz
        };
      });

      // Draw constellation strings
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.strokeStyle = isDark 
              ? `rgba(99, 102, 241, ${(1 - dist/100) * 0.08})` 
              : `rgba(29, 78, 216, ${(1 - dist/100) * 0.06})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw dots
      projected.sort((a, b) => b.z - a.z).forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animId);
    };
  }, [isDark]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none -z-10 w-full h-full" />;
}

// --- MAIN MASTER APPLET COMPONENT ---
export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [isDark, setIsDark] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentNoticeIdx, setCurrentNoticeIdx] = useState(0);

  // Theme support
  useEffect(() => {
    const root = document.documentElement;
    const localTheme = localStorage.getItem("bbspic_theme");
    const isSystemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialDark = localTheme === "dark" || (!localTheme && isSystemDark);
    
    setIsDark(initialDark);
    if (initialDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      root.classList.add("dark");
      localStorage.setItem("bbspic_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("bbspic_theme", "light");
    }
  };

  // Scroll observer
  useEffect(() => {
    const sections = ["home", "about", "academics", "facilities", "admissions", "gallery", "contact"];
    const observerOptions = { root: null, rootMargin: "-30% 0px -40% 0px", threshold: 0 };
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Notice ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentNoticeIdx(prev => (prev + 1) % notices.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleScrollToSection = (id: string) => {
    setActiveSection(id);
    setIsMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // About us state
  const [aboutTab, setAboutTab] = useState<"history" | "manager" | "vision">("history");

  // Academics state
  const [activeStream, setActiveStream] = useState(0);

  // Facilities state
  const [activeFacility, setActiveFacility] = useState("labs");
  const facilitiesList: Facility[] = [
    {
      id: "labs",
      title: "Science Laboratories",
      description: "Advanced safety-compliant physical, chemical, and life science blocks with professional apparatus.",
      icon: <Microscope className="w-5 h-5" />,
      details: [
        "Physics lab equipped with precision optical benches & electronics sets",
        "Chemistry lab setup with distilled chemical zones and fully safe venting systems",
        "Biology lab showcasing detailed skeletal structures and HD microscope grids",
        "Supervised strictly under certified laboratory assistants daily"
      ]
    },
    {
      id: "computer",
      title: "Robotic & AI Computer Hub",
      description: "High-speed computing systems for intermediate coding classes, database analysis, and logical engineering.",
      icon: <Computer className="w-5 h-5" />,
      details: [
        "40+ dual-screen personal computing setups running fast operating platforms",
        "Dedicated high-speed fiber lines with active child safety filter firewalls",
        "Preconfigured coding environments: Python, Scratch, C++ & Java blocks",
        "Robotics testbeds with programmable boards & motion engines"
      ]
    },
    {
      id: "library",
      title: "Interactive Digital Library",
      description: "A wide catalog of physical references and online learning vaults for boards preparation.",
      icon: <BookOpen className="w-5 h-5" />,
      details: [
        "5,000+ scholastic volumes, reference guides, and monthly publications",
        "Dedicated silent cabins for intermediate aspirants (IIT-JEE / NEET / CLAT prep)",
        "Automated digital logging terminal with remote access parameters",
        "Complete set of CBSE sample papers & 15-year board solutions"
      ]
    },
    {
      id: "sports",
      title: "Sports Fields & Arena",
      description: "Nurturing coordination, discipline, and outstanding athletic leadership under professional coaching masters.",
      icon: <Trophy className="w-5 h-5" />,
      details: [
        "Full-sized outdoor courts configured for volleyball, basketball & track",
        "Professional cricket nets with customizable spin bowler machines",
        "Spacious indoor recreational halls supporting chess, table tennis & carrom",
        "Periodic inter-house sports drills & fitness assessments"
      ]
    }
  ];
  const selectedFacility = facilitiesList.find(f => f.id === activeFacility) || facilitiesList[0];

  // Admissions & Receipt state
  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: "", parentName: "", email: "", phone: "", classApplied: "Class I - V", previousSchool: "", notes: ""
  });
  const [generatedReceipt, setGeneratedReceipt] = useState<InquiryReceipt | null>(null);
  const [isFiling, setIsFiling] = useState(false);

  // Live calculator states
  const [calcClassIdx, setCalcClassIdx] = useState(4); // default Class XI - XII
  const [optTransit, setOptTransit] = useState(false);
  const [transitDistance, setTransitDistance] = useState("medium");

  useEffect(() => {
    const saved = localStorage.getItem("bbspic_receipt_store");
    if (saved) {
      try { setGeneratedReceipt(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.parentName || !formData.phone) {
      alert("Please provide all required student details, parent name, and contact phone.");
      return;
    }
    setIsFiling(true);
    setTimeout(() => {
      const receiptNo = `BBSPIC/2026/REG-${Math.floor(100000 + Math.random() * 900000)}`;
      const newRec: InquiryReceipt = {
        ...formData,
        receiptNo,
        date: new Date().toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })
      };
      localStorage.setItem("bbspic_receipt_store", JSON.stringify(newRec));
      setGeneratedReceipt(newRec);
      setIsFiling(false);
    }, 1200);
  };

  // Fee calculation values
  const currentFeeModel = classFees[calcClassIdx];
  const transitFee = optTransit ? (transitDistance === "short" ? 850 : transitDistance === "medium" ? 1300 : 1800) : 0;
  const totalQuarterly = (currentFeeModel.monthlyTuition * 3) + currentFeeModel.examFeePerTerm + ((currentFeeModel.labFeeAnnually || 0) / 4) + (transitFee * 3);
  const startupTotal = currentFeeModel.admissionFee + currentFeeModel.monthlyTuition + currentFeeModel.examFeePerTerm;

  // Gallery Filter
  const [galleryFilter, setGalleryFilter] = useState<"all" | "campus" | "labs" | "sports" | "cultural">("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const filteredGallery = galleryFilter === "all" ? galleryItems : galleryItems.filter(item => item.category === galleryFilter);

  // Contact FAQ index
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [msgInput, setMsgInput] = useState({ name: "", email: "", msg: "" });
  const [msgStatus, setMsgStatus] = useState<"idle" | "sending" | "sent">("idle");

  const handleMessageSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.name || !msgInput.msg) return;
    setMsgStatus("sending");
    setTimeout(() => {
      setMsgStatus("sent");
      setMsgInput({ name: "", email: "", msg: "" });
    }, 1000);
  };

  return (
    <div className="min-h-screen font-sans bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 transition-colors duration-300 relative overflow-x-hidden selection:bg-primary-600 selection:text-white">
      
      {/* 3D constellation mathematical background projection */}
      <Background3D isDark={isDark} />

      {/* --- STICKY NOTICE & HEADER SECTION --- */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full transition-all">
        
        {/* Rolling Urgent Notices */}
        <div className="bg-primary-900 text-white text-[11px] sm:text-xs py-2 px-4 flex items-center justify-between border-b border-white/5 relative overflow-hidden h-9">
          <div className="flex items-center space-x-2 shrink-0 bg-amber-500 text-primary-900 font-extrabold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider animate-pulse">
            <Bell className="w-3 h-3" />
            <span>Bulletin</span>
          </div>
          <div className="flex-1 relative overflow-hidden mx-3 h-4 flex items-center justify-center">
            {notices.map((notice, idx) => (
              <div 
                key={notice.id} 
                className={`absolute w-full truncate text-center font-medium transition-all duration-700 transform ${
                  idx === currentNoticeIdx ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"
                }`}
              >
                <span>{notice.text}</span>
                {notice.isImportant && (
                  <span className="ml-2 bg-red-600 text-white text-[9px] px-1.5 py-0.2 rounded-full uppercase font-bold shrink-0">Urgent</span>
                )}
              </div>
            ))}
          </div>
          <div className="hidden sm:block text-[10px] font-mono opacity-80 text-amber-400">SESSION 2026-27</div>
        </div>

        {/* Primary Navbar */}
        <div className="glass-panel backdrop-blur-md bg-white/90 dark:bg-[#0c1221]/90 shadow-md border-b border-slate-200/50 dark:border-slate-800/40 py-3.5 transition-colors duration-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            
            {/* Logo and Brand */}
            <div onClick={() => handleScrollToSection("home")} className="flex items-center space-x-3 cursor-pointer group">
              <div className="bg-gradient-to-br from-primary-600 to-indigo-700 text-white p-2.5 rounded-xl shadow-md group-hover:rotate-3 transition-transform">
                <GraduationCap className="w-6.5 h-6.5" />
              </div>
              <div>
                <h1 className="font-display font-extrabold text-lg sm:text-xl text-primary-900 dark:text-white leading-none tracking-tight">
                  BBS PUBLIC
                </h1>
                <p className="text-[10px] sm:text-[11px] font-extrabold text-secondary-600 dark:text-teal-400 uppercase tracking-widest leading-none mt-1">
                  INTER COLLEGE
                </p>
                <p className="text-[9px] text-slate-400 dark:text-slate-500 leading-none mt-0.5 hidden xs:block">
                  Shivkuti, Prayagraj • Estd. 2004
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1.5">
              {[
                { id: "home", label: "Home" },
                { id: "about", label: "About Us" },
                { id: "academics", label: "Academics" },
                { id: "facilities", label: "Facilities" },
                { id: "admissions", label: "Admissions" },
                { id: "gallery", label: "Gallery" },
                { id: "contact", label: "Contact Us" }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => handleScrollToSection(item.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    activeSection === item.id 
                      ? "bg-primary-600 text-white shadow-md shadow-blue-600/10" 
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Controls */}
            <div className="flex items-center space-x-1.5">
              {/* Dark/Light mode toggle */}
              <button
                onClick={toggleTheme}
                aria-label="Toggle Theme Mode"
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-primary-900" />}
              </button>

              {/* Admission Call to Action */}
              <button
                onClick={() => handleScrollToSection("admissions")}
                className="hidden sm:flex items-center space-x-1 bg-gradient-to-r from-secondary-600 to-primary-600 dark:from-teal-500 dark:to-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-md hover:scale-102 transition-transform"
              >
                <span>Apply Online</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {/* Hamburger */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 lg:hidden rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle Mobile Menu"
              >
                {isMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Drawer */}
        {isMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-[120px] bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity">
            <div className="bg-white dark:bg-[#0c1221] mx-4 mt-2 p-5 rounded-2xl shadow-2xl border border-slate-200/50 dark:border-slate-800/80 flex flex-col space-y-2">
              {[
                { id: "home", label: "Home Portal" },
                { id: "about", label: "About Us" },
                { id: "academics", label: "Academics" },
                { id: "facilities", label: "Facilities" },
                { id: "admissions", label: "Admissions" },
                { id: "gallery", label: "Gallery" },
                { id: "contact", label: "Contact Us" }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => handleScrollToSection(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    activeSection === item.id 
                      ? "bg-primary-600 text-white" 
                      : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => handleScrollToSection("admissions")}
                  className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-secondary-600 to-primary-600 text-white py-3 rounded-xl text-sm font-bold shadow-lg"
                >
                  <span>Admission Portal 2026-27</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* --- HERO / SHOWCASE VIEW --- */}
      <section 
        id="home" 
        className="min-h-screen pt-36 pb-20 flex flex-col justify-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Pitch Panel Left */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-primary-50 to-indigo-50 dark:from-slate-900/40 dark:to-slate-800/40 border border-primary-200/40 dark:border-slate-800/80 px-3.5 py-1.5 rounded-full shadow-sm text-xs font-extrabold text-primary-700 dark:text-blue-400">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
              <span>Session 2026-27 Registrations Open</span>
            </div>

            <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-primary-900 dark:text-white leading-tight tracking-tight">
              Brij Behari Sahai <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-secondary-600 via-indigo-600 to-primary-600 dark:from-teal-400 dark:to-blue-500 bg-clip-text text-transparent">
                Public Inter College
              </span>
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto lg:mx-0">
              A premier CBSE-pattern intermediate sanctuary in Shivkuti, Prayagraj. Under the prestigious aegis of BBS Shiksha Samiti, combining academic rigor, computer science coding, smart laboratories, and athletic mentorship.
            </p>

            <div className="flex flex-col xs:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => handleScrollToSection("admissions")}
                className="w-full xs:w-auto bg-gradient-to-r from-secondary-600 to-primary-600 text-white font-bold px-7 py-4 rounded-xl shadow-lg hover:shadow-xl hover:scale-102 active:scale-98 transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Register Online Today</span>
                <ArrowRight className="w-5 h-5 shrink-0" />
              </button>
              <button
                onClick={() => handleScrollToSection("about")}
                className="w-full xs:w-auto bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold px-7 py-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Explore Legacy</span>
                <Compass className="w-4.5 h-4.5 text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200/50 dark:border-slate-800/50">
              <div className="flex items-center space-x-2 text-left text-slate-700 dark:text-slate-300">
                <ShieldCheck className="w-5 h-5 text-secondary-600 shrink-0" />
                <span className="text-xs font-bold leading-tight">CBSE Standard blueprint</span>
              </div>
              <div className="flex items-center space-x-2 text-left text-slate-700 dark:text-slate-300">
                <Cpu className="w-5 h-5 text-indigo-500 shrink-0" />
                <span className="text-xs font-bold leading-tight">Smart Labs & Robotics</span>
              </div>
              <div className="col-span-2 sm:col-span-1 flex items-center space-x-2 text-left text-slate-700 dark:text-slate-300">
                <Users className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="text-xs font-bold leading-tight">Expert Mentorship</span>
              </div>
            </div>
          </div>

          {/* Mottos & Crest Graphic Right */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative group w-full max-w-sm sm:max-w-md">
              <div className="absolute inset-0 bg-gradient-to-tr from-secondary-500/10 to-primary-600/10 rounded-3xl filter blur-3xl -z-10 group-hover:scale-105 transition-transform duration-700" />

              <div className="glass-panel bg-white/90 dark:bg-[#0c1221]/95 border border-slate-200/50 dark:border-slate-800/80 p-8 sm:p-10 rounded-3xl shadow-2xl relative text-center flex flex-col items-center">
                
                {/* Crest emblem */}
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-900 to-indigo-800 dark:from-primary-600 dark:to-indigo-700 flex items-center justify-center p-0.5 shadow-xl relative">
                  <div className="absolute inset-1 border-2 border-dashed border-white/20 rounded-full animate-spin-slow" />
                  <GraduationCap className="w-12 h-12 text-white" />
                </div>

                <h3 className="font-display font-black text-lg text-primary-900 dark:text-white mt-6 tracking-tight">
                  KNOWLEDGE IS POWER
                </h3>
                <p className="text-xs font-mono font-bold text-secondary-600 dark:text-teal-400 mt-1 uppercase tracking-widest">
                  Our Sacred Motto
                </p>

                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-4 leading-relaxed font-medium">
                  "At BBSPIC, we strive to sculpt academically superior, morally sound, and environmentally conscious global citizens through continuous child guidance."
                </p>

                <div className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-200/20 p-4 rounded-xl mt-6 grid grid-cols-2 gap-2 text-left">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">AFFILIATION</span>
                    <span className="text-xs font-extrabold text-primary-950 dark:text-white block mt-0.5">Nursery - XII</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">CAMPUS LOCATION</span>
                    <span className="text-xs font-extrabold text-primary-950 dark:text-white block mt-0.5">Shivkuti, Prayagraj</span>
                  </div>
                </div>

                <button
                  onClick={() => handleScrollToSection("admissions")}
                  className="mt-6 flex items-center space-x-1 text-xs text-primary-900 dark:text-blue-400 font-extrabold hover:underline cursor-pointer"
                >
                  <span>Request Prospectus Guidelines</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="flex justify-center mt-12 print:hidden">
          <button 
            onClick={() => handleScrollToSection("about")}
            className="flex flex-col items-center text-slate-400 hover:text-primary-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <span className="text-[10px] font-mono tracking-widest uppercase mb-1.5 font-bold">About Us</span>
            <div className="w-5 h-9 border-2 border-slate-300 dark:border-slate-700 rounded-full flex justify-center p-1">
              <div className="w-1.5 h-2 bg-secondary-600 dark:bg-teal-400 rounded-full animate-bounce" />
            </div>
          </button>
        </div>
      </section>

      {/* --- ABOUT US SECTION (TABBED DETAILS & PILLARS) --- */}
      <section id="about" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
        
        {/* About title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary-600 dark:text-teal-400 text-xs sm:text-sm font-bold tracking-widest uppercase bg-secondary-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-secondary-100 dark:border-teal-900/30 inline-block">
            Our Foundation
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-900 dark:text-white mt-4 tracking-tight">
            Nurturing Minds, Shaping Bright Futures
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-medium">
            Brij Behari Sahai Public Inter College is a standard academic center established in 2004 under the aegis of the BBS Shiksha Samiti, Prayagraj.
          </p>
        </div>

        {/* Tab layout split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Navigation Tab Panel */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
              <button
                onClick={() => setAboutTab("history")}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                  aboutTab === "history"
                    ? "bg-white dark:bg-slate-700 text-primary-900 dark:text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:text-primary-900 dark:hover:text-white"
                }`}
              >
                Our History
              </button>
              <button
                onClick={() => setAboutTab("manager")}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                  aboutTab === "manager"
                    ? "bg-white dark:bg-slate-700 text-primary-900 dark:text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:text-primary-900 dark:hover:text-white"
                }`}
              >
                Manager's Desk
              </button>
              <button
                onClick={() => setAboutTab("vision")}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold rounded-lg transition-all duration-200 cursor-pointer ${
                  aboutTab === "vision"
                    ? "bg-white dark:bg-slate-700 text-primary-900 dark:text-white shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:text-primary-900 dark:hover:text-white"
                }`}
              >
                Vision & Mission
              </button>
            </div>

            {/* Tab content */}
            <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl shadow-xl border border-slate-200/50 dark:border-slate-800/50 min-h-[350px] flex flex-col justify-between">
              {aboutTab === "history" && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="font-display font-bold text-xl text-primary-900 dark:text-white">Our Historic Journey Since 2004</h3>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-medium">
                    Brij Behari Sahai Public Inter College was established in the loving memory of the distinguished late educationist Brij Behari Sahai. It began as a primary school and has emerged over twenty years into an intermediate college serving over 1500 students.
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-medium">
                    Located in the serene area of Shivkuti, Prayagraj, our wings support both physical sport coaching, modern computational science coding, smartboards, and intensive board preparation mock tests.
                  </p>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200/40 dark:border-slate-800/50 text-slate-700 dark:text-slate-300">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-secondary-600 shrink-0" />
                      <span className="text-xs font-semibold">CBSE Affiliated Wings</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4.5 h-4.5 text-secondary-600 shrink-0" />
                      <span className="text-xs font-semibold">20+ Years Legacy</span>
                    </div>
                  </div>
                </div>
              )}

              {aboutTab === "manager" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-start space-x-3">
                    <Quote className="w-8 h-8 text-secondary-600 shrink-0 transform rotate-180 opacity-35" />
                    <div>
                      <h3 className="font-display font-bold text-xl text-primary-900 dark:text-white">From the Manager's Desk</h3>
                      <p className="text-xs text-secondary-600 dark:text-teal-400 font-mono font-bold">Dr. Sushil Sinha (Manager, BBS Shiksha Samiti)</p>
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed italic font-medium">
                    "At BBSPIC, we believe education is not the loading of memory facts, but the ignition of inner child curiosity. We prepare children to face board milestones, olympiads, and civil entrance parameters with complete confidence and humility."
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-medium">
                    Our focus on advanced laboratory setups and integrated computer science tools guarantees that child minds are fully prepared for academic and technological careers.
                  </p>
                </div>
              )}

              {aboutTab === "vision" && (
                <div className="space-y-4 animate-fade-in">
                  <h3 className="font-display font-bold text-xl text-primary-900 dark:text-white">Our Vision & Daily Mission</h3>
                  <div className="space-y-4">
                    <div className="bg-primary-50/50 dark:bg-slate-800/40 p-4 rounded-xl border-l-4 border-primary-600">
                      <h4 className="font-bold text-xs sm:text-sm text-primary-900 dark:text-white">The Ultimate Vision</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1 leading-relaxed">
                        To build global benchmarks of secondary education where creative freedom and strict scientific intelligence unite, empowering tomorrow's youth to lead with empathy.
                      </p>
                    </div>
                    <div className="bg-secondary-50/50 dark:bg-slate-800/40 p-4 rounded-xl border-l-4 border-secondary-600">
                      <h4 className="font-bold text-xs sm:text-sm text-secondary-700 dark:text-teal-400">Our Shared Mission</h4>
                      <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1 leading-relaxed">
                        To maintain highly integrated systems that support individual children's learning speed, optimize annual scoring statistics, and instill high character values.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Core Stat Bento Pillars Right */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {[
              { val: "1500+", desc: "Active Students", color: "text-primary-600 dark:text-blue-400" },
              { val: "55+", desc: "Expert Teachers", color: "text-secondary-600 dark:text-teal-400" },
              { val: "20+", desc: "Years of Legacy", color: "text-amber-500" },
              { val: "100%", desc: "Board Pass Rate", color: "text-indigo-500" }
            ].map((stat, sidx) => (
              <div key={sidx} className="glass-panel bg-white/90 dark:bg-[#0c1221]/95 p-6 rounded-2xl shadow-md border border-slate-200/50 dark:border-slate-800/60 text-center flex flex-col justify-center items-center h-40">
                <span className={`text-3xl sm:text-4xl font-display font-black ${stat.color}`}>{stat.val}</span>
                <span className="text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400 mt-2">{stat.desc}</span>
              </div>
            ))}
          </div>

        </div>

        {/* Four values footer */}
        <div className="mt-16 border-t border-slate-200/50 dark:border-slate-800/50 pt-16">
          <h3 className="font-display font-extrabold text-2xl text-primary-900 dark:text-white text-center mb-10">
            Four Pillars of BBSPIC Education
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Award className="w-5 h-5 text-amber-500" />, title: "Academic Rigor", desc: "Consistently scoring top positions in state boards and national competitive olympiads." },
              { icon: <BookOpen className="w-5 h-5 text-primary-600" />, title: "Holistic Course", desc: "Balancing standard core science, computer logic, commerce matrices, and arts." },
              { icon: <Users className="w-5 h-5 text-indigo-500" />, title: "Character Ethics", desc: "Cultivating respect, mutual support, social discipline, and deep community leadership." },
              { icon: <Cpu className="w-5 h-5 text-teal-600" />, title: "Smart Technology", desc: "Encouraging scientific creativity with interactive smart classes and coding modules." }
            ].map((pillar, pidx) => (
              <div key={pidx} className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 rounded-2xl border border-slate-200/40 dark:border-slate-800/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="bg-slate-100 dark:bg-slate-800 w-11 h-11 rounded-xl flex items-center justify-center border border-slate-200/40 dark:border-slate-700 shadow-sm">
                  {pillar.icon}
                </div>
                <h4 className="font-display font-extrabold text-base text-primary-900 dark:text-white mt-4">{pillar.title}</h4>
                <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-2 leading-relaxed font-medium">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- ACADEMICS COMPONENT (STAGES & STREAM EXPLORER) --- */}
      <section id="academics" className="py-24 bg-slate-100/40 dark:bg-slate-900/30 border-y border-slate-200/50 dark:border-slate-800/50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-secondary-600 dark:text-teal-400 text-xs sm:text-sm font-bold tracking-widest uppercase bg-secondary-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-secondary-100 dark:border-teal-900/30 inline-block">
              Academics
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-900 dark:text-white mt-4 tracking-tight">
              Academic Wings & Specialized Streams
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-medium">
              We offer structured curriculum channels designed to guide student development from toddler stages up to intermediate career combinations.
            </p>
          </div>

          {/* Academic Wings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            {[
              {
                title: "Primary Wing (Nursery - V)",
                focus: "Play-based sensory learning, fundamental vocabulary, arithmetic habits, and creative arts.",
                features: ["Interactive story groups", "Fun sensory classrooms", "Language vocabulary drills"]
              },
              {
                title: "Middle Wings (VI - VIII)",
                focus: "Deep training in computer algorithms, basic science experiments, Sanskrit elective fields, and civic basics.",
                features: ["Scratch coding modules", "Sanskrit & grammar wings", "Weekly maths challenges"]
              },
              {
                title: "High School (IX - X)",
                focus: "Syllabus models focusing on standard secondary boards preparation, physics-chemistry-biology lab practice.",
                features: ["Mock boards examination drills", "Sufficient laboratory practice", "Smart visual assemblies"]
              },
              {
                title: "Senior Secondary (XI - XII)",
                focus: "Advanced stream choices focusing on elite national-level professional entrance preparation (PCM/PCB/Commerce/Arts).",
                features: ["IIT-JEE / NEET guidelines", "Special corporate webinars", "Counselor career pathways"]
              }
            ].map((wing, widx) => (
              <div key={widx} className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-md">
                <h3 className="font-display font-extrabold text-lg text-primary-900 dark:text-white flex items-center space-x-2">
                  <span className="w-2 h-2 bg-primary-600 rounded-full" />
                  <span>{wing.title}</span>
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-3 leading-relaxed font-medium">
                  {wing.focus}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {wing.features.map((feat, fidx) => (
                    <span key={fidx} className="text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/40 dark:border-slate-700/60">
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Dynamic Streams Explorer */}
          <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-16">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-primary-900 dark:text-white">Intermediate Stream Explorer (Class XI - XII)</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">Select a stream card to review subjects, core combinations, and futuristic career channels.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Selector List */}
              <div className="lg:col-span-4 flex flex-col space-y-3">
                {streams.map((stream, idx) => {
                  const isSelected = activeStream === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveStream(idx)}
                      className={`w-full text-left p-4 rounded-xl border font-display font-extrabold transition-all duration-300 flex items-center justify-between cursor-pointer ${
                        isSelected 
                          ? "bg-primary-900 dark:bg-primary-600 border-primary-900 dark:border-primary-600 text-white shadow-xl scale-[1.02]"
                          : "bg-white dark:bg-slate-800/80 border-slate-200/60 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-700/40"
                      }`}
                    >
                      <span className="text-xs sm:text-sm">{stream.name}</span>
                      <Compass className={`w-4 h-4 transition-transform duration-500 ${isSelected ? "rotate-45" : "text-slate-400"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Right Detail Box */}
              <div className="lg:col-span-8">
                <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl h-full flex flex-col justify-between">
                  <div>
                    <h4 className="text-lg font-display font-extrabold text-primary-900 dark:text-white flex items-center space-x-2">
                      <Award className="w-5 h-5 text-amber-500" />
                      <span>{streams[activeStream].name} Program Specifications</span>
                    </h4>
                    <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm mt-3 leading-relaxed font-medium">
                      {streams[activeStream].description}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
                      <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/20">
                        <span className="text-primary-700 dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider block mb-2.5">
                          Syllabus Subjects
                        </span>
                        <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {streams[activeStream].subjects.map((sub, sidx) => (
                            <li key={sidx} className="flex items-center space-x-2">
                              <span className="w-1.5 h-1.5 bg-secondary-600 rounded-full shrink-0" />
                              <span>{sub}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/20">
                        <span className="text-secondary-700 dark:text-teal-400 text-[10px] font-bold uppercase tracking-wider block mb-2.5">
                          Career Targets
                        </span>
                        <ul className="space-y-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                          {streams[activeStream].careers.map((car, cidx) => (
                            <li key={cidx} className="flex items-center space-x-2">
                              <Compass className="w-3.5 h-3.5 text-secondary-600" />
                              <span>{car}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <span className="text-[10px] text-slate-500 font-mono">* Board eligibility: requires minimum 60%+ in standard class X boards.</span>
                    <button onClick={() => handleScrollToSection("admissions")} className="text-xs font-bold text-primary-700 dark:text-blue-400 hover:underline text-left">
                      Check fee requirements →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* --- FACILITIES SECTION (CAMPUS INFRASTRUCTURE SHIFT) --- */}
      <section id="facilities" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary-600 dark:text-teal-400 text-xs sm:text-sm font-bold tracking-widest uppercase bg-secondary-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-secondary-100 dark:border-teal-900/30 inline-block">
            Campus Infrastructure
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-900 dark:text-white mt-4 tracking-tight">
            Elite Academic Infrastructure & Facilities
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-medium">
            Our campus blocks in Shivkuti, Prayagraj, provide safe, state-of-the-art platforms designed to spark academic growth and physical conditioning.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left vertical facility navigation list */}
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
            {facilitiesList.map(fac => {
              const isActive = fac.id === activeFacility;
              return (
                <button
                  key={fac.id}
                  onClick={() => setActiveFacility(fac.id)}
                  className={`flex items-center space-x-3 p-4 rounded-xl border text-left font-display font-extrabold transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "bg-primary-900 dark:bg-primary-600 border-primary-900 dark:border-primary-600 text-white shadow-lg scale-102"
                      : "bg-white dark:bg-slate-800/80 border-slate-200/50 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100/50 dark:hover:bg-slate-700/40"
                  }`}
                >
                  <div className={`p-2 rounded-lg shrink-0 ${isActive ? "bg-white/10 text-white" : "bg-primary-50 dark:bg-slate-700 text-primary-600 dark:text-blue-400"}`}>
                    {fac.icon}
                  </div>
                  <span className="text-xs sm:text-sm">{fac.title}</span>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Showcase Box */}
          <div className="lg:col-span-8">
            <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-2xl min-h-[400px] flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-4 mb-6">
                  <div className="bg-gradient-to-br from-primary-600 to-secondary-600 text-white p-4 rounded-xl shadow-md">
                    {selectedFacility.icon}
                  </div>
                  <div>
                    <h3 className="font-display font-black text-xl sm:text-2xl text-primary-900 dark:text-white">
                      {selectedFacility.title}
                    </h3>
                    <p className="text-[10px] font-mono font-bold text-secondary-600 dark:text-teal-400 uppercase tracking-widest mt-0.5">
                      BBSPIC Campus Asset
                    </p>
                  </div>
                </div>

                <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed mb-6 font-medium">
                  {selectedFacility.description}
                </p>

                <div className="space-y-3">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Details & Blueprints</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedFacility.details.map((det, index) => (
                      <div key={index} className="flex items-start space-x-2.5 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200/20">
                        <CheckCircle2 className="w-4.5 h-4.5 text-secondary-600 shrink-0 mt-0.5" />
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-normal">{det}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between text-slate-400 text-[10px] font-mono">
                <span>* Supervised physical activity protocols</span>
                <span>BBSPIC CAMPUS CONTROL</span>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* --- ADMISSIONS PORTAL (ROADMAP, ESTIMATOR & REGISTRATION FORM) --- */}
      <section id="admissions" className="py-24 bg-slate-100/40 dark:bg-slate-900/30 border-y border-slate-200/50 dark:border-slate-800/50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-secondary-600 dark:text-teal-400 text-xs sm:text-sm font-bold tracking-widest uppercase bg-secondary-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-secondary-100 dark:border-teal-900/30 inline-block">
              Admissions Open 2026-27
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-900 dark:text-white mt-4 tracking-tight">
              Seamless Digital Admission Portal
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-medium">
              Submit formal inquiries, calculate annual fee breakdowns with school transport modules, and print admission vouchers.
            </p>
          </div>

          {/* Admission roadmap timeline */}
          <div className="mb-20">
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-primary-900 dark:text-white text-center mb-10">4 Steps to Join Brij Behari Sahai Public Inter College</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-800 -z-10 hidden lg:block" />
              {[
                { id: 1, icon: <ClipboardList className="w-7 h-7 text-secondary-600" />, title: "Online Inquiry", desc: "Fill our digital catalog form to generate your counseling receipt ticket." },
                { id: 2, icon: <FileText className="w-7 h-7 text-indigo-500" />, title: "File Verification", desc: "Academic supervisors verify previous grade sheets & reports." },
                { id: 3, icon: <Award className="w-7 h-7 text-amber-500" />, title: "Friendly Aptitude Test", desc: "Seniors (VI+) undergo a basic test in maths, English, & general science." },
                { id: 4, icon: <CheckCircle2 className="w-7 h-7 text-teal-500" />, title: "Final Enrollment", desc: "Deposit admission fees, collect syllabus manuals, calendar and ID cards." }
              ].map((step) => (
                <div key={step.id} className="bg-white dark:bg-[#0c1221] p-5 rounded-2xl border border-slate-200/60 dark:border-slate-800/80 shadow-sm flex flex-col items-center text-center relative">
                  <div className="bg-primary-900 text-white text-xs w-8 h-8 rounded-full flex items-center justify-center font-bold absolute -top-4 shadow-lg shadow-blue-500/10">
                    {step.id}
                  </div>
                  <div className="mt-2 mb-3 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200/20">
                    {step.icon}
                  </div>
                  <h4 className="font-display font-bold text-sm text-primary-900 dark:text-white">{step.title}</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 leading-relaxed font-medium">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Fee Calculator + Form Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Fee Estimator Left */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="bg-teal-100 dark:bg-teal-950/50 p-2.5 rounded-lg text-teal-600 dark:text-teal-400">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-primary-900 dark:text-white">
                    Interactive Tuition Fee Estimator
                  </h3>
                </div>

                <div className="space-y-4">
                  {/* Select Grade Category */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5">Select Student Grade Class</label>
                    <select
                      value={calcClassIdx}
                      onChange={(e) => setCalcClassIdx(parseInt(e.target.value))}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none cursor-pointer"
                    >
                      {classFees.map((fee, idx) => (
                        <option key={idx} value={idx}>{fee.className}</option>
                      ))}
                    </select>
                  </div>

                  {/* Optional Bus Selection */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="optTransit"
                          checked={optTransit}
                          onChange={(e) => setOptTransit(e.target.checked)}
                          className="w-4.5 h-4.5 rounded text-teal-600 focus:ring-teal-500 accent-teal-600 cursor-pointer"
                        />
                        <label htmlFor="optTransit" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">Add GPS Bus Services</label>
                      </div>
                      {optTransit && (
                        <span className="text-[11px] font-mono font-bold text-teal-600 dark:text-teal-400">
                          +₹{transitDistance === "short" ? 850 : transitDistance === "medium" ? 1300 : 1800}/mo
                        </span>
                      )}
                    </div>

                    {optTransit && (
                      <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/40">
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Distance Radius</span>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { key: "short", label: "< 3 KM" },
                            { key: "medium", label: "3 - 7 KM" },
                            { key: "long", label: "> 7 KM" }
                          ].map(dist => (
                            <button
                              key={dist.key}
                              type="button"
                              onClick={() => setTransitDistance(dist.key)}
                              className={`py-1.5 px-1.5 text-[10px] font-extrabold rounded-md border transition-all cursor-pointer ${
                                transitDistance === dist.key 
                                  ? "bg-teal-600 border-teal-600 text-white" 
                                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              {dist.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Calculations invoice */}
                  <div className="pt-3 border-t border-slate-200/40 dark:border-slate-800/40 space-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    <div className="flex justify-between">
                      <span>One-time Admission:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">₹{currentFeeModel.admissionFee}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Monthly Tuition Fee:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">₹{currentFeeModel.monthlyTuition}/mo</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Standard Term Exam Fee:</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">₹{currentFeeModel.examFeePerTerm}</span>
                    </div>
                    {currentFeeModel.labFeeAnnually && (
                      <div className="flex justify-between">
                        <span>Science Practical Lab Fee (Annual):</span>
                        <span className="font-mono font-bold text-slate-800 dark:text-slate-200">₹{currentFeeModel.labFeeAnnually}</span>
                      </div>
                    )}

                    <div className="bg-gradient-to-br from-teal-500/10 to-primary-600/10 dark:from-teal-950/40 dark:to-blue-950/40 p-4 rounded-xl border border-teal-500/20 space-y-2 mt-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-600 dark:text-slate-300">Total Admission Startup Fee:</span>
                        <span className="font-mono font-extrabold text-slate-900 dark:text-white">₹{startupTotal}</span>
                      </div>
                      <div className="flex justify-between items-center border-t border-teal-500/15 pt-2">
                        <div>
                          <span className="text-xs font-bold text-primary-900 dark:text-teal-400 block leading-tight">Quarterly Term Fee Estimate:</span>
                          <span className="text-[9px] text-slate-400 leading-none block mt-0.5">(Exam + Lab part + Tuition + Transit)</span>
                        </div>
                        <span className="text-base sm:text-lg font-mono font-black text-secondary-600 dark:text-teal-400">₹{totalQuarterly}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[9px] text-slate-400 dark:text-slate-500 italic text-center font-medium">
                    * Values represent realistic computations. Official detailed quotes are delivered during offline verification at school campus.
                  </p>
                </div>
              </div>
            </div>

            {/* Registration Form / Receipt Ticket Right */}
            <div className="lg:col-span-7">
              {generatedReceipt ? (
                /* Interactive Receipt Ticket Output */
                <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border-2 border-secondary-600/30 dark:border-teal-500/20 shadow-2xl space-y-6 relative overflow-hidden animate-fade-in print:p-0 print:border-none print:shadow-none">
                  <div className="absolute top-0 right-0 bg-gradient-to-l from-teal-500 to-primary-600 text-white text-[9px] font-bold py-1 px-8 transform rotate-45 translate-x-8 translate-y-3 uppercase tracking-wider print:hidden">
                    Voucher File
                  </div>

                  <div className="text-center pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 w-11 h-11 rounded-full flex items-center justify-center mx-auto mb-2 shadow">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-primary-900 dark:text-white leading-none">Registration Voucher Confirmed</h3>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-mono">BBSPIC Admission Bureau 2026-27</p>
                  </div>

                  {/* Physical voucher mimic */}
                  <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 p-5 rounded-xl font-mono text-xs text-slate-700 dark:text-slate-300 space-y-3">
                    <div className="flex justify-between font-bold text-slate-900 dark:text-white border-b border-dashed border-slate-300 dark:border-slate-700 pb-2">
                      <span>COUNSELING TICKET</span>
                      <span className="text-secondary-600 dark:text-teal-400">{generatedReceipt.receiptNo}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">STUDENT FULL NAME</span>
                        <span className="font-bold text-slate-900 dark:text-slate-200 uppercase text-xs">{generatedReceipt.fullName}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">FATHER / GUARDIAN</span>
                        <span className="font-bold text-slate-900 dark:text-slate-200 uppercase text-xs">{generatedReceipt.parentName}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">TARGET GRADE CLASS</span>
                        <span className="font-bold text-slate-900 dark:text-slate-200 text-xs">{generatedReceipt.classApplied}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">CONTACT MOBILE</span>
                        <span className="font-bold text-slate-900 dark:text-slate-200 text-xs">{generatedReceipt.phone}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">EMAIL ID</span>
                        <span className="font-bold text-slate-900 dark:text-slate-200 text-xs truncate block">{generatedReceipt.email || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block uppercase">REGISTRATION DATE</span>
                        <span className="font-bold text-slate-900 dark:text-slate-200 text-xs">{generatedReceipt.date}</span>
                      </div>
                    </div>

                    {generatedReceipt.previousSchool && (
                      <div className="pt-2 border-t border-slate-200/40 dark:border-slate-800/40">
                        <span className="text-[9px] text-slate-400 block uppercase">PREVIOUS SCHOOL ACADEMICS</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">{generatedReceipt.previousSchool}</span>
                      </div>
                    )}

                    {generatedReceipt.notes && (
                      <div className="pt-2">
                        <span className="text-[9px] text-slate-400 block uppercase">SPECIAL REQUEST DETAILS</span>
                        <span className="text-slate-600 dark:text-slate-400 italic text-xs leading-relaxed block">{generatedReceipt.notes}</span>
                      </div>
                    )}

                    <div className="pt-3 border-t border-dashed border-slate-300 dark:border-slate-700 text-[9px] text-slate-400 text-center leading-normal">
                      * Bring a printed copy of this confirmation voucher to the admissions office at Shivkuti, Prayagraj.<br/>
                      Our counseling representative will contact you via {generatedReceipt.phone} inside 24 business hours.
                    </div>
                  </div>

                  {/* Print and new registration */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2 print:hidden">
                    <button
                      onClick={() => window.print()}
                      className="flex-1 bg-primary-900 hover:bg-primary-950 text-white font-bold py-3.5 rounded-xl shadow-md text-xs sm:text-sm flex items-center justify-center space-x-2 cursor-pointer"
                    >
                      <Printer className="w-4.5 h-4.5" />
                      <span>Print Confirmation Receipt</span>
                    </button>
                    <button
                      onClick={() => {
                        localStorage.removeItem("bbspic_receipt_store");
                        setGeneratedReceipt(null);
                        setFormData({ fullName: "", parentName: "", email: "", phone: "", classApplied: "Class I - V", previousSchool: "", notes: "" });
                      }}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-bold py-3.5 rounded-xl text-xs sm:text-sm cursor-pointer"
                    >
                      <span>Register Another Child</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Inquiry Registration Form */
                <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl space-y-6">
                  <div>
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-primary-900 dark:text-white">Digital Admissions Inquiry Form</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Submit the formal student specifications below to schedule admissions evaluation meets.</p>
                  </div>

                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Student Full Name *</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            required
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleFormChange}
                            placeholder="e.g. Priyansh Pathak"
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Parent Name */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Parent / Guardian Name *</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            required
                            name="parentName"
                            value={formData.parentName}
                            onChange={handleFormChange}
                            placeholder="e.g. Dr. Satya Prakash Pathak"
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Contact Phone */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Contact Mobile Phone *</label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="tel"
                            required
                            name="phone"
                            value={formData.phone}
                            onChange={handleFormChange}
                            placeholder="10-digit primary mobile"
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Contact Email */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Parent Email ID</label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleFormChange}
                            placeholder="parent@example.com"
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Grade */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Target Admission Grade *</label>
                        <div className="relative">
                          <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <select
                            name="classApplied"
                            value={formData.classApplied}
                            onChange={handleFormChange}
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none cursor-pointer"
                          >
                            {classFees.map((fee, idx) => (
                              <option key={idx} value={fee.className}>{fee.className}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Prev School */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Previous School & Location</label>
                        <div className="relative">
                          <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            name="previousSchool"
                            value={formData.previousSchool}
                            onChange={handleFormChange}
                            placeholder="e.g. Bishop Johnson School Prayagraj"
                            className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Remarks */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Special Academic / Transportation Needs</label>
                      <textarea
                        name="notes"
                        rows={3}
                        value={formData.notes}
                        onChange={handleFormChange}
                        placeholder="Specify if interested in specialized olympiads preparation, science exhibitions, or transport requirements."
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none resize-none"
                      />
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={isFiling}
                      className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-primary-900 to-indigo-800 hover:from-primary-950 hover:to-indigo-900 text-white font-bold py-3.5 rounded-xl shadow-xl shadow-blue-900/10 hover:shadow-blue-900/20 active:scale-99 transition-all cursor-pointer"
                    >
                      {isFiling ? (
                        <span className="flex items-center space-x-2">
                          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Filing Inquiry...</span>
                        </span>
                      ) : (
                        <>
                          <Landmark className="w-4.5 h-4.5" />
                          <span>Register & Generate Voucher</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* --- PHOTO GALLERY SECTION (FILTERS & DYNAMIC LIGHTBOX) --- */}
      <section id="gallery" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-secondary-600 dark:text-teal-400 text-xs sm:text-sm font-bold tracking-widest uppercase bg-secondary-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-secondary-100 dark:border-teal-900/30 inline-block">
            Media Center
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-900 dark:text-white mt-4 tracking-tight">
            Snapshots of BBSPIC Excellence
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-medium">
            Browse our recent educational highlights, physics/biology labs, cultural day theater acts, and athletic competitions.
          </p>
        </div>

        {/* Gallery category tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {[
            { key: "all", label: "All Photos" },
            { key: "campus", label: "Campus & Classes" },
            { key: "labs", label: "Science & AI Labs" },
            { key: "sports", label: "Sports Meet" },
            { key: "cultural", label: "Cultural Events" }
          ].map(btn => (
            <button
              key={btn.key}
              onClick={() => {
                setGalleryFilter(btn.key as any);
                setLightboxIdx(null);
              }}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                galleryFilter === btn.key
                  ? "bg-primary-900 dark:bg-primary-600 text-white shadow-md scale-102"
                  : "bg-white dark:bg-slate-800/80 border border-slate-200/50 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-700/40"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGallery.map((item, idx) => (
            <div
              key={item.id}
              onClick={() => setLightboxIdx(idx)}
              className="group relative h-64 overflow-hidden rounded-2xl border border-slate-200/50 dark:border-slate-800 shadow-md cursor-pointer hover:shadow-xl transition-all duration-300 bg-slate-100 dark:bg-slate-850"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest block mb-1">{item.category}</span>
                <h4 className="font-display font-bold text-sm text-white leading-tight">{item.title}</h4>
                <p className="text-slate-300 text-[11px] mt-1 line-clamp-2 leading-snug font-medium">{item.description}</p>
                <div className="mt-3 flex items-center space-x-1.5 text-xs text-white font-bold">
                  <Eye className="w-4 h-4 text-teal-400" />
                  <span>Expand Visual</span>
                </div>
              </div>

              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md p-2 rounded-lg opacity-100 group-hover:opacity-0 transition-opacity duration-300 text-white border border-white/10">
                <ZoomIn className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox popups */}
        {lightboxIdx !== null && filteredGallery[lightboxIdx] && (
          <div 
            className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              onClick={() => setLightboxIdx(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 cursor-pointer"
              aria-label="Close Lightbox"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="max-w-4xl w-full flex flex-col space-y-4" onClick={e => e.stopPropagation()}>
              <div className="relative h-[60vh] rounded-2xl overflow-hidden border border-white/15 bg-slate-900 shadow-2xl">
                <img
                  src={filteredGallery[lightboxIdx].imageUrl}
                  alt={filteredGallery[lightboxIdx].title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="text-white px-2 space-y-1">
                <span className="text-[10px] font-mono text-teal-400 uppercase tracking-widest block">{filteredGallery[lightboxIdx].category} • BBSPIC memories</span>
                <h3 className="font-display font-extrabold text-lg sm:text-xl">{filteredGallery[lightboxIdx].title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">{filteredGallery[lightboxIdx].description}</p>
              </div>
            </div>
          </div>
        )}

      </section>

      {/* --- CONTACT DESK, MAP POINTER & ACCORDION FAQS --- */}
      <section id="contact" className="py-24 bg-slate-100/40 dark:bg-slate-900/30 border-t border-slate-200/50 dark:border-slate-800/50 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-secondary-600 dark:text-teal-400 text-xs sm:text-sm font-bold tracking-widest uppercase bg-secondary-50 dark:bg-teal-950/40 px-3.5 py-1.5 rounded-full border border-secondary-100 dark:border-teal-900/30 inline-block">
              Support Desk
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-primary-900 dark:text-white mt-4 tracking-tight">
              Have Any Queries? Connect With Us
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-4 leading-relaxed font-medium">
              We are situated in the quiet Shivkuti sector near the Ganga river banks of Prayagraj. Send our counselors an instant message below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
            
            {/* Campus Info Cards left */}
            <div className="lg:col-span-5 space-y-6">
              <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl space-y-5">
                <h3 className="font-display font-black text-lg text-primary-900 dark:text-white uppercase tracking-tight">Campus Coordinates</h3>
                
                <div className="flex items-start space-x-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <Compass className="w-5 h-5 text-secondary-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Postal Address</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 leading-normal block mt-0.5">
                      Shivkuti (Near Ganga River Banks), Prayagraj, Uttar Pradesh, PIN 211004, India.
                    </span>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <Phone className="w-5 h-5 text-secondary-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone Hotlines</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block mt-0.5">+91 94520 63588, +91 532 2548232</span>
                  </div>
                </div>

                <div className="flex items-start space-x-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <Mail className="w-5 h-5 text-secondary-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Support Email</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 block mt-0.5">contact@bbsschools.com</span>
                  </div>
                </div>
              </div>

              {/* Map grid representation */}
              <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl h-60 overflow-hidden relative flex flex-col justify-end p-5">
                <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950 -z-10 flex items-center justify-center">
                  <div className="w-full h-full relative opacity-30">
                    <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1.5px,transparent_1.5px)] [background-size:16px_16px]" />
                    <div className="absolute top-1/2 left-1/2 w-32 h-32 border-4 border-dashed border-primary-500/20 rounded-full -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div className="absolute flex flex-col items-center">
                    <div className="bg-primary-900 text-white p-2.5 rounded-full shadow-lg animate-bounce">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <span className="font-display font-extrabold text-xs text-primary-900 dark:text-white mt-1.5">BBSPIC Shivkuti</span>
                  </div>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-200/40 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">Prayagraj, Uttar Pradesh</span>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Brij+Behari+Sahai+Public+Inter+College+Shivkuti+Prayagraj"
                    target="_blank"
                    rel="noreferrer"
                    className="bg-primary-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-primary-950 transition-colors"
                  >
                    Open Directions
                  </a>
                </div>
              </div>
            </div>

            {/* Counsel form right */}
            <div className="lg:col-span-7">
              <div className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 p-6 sm:p-8 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-xl space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-primary-900 dark:text-white">Send Direct Message to Counselors</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Submit specific child queries and our admissions wing will review.</p>
                </div>

                {msgStatus === "sent" ? (
                  <div className="bg-teal-500/10 border border-teal-500/20 p-6 rounded-2xl text-center space-y-3 animate-fade-in">
                    <div className="bg-teal-100 text-teal-600 w-10 h-10 rounded-full flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5" />
                    </div>
                    <h4 className="font-display font-bold text-base text-primary-900 dark:text-white">Message Delivered</h4>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">Thank you! Your inquiries have been registered on our communication servers. Representation will respond shortly.</p>
                    <button type="button" onClick={() => setMsgStatus("idle")} className="text-xs text-primary-700 dark:text-blue-400 font-bold hover:underline">Send another message</button>
                  </div>
                ) : (
                  <form onSubmit={handleMessageSend} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Sender Full Name *</label>
                        <input
                          type="text"
                          required
                          value={msgInput.name}
                          onChange={(e) => setMsgInput(prev => ({ ...prev, name: e.target.value }))}
                          placeholder="e.g. S. K. Pathak"
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Contact Email Address</label>
                        <input
                          type="email"
                          value={msgInput.email}
                          onChange={(e) => setMsgInput(prev => ({ ...prev, email: e.target.value }))}
                          placeholder="e.g. pathak@gmail.com"
                          className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">Core Query Details *</label>
                      <textarea
                        rows={4}
                        required
                        value={msgInput.msg}
                        onChange={(e) => setMsgInput(prev => ({ ...prev, msg: e.target.value }))}
                        placeholder="Type query or transportation requirements here..."
                        className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary-600 focus:outline-none resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={msgStatus === "sending"}
                      className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-secondary-600 to-primary-900 text-white font-bold py-3.5 rounded-xl shadow-lg cursor-pointer hover:shadow-xl transition-all"
                    >
                      {msgStatus === "sending" ? (
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Submit Query Message</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>

          </div>

          {/* Accordion FAQs */}
          <div className="border-t border-slate-200/40 dark:border-slate-800/50 pt-16">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-primary-900 dark:text-white">Frequently Asked Admissions FAQ</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">Browse swift answers detailing timetables, transportation coordinates, and syllabus designs.</p>
            </div>

            <div className="max-w-3xl mx-auto space-y-3.5">
              {faqs.map((faq, fidx) => {
                const isOpen = openFaq === fidx;
                return (
                  <div key={fidx} className="glass-panel bg-white/95 dark:bg-[#0c1221]/95 rounded-xl border border-slate-200/50 dark:border-slate-800/50 overflow-hidden shadow-sm">
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : fidx)}
                      className="w-full flex items-center justify-between p-5 text-left font-display font-extrabold text-xs sm:text-base text-primary-900 dark:text-white hover:bg-slate-100/30 dark:hover:bg-slate-800/30 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180 text-secondary-600" : ""}`} />
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800/40 bg-slate-50/10 dark:bg-slate-900/10">
                        <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm leading-relaxed mt-4 font-medium">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>

      {/* --- PROFESSIONAL FOOTER PORTAL --- */}
      <footer className="bg-slate-900 dark:bg-[#060a12] text-white pt-20 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
            
            {/* Column 1 branding */}
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="bg-primary-600 p-2.5 rounded-xl text-white">
                  <GraduationCap className="w-6.5 h-6.5" />
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-lg leading-none">BBS PUBLIC</h4>
                  <p className="text-[10px] font-bold text-teal-400 tracking-wider uppercase leading-none mt-1">INTER COLLEGE</p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm font-medium">
                Dedicated to academic perfection and character sculpture since 2004. Educating children from Kindergarten to Senior Secondary intermediate board level in Shivkuti, Prayagraj.
              </p>
              <div className="text-[10px] font-mono text-slate-500 font-bold uppercase">
                Estd. 2004 • BBS SHIKSHA SAMITI • BOARD bluePRINT
              </div>
            </div>

            {/* Column 2 links */}
            <div className="md:col-span-3 space-y-4">
              <h5 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest border-l-2 border-teal-500 pl-2">Quick Links</h5>
              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300 font-bold">
                <li><button onClick={() => handleScrollToSection("home")} className="hover:text-teal-400 transition-colors cursor-pointer">Home Portal</button></li>
                <li><button onClick={() => handleScrollToSection("about")} className="hover:text-teal-400 transition-colors cursor-pointer">About BBSPIC</button></li>
                <li><button onClick={() => handleScrollToSection("academics")} className="hover:text-teal-400 transition-colors cursor-pointer">Streams & Course</button></li>
                <li><button onClick={() => handleScrollToSection("facilities")} className="hover:text-teal-400 transition-colors cursor-pointer">Infrastructure</button></li>
                <li><button onClick={() => handleScrollToSection("admissions")} className="hover:text-teal-400 transition-colors cursor-pointer">Online Admission Open</button></li>
              </ul>
            </div>

            {/* Column 3 helpdesk */}
            <div className="md:col-span-4 space-y-4">
              <h5 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest border-l-2 border-teal-500 pl-2">Admissions Helpdesk</h5>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-medium">
                Shivkuti Campus, Prayagraj, Uttar Pradesh, PIN 211004, India.
              </p>
              <div className="space-y-1.5 text-xs sm:text-sm text-slate-300 font-semibold">
                <p>Phone: +91 94520 63588</p>
                <p>Landline: +91 532 2548232</p>
                <p>Email: contact@bbsschools.com</p>
              </div>
            </div>

          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p className="text-center sm:text-left font-medium">
              &copy; 2026 Brij Behari Sahai Public Inter College, Prayagraj. All rights reserved.
            </p>
            <div className="flex items-center space-x-1 text-[10px] text-slate-500 font-mono">
              <span>Made with dedication for our scholars</span>
              <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 shrink-0" />
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
