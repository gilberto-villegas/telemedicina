import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authService } from '@/lib/auth';
import { Input } from '@/components/ui/input';
import {
  Stethoscope, Loader2, User, Mail, Phone, CreditCard,
  Lock, Calendar, Award, Eye, EyeOff, CheckCircle, ArrowRight,
  BookOpen, Video, Globe, HeartPulse, Shield, AlertCircle
} from 'lucide-react';
import { api } from '@/lib/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    type: 'patient',
    email: '',
    phone: '',
    document_id: '',
    password: '',
    password_confirmation: '',
    first_name: '',
    last_name: '',
    birth_date: '',
    mpps_number: '',
    specialty: '',
    specialty_id: '',
  });
  const [specialties, setSpecialties] = useState<{id: string, name: string}[]>([]);
  const [error, setError] = useState('');
  const [mppsError, setMppsError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let type = searchParams.get('type');
    if (type === 'medico') type = 'doctor';
    if (type) setFormData(prev => ({ ...prev, type }));
    loadSpecialties();
  }, [searchParams]);

  const loadSpecialties = async () => {
    try {
      const response = await api.get('/specialties');
      setSpecialties(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Error loading specialties:', err);
      setSpecialties([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authService.register(formData);
      navigate(`/dashboard/${response.user.type}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'mpps_number') {
      const pattern = /^(MPPS-)?\d{5,8}$/i;
      if (value && !pattern.test(value)) {
        setMppsError('Formato inválido (Ej: MPPS-123456)');
      } else {
        setMppsError('');
      }
    }
  };

  const features = [
    { icon: Video,      text: 'Videoconsultas en tiempo real' },
    { icon: HeartPulse, text: 'Seguimiento médico personalizado' },
    { icon: Globe,      text: 'Especialistas desde toda Venezuela' },
    { icon: Shield,     text: 'Datos clínicos cifrados y seguros' },
    { icon: CheckCircle,text: 'Pagos con Pago Móvil y transferencia' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 relative overflow-hidden">
      {/* Soft luminous ambient glows */}
      <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-[350px] h-[350px] bg-cyan-300/15 rounded-full blur-2xl pointer-events-none" />
      
      {/* Centered Container / Card Wrapper */}
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col lg:flex-row my-auto relative z-10">

        {/* ── LEFT PANEL ── Information & Benefits */}
        <div className="hidden lg:flex flex-col justify-between w-5/12 p-10 bg-gradient-to-br from-blue-700 via-blue-800 to-purple-800 text-white relative overflow-hidden">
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
                  Salud Digital para Todos
                </span>
              </div>
              
              <div>
                <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-3">
                  Empieza hoy <br />
                  <span className="text-purple-200">mismo</span>
                </h2>
                <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                  Crea tu cuenta en minutos y accede a la atención médica especializada que mereces.
                </p>
              </div>

              <div className="space-y-3 pt-2">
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

        {/* ── RIGHT PANEL ── Centered Register Card Form */}
        <div className="flex-1 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white overflow-y-auto">
          
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="p-2 bg-blue-700 rounded-xl shadow-md">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-black text-blue-700">Vil<span className="text-purple-600">Salud</span></span>
            </Link>
          </div>

          <div className="max-w-lg mx-auto w-full">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-50 border border-purple-200 rounded-full mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-pulse" />
                <span className="text-[10px] font-bold text-purple-700 uppercase tracking-widest">Registro Gratuito</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Crear tu cuenta</h1>
              <p className="text-slate-500 mt-1 text-sm">Regístrate gratis y comienza a cuidar tu salud</p>
            </div>

            {error && (
              <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Tipo de usuario */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Tipo de Usuario</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'patient', label: '👤 Paciente' },
                    { value: 'doctor',  label: '🩺 Médico' },
                  ].map(({ value, label }) => {
                    const isDoctorTypeLink = searchParams.get('type') === 'medico' || searchParams.get('type') === 'doctor';
                    const isDisabled = value === 'doctor' ? !isDoctorTypeLink : isDoctorTypeLink;
                    
                    return (
                      <button
                        key={value}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setFormData(p => ({ ...p, type: value }))}
                        className={`py-2.5 px-4 rounded-xl text-sm font-bold border transition-all duration-200 ${
                          formData.type === value
                            ? 'border-blue-700 bg-blue-700/10 text-blue-700 shadow-sm'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                        } ${isDisabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Nombre *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="first_name"
                      name="first_name"
                      placeholder="Juan"
                      value={formData.first_name}
                      onChange={handleChange}
                      required
                      className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Apellido *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="last_name"
                      name="last_name"
                      placeholder="Pérez"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                      className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Correo Electrónico *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                  />
                </div>
              </div>

              {/* Phone + CI */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Teléfono *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+58 412..."
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Cédula/RIF *</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="document_id"
                      name="document_id"
                      placeholder="V-12345678"
                      value={formData.document_id}
                      onChange={handleChange}
                      required
                      className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Patient birth date */}
              {formData.type === 'patient' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Fecha de Nacimiento *</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="birth_date"
                      name="birth_date"
                      type="date"
                      value={formData.birth_date}
                      onChange={handleChange}
                      required
                      className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Doctor-only fields */}
              {formData.type === 'doctor' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex justify-between items-center">
                      <span>Número MPPS *</span>
                      <a 
                        href="https://sistemas.sacs.gob.ve/consultas/prfsnal_salud" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[10px] text-blue-700 hover:underline flex items-center gap-1 normal-case font-medium"
                      >
                        <Globe className="h-3 w-3" /> SACS
                      </a>
                    </label>
                    <div className="relative">
                      <Award className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${mppsError ? 'text-rose-500' : 'text-slate-400'}`} />
                      <Input 
                        id="mpps_number" 
                        name="mpps_number" 
                        placeholder="MPPS-12345" 
                        value={formData.mpps_number} 
                        onChange={handleChange} 
                        required 
                        className={`pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 h-11 transition-all ${
                          mppsError ? 'border-rose-400 focus:ring-rose-200' : 'focus:ring-blue-500 focus:border-blue-700'
                        }`} 
                      />
                      {formData.mpps_number && !mppsError && (
                        <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
                      )}
                    </div>
                    {mppsError && (
                      <p className="mt-1 text-[10px] text-rose-500 font-bold flex items-center gap-1 px-1">
                        <AlertCircle className="h-3 w-3" /> {mppsError}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Especialidad *</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <select
                        id="specialty_id"
                        name="specialty_id"
                        value={formData.specialty_id}
                        onChange={(e) => {
                          const id = e.target.value;
                          const name = specialties.find(s => s.id === id)?.name || '';
                          setFormData(prev => ({ ...prev, specialty_id: id, specialty: name }));
                        }}
                        required
                        className="w-full pl-9 pr-8 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-700 outline-none transition-all appearance-none"
                      >
                        <option value="">Selecciona especialidad</option>
                        {specialties.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <ArrowRight className="h-4 w-4 rotate-90" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Passwords */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Contraseña *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={8}
                      className="pl-9 pr-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-700 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Confirmar *</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="password_confirmation"
                      name="password_confirmation"
                      type="password"
                      placeholder="••••••••"
                      value={formData.password_confirmation}
                      onChange={handleChange}
                      required
                      className="pl-9 rounded-xl border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-700 h-11 text-slate-800 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-base shadow-md shadow-blue-700/20 transition-all duration-200 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Creando cuenta...</>
                ) : (
                  <>Crear Mi Cuenta Gratis <ArrowRight className="h-5 w-5" /></>
                )}
              </button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap">¿Ya tienes cuenta?</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <Link
              to="/auth/login"
              className="flex items-center justify-center w-full py-3 rounded-xl border border-slate-200 hover:border-blue-700 bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-bold text-sm transition-all shadow-sm"
            >
              Inicia sesión aquí
            </Link>

          </div>
        </div>

      </div>
    </div>
  );
}
