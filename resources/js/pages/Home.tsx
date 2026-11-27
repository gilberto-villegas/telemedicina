import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '@/lib/auth';
import {
  Stethoscope, Video, FileText, CreditCard, Shield, Clock,
  Heart, Brain, Baby, Eye, Bone, Microscope,
  CheckCircle, Star, ChevronRight, Phone, MessageCircle,
  Users, Calendar, Award, ArrowRight, Zap, Globe, ChevronLeft,
  Activity, Play, Volume2, Mic, MicOff,
  Radio, Send, ShieldCheck, Check
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { api } from '@/lib/api';

/* ---- Animated counter hook ---- */
function useCountUp(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else { setCount(start); }
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return { count, setStarted };
}

/* ---- Intersection observer hook ---- */
function useVisible() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

/* ---- Stat card (Image 5 with scale hover) ---- */
function StatCard({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const { ref, visible } = useVisible();
  const { count, setStarted } = useCountUp(value);
  useEffect(() => { if (visible) setStarted(true); }, [visible]);

  return (
    <div ref={ref} className={`text-center p-8 rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-2xl transition-all duration-300 hover:border-blue-500/40 hover:bg-slate-900/80 hover:scale-105 hover:-translate-y-1.5 hover:shadow-blue-500/20 cursor-pointer ${visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
      <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-white to-purple-300 mb-2 tracking-tight tabular-nums">{count.toLocaleString()}{suffix}</div>
      <div className="text-blue-300/80 text-xs font-bold tracking-widest uppercase">{label}</div>
    </div>
  );
}

/* ---- Specialties ---- */
const specialties = [
  { icon: Heart,       label: 'Cardiología',       name: 'Cardiologia',       color: 'bg-rose-500/10 text-rose-400 border-rose-500/20',    desc: 'Atención especializada para tu salud cardiovascular' },
  { icon: Brain,       label: 'Neurología',         name: 'Neurologia',        color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', desc: 'Diagnóstico experto del sistema nervioso' },
  { icon: Baby,        label: 'Pediatría',          name: 'Pediatria',         color: 'bg-amber-500/10 text-amber-400 border-amber-500/20',  desc: 'Cuidado integral para los más pequeños' },
  { icon: Eye,         label: 'Oftalmología',       name: 'Oftalmologia',      color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',     desc: 'Salud visual con tecnología de vanguardia' },
  { icon: Bone,        label: 'Traumatología',      name: 'Traumatologia',     color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', desc: 'Recuperación de huesos y articulaciones' },
  { icon: Microscope,  label: 'Med. General',       name: 'Medicina General',  color: 'bg-blue-500/10 text-blue-400 border-blue-500/20',   desc: 'Tu primera línea de defensa en salud' },
  { icon: Stethoscope, label: 'Medicina Interna',   name: 'Medicina Interna',  color: 'bg-sky-500/10 text-sky-400 border-sky-500/20',      desc: 'Gestión clínica integral del adulto' },
  { icon: Shield,      label: 'Dermatología',       name: 'Dermatologia',      color: 'bg-pink-500/10 text-pink-400 border-pink-500/20',  desc: 'Protección y cuidado avanzado de tu piel' },
];

/* ---- Fallback Doctors for Carousel ---- */
const defaultFeaturedDoctors = [
  { 
    id: '1', 
    first_name: 'Glennys', 
    last_name: 'Villegas', 
    specialty: 'Neonatología', 
    rating: 5, 
    avatar_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800&q=80&auto=format&fit=crop' 
  },
  { 
    id: '2', 
    first_name: 'Carlos', 
    last_name: 'Pérez', 
    specialty: 'Cardiología', 
    rating: 5, 
    avatar_url: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&q=80&auto=format&fit=crop' 
  },
  { 
    id: '3', 
    first_name: 'Mariana', 
    last_name: 'Silva', 
    specialty: 'Pediatría', 
    rating: 5, 
    avatar_url: 'https://images.unsplash.com/photo-1594824813585-6112d4d98d28?w=800&q=80&auto=format&fit=crop' 
  },
  { 
    id: '4', 
    first_name: 'Alejandro', 
    last_name: 'Rivas', 
    specialty: 'Medicina General', 
    rating: 4.9, 
    avatar_url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800&q=80&auto=format&fit=crop' 
  },
  { 
    id: '5', 
    first_name: 'Elena', 
    last_name: 'Morales', 
    specialty: 'Dermatología', 
    rating: 5, 
    avatar_url: 'https://images.unsplash.com/photo-1559839878-57d6928b9d8a?w=800&q=80&auto=format&fit=crop' 
  },
  { 
    id: '6', 
    first_name: 'Roberto', 
    last_name: 'Mendoza', 
    specialty: 'Neurología', 
    rating: 4.8, 
    avatar_url: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=800&q=80&auto=format&fit=crop' 
  },
];

/* ---- Hero Carousel Slides ---- */
const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=1200&auto=format&fit=crop',
    doctor: 'Dra. Glennys Villegas',
    specialty: 'Neonatología & Pediatría',
    tag: 'Consulta en Vivo',
  },
  {
    image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1200&auto=format&fit=crop',
    doctor: 'Dr. Carlos Pérez',
    specialty: 'Cardiología Especializada',
    tag: 'Diagnósticos HD',
  },
  {
    image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=1200&auto=format&fit=crop',
    doctor: 'Dra. Mariana Silva',
    specialty: 'Medicina Interna',
    tag: 'Historial Digital',
  },
  {
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?q=80&w=1200&auto=format&fit=crop',
    doctor: 'Dr. Alejandro Rivas',
    specialty: 'Medicina General Familiar',
    tag: 'Disponible 24/7',
  },
];

/* ---- Marquee Doctors ---- */
const marqueeDoctors = [
  { name: 'Dr. Roberto Mendoza', spec: 'Neurología', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dra. Glennys Villegas', spec: 'Neonatología', img: 'https://images.unsplash.com/photo-1594824813580-ff6ff607f2fa?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dr. Carlos Pérez', spec: 'Cardiología', img: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dra. Mariana Silva', spec: 'Pediatría', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dr. Alejandro Rivas', spec: 'Med. General', img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dra. Elena Morales', spec: 'Dermatología', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dr. Gustavo Blanco', spec: 'Traumatología', img: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?q=80&w=200&auto=format&fit=crop' },
  { name: 'Dra. Sofia Navarro', spec: 'Oftalmología', img: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?q=80&w=200&auto=format&fit=crop' },
];

/* ---- Live Activity Feed Notifications ---- */
const liveActivities = [
  { text: 'Dra. Glennys Villegas emitió récipe con firma electrónica', time: 'Hace 2 min', city: 'Caracas', icon: ShieldCheck, color: 'text-emerald-400' },
  { text: 'Triaje médico completado con 99% de precisión clínica', time: 'Hace 3 min', city: 'Zulia', icon: Activity, color: 'text-purple-400' },
  { text: 'Dr. Carlos Pérez inició videoconsulta de Cardiología HD', time: 'En vivo', city: 'Valencia', icon: Radio, color: 'text-cyan-400' },
  { text: 'Nuevo paciente agendó consulta pediátrica con éxito', time: 'Hace 5 min', city: 'Barquisimeto', icon: Calendar, color: 'text-amber-400' },
  { text: 'Pago Móvil verificado y confirmado al instante', time: 'Hace 7 min', city: 'San Cristóbal', icon: CheckCircle, color: 'text-emerald-400' },
];

/* ---- Symptom Quick Presets ---- */
const symptomPresets = [
  { id: 'head', label: 'Cefalea y visión borrosa', query: 'Dolor de cabeza punzante recurrente con sensibilidad a la luz y visión borrosa' },
  { id: 'child', label: 'Fiebre alta en infante', query: 'Fiebre de 38.5 en infante con tos constante y decaimiento general' },
  { id: 'heart', label: 'Dolor opresivo en el pecho', query: 'Sensación de opresión en el pecho al caminar con fatiga y palpitaciones' },
  { id: 'skin', label: 'Erupción cutánea y picazón', query: 'Manchas rojas en brazos y torso con picazón intensa de aparición reciente' },
  { id: 'general', label: 'Malestar general y garganta', query: 'Dolor severo de garganta con dificultad para tragar y escalofríos' },
];

/* ---- Mock Clinical Triage Knowledge ---- */
const mockAiDiagnoses: Record<string, any> = {
  head: {
    specialty: 'Neurología Clínica',
    urgency: 'Prioridad Moderada',
    urgencyBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    confidence: '98.4%',
    analysis: 'Patrón clínico compatible con cefalea migrañosa vascular o tensional severa. Se aconseja descartar hipertensión y pautar profilaxis neurológica.',
    doctor: 'Dr. Roberto Mendoza',
    timeEst: '< 15 min'
  },
  child: {
    specialty: 'Pediatría & Neonatología',
    urgency: 'Prioridad Alta',
    urgencyBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    confidence: '99.1%',
    analysis: 'Síntomas característicos de infección respiratoria pediátrica. Monitoreo térmico constante y valoración urgente con especialista.',
    doctor: 'Dra. Glennys Villegas',
    timeEst: '< 10 min'
  },
  heart: {
    specialty: 'Cardiología Especializada',
    urgency: 'Atención Inmediata',
    urgencyBg: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    confidence: '97.8%',
    analysis: 'Signos de alerta cardiovascular precordial. Sugiere evaluación inmediata con electrocardiograma y seguimiento hemodinámico.',
    doctor: 'Dr. Carlos Pérez',
    timeEst: 'En curso'
  },
  skin: {
    specialty: 'Dermatología Médica',
    urgency: 'Prioridad Normal',
    urgencyBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    confidence: '96.5%',
    analysis: 'Dermatitis atópica o reacción urticariforme de contacto. Requiere inspección visual HD y receta médica con antihistamínico.',
    doctor: 'Dra. Elena Morales',
    timeEst: '< 25 min'
  },
  general: {
    specialty: 'Medicina General',
    urgency: 'Prioridad Normal',
    urgencyBg: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    confidence: '98.9%',
    analysis: 'Faringoamigdalitis de origen viral/bacteriano. El médico de guardia evaluará emisión de récipe con tratamiento antibiótico o antiinflamatorio.',
    doctor: 'Dr. Alejandro Rivas',
    timeEst: '< 10 min'
  }
};

/* ---- Steps (Image 2) ---- */
const steps = [
  { num: '01', icon: Users,       title: 'Crea tu cuenta',         desc: 'Regístrate en minutos. Proceso 100% digital, seguro y encriptado.' },
  { num: '02', icon: Stethoscope, title: 'Triaje Médico',          desc: 'Nuestro sistema clínico evalúa tus síntomas y te orienta hacia el especialista adecuado.' },
  { num: '03', icon: Video,       title: 'Consulta en Video HD',   desc: 'Conéctate sin esperas desde tu celular, tablet o PC con audio y video cristalino.' },
  { num: '04', icon: FileText,  title: 'Récipe Digital con QR',  desc: 'Recibe al instante tu receta médica legalmente firmada y descargable.' },
];

/* ---- Testimonials (Image 1) ---- */
const testimonials = [
  { name: 'María González',      role: 'Paciente en Caracas',      text: 'Increíble plataforma. Hice el triaje médico en la web, me sugirió al cardiólogo y a los 10 minutos ya estaba en consulta con el Dr. Pérez. Todo desde mi sala.', stars: 5 },
  { name: 'Dr. Carlos Pérez',    role: 'Médico Cardiólogo',        text: 'La calidad del video y las herramientas de transcripción y ficha digital nos ahorran un 40% del tiempo de redacción. La mejor plataforma médica en Venezuela.', stars: 5 },
  { name: 'Ana Ramírez',         role: 'Paciente en Maracaibo',    text: 'Mis hijos pudieron ver a la pediatra un domingo por la noche sin tener que correr a una clínica. Rápido, cómodo y muy profesional.', stars: 5 },
];

/* ============================
   MAIN HOME COMPONENT
   ============================ */
export default function Home() {
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();
  const heroRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const aiSectionRef = useRef<HTMLDivElement>(null);
  const videoSectionRef = useRef<HTMLDivElement>(null);

  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [specialtyDoctors, setSpecialtyDoctors] = useState<any[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [carouselDoctors, setCarouselDoctors] = useState<any[]>(defaultFeaturedDoctors);
  const [heroSlide, setHeroSlide] = useState(0);

  // Live Activity Feed state
  const [liveActivityIdx, setLiveActivityIdx] = useState(0);

  // AI Symptom Checker Interactive state
  const [aiPrompt, setAiPrompt] = useState('Dolor de cabeza punzante recurrente con sensibilidad a la luz y visión borrosa');
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiResult, setAiResult] = useState<any>(mockAiDiagnoses.head);

  // Live Video Simulation interactive state
  const [micMuted, setMicMuted] = useState(false);
  const [camActive, setCamActive] = useState(true);
  const [aiTranscriptionText, setAiTranscriptionText] = useState('Dra. Glennys: "Hola María, he revisado tus síntomas previos. Cuéntame con exactitud cuándo inició el dolor..."');

  // Cycle hero slides
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Cycle live activity notifications
  useEffect(() => {
    const activityTimer = setInterval(() => {
      setLiveActivityIdx((prev) => (prev + 1) % liveActivities.length);
    }, 3800);
    return () => clearInterval(activityTimer);
  }, []);

  // Interactive AI analysis handler
  const handleRunAiTriage = (queryText: string) => {
    setAiPrompt(queryText);
    setIsAnalyzingAi(true);
    setAiResult(null);

    setTimeout(() => {
      const lower = queryText.toLowerCase();
      let matched = mockAiDiagnoses.general;
      if (lower.includes('cabeza') || lower.includes('migraña') || lower.includes('visión') || lower.includes('cefalea')) {
        matched = mockAiDiagnoses.head;
      } else if (lower.includes('niño') || lower.includes('infante') || lower.includes('pediatr') || lower.includes('bebé')) {
        matched = mockAiDiagnoses.child;
      } else if (lower.includes('pecho') || lower.includes('corazón') || lower.includes('palpit') || lower.includes('cardio')) {
        matched = mockAiDiagnoses.heart;
      } else if (lower.includes('piel') || lower.includes('mancha') || lower.includes('picazón') || lower.includes('erupción')) {
        matched = mockAiDiagnoses.skin;
      }
      setAiResult(matched);
      setIsAnalyzingAi(false);
    }, 1200);
  };

  const openSpecialtyModal = async (specialtyName: string) => {
    setSelectedSpecialty(specialtyName);
    setIsModalOpen(true);
    setLoadingDoctors(true);
    try {
      const res = await api.get(`/public/doctors?specialty=${encodeURIComponent(specialtyName)}&per_page=50`);
      setSpecialtyDoctors(res.data.data || []);
    } catch (e) {
      console.error(e);
      setSpecialtyDoctors([]);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const offset = direction === 'left' ? -320 : 320;
      carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      const user = authService.getUser();
      if (user) navigate(`/dashboard/${user.type}`);
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get('/public/doctors?per_page=12');
        if (res.data?.data && res.data.data.length > 0) {
          setCarouselDoctors(res.data.data);
        }
      } catch (e) {
        // Fallback already initialized
      }
    };
    fetchDoctors();
  }, []);

  const currentActivity = liveActivities[liveActivityIdx];
  const ActivityIcon = currentActivity.icon;

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 overflow-x-hidden font-sans relative selection:bg-purple-600 selection:text-white">

      {/* ─── AMBIENT GLOW ORBS ─── */}
      <div className="fixed top-20 -left-48 w-96 h-96 bg-blue-600/15 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed top-1/2 -right-48 w-96 h-96 bg-purple-600/15 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="fixed bottom-20 left-1/3 w-96 h-96 bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* ─── STICKY HEADER ─── */}
      <Navbar transparent={true} />

      {/* ─── FLOATING LIVE ACTIVITY TOAST (BOTTOM LEFT) ─── */}
      <div className="fixed bottom-6 left-4 sm:left-6 z-40 max-w-sm pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/15 shadow-2xl text-xs text-slate-200 transition-all duration-500 hover:scale-105">
          <div className="relative flex shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
            <div className="h-8 w-8 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center">
              <ActivityIcon className={`h-4 w-4 ${currentActivity.color}`} />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-white leading-tight truncate">{currentActivity.text}</p>
            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
              <span className="font-bold text-blue-300 uppercase tracking-wider">{currentActivity.city}</span>
              <span>•</span>
              <span>{currentActivity.time}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── FULL-SCREEN HERO BACKGROUND CAROUSEL ─── */}
      <section ref={heroRef} className="relative w-full h-screen min-h-[700px] flex items-center overflow-hidden z-10">
        {/* Full-bleed Carousel Slides */}
        <div className="absolute inset-0 w-full h-full z-0">
          {heroSlides.map((slide, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out ${
                idx === heroSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.doctor}
                className="w-full h-full object-cover object-center"
              />
            </div>
          ))}

          {/* Gradients de alto impacto cinemático */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070b14] via-[#070b14]/85 md:via-[#070b14]/75 to-purple-950/50 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-[#070b14]/70 z-10" />
        </div>

        {/* Foreground Content */}
        <div className="container mx-auto px-4 sm:px-6 relative z-20 pt-24 pb-12 flex flex-col justify-between h-full">
          <div className="my-auto max-w-3xl">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-wider mb-6 border border-white/20 backdrop-blur-xl shadow-lg">
              <ShieldCheck className="h-4 w-4 text-purple-400" />
              <span>Plataforma Médica Digital Certificada</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-blue-300 font-semibold normal-case">Venezuela 2026</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight drop-shadow-2xl mb-6">
              Medicina de <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400">
                Alta Precisión
              </span> <br />
              al alcance de todos
            </h1>

            {/* Description */}
            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed max-w-xl font-normal drop-shadow-sm mb-8">
              Videoconsultas HD inmediatas, recetas electrónicas con código QR y triaje clínico orientado por especialistas certificados.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Link to="/auth/register?type=patient">
                <button className="group flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-extrabold text-lg shadow-xl shadow-blue-600/30 hover:scale-105 transition-all duration-300 w-full sm:w-auto border border-white/20">
                  <Stethoscope className="h-5 w-5 text-white" />
                  Iniciar Consulta Ahora
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <button
                onClick={() => aiSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-bold text-lg border border-white/20 backdrop-blur-xl shadow-lg transition-all duration-300 hover:scale-105 w-full sm:w-auto cursor-pointer"
              >
                <Activity className="h-5 w-5 text-purple-400" />
                Orientación Médica en Línea
              </button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-6 pt-6 border-t border-white/10 text-slate-300 text-sm font-semibold">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                100% Encriptado AES-256
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-purple-400" />
                Médicos Certificados MPPS
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-400" />
                Atención Nacional 24/7
              </div>
            </div>
          </div>

          {/* Bottom Live Doctor Card */}
          <div className="hidden lg:flex items-end justify-between w-full pt-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/15 text-white text-xs font-semibold shadow-xl">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span>18 Especialistas en Guardia Online</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/15 shadow-2xl text-white max-w-sm">
              <div className="flex items-center justify-between mb-1 gap-4">
                <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">{heroSlides[heroSlide].tag}</span>
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <h4 className="text-base font-bold text-white leading-snug">{heroSlides[heroSlide].doctor}</h4>
              <p className="text-xs text-purple-300 font-medium">{heroSlides[heroSlide].specialty}</p>
            </div>
          </div>
        </div>

        {/* Carousel Arrow Controls */}
        <button
          onClick={() => setHeroSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          aria-label="Anterior foto"
          className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-2xl bg-black/50 hover:bg-black/80 text-white backdrop-blur-xl border border-white/20 flex items-center justify-center transition-all shadow-xl hover:scale-105"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={() => setHeroSlide((prev) => (prev + 1) % heroSlides.length)}
          aria-label="Siguiente foto"
          className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-2xl bg-black/50 hover:bg-black/80 text-white backdrop-blur-xl border border-white/20 flex items-center justify-center transition-all shadow-xl hover:scale-105"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Carousel Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2.5">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroSlide(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === heroSlide ? 'w-8 bg-gradient-to-r from-blue-400 to-purple-400 shadow-md shadow-blue-500/50' : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ─── INFINITE MARQUEE STRIP ─── */}
      <div className="w-full bg-gradient-to-r from-slate-950 via-blue-950/80 to-purple-950/80 border-y border-white/10 py-4 overflow-hidden relative z-10 shadow-2xl">
        <div className="animate-marquee gap-6 items-center flex">
          {[...marqueeDoctors, ...marqueeDoctors].map((doc, idx) => (
            <div key={idx} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 shrink-0 shadow-md hover:bg-white/10 hover:border-blue-400/50 transition-all">
              <div className="relative">
                <img src={doc.img} alt={doc.name} className="w-10 h-10 rounded-full object-cover border border-white/30" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-900" />
              </div>
              <div>
                <p className="text-xs font-bold text-white leading-tight">{doc.name}</p>
                <p className="text-[10px] font-semibold text-purple-300 uppercase tracking-wider">{doc.spec}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── STATS SECTION ─── */}
      <section className="py-20 relative z-10 bg-gradient-to-b from-[#070b14] via-slate-950 to-[#070b14] border-b border-white/5">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard value={12000}  label="Pacientes Atendidos"     suffix="+" />
            <StatCard value={350}    label="Médicos Certificados"    suffix="+" />
            <StatCard value={98}     label="% Satisfacción Médica"  suffix="%" />
            <StatCard value={24}     label="Horas de Atención"      suffix="/7" />
          </div>
        </div>
      </section>

      {/* ─── SECCIÓN CLÍNICA: TRIAJE Y EVALUACIÓN DE SÍNTOMAS ─── */}
      <section ref={aiSectionRef} className="py-28 relative z-10 overflow-hidden bg-gradient-to-b from-slate-950 via-[#0d1326] to-[#070b14] border-b border-white/10">
        {/* Glows de ambientación */}
        <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[160px] pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
              <Activity className="h-4 w-4 text-purple-400" />
              Orientación y Triaje Clínico Digital
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
              Triaje y Evaluación con <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-400">
                VilSalud Clínico
              </span>
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mt-4 leading-relaxed font-normal">
              Describe tus molestias o selecciona un caso frecuente. Nuestro sistema de evaluación clínica analiza correlaciones y te orienta hacia el especialista y prioridad médica adecuada.
            </p>
          </div>

          {/* Interactive Clinical Terminal / Symptom Box */}
          <div className="max-w-4xl mx-auto rounded-3xl bg-slate-900/90 border border-white/15 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-purple-950/40 relative">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs text-slate-400 font-mono ml-2">vilsalud-clinical-triage.system</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Sistema de Evaluación Activo
              </div>
            </div>

            {/* Quick Symptom Chips */}
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Casos frecuentes (Haz clic para probar):</p>
            <div className="flex flex-wrap gap-2 mb-6">
              {symptomPresets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleRunAiTriage(preset.query)}
                  className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-purple-600/20 text-slate-300 hover:text-white border border-white/10 hover:border-purple-400/50 text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Activity className="h-3.5 w-3.5 text-purple-400" />
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Input Search Form */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRunAiTriage(aiPrompt)}
                  placeholder="Describe tus síntomas (ej. dolor torácico, mareos, erupción en la piel)..."
                  className="w-full bg-slate-950/80 border border-white/20 rounded-2xl px-5 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
                />
              </div>
              <button
                onClick={() => handleRunAiTriage(aiPrompt)}
                disabled={isAnalyzingAi}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all hover:scale-105 shrink-0 cursor-pointer disabled:opacity-50"
              >
                {isAnalyzingAi ? (
                  <>
                    <Activity className="h-4 w-4 animate-spin" />
                    <span>Evaluando síntomas...</span>
                  </>
                ) : (
                  <>
                    <Stethoscope className="h-4 w-4 text-cyan-300" />
                    <span>Evaluar Síntomas</span>
                  </>
                )}
              </button>
            </div>

            {/* Clinical Result Card */}
            {isAnalyzingAi ? (
              <div className="p-8 rounded-2xl bg-slate-950/60 border border-purple-500/30 flex flex-col items-center justify-center text-center animate-pulse">
                <div className="h-12 w-12 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center mb-4">
                  <Activity className="h-6 w-6 text-purple-400 animate-spin" />
                </div>
                <h4 className="text-base font-bold text-white mb-1">Consultando Base de Conocimiento Clínico</h4>
                <p className="text-xs text-slate-400">Verificando algoritmos de urgencia y correlación sintomática...</p>
              </div>
            ) : aiResult ? (
              <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-950/40 via-slate-950 to-blue-950/40 border border-purple-500/30 shadow-xl animate-fade-in-up">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-white/10">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Especialidad Recomendada:</span>
                    <h3 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-cyan-300">
                      {aiResult.specialty}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${aiResult.urgencyBg}`}>
                      {aiResult.urgency}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-cyan-300 border border-cyan-400/30">
                      Precisión: {aiResult.confidence}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  {aiResult.analysis}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-400/30 flex items-center justify-center">
                      <Stethoscope className="h-5 w-5 text-purple-300" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium">Especialista en guardia sugerido:</p>
                      <p className="text-sm font-bold text-white">{aiResult.doctor} <span className="text-emerald-400 text-xs font-normal">({aiResult.timeEst})</span></p>
                    </div>
                  </div>
                  <Link to="/auth/login" className="w-full sm:w-auto">
                    <button className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:scale-105 cursor-pointer">
                      Agendar Consulta Inmediata
                    </button>
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          {/* 3 Clinical Pillars */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <div className="p-8 rounded-3xl bg-slate-900/60 border border-white/10 backdrop-blur-xl hover:border-purple-500/40 transition-all duration-300 hover:bg-slate-900/80 hover:scale-105 hover:-translate-y-1.5 cursor-pointer group shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Stethoscope className="h-6 w-6 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Triaje Médico 24/7</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Protocolos validados de atención primaria que priorizan citas según la severidad de los síntomas.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-slate-900/60 border border-white/10 backdrop-blur-xl hover:border-blue-500/40 transition-all duration-300 hover:bg-slate-900/80 hover:scale-105 hover:-translate-y-1.5 cursor-pointer group shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Historias Clínicas Digitales</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Estructuración inmediata y segura de la consulta en historias clínicas HL7 estandarizadas y descargables.
              </p>
            </div>
            <div className="p-8 rounded-3xl bg-slate-900/60 border border-white/10 backdrop-blur-xl hover:border-cyan-500/40 transition-all duration-300 hover:bg-slate-900/80 hover:scale-105 hover:-translate-y-1.5 cursor-pointer group shadow-xl">
              <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="h-6 w-6 text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Farmacovigilancia y Seguridad</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Verificación clínica en tiempo real de contraindicaciones y posología al momento de emitir tu récipe digital.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SIMULADOR INTERACTIVO DE VIDEOCONSULTA EN VIVO (VIDEO & TELEMEDICINA) ─── */}
      <section ref={videoSectionRef} className="py-28 relative z-10 bg-[#070b14] overflow-hidden border-b border-white/10">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-cyan-400 font-bold text-xs uppercase tracking-widest bg-cyan-500/10 border border-cyan-500/30 px-4 py-1.5 rounded-full shadow-2xs">
              Simulador de Consulta en Directo
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mt-4 tracking-tight">
              Vive la Experiencia de la <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-300 to-indigo-400">
                Consulta en Video HD
              </span>
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mt-4 leading-relaxed font-normal">
              Conexión bidireccional de baja latencia con monitoreo biométrico y soporte clínico en vivo durante la llamada.
            </p>
          </div>

          {/* Video Mockup Console */}
          <div className="max-w-5xl mx-auto rounded-3xl bg-slate-950 border border-white/20 shadow-2xl overflow-hidden relative">
            {/* Top Bar Video Window */}
            <div className="px-6 py-4 bg-slate-900/90 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-white tracking-wide">SALA VIRTUAL VILSALUD #4928</span>
                <span className="hidden sm:inline-block text-[11px] text-cyan-300 bg-cyan-500/20 border border-cyan-500/30 px-2 py-0.5 rounded-md">
                  1080p 60fps · Cifrado E2E
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="hidden sm:inline">Duración: 14:32</span>
                <div className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
            </div>

            {/* Video Main Stage */}
            <div className="relative h-[420px] sm:h-[520px] w-full bg-slate-900 overflow-hidden">
              {/* Doctor Video Feed Simulation */}
              <img
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1200&q=80&auto=format&fit=crop"
                alt="Videoconsulta Dra. Glennys Villegas"
                className="w-full h-full object-cover object-center filter brightness-95"
              />

              {/* HUD Overlay - Doctor Tag */}
              <div className="absolute top-6 left-6 z-20 flex items-center gap-3 p-3 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/20 text-white shadow-xl">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/40 shrink-0">
                  <img src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=200&q=80" alt="Doctor" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-sm font-bold leading-tight">Dra. Glennys Villegas</h4>
                  <p className="text-[11px] text-purple-300">Pediatría & Neonatología Certificada</p>
                </div>
              </div>

              {/* HUD Overlay - Live Biometric Heartbeat / ECG Waveform */}
              <div className="absolute top-6 right-6 z-20 hidden sm:flex flex-col gap-2 p-3.5 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/20 text-white shadow-xl max-w-xs">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <div className="flex items-center gap-1.5 text-rose-400">
                    <Heart className="h-4 w-4 fill-rose-500 animate-pulse" />
                    <span>74 BPM</span>
                  </div>
                  <span className="text-emerald-400 text-[10px] uppercase tracking-wider">Ritmo Normal</span>
                </div>
                {/* SVG ECG Line */}
                <div className="w-44 h-8 overflow-hidden">
                  <svg className="w-full h-full stroke-emerald-400 fill-none" viewBox="0 0 180 32">
                    <path
                      d="M0,16 L30,16 L35,8 L40,24 L45,4 L50,28 L55,16 L90,16 L95,8 L100,24 L105,4 L110,28 L115,16 L180,16"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/10">
                  <span>SpO2: 98%</span>
                  <span>Temp: 36.6°C</span>
                  <span>PA: 120/80</span>
                </div>
              </div>

              {/* Patient Self-View (Small Window in corner) */}
              <div className="absolute bottom-24 right-6 z-20 w-32 sm:w-44 h-24 sm:h-32 rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl bg-slate-950">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80&auto=format&fit=crop"
                  alt="Paciente"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[9px] font-semibold text-white">
                  Tú (Paciente)
                </div>
              </div>

              {/* Live Clinical Transcription Ticker at Bottom of Video */}
              <div className="absolute bottom-24 left-6 right-40 sm:right-56 z-20 p-3 rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-white/20 text-xs text-white shadow-xl flex items-start gap-2.5">
                <Activity className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5 animate-pulse" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">Asistente Clínico en Vivo</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-slate-200 line-clamp-2 italic">{aiTranscriptionText}</p>
                </div>
              </div>

              {/* Video Bottom Control Bar */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 p-2.5 rounded-2xl bg-slate-900/90 backdrop-blur-2xl border border-white/20 shadow-2xl">
                <button
                  onClick={() => setMicMuted(!micMuted)}
                  className={`p-3 rounded-xl transition-all cursor-pointer ${
                    micMuted ? 'bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                  title={micMuted ? 'Micrófono Silenciado' : 'Micrófono Activo'}
                >
                  {micMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>
                <button
                  onClick={() => setCamActive(!camActive)}
                  className={`p-3 rounded-xl transition-all cursor-pointer ${
                    !camActive ? 'bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                  title={camActive ? 'Cámara Activa' : 'Cámara Apagada'}
                >
                  <Video className="h-5 w-5" />
                </button>
                <Link to="/auth/register?type=patient">
                  <button className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all hover:scale-105 cursor-pointer">
                    <Play className="h-4 w-4 fill-white" />
                    <span>Entrar a Mi Consulta</span>
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CARRUSEL DE MÉDICOS DESTACADOS (DARK GLASSMORPHISM) ─── */}
      <section className="py-28 relative z-10 bg-gradient-to-b from-[#070b14] via-slate-950 to-[#070b14] border-b border-white/10">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-purple-400 font-bold text-xs uppercase tracking-widest bg-purple-500/10 border border-purple-500/20 px-3.5 py-1 rounded-full">
                Profesionales Certificados
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mt-3 tracking-tight">
                Nuestros <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Médicos Destacados</span>
              </h2>
              <p className="text-slate-400 mt-3 text-base sm:text-lg max-w-xl font-normal">
                Especialistas verificados con consultorio digital listos para atenderte por videoconsulta de inmediato.
              </p>
            </div>
            <div className="flex items-center gap-3 self-end md:self-auto">
              <button
                onClick={() => scrollCarousel('left')}
                aria-label="Anterior"
                className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/20 text-slate-300 hover:text-white hover:border-purple-500 flex items-center justify-center shadow-lg transition-all cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scrollCarousel('right')}
                aria-label="Siguiente"
                className="w-11 h-11 rounded-2xl bg-slate-900 border border-white/20 text-slate-300 hover:text-white hover:border-purple-500 flex items-center justify-center shadow-lg transition-all cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Horizontal scroll native snap-x carousel */}
          <div
            ref={carouselRef}
            className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-6 pt-2 scroll-smooth -mx-4 px-4 sm:-mx-6 sm:px-6 no-scrollbar"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {carouselDoctors.map((doc) => (
              <div
                key={doc.id}
                className="snap-start shrink-0 w-[280px] sm:w-[320px] bg-slate-900/80 rounded-3xl p-6 border border-white/10 shadow-xl hover:border-purple-500/50 hover:bg-slate-900 hover:scale-105 hover:-translate-y-1.5 transition-all duration-300 flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-28 h-28 rounded-2xl bg-slate-800 overflow-hidden mb-4 shadow-md border-2 border-white/20 group-hover:border-purple-400 transition-all flex items-center justify-center shrink-0">
                  {doc.avatar_url ? (
                    <img src={doc.avatar_url} alt={`Dr. ${doc.last_name}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <Stethoscope className="h-10 w-10 text-blue-400" />
                  )}
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-bold uppercase tracking-wider mb-2">
                  {doc.specialty || 'Especialista'}
                </span>
                <h3 className="text-lg font-bold text-white truncate w-full">
                  Dr. {doc.first_name} {doc.last_name}
                </h3>
                <div className="flex items-center gap-1 mt-2 mb-6 text-amber-400">
                  {[1, 2, 3, 4, 5].map((j) => (
                    <Star
                      key={j}
                      className={`h-4 w-4 ${j <= Math.round(doc.rating || 5) ? 'fill-current' : 'text-slate-700 fill-slate-700'}`}
                    />
                  ))}
                  <span className="text-xs font-bold text-slate-400 ml-1.5">{doc.rating ? Number(doc.rating).toFixed(1) : '5.0'}</span>
                </div>
                <Link to="/auth/login" className="w-full mt-auto">
                  <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg transition-all cursor-pointer">
                    Agendar Cita
                  </button>
                </Link>
              </div>
            ))}
          </div>

          {/* Quick Specialties Browser */}
          <div className="mt-20 pt-16 border-t border-white/10">
            <div className="text-center mb-12">
              <span className="text-cyan-400 font-bold text-sm uppercase tracking-[0.25em] bg-cyan-500/10 border border-cyan-500/30 px-3.5 py-1 rounded-full">
                Especialidades
              </span>
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mt-3 tracking-tight">
                Explora por área médica
              </h3>
              <p className="text-slate-400 mt-3 text-base sm:text-lg max-w-xl mx-auto font-normal">
                Selecciona una especialidad para ver los médicos disponibles y agendar tu videoconsulta.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {specialties.map(({ icon: Icon, label, name, color, desc }) => (
                <div
                  key={label}
                  onClick={() => openSpecialtyModal(name)}
                  className="bg-slate-900/60 rounded-3xl p-7 border border-white/10 hover:border-purple-500/50 hover:bg-slate-900 hover:scale-105 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col justify-between group shadow-xl"
                >
                  <div className="flex items-start gap-5">
                    <div className={`w-14 h-14 rounded-2xl ${color} border flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-xs`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors leading-snug">
                        {label}
                      </h4>
                      <p className="text-xs text-slate-400 leading-relaxed mt-1 font-normal line-clamp-2">
                        {desc}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-blue-400 font-bold text-xs uppercase tracking-wider">
                    <span>Ver especialistas</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS (4 PASOS) ─── */}
      <section className="py-28 relative z-10 bg-gradient-to-b from-slate-950 via-[#0d1326] to-[#070b14] border-b border-white/10">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-purple-400 font-bold text-xs uppercase tracking-widest bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full">
              Proceso Simple
            </span>
            <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 tracking-tight">
              Consulta en <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">4 pasos</span>
            </h2>
            <p className="text-slate-400 mt-3 text-base sm:text-lg max-w-xl mx-auto font-normal">
              Desde el triaje inteligente hasta recibir tu récipe digital en menos de 10 minutos.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <div className="hidden lg:block absolute top-16 left-[15%] right-[15%] h-px bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 z-0 opacity-40" />
            {steps.map(({ num, icon: Icon, title, desc }, i) => {
              const { ref, visible } = useVisible();
              return (
                <div
                  key={num}
                  ref={ref}
                  className={`relative z-10 text-center group ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} transition-all duration-700`}
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  <div className="bg-slate-900/80 rounded-3xl p-8 border border-white/10 shadow-xl hover:border-purple-500/40 hover:bg-slate-900 hover:scale-105 hover:-translate-y-1.5 transition-all duration-300 h-full flex flex-col items-center cursor-pointer">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-600/30 mb-6 group-hover:scale-110 transition-transform relative">
                      <Icon className="h-7 w-7 text-white" />
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-slate-950 border border-white/30 shadow-md flex items-center justify-center text-[10px] font-black text-purple-300">
                        {num}
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-normal">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIOS (DARK LUXURY) ─── */}
      <section className="py-28 relative z-10 bg-[#070b14] border-b border-white/10">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <span className="text-purple-400 font-bold text-xs uppercase tracking-widest bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-full">
                Testimonios Reales
              </span>
              <h2 className="text-4xl lg:text-5xl font-black text-white mt-3 tracking-tight">
                Confianza que cruza <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">fronteras</span>
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <img key={i} src={`https://i.pravatar.cc/100?img=${i + 40}`} className="w-10 h-10 rounded-full border-2 border-slate-900 shadow-md" alt="User" />
                ))}
              </div>
              <div className="ml-2">
                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs font-bold text-slate-300 mt-0.5">4.9/5 Satisfacción Promedio</p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {testimonials.map(({ name, role, text }, i) => {
              const { ref, visible } = useVisible();
              return (
                <div
                  key={name}
                  ref={ref}
                  className={`bg-slate-900/70 rounded-3xl p-8 border border-white/10 shadow-xl hover:border-purple-500/40 hover:bg-slate-900 hover:scale-105 hover:-translate-y-1.5 transition-all duration-300 relative flex flex-col justify-between cursor-pointer ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
                  style={{ transitionDelay: `${i * 120}ms` }}
                >
                  <p className="text-sm text-slate-300 leading-relaxed mb-6 font-normal">"{text}"</p>
                  <div className="flex items-center gap-3.5 pt-4 border-t border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
                      {name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-white leading-none">{name}</p>
                      <p className="text-xs text-purple-400 font-semibold uppercase tracking-wider mt-1">{role}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CTA FINAL (ELECTRIC DARK GLOW) ─── */}
      <section className="py-28 bg-gradient-to-br from-[#060a12] via-blue-950/60 to-purple-950/70 text-white relative shadow-2xl overflow-hidden border-t border-white/10">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/25 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-600/25 rounded-full blur-[140px] pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xl text-cyan-300 text-xs font-bold uppercase tracking-widest border border-white/20 mb-6 shadow-lg">
              Salud Digital Sin Fronteras
            </span>
            <h2 className="text-4xl lg:text-6xl font-black mb-6 tracking-tight leading-tight">
              El Futuro de la Salud <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-indigo-200 to-purple-300">
                Está en tus Manos
              </span>
            </h2>
            <p className="text-slate-300 text-lg sm:text-xl mb-10 font-normal leading-relaxed">
              Únete a la red médica digital más avanzada de Venezuela. <br />
              Atención premium, sin traslados y desde la comodidad de tu hogar.
            </p>
            <div className="flex justify-center">
              <Link to="/auth/register?type=patient">
                <button className="flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-lg rounded-2xl transition-all duration-300 shadow-2xl hover:scale-105 cursor-pointer border border-white/20">
                  Empezar Consulta Gratis
                  <ArrowRight className="h-5 w-5 text-white" />
                </button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 pt-8 border-t border-white/10">
              {[
                { icon: ShieldCheck, text: 'Seguridad Médica MPPS' },
                { icon: Star, text: 'Calidad Clínica 5 Estrellas' },
                { icon: Globe, text: 'Cobertura en Toda Venezuela' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-slate-300 font-semibold text-xs uppercase tracking-wider">
                  <Icon className="h-4 w-4 text-purple-400" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-white/10 relative z-10">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 shadow-md bg-white">
                <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-white text-xl tracking-tight">Vil<span className="text-purple-400">Salud</span></span>
            </div>
            <p className="text-sm text-slate-500">© {new Date().getFullYear()} VilSalud. Salud Digital en Venezuela.</p>
            <div className="flex gap-6 text-sm font-medium">
              <Link to="/privacy" className="hover:text-white transition-colors">Privacidad</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Términos</Link>
              <Link to="/contact" className="hover:text-white transition-colors">Contacto</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ─── DOCTORS MODAL (DARK THEME) ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" style={{ zIndex: 9999 }}>
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-slate-900 border border-white/20 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col text-white">
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between bg-slate-950/50">
              <div>
                <h3 className="text-xl font-bold text-white">Especialistas en {selectedSpecialty}</h3>
                <p className="text-xs text-slate-400 mt-0.5">Nuestros profesionales certificados listos para atenderte.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="h-9 w-9 bg-slate-800 border border-white/10 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer">
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {loadingDoctors ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="animate-spin h-9 w-9 border-3 border-purple-500 border-t-transparent rounded-full mb-3"></div>
                  <p className="text-slate-400 text-sm">Buscando especialistas...</p>
                </div>
              ) : specialtyDoctors.length === 0 ? (
                <div className="text-center py-16">
                  <div className="h-16 w-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Stethoscope className="h-8 w-8 text-slate-400" />
                  </div>
                  <h4 className="text-lg font-bold text-white mb-1">No hay médicos disponibles</h4>
                  <p className="text-slate-400 text-sm">Actualmente no tenemos especialistas registrados en esta área.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {specialtyDoctors.map(doc => (
                    <div key={doc.id} className="bg-slate-950/80 border text-center border-white/10 rounded-2xl p-6 shadow-sm hover:border-purple-500/50 hover:shadow-xl transition-all flex flex-col items-center group">
                       <div className="w-20 h-20 rounded-2xl bg-slate-800 overflow-hidden mb-3 border border-white/20 flex items-center justify-center">
                          {doc.avatar_url ? (
                            <img src={doc.avatar_url} alt={`Dr. ${doc.last_name}`} className="w-full h-full object-cover" />
                          ) : (
                            <Stethoscope className="h-8 w-8 text-purple-400" />
                          )}
                       </div>
                       <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-1">{doc.specialty}</span>
                       <h4 className="text-base font-bold text-white truncate w-full">Dr. {doc.first_name} {doc.last_name}</h4>
                       
                       <div className="flex items-center gap-1 mt-2 mb-4 text-amber-400">
                         {[1, 2, 3, 4, 5].map(j => (
                           <Star key={j} className={`h-3.5 w-3.5 ${j <= Math.round(doc.rating || 5) ? 'fill-current' : 'text-slate-700 fill-slate-700'}`} />
                         ))}
                       </div>

                       <Link to="/auth/login" className="w-full mt-auto">
                         <button className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md">
                           Agendar Cita
                         </button>
                       </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
