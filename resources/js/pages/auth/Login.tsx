import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import {
  Stethoscope, Loader2, Mail, Lock, Eye, EyeOff, ArrowRight,
  CheckCircle, Baby, Heart, Shield, Star,
} from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authService.login(email, password);
      navigate(`/dashboard/${response.user.type}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Baby,        text: 'Atención Neonatal Especializada' },
    { icon: Heart,       text: 'Consultas con especialistas MPPS' },
    { icon: Shield,      text: 'Historial clínico digital y seguro' },
    { icon: CheckCircle, text: 'Disponible 24/7, desde donde estés' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 relative overflow-hidden">
      {/* Soft luminous ambient glows */}
      <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-[350px] h-[350px] bg-cyan-300/15 rounded-full blur-2xl pointer-events-none" />
      
      {/* Centered Container / Card Wrapper */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col lg:flex-row relative z-10">

        {/* ── LEFT PANEL ── Information & Branding */}
        <div className="hidden lg:flex flex-col justify-between w-5/12 p-10 bg-gradient-to-br from-blue-700 via-blue-800 to-purple-800 text-white relative overflow-hidden">
          {/* Subtle background decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <Link to="/" className="flex items-center gap-3 group w-fit mb-8">
              <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 group-hover:scale-105 transition-transform shadow-md">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                VilSalud <span className="text-purple-300">VE</span>
              </span>
            </Link>

            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-md rounded-full border border-white/20">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-white text-xs font-bold uppercase tracking-wider">
                  Dra. Glennys Villegas · Neonatología
                </span>
              </div>
              
              <div>
                <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-3">
                  Salud en tus <br />
                  <span className="text-purple-200">manos</span>
                </h2>
                <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                  Plataforma oficial de telemedicina. Conecta con especialistas desde cualquier parte de Venezuela.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                {features.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3">
                    <div className="p-1.5 bg-white/15 backdrop-blur-sm rounded-lg border border-white/20">
                      <Icon className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span className="text-white text-xs sm:text-sm font-medium">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-8 border-t border-white/15">
            <div className="grid grid-cols-3 gap-3">
              {[
                { num: '12K+', label: 'Pacientes' },
                { num: '350+', label: 'Médicos' },
                { num: '98%',  label: 'Satisfacción' },
              ].map(({ num, label }) => (
                <div key={label} className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/15">
                  <div className="text-lg font-black text-white">{num}</div>
                  <div className="text-[11px] text-blue-200 font-semibold">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL ── Centered Auth Card Form */}
        <div className="flex-1 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
          
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="p-2 bg-blue-700 rounded-xl shadow-md">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-black text-blue-700">Vil<span className="text-purple-600">Salud</span></span>
            </Link>
          </div>

          <div className="max-w-md mx-auto w-full">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-200 rounded-full mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-pulse" />
                <span className="text-[10px] font-bold text-purple-700 uppercase tracking-widest">Portal Médico Seguro</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Bienvenido de vuelta</h1>
              <p className="text-slate-500 mt-1 text-sm">Accede a tu cuenta de VilSalud</p>
            </div>

            {error && (
              <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 placeholder:text-slate-400 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Contraseña
                  </label>
                  <Link to="/auth/forgot-password" className="text-xs text-blue-700 hover:text-blue-800 font-semibold hover:underline transition-colors">
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 pr-10 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 placeholder:text-slate-400 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-700 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-base shadow-md shadow-blue-700/20 transition-all duration-200 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Iniciando sesión...</>
                ) : (
                  <>Iniciar Sesión <ArrowRight className="h-5 w-5" /></>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap">¿Primera vez aquí?</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            {/* Register CTA */}
            <Link
              to="/auth/register"
              className="flex items-center justify-center w-full py-3 rounded-xl border border-slate-200 hover:border-blue-700 bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-bold text-sm transition-all shadow-sm"
            >
              Crear cuenta gratis
            </Link>

            {/* Trust Badges */}
            <div className="flex items-center justify-center gap-6 mt-8 pt-6 border-t border-slate-100 text-center">
              {[
                { icon: Shield, label: 'Datos Seguros', sub: 'Cifrado SSL' },
                { icon: Star,   label: 'Cert. MPPS', sub: 'Venezuela' },
                { icon: Heart,  label: '24/7', sub: 'Atención' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center">
                  <div className="p-2 bg-slate-50 rounded-xl mb-1 border border-slate-100">
                    <Icon className="h-3.5 w-3.5 text-purple-600" />
                  </div>
                  <p className="text-[10px] font-bold text-slate-700 uppercase tracking-tight">{label}</p>
                  <p className="text-[9px] text-slate-400">{sub}</p>
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
