import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '@/lib/auth';
import {
  Stethoscope, Video, FileText, CreditCard, Shield, Clock,
  Heart, Brain, Baby, Eye, Bone, Microscope,
  CheckCircle, Star, ChevronRight, Phone, MessageCircle,
  Users, Calendar, Award, ArrowRight, Zap, Globe, ChevronLeft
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

/* ---- Stat card ---- */
function StatCard({ value, label, suffix = '' }: { value: number; label: string; suffix?: string }) {
  const { ref, visible } = useVisible();
  const { count, setStarted } = useCountUp(value);
  useEffect(() => { if (visible) setStarted(true); }, [visible]);

  return (
    <div ref={ref} className={`text-center p-8 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-md transition-all duration-700 ${visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}>
      <div className="text-4xl sm:text-5xl font-black text-white mb-2 tracking-tight tabular-nums">{count.toLocaleString()}{suffix}</div>
      <div className="text-blue-100 text-xs font-bold tracking-wider uppercase">{label}</div>
    </div>
  );
}

/* ---- Specialties ---- */
const specialties = [
  { icon: Heart,       label: 'Cardiología',       name: 'Cardiologia',       color: 'bg-rose-50 text-rose-600',    desc: 'Atención especializada para tu salud cardiovascular' },
  { icon: Brain,       label: 'Neurología',         name: 'Neurologia',        color: 'bg-purple-50 text-purple-600', desc: 'Diagnóstico experto del sistema nervioso' },
  { icon: Baby,        label: 'Pediatría',          name: 'Pediatria',         color: 'bg-amber-50 text-amber-600',  desc: 'Cuidado integral para los más pequeños' },
  { icon: Eye,         label: 'Oftalmología',       name: 'Oftalmologia',      color: 'bg-cyan-50 text-cyan-600',     desc: 'Salud visual con tecnología de vanguardia' },
  { icon: Bone,        label: 'Traumatología',      name: 'Traumatologia',     color: 'bg-emerald-50 text-emerald-600', desc: 'Recuperación de huesos y articulaciones' },
  { icon: Microscope,  label: 'Med. General',       name: 'Medicina General',  color: 'bg-blue-50 text-blue-700',   desc: 'Tu primera línea de defensa en salud' },
  { icon: Stethoscope, label: 'Medicina Interna',   name: 'Medicina Interna',  color: 'bg-sky-50 text-sky-600',      desc: 'Gestión clínica integral del adulto' },
  { icon: Shield,      label: 'Dermatología',       name: 'Dermatologia',      color: 'bg-pink-50 text-pink-600',  desc: 'Protección y cuidado avanzado de tu piel' },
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

/* ---- Steps ---- */
const steps = [
  { num: '01', icon: Users,     title: 'Crea tu cuenta',         desc: 'Regístrate en minutos. Solo necesitas tu email. Proceso 100% digital y seguro.' },
  { num: '02', icon: Calendar,  title: 'Elige tu médico',        desc: 'Navega entre especialistas certificados. Filtra por especialidad y horario disponible.' },
  { num: '03', icon: Video,     title: 'Consulta en video',      desc: 'Conéctate desde cualquier dispositivo. Calidad HD optimizada para conexiones lentas.' },
  { num: '04', icon: FileText,  title: 'Recibe tu diagnóstico',  desc: 'El médico emite tu receta y plan de tratamiento digital al instante.' },
];

/* ---- Testimonials ---- */
const testimonials = [
  { name: 'María González',      role: 'Paciente',   text: 'Increíble plataforma. Pude consultar con un cardiólogo desde Maracaibo sin moverme de casa. La calidad del video es perfecta.',   stars: 5 },
  { name: 'Dr. Carlos Pérez',    role: 'Médico',      text: 'Como médico, la plataforma me permite gestionar mi agenda y mis pacientes de forma muy eficiente. El sistema de pagos es excelente.', stars: 5 },
  { name: 'Ana Ramírez',         role: 'Paciente',    text: 'Mis hijos pudieron ver al pediatra sin tener que esperar horas. Rápido, cómodo y muy profesional. Lo recomiendo a todos.',          stars: 5 },
];

/* ============================
   MAIN HOME COMPONENT
   ============================ */
export default function Home() {
  const navigate = useNavigate();
  const isAuthenticated = authService.isAuthenticated();
  const heroRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [specialtyDoctors, setSpecialtyDoctors] = useState<any[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const [carouselDoctors, setCarouselDoctors] = useState<any[]>(defaultFeaturedDoctors);
  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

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

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden font-sans">

      {/* ─── STICKY HEADER ─── */}
      <Navbar transparent={true} />

      {/* ─── FULL-SCREEN HERO BACKGROUND CAROUSEL ─── */}
      <section ref={heroRef} className="relative w-full h-screen min-h-[680px] flex items-center overflow-hidden">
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

          {/* Gradients to guarantee high readability of text (Image 2) while keeping photos visible */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-900/80 md:via-blue-900/70 to-purple-950/40 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40 z-10" />
        </div>

        {/* Foreground Content - Image 2 overlay */}
        <div className="container mx-auto px-4 sm:px-6 relative z-20 pt-24 pb-12 flex flex-col justify-between h-full">
          <div className="my-auto max-w-2xl">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider mb-6 border border-white/30 backdrop-blur-md shadow-sm">
              <Zap className="h-4 w-4 text-yellow-300" />
              VilSalud: Salud Digital en Venezuela
            </div>

            {/* Main Headline (Image 2) */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight drop-shadow-md mb-6">
              Salud sin <br />
              <span className="text-yellow-300">límites</span> ni<br />
              distancias
            </h1>

            {/* Description Paragraph */}
            <p className="text-lg sm:text-xl text-blue-100 leading-relaxed max-w-xl font-normal drop-shadow-sm mb-8">
              Consulta con los mejores médicos certificados de Venezuela desde la comodidad de tu hogar.
              Rápido, seguro y accesible para toda la familia.
            </p>

            {/* CTA Buttons (Image 2) */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Link to="/auth/register?type=patient">
                <button className="group flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-white hover:bg-blue-50 text-blue-700 font-extrabold text-lg shadow-xl shadow-blue-950/40 hover:scale-105 transition-all duration-300 w-full sm:w-auto">
                  Soy Paciente
                  <ArrowRight className="h-5 w-5 text-blue-700 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <Link to="/auth/login">
                <button className="flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-lg border border-white/30 backdrop-blur-md shadow-lg transition-all duration-300 w-full sm:w-auto">
                  <Phone className="h-5 w-5 text-white" />
                  Ya tengo cuenta
                </button>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-white/20 text-white/90 text-sm font-semibold">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-yellow-300" />
                100% Seguro
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-yellow-300" />
                MPPS Certificado
              </div>
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-yellow-300" />
                En todo VE
              </div>
            </div>
          </div>

          {/* Bottom Info Row */}
          <div className="hidden lg:flex items-end justify-between w-full pt-4">
            {/* Live Indicator */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-white text-xs font-semibold shadow-lg">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              En Vivo · Consulta Activa
            </div>

            {/* Doctor Info Card from Slide */}
            <div className="p-4 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/20 shadow-2xl text-white max-w-sm">
              <div className="flex items-center justify-between mb-1 gap-4">
                <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">{heroSlides[heroSlide].tag}</span>
                <div className="flex items-center gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <h4 className="text-base font-bold text-white leading-snug">{heroSlides[heroSlide].doctor}</h4>
              <p className="text-xs text-purple-200 font-medium">{heroSlides[heroSlide].specialty}</p>
            </div>
          </div>
        </div>

        {/* Carousel Arrow Controls */}
        <button
          onClick={() => setHeroSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
          aria-label="Anterior foto"
          className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/30 flex items-center justify-center transition-all shadow-xl hover:scale-105"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={() => setHeroSlide((prev) => (prev + 1) % heroSlides.length)}
          aria-label="Siguiente foto"
          className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/30 flex items-center justify-center transition-all shadow-xl hover:scale-105"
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
                i === heroSlide ? 'w-8 bg-white shadow-md' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* ─── INFINITE MARQUEE STRIP (MÉDICOS Y ESPECIALIDADES) ─── */}
      <div className="w-full bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 border-y border-white/20 py-4 overflow-hidden shadow-inner">
        <div className="animate-marquee gap-6 items-center">
          {[...marqueeDoctors, ...marqueeDoctors].map((doc, idx) => (
            <div key={idx} className="flex items-center gap-3 bg-white/15 border border-white/25 rounded-2xl px-5 py-2.5 shrink-0 shadow-sm hover:bg-white/25 transition-all">
              <img src={doc.img} alt={doc.name} className="w-10 h-10 rounded-full object-cover border border-white/60" />
              <div>
                <p className="text-xs font-bold text-white leading-tight">{doc.name}</p>
                <p className="text-[10px] font-semibold text-blue-100 uppercase tracking-wider">{doc.spec}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── STATS SECTION ─── */}
      <section className="bg-gradient-to-r from-blue-700 via-blue-800 to-purple-700 py-16 shadow-md">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard value={12000}  label="Pacientes Atendidos"     suffix="+" />
            <StatCard value={350}    label="Médicos Certificados"    suffix="+" />
            <StatCard value={98}     label="% Satisfacción"         suffix="%" />
            <StatCard value={24}     label="Horas de Atención"      suffix="/7" />
          </div>
        </div>
      </section>

      {/* ─── CARRUSEL DE MÉDICOS (Fondo Gradiente con Color y Carácter) ─── */}
      <section className="py-24 bg-gradient-to-b from-blue-100/70 via-indigo-50/80 to-purple-100/60 relative overflow-hidden border-t border-blue-200/50">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <span className="text-purple-700 font-bold text-xs uppercase tracking-widest bg-white/80 shadow-2xs border border-purple-200 px-3.5 py-1 rounded-full">Profesionales Certificados</span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
                Nuestros <span className="text-blue-700">Médicos Destacados</span>
              </h2>
              <p className="text-slate-700 mt-3 text-base sm:text-lg max-w-xl font-normal">
                Especialistas listos para atenderte por videoconsulta de inmediato o agendar según tu disponibilidad.
              </p>
            </div>
            <div className="flex items-center gap-3 self-end md:self-auto">
              <button
                onClick={() => scrollCarousel('left')}
                aria-label="Anterior"
                className="w-11 h-11 rounded-xl bg-white border border-slate-200/80 text-slate-700 hover:text-blue-700 hover:border-blue-700/40 flex items-center justify-center shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scrollCarousel('right')}
                aria-label="Siguiente"
                className="w-11 h-11 rounded-xl bg-white border border-slate-200/80 text-slate-700 hover:text-blue-700 hover:border-blue-700/40 flex items-center justify-center shadow-sm hover:shadow-md transition-all cursor-pointer"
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
                className="snap-start shrink-0 w-[280px] sm:w-[320px] bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center group"
              >
                <div className="w-28 h-28 rounded-2xl bg-blue-50 overflow-hidden mb-4 shadow-sm border-4 border-white group-hover:border-purple-200 transition-all flex items-center justify-center shrink-0">
                  {doc.avatar_url ? (
                    <img src={doc.avatar_url} alt={`Dr. ${doc.last_name}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <Stethoscope className="h-10 w-10 text-blue-700" />
                  )}
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold uppercase tracking-wider mb-2">
                  {doc.specialty || 'Especialista'}
                </span>
                <h3 className="text-lg font-bold text-slate-900 truncate w-full">
                  Dr. {doc.first_name} {doc.last_name}
                </h3>
                <div className="flex items-center gap-1 mt-2 mb-6 text-amber-400">
                  {[1, 2, 3, 4, 5].map((j) => (
                    <Star
                      key={j}
                      className={`h-4 w-4 ${j <= Math.round(doc.rating || 5) ? 'fill-current' : 'text-slate-200 fill-slate-200'}`}
                    />
                  ))}
                  <span className="text-xs font-bold text-slate-600 ml-1.5">{doc.rating ? Number(doc.rating).toFixed(1) : '5.0'}</span>
                </div>
                <Link to="/auth/login" className="w-full mt-auto">
                  <button className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer">
                    Agendar Cita
                  </button>
                </Link>
              </div>
            ))}
          </div>

          {/* Quick Specialties Browser */}
          <div className="mt-20 pt-16 border-t border-indigo-200/60">
            <div className="text-center mb-12">
              <span className="text-blue-700 font-bold text-sm uppercase tracking-[0.25em] bg-white px-3.5 py-1 rounded-full border border-blue-200 shadow-2xs">Especialidades</span>
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
                Explora por área médica
              </h3>
              <p className="text-slate-700 mt-3 text-base sm:text-lg max-w-xl mx-auto font-normal">
                Selecciona una especialidad para ver los médicos disponibles y agendar tu videoconsulta.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {specialties.map(({ icon: Icon, label, name, color, desc }) => (
                <div
                  key={label}
                  onClick={() => openSpecialtyModal(name)}
                  className="bg-white rounded-2xl p-7 border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-blue-600 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
                >
                  <div className="flex items-start gap-5">
                    <div className={`w-16 h-16 rounded-2xl ${color.split(' ')[0]} ${color.split(' ')[1]} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-xs`}>
                      <Icon className="h-8 w-8" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                        {label}
                      </h4>
                      <p className="text-sm text-slate-500 leading-relaxed mt-1 font-normal line-clamp-2">
                        {desc}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-blue-700 font-bold text-xs uppercase tracking-wider">
                    <span>Ver especialistas</span>
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS (Fondo Morado/Azul Suave) ─── */}
      <section className="py-24 bg-gradient-to-r from-indigo-100/70 via-purple-50 to-blue-100/70 border-y border-purple-200/60">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-purple-700 font-bold text-xs uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-purple-200 shadow-2xs">Proceso Simple</span>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
              Consulta en <span className="text-blue-700">4 pasos</span>
            </h2>
            <p className="text-slate-700 mt-3 text-base sm:text-lg max-w-xl mx-auto font-normal">
              Desde el registro hasta recibir tu diagnóstico, todo toma menos de 10 minutos.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <div className="hidden lg:block absolute top-16 left-[15%] right-[15%] h-px bg-purple-300/80 z-0" />
            {steps.map(({ num, icon: Icon, title, desc }, i) => {
              const { ref, visible } = useVisible();
              return (
                <div
                  key={num}
                  ref={ref}
                  className={`relative z-10 text-center animate-fade-in-up group ${visible ? '' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 150}ms` }}
                >
                  <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm hover:shadow-lg transition-all duration-300 h-full flex flex-col items-center">
                    <div className="w-16 h-16 rounded-xl bg-blue-700 flex items-center justify-center shadow-lg shadow-blue-700/20 mb-6 group-hover:scale-110 transition-transform relative">
                      <Icon className="h-7 w-7 text-white" />
                      <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-purple-600 shadow-md flex items-center justify-center text-[10px] font-black text-white">
                        {num}
                      </div>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">{title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed font-normal">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── EXPERIENCIA DE TELEMEDICINA CON 2 FOTOS PROFESIONALES (Fondo Gradiente Azul Claro) ─── */}
      <section className="py-24 bg-gradient-to-b from-blue-50 via-slate-100/90 to-indigo-50/80 relative">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-widest bg-white px-3.5 py-1 rounded-full border border-blue-200 shadow-2xs">Experiencia Digital</span>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
              La cercanía de una consulta presencial, <span className="text-purple-600">desde tu hogar</span>
            </h2>
            <p className="text-slate-700 text-base sm:text-lg mt-4 font-normal leading-relaxed">
              Conectamos médicos certificados y pacientes en tiempo real con tecnología de alta definición, recetas electrónicas y pagos seguros.
            </p>
          </div>

          {/* Grid de 2 imágenes grandes con estilo profesional */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch mb-16">
            <div className="relative group overflow-hidden rounded-3xl border-4 border-white shadow-xl shadow-slate-300/60 bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80&auto=format&fit=crop"
                alt="Doctor atendiendo videoconsulta médica"
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
                <span className="px-3 py-1 bg-blue-700 text-white text-[11px] font-bold uppercase tracking-wider rounded-full w-fit mb-2 shadow-sm">
                  Atención en Vivo
                </span>
                <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                  Médicos Especialistas en Consulta Digital
                </h3>
                <p className="text-slate-200 text-xs sm:text-sm mt-1.5 font-normal max-w-md">
                  Evaluación clínica, orientación en tiempo real y emisión inmediata de prescripciones médicas.
                </p>
              </div>
            </div>

            <div className="relative group overflow-hidden rounded-3xl border-4 border-white shadow-xl shadow-slate-300/60 bg-slate-100">
              <img
                src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=800&q=80&auto=format&fit=crop"
                alt="Paciente en videoconsulta desde su hogar"
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
                <span className="px-3 py-1 bg-purple-600 text-white text-[11px] font-bold uppercase tracking-wider rounded-full w-fit mb-2 shadow-sm">
                  Comodidad y Confianza
                </span>
                <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                  Pacientes Satisfechos en Todo el País
                </h3>
                <p className="text-slate-200 text-xs sm:text-sm mt-1.5 font-normal max-w-md">
                  Sin traslados ni largas salas de espera. Atención médica de calidad al alcance de un clic.
                </p>
              </div>
            </div>
          </div>

          {/* Bloque complementario de beneficios */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: 'Sin Fronteras Geográficas', desc: 'Acceso a especialistas de toda Venezuela sin desplazarte.' },
              { title: 'Receta Digital Inmediata', desc: 'Descarga tu récipe con firma electrónica y código QR.' },
              { title: 'Historial Centralizado', desc: 'Tus diagnósticos y reportes médicos seguros en un solo lugar.' },
              { title: 'Múltiples Métodos de Pago', desc: 'Pago Móvil, transferencias y pasarelas en divisas.' },
            ].map((item, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex items-start gap-3.5">
                <CheckCircle className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed font-normal">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CARACTERÍSTICAS TECNOLÓGICAS (Fondo Suave en Violeta / Azul) ─── */}
      <section className="py-24 bg-gradient-to-r from-purple-100/60 via-slate-100/80 to-blue-100/60 relative border-y border-indigo-200/60">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-purple-700 font-bold text-xs uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-purple-200 shadow-2xs">Características Elite</span>
            <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
              Tecnología Médica de <span className="text-blue-700">Nivel Global</span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Video,       title: 'Videollamadas HD+',         desc: 'Protocolos de video optimizados para baja latencia en redes móviles.' },
              { icon: FileText,    title: 'E-Health Records',          desc: 'Tu historial médico encriptado siguiendo estándares internacionales.' },
              { icon: CreditCard,  title: 'Fintech Health',            desc: 'Pagos integrados con soporte multi-moneda local e internacional.' },
              { icon: Clock,       title: 'Smart Scheduling',          desc: 'Algoritmos de agenda que eliminan los tiempos de espera.' },
              { icon: Shield,      title: 'Privacidad Bancaria',       desc: 'Tus datos clínicos protegidos con encriptación AES-256 de grado militar.' },
              { icon: MessageCircle, title: 'Medical Concierge',       desc: 'Canal directo de comunicación con tus médicos para seguimiento.' },
            ].map(({ icon: Icon, title, desc }, i) => {
              const { ref, visible } = useVisible();
              return (
                <div
                  key={title}
                  ref={ref}
                  className={`p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-700/30 transition-all duration-300 group ${visible ? '' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="w-12 h-12 bg-blue-700/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                    <Icon className="h-6 w-6 text-blue-700" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed font-normal">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIOS (Fondo Gradiente en Azul/Lavanda Suave) ─── */}
      <section className="py-24 bg-gradient-to-b from-slate-100/90 via-blue-50/70 to-indigo-100/60 relative">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row items-end justify-between mb-16 gap-6">
            <div className="max-w-2xl">
              <span className="text-purple-700 font-bold text-xs uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-purple-200 shadow-2xs">Testimonios Reales</span>
              <h2 className="text-4xl lg:text-5xl font-black text-slate-900 mt-3 tracking-tight">
                Confianza que cruza <span className="text-blue-700">fronteras</span>
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex -space-x-3">
                {[1,2,3,4,5].map(i => (
                  <img key={i} src={`https://i.pravatar.cc/100?img=${i+40}`} className="w-10 h-10 rounded-full border-2 border-white shadow-md" alt="User" />
                ))}
              </div>
              <div className="ml-2">
                <div className="flex text-amber-400">
                  {[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-xs font-bold text-slate-700 mt-0.5">4.9/5 Calificación</p>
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
                  className={`bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 relative flex flex-col justify-between ${visible ? '' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  <p className="text-base text-slate-600 leading-relaxed mb-6 font-normal">"{text}"</p>
                  <div className="flex items-center gap-3.5 pt-4 border-t border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-700 to-purple-600 flex items-center justify-center text-white font-bold text-base shadow-sm">
                      {name[0]}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 leading-none">{name}</p>
                      <p className="text-xs text-purple-600 font-semibold uppercase tracking-wider mt-1">{role}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── CTA FINAL (Fondo Gradiente Profundo de Alto Contraste) ─── */}
      <section className="py-24 bg-gradient-to-br from-blue-950 via-blue-900 to-purple-950 text-white relative shadow-2xl overflow-hidden">
        {/* Glow de acento */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-blue-200 text-xs font-bold uppercase tracking-widest border border-white/20 mb-4">
              Salud Digital Sin Fronteras
            </span>
            <h2 className="text-4xl lg:text-6xl font-black mb-6 tracking-tight leading-tight">
              El Futuro de la Salud <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-indigo-100 to-purple-200">Comienza Aquí</span>
            </h2>
            <p className="text-blue-100 text-lg sm:text-xl mb-10 font-normal leading-relaxed">
              Únete a la red médica digital más avanzada de Venezuela. <br />
              Atención premium, sin esperas y desde la comodidad de tu hogar.
            </p>
            <div className="flex justify-center">
              <Link to="/auth/register?type=patient">
                <button className="flex items-center gap-3 px-10 py-5 bg-white text-blue-900 font-bold text-lg rounded-xl hover:bg-blue-50 transition-all duration-300 shadow-xl hover:shadow-2xl cursor-pointer">
                  Empezar Gratis Ahora
                  <ArrowRight className="h-5 w-5 text-purple-600" />
                </button>
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 pt-8 border-t border-white/15">
              {[
                { icon: Shield, text: 'Seguridad Militar' },
                { icon: Star, text: 'Calidad Premium' },
                { icon: Globe, text: 'Alcance Global' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-blue-100 font-semibold text-xs uppercase tracking-wider">
                  <Icon className="h-4 w-4 text-purple-300" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 shadow-md">
                <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
              </div>
              <span className="font-bold text-white text-xl tracking-tight">VilSalud</span>
            </div>
            <p className="text-sm">© {new Date().getFullYear()} VilSalud. Todos los derechos reservados.</p>
            <div className="flex gap-6 text-sm font-medium">
              <Link to="/privacy" className="hover:text-white transition-colors">Privacidad</Link>
              <Link to="/terms" className="hover:text-white transition-colors">Términos</Link>
              <Link to="/contact" className="hover:text-white transition-colors">Contacto</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ─── DOCTORS MODAL ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" style={{ zIndex: 9999 }}>
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Especialistas en {selectedSpecialty}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Nuestros profesionales certificados listos para atenderte.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="h-9 w-9 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1">
              {loadingDoctors ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="animate-spin h-9 w-9 border-3 border-blue-700 border-t-transparent rounded-full mb-3"></div>
                  <p className="text-slate-500 text-sm">Buscando especialistas...</p>
                </div>
              ) : specialtyDoctors.length === 0 ? (
                <div className="text-center py-16">
                  <div className="h-16 w-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Stethoscope className="h-8 w-8 text-slate-400" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">No hay médicos disponibles</h4>
                  <p className="text-slate-500 text-sm">Actualmente no tenemos especialistas registrados en esta área.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {specialtyDoctors.map(doc => (
                    <div key={doc.id} className="bg-white border text-center border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col items-center group">
                       <div className="w-20 h-20 rounded-xl bg-slate-50 overflow-hidden mb-3 border border-slate-100 flex items-center justify-center">
                          {doc.avatar_url ? (
                            <img src={doc.avatar_url} alt={`Dr. ${doc.last_name}`} className="w-full h-full object-cover" />
                          ) : (
                            <Stethoscope className="h-8 w-8 text-blue-700" />
                          )}
                       </div>
                       <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider mb-1">{doc.specialty}</span>
                       <h4 className="text-base font-bold text-slate-900 truncate w-full">Dr. {doc.first_name} {doc.last_name}</h4>
                       
                       <div className="flex items-center gap-1 mt-2 mb-4 text-amber-400">
                         {[1,2,3,4,5].map(j => (
                           <Star key={j} className={`h-3.5 w-3.5 ${j <= Math.round(doc.rating || 5) ? 'fill-current' : 'text-slate-200 fill-slate-200'}`} />
                         ))}
                       </div>

                       <Link to="/auth/login" className="w-full mt-auto">
                         <button className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm">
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
