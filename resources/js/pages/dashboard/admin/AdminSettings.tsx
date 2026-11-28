import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
    Save, 
    User as UserIcon, 
    Landmark, 
    Send, 
    CreditCard, 
    CheckCircle, 
    ChevronLeft, 
    Camera, 
    Loader2,
    Mail,
    Phone,
    Wallet,
    Settings as SettingsIcon,
    Percent,
    ShieldCheck,
    Smartphone,
    RefreshCw
} from 'lucide-react';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type FormData = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  avatar_url: string;
  bank_name: string;
  bank_account_number: string;
  bank_account_holder: string;
  bank_document_id: string;
  bank_account_type: string;
  pago_movil_phone: string;
  pago_movil_document_id: string;
  pago_movil_bank: string;
  zelle_email: string;
  zelle_holder: string;
  bank_id: string;
  pago_movil_bank_id: string;
};

interface Bank {
  id: string;
  name: string;
  code: string;
}

const FormField = ({ label, icon: Icon, value, onChange, placeholder, type = "text", required = false, disabled = false }: any) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
      )}
      <input 
        required={required}
        type={type}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full h-11 ${Icon ? 'pl-10' : 'px-3.5'} pr-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all text-sm text-slate-800 placeholder:text-slate-400 font-normal disabled:bg-slate-50 disabled:text-slate-500`}
        value={value}
        onChange={onChange}
      />
    </div>
  </div>
);

const BankSelectField = ({ label, value, onChange, placeholder, banks = [] }: any) => (
  <div>
    <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
    <div className="relative">
      <select 
        className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all text-sm text-slate-800 font-normal appearance-none cursor-pointer"
        value={value}
        onChange={(e) => {
          const bank = banks.find((b: any) => b.id === e.target.value);
          onChange(e.target.value, bank?.name || '');
        }}
      >
        <option value="">{placeholder || 'Seleccione banco...'}</option>
        {banks.map((b: any) => (
          <option key={b.id} value={b.id}>{b.code} - {b.name}</option>
        ))}
      </select>
      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  </div>
);

export default function AdminSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<FormData>({
    first_name: '', last_name: '', email: '', phone: '',
    avatar_url: '',
    bank_name: '', bank_account_number: '', bank_account_holder: '',
    bank_document_id: '', bank_account_type: '',
    pago_movil_phone: '', pago_movil_document_id: '', pago_movil_bank: '',
    zelle_email: '', zelle_holder: '',
    bank_id: '', pago_movil_bank_id: '',
  });
  
  const [banks, setBanks] = useState<Bank[]>([]);
  const [systemSettings, setSystemSettings] = useState({ platform_fee_percent: '0' });
  const [bcvRate, setBcvRate] = useState<string>('Cargando...');
  const [refreshingRate, setRefreshingRate] = useState(false);
  const [savingSystem, setSavingSystem] = useState(false);
  const [systemSaved, setSystemSaved] = useState(false);
  
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const currentUser = authService.getUser();
    if (!currentUser || currentUser.type !== 'admin') {
        navigate('/dashboard');
        return;
    }
    setUser(currentUser);
    
    api.get('/auth/me').then(r => {
      const u = r.data.user;
      setFormData({
        first_name: u.first_name || '',
        last_name: u.last_name || '',
        email: u.email || '',
        phone: u.phone || '',
        avatar_url: u.avatar_url || '',
        bank_name: u.bank_name || '',
        bank_account_number: u.bank_account_number || '',
        bank_account_holder: u.bank_account_holder || '',
        bank_document_id: u.bank_document_id || '',
        bank_account_type: u.bank_account_type || '',
        pago_movil_phone: u.pago_movil_phone || '',
        pago_movil_document_id: u.pago_movil_document_id || '',
        pago_movil_bank: u.pago_movil_bank || '',
        zelle_email: u.zelle_email || '',
        zelle_holder: u.zelle_holder || '',
        bank_id: u.bank_id || '',
        pago_movil_bank_id: u.pago_movil_bank_id || '',
      });
    }).finally(() => setLoading(false));

    api.get('/banks').then(r => setBanks(r.data)).catch(() => {});
    api.get('/admin/settings').then(r => setSystemSettings(r.data)).catch(() => {});
    api.get('/exchange-rate').then(r => {
      const val = Number(r.data.rate);
      setBcvRate(val.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
    }).catch(() => setBcvRate('Error al cargar'));
  }, [navigate]);

  const handleInputChange = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setFormData(prev => ({ ...prev, [field]: e.target.value }));

  const handleAvatarClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('avatar', file);

    setUploading(true);
    try {
      const response = await api.post('/auth/avatar', uploadData);
      setFormData(prev => ({ ...prev, avatar_url: response.data.url }));
      notify.success('Imagen de perfil actualizada correctamente.');
    } catch (err: any) {
      notify.error('Error al subir la imagen');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/me', formData);
      const updatedUser = { ...authService.getUser(), ...formData } as User;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      notify.success('Perfil actualizado correctamente.');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error: any) {
        notify.error(error.response?.data?.message || 'Error al actualizar el perfil');
    } finally {
        setSaving(false);
    }
  };

  const handleSystemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSystem(true);
    try {
      await api.post('/admin/settings', systemSettings);
      notify.success('Configuración guardada exitosamente.');
      setSystemSaved(true);
      setTimeout(() => setSystemSaved(false), 3000);
    } catch (error: any) {
        notify.error(error.response?.data?.message || 'Error al guardar configuración global');
    } finally {
        setSavingSystem(false);
    }
  };

  if (loading || !user) return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 text-blue-700 animate-spin" />
            <p className="text-slate-500 font-semibold text-sm">Cargando configuración...</p>
        </div>
    </div>
  );

  return (
    <DashboardLayout user={user}>
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8 pb-20">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div className="flex items-center gap-3.5">
            <Link 
              to="/dashboard/admin" 
              className="p-2.5 bg-white border border-slate-200/80 rounded-xl hover:bg-slate-50 transition-all shadow-xs text-slate-600 hover:text-slate-900"
              title="Volver al panel"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Configuración del Sistema
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm font-normal">
                Perfil de administrador, cuentas de recaudación y parámetros globales
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button 
              onClick={handleSubmit}
              disabled={saving}
              className={`h-11 px-5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm ${
                saved 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              }`}
            >
              {saved ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Guardado
                </>
              ) : saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Guardar Perfil
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
            
          {/* Left Column (4 cols): Profile + Global Settings */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Perfil del Administrador */}
            <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
                <div className="p-2 bg-blue-100/70 text-blue-700 rounded-xl">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">Datos del Administrador</h2>
                  <p className="text-xs text-slate-500">Información básica de tu cuenta</p>
                </div>
              </div>
              
              <CardContent className="p-5 space-y-4">
                {/* Avatar Preview & Upload */}
                <div className="flex items-center gap-4 pb-3 border-b border-slate-100">
                  <div 
                    className="relative group cursor-pointer shrink-0" 
                    onClick={handleAvatarClick}
                    title="Cambiar foto de perfil"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 border-2 border-slate-200 flex items-center justify-center overflow-hidden">
                      {formData.avatar_url ? (
                        <img 
                          src={formData.avatar_url} 
                          alt="Avatar" 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                        />
                      ) : (
                        <span className="text-lg font-black text-blue-700">
                          {formData.first_name?.[0]}{formData.last_name?.[0]}
                        </span>
                      )}
                      {uploading && (
                        <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                          <Loader2 className="h-5 w-5 text-white animate-spin" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                        <Camera className="h-5 w-5 text-white" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Foto de Perfil</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">JPG o PNG. Haz clic para cambiar.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <FormField 
                    label="Nombre" 
                    value={formData.first_name} 
                    onChange={handleInputChange('first_name')} 
                    required 
                    placeholder="Nombre"
                  />
                  <FormField 
                    label="Apellido" 
                    value={formData.last_name} 
                    onChange={handleInputChange('last_name')} 
                    required 
                    placeholder="Apellido"
                  />
                </div>

                <FormField 
                  label="Correo Electrónico" 
                  icon={Mail} 
                  value={formData.email} 
                  onChange={handleInputChange('email')} 
                  type="email" 
                  required 
                  placeholder="admin@vilsalud.com"
                />

                <FormField 
                  label="Teléfono" 
                  icon={Phone} 
                  value={formData.phone} 
                  onChange={handleInputChange('phone')} 
                  type="tel" 
                  required 
                  placeholder="+58 (412) 000-0000"
                />
              </CardContent>
            </Card>

            {/* Parámetros Globales del Sistema */}
            <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/70">
                <div className="p-2 bg-purple-100/70 text-purple-700 rounded-xl">
                  <SettingsIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 leading-tight">Parámetros del Sistema</h2>
                  <p className="text-xs text-slate-500">Tasas y comisiones de la plataforma</p>
                </div>
              </div>

              <CardContent className="p-5">
                <form onSubmit={handleSystemSubmit} className="space-y-4">
                  <FormField 
                    label="Comisión de Plataforma (%)" 
                    icon={Percent} 
                    value={systemSettings.platform_fee_percent} 
                    onChange={(e: any) => setSystemSettings(p => ({...p, platform_fee_percent: e.target.value}))} 
                    type="number" 
                    required 
                    placeholder="0"
                  />
                  
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        Tasa de Cambio Oficial (BCV)
                      </label>
                      <button
                        type="button"
                        disabled={refreshingRate}
                        onClick={async () => {
                          setRefreshingRate(true);
                          try {
                            const res = await api.get('/exchange-rate?refresh=1');
                            const val = Number(res.data.rate);
                            setBcvRate(val.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
                          } catch {
                            setBcvRate('Error al actualizar');
                          } finally {
                            setRefreshingRate(false);
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 disabled:opacity-50 transition-colors cursor-pointer"
                        title="Actualizar tasa desde el BCV"
                      >
                        <RefreshCw className={`w-3 h-3 ${refreshingRate ? 'animate-spin' : ''}`} />
                        <span>{refreshingRate ? 'Actualizando...' : 'Actualizar'}</span>
                      </button>
                    </div>
                    <div className="w-full h-11 px-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-sm font-medium text-slate-800">
                      <span className="font-bold">{bcvRate} Bs. / USD</span>
                      <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-semibold">
                        Automático BCV
                      </span>
                    </div>
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={savingSystem}
                    className={`w-full h-11 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer ${
                      systemSaved 
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                        : 'bg-purple-700 hover:bg-purple-800 text-white'
                    }`}
                  >
                    {systemSaved ? (
                      <>
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Parámetros Guardados
                      </>
                    ) : savingSystem ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Actualizar Sistema
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

          </div>

          {/* Right Column (8 cols): Recaudación / Bank Accounts */}
          <div className="lg:col-span-8">
            <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center gap-3.5 bg-slate-50/70">
                <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    Cuentas Receptoras de Pagos
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cuentas bancarias oficiales donde los pacientes reportan sus transferencias y pagos móviles
                  </p>
                </div>
              </div>

              <CardContent className="p-5 sm:p-8 space-y-6">
                
                {/* 1. Transferencia Bancaria Nacional (Bs.) */}
                <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-4">
                  <div className="flex items-center gap-2.5 text-blue-700 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-200/60">
                    <div className="p-1.5 bg-blue-100 rounded-lg">
                      <Landmark className="w-4 h-4" />
                    </div>
                    <span>Transferencia Bancaria Nacional (Bs.)</span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <BankSelectField 
                      label="Banco" 
                      value={formData.bank_id} 
                      banks={banks}
                      onChange={(id: string, name: string) => setFormData(p => ({...p, bank_id: id, bank_name: name}))} 
                    />
                    <FormField 
                      label="Número de Cuenta (20 dígitos)" 
                      value={formData.bank_account_number} 
                      onChange={handleInputChange('bank_account_number')} 
                      placeholder="0102 0000 00 0000000000"
                    />
                    <FormField 
                      label="Titular de la Cuenta" 
                      value={formData.bank_account_holder} 
                      onChange={handleInputChange('bank_account_holder')} 
                      placeholder="Nombre de la empresa o titular"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <FormField 
                        label="Cédula / RIF" 
                        value={formData.bank_document_id} 
                        onChange={handleInputChange('bank_document_id')} 
                        placeholder="J-12345678-0"
                      />
                      <FormField 
                        label="Tipo de Cuenta" 
                        value={formData.bank_account_type} 
                        onChange={handleInputChange('bank_account_type')} 
                        placeholder="Corriente"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Grid de Pago Móvil y Zelle */}
                <div className="grid md:grid-cols-2 gap-6">
                  
                  {/* Pago Móvil */}
                  <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-4">
                    <div className="flex items-center gap-2.5 text-blue-700 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-200/60">
                      <div className="p-1.5 bg-blue-100 rounded-lg">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <span>Pago Móvil (Bs.)</span>
                    </div>

                    <div className="space-y-3.5">
                      <BankSelectField 
                        label="Banco Emisor/Receptor" 
                        value={formData.pago_movil_bank_id} 
                        banks={banks}
                        onChange={(id: string, name: string) => setFormData(p => ({...p, pago_movil_bank_id: id, pago_movil_bank: name}))} 
                      />
                      <FormField 
                        label="Teléfono Afiliado" 
                        value={formData.pago_movil_phone} 
                        onChange={handleInputChange('pago_movil_phone')} 
                        placeholder="0412 000 0000"
                      />
                      <FormField 
                        label="Cédula de Identidad / RIF" 
                        value={formData.pago_movil_document_id} 
                        onChange={handleInputChange('pago_movil_document_id')} 
                        placeholder="V-12345678"
                      />
                    </div>
                  </div>

                  {/* Zelle */}
                  <div className="p-5 rounded-2xl border border-slate-200/80 bg-slate-50/40 space-y-4">
                    <div className="flex items-center gap-2.5 text-purple-700 font-bold text-xs uppercase tracking-wider pb-2 border-b border-slate-200/60">
                      <div className="p-1.5 bg-purple-100 rounded-lg">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <span>Zelle (USD)</span>
                    </div>

                    <div className="space-y-3.5">
                      <FormField 
                        label="Correo Electrónico Zelle" 
                        value={formData.zelle_email} 
                        onChange={handleInputChange('zelle_email')} 
                        type="email" 
                        placeholder="pagos@vilsalud.com"
                      />
                      <FormField 
                        label="Nombre del Titular" 
                        value={formData.zelle_holder} 
                        onChange={handleInputChange('zelle_holder')} 
                        placeholder="Nombre registrado en Zelle"
                      />
                    </div>
                  </div>

                </div>

                {/* Footer Security Note */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Datos de recaudación oficiales y validados en el sistema</span>
                  </div>
                  <Button 
                    onClick={handleSubmit} 
                    disabled={saving}
                    className="w-full sm:w-auto h-10 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-xs cursor-pointer"
                  >
                    {saving ? 'Guardando...' : 'Guardar Cuentas'}
                  </Button>
                </div>

              </CardContent>
            </Card>
          </div>

        </div>

        {/* Hidden File Input for Avatar */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
      </div>
    </DashboardLayout>
  );
}
