import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { api } from '@/lib/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  ArrowLeft, Calendar, Clock, DollarSign,
  FileText, Pill, AlertCircle,
  Printer, Download, Stethoscope, Activity, Heart, Thermometer,
  Shield, CheckCircle2, ChevronRight, ChevronLeft, User as UserIcon, MessageSquare,
  FileSearch, DownloadCloud, Loader2, UploadCloud, Landmark, Check, CreditCard, Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { notify } from '@/lib/notify';
import { RescheduleAppointmentModal } from '@/components/appointments/RescheduleAppointmentModal';

interface AppointmentData {
  id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  reason: string;
  type: string;
  price_usd: number;
  status_label: string;
  status?: { id: number; name: string; label: string };
  patient?: { id: string; first_name: string; last_name: string; document_id: string; date_of_birth: string; };
  doctor?: { 
    id: string; 
    first_name: string; 
    last_name: string; 
    specialty: any; 
    specialty_name?: string; 
    email: string; 
    avatar_url?: string; 
    digital_signature?: string; 
    digital_stamp?: string; 
    mpps_number?: string; 
  };
  medical_record?: {
    id: string;
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    blood_pressure: string;
    heart_rate: number;
    temperature: number;
    weight: number;
    height: number;
    created_at: string;
  } | null;
  prescription?: {
    id: string;
    medications: Array<{ name: string; dosage: string; frequency: string; duration: string; instructions?: string }>;
    instructions: string;
    valid_until: string;
    created_at: string;
  } | null;
  payment?: { id: string; amount_usd: number; method: string; status: string; reference: string; } | null;
  has_questionnaire?: boolean;
  questionnaire_completed?: boolean;
  medical_responses?: Array<{ id: string; question: { question_text: string }; response_text: string; body_parts: string[] | null }>;
  attachments?: Array<{ id: string; file_url: string; file_name: string; file_type: string }>;
  unread_messages_count?: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  scheduled: { label: 'Programada', color: 'text-blue-600', bg: 'bg-blue-50/50 border-blue-100', icon: Calendar },
  in_progress: { label: 'En Curso', color: 'text-emerald-600', bg: 'bg-emerald-50/50 border-emerald-100', icon: Activity },
  completed: { label: 'Finalizada', color: 'text-slate-600', bg: 'bg-slate-50 border-slate-200', icon: CheckCircle2 },
  cancelled: { label: 'Cancelada', color: 'text-rose-600', bg: 'bg-rose-50 border-rose-100', icon: AlertCircle },
  pending_payment: { label: 'Pago Pendiente', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100', icon: AlertCircle },
  pending_verification: { label: 'Verificando Pago', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-100', icon: Shield },
};

const SOAP_SECTIONS = [
  { key: 'subjective', label: 'S — Subjetivo', desc: 'Síntomas y motivo', color: 'border-l-indigo-500', bg: 'bg-indigo-50/30', printColor: '#6366f1' },
  { key: 'objective', label: 'O — Objetivo', desc: 'Hallazgos del examen', color: 'border-l-fuchsia-500', bg: 'bg-fuchsia-50/30', printColor: '#d946ef' },
  { key: 'assessment', label: 'A — Evaluación', desc: 'Diagnóstico clínico', color: 'border-l-amber-500', bg: 'bg-amber-50/30', printColor: '#f59e0b' },
  { key: 'plan', label: 'P — Plan', desc: 'Tratamiento a seguir', color: 'border-l-emerald-500', bg: 'bg-emerald-50/30', printColor: '#10b981' },
] as const;

function PremiumCard({ title, icon: Icon, children, action }: { title: string; icon: any; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden transition-all duration-200">
      <div className="px-5 sm:px-6 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-blue-50 text-blue-700">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm leading-tight">{title}</h3>
          </div>
        </div>
        {action}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

// ==================== PRINT FUNCTIONS ====================

function getPrintStyles(): string {
  return `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', -apple-system, sans-serif; color: #1e293b; line-height: 1.6; background: #fff; }
    .page { padding: 0; }
    
    .doc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #f1f5f9; }
    .header-left { display: flex; align-items: center; gap: 12px; }
    .logo-img { height: 40px; width: 40px; object-contain: contain; }
    .brand h1 { font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 2px; }
    .brand p { font-size: 11px; color: #64748b; font-weight: 500; }
    
    .status-badge { display: inline-block; padding: 2px 10px; border-radius: 99px; background: #f1f5f9; color: #475569; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
    .meta-box h4 { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 5px; }
    .meta-content { font-size: 13px; color: #334155; }
    .meta-name { font-weight: 700; color: #0f172a; display: block; margin-bottom: 1px; }
    
    .section-title { font-size: 13px; font-weight: 800; color: #0f172a; margin: 15px 0 8px 0; display: flex; align-items: center; gap: 8px; }
    .section-title::after { content: ''; flex: 1; height: 1px; background: #f1f5f9; }
    
    .soap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .soap-card { padding: 12px; border-radius: 10px; background: #f8fafc; border-left: 3px solid #cbd5e1; }
    .soap-label { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }
    .soap-val { font-size: 12px; color: #334155; white-space: pre-wrap; line-height: 1.4; }
    
    .vital-strip { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 15px; }
    .vital-tag { padding: 6px 10px; background: #f1f5f9; border-radius: 6px; font-size: 11px; color: #475569; }
    .vital-tag span { font-weight: 800; color: #0f172a; margin-left: 4px; }
    
    .prescription-list { border: 1px solid #f1f5f9; border-radius: 12px; overflow: hidden; }
    .prescription-item { padding: 10px 15px; border-bottom: 1px solid #f1f5f9; }
    .prescription-item:last-child { border-bottom: none; }
    .med-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; }
    .med-name { font-weight: 800; color: #0f172a; font-size: 13px; }
    .med-dose { font-size: 11px; color: #64748b; font-weight: 600; }
    .med-meta { font-size: 11px; color: #334155; }
    .med-instr { font-size: 11px; color: #94a3b8; font-style: italic; margin-top: 3px; }
    
    .footer { margin-top: 20px; padding-top: 10px; border-top: 1px solid #f1f5f9; text-align: center; }
    .footer p { font-size: 10px; color: #94a3b8; margin-bottom: 2px; }
    .qr-placeholder { margin-top: 10px; font-size: 9px; color: #cbd5e1; }
 
    .signature-box { margin-top: 15px; text-align: center; display: flex; flex-direction: column; align-items: center; }
    .signature-container { position: relative; display: flex; align-items: center; justify-content: center; width: 250px; height: 90px; margin-bottom: 2px; }
    .signature-img { position: absolute; max-height: 70px; max-width: 200px; object-fit: contain; z-index: 20; }
    .stamp-img { position: absolute; max-height: 80px; max-width: 200px; object-fit: contain; z-index: 10; opacity: 0.8; }
    .signature-name { font-size: 13px; font-weight: 800; color: #0f172a; border-top: 1px solid #f1f5f9; padding-top: 5px; display: inline-block; min-width: 250px; margin-top: 5px; }
    .signature-specialty { font-size: 10px; color: #64748b; display: block; margin-top: 1px; }
    
    .print-section { padding: 50px 40px 20px 40px; page-break-after: always; }
    .print-section:last-child { page-break-after: auto; }
    .footer, .signature-box, .soap-card, .prescription-item { page-break-inside: avoid; }
: avoid; }
    
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  `;
}

interface DoctorPrintInfo {
  first_name?: string;
  last_name?: string;
  specialty?: any;
  specialty_name?: string;
  email?: string;
  digital_signature?: string;
  digital_stamp?: string;
  mpps_number?: string;
}

function buildHeaderHtml(apt: AppointmentData, title: string): string {
  const doctor = apt.doctor as DoctorPrintInfo;
  const patient = apt.patient;
  const dateStr = apt.appointment_date || apt.start_time;
  const fmtDate = dateStr ? format(new Date(dateStr), "d 'de' MMMM, yyyy — HH:mm", { locale: es }) : '';

  return `
    <div class="doc-header">
      <div class="header-left">
        <img src="/assets/branding/logo.png" class="logo-img" alt="VilSalud Logo">
        <div class="brand">
          <h1>VilSalud</h1>
          <p>Atención Médica Digital Premium</p>
        </div>
      </div>
      <div style="text-align: right">
        <div class="status-badge">${title}</div>
        <p style="font-size: 11px; color: #94a3b8; margin-top: 8px;">ID Cita: #${apt.id.slice(0, 8)}</p>
      </div>
    </div>
    
    <div class="meta-grid">
      <div class="meta-box">
        <h4>Profesional de la Salud</h4>
        <div class="meta-content">
          <span class="meta-name">Dr. ${doctor?.first_name} ${doctor?.last_name}</span>
          ${typeof doctor?.specialty === 'object' ? (doctor.specialty?.name || '') : (doctor?.specialty_name || doctor?.specialty || '')}<br>
          MPPS: ${doctor?.mpps_number || ''}<br>
          ${doctor?.email || ''}
        </div>
      </div>
      <div class="meta-box">
        <h4>Paciente</h4>
        <div class="meta-content">
          <span class="meta-name">${patient?.first_name} ${patient?.last_name}</span>
          Documento: ${patient?.document_id || 'N/A'}<br>
          Consulta el: ${fmtDate}
        </div>
      </div>
    </div>
  `;
}

function buildMedicalRecordHtml(record: NonNullable<AppointmentData['medical_record']>): string {
  const soapItems = SOAP_SECTIONS.map(s => `
    <div class="soap-card" style="border-left-color: ${s.printColor}; background: #fafafa; margin-bottom: 10px;">
      <div class="soap-label">${s.label}</div>
      <div class="soap-val">${record[s.key as keyof typeof record] || '—'}</div>
    </div>
  `).join('');

  const vitals: string[] = [];
  if (record.blood_pressure) vitals.push(`<div class="vital-tag">Presión: <span>${record.blood_pressure}</span></div>`);
  if (record.heart_rate) vitals.push(`<div class="vital-tag">FC: <span>${record.heart_rate} bpm</span></div>`);
  if (record.temperature) vitals.push(`<div class="vital-tag">Temp: <span>${record.temperature} °C</span></div>`);
  if (record.weight) vitals.push(`<div class="vital-tag">Peso: <span>${record.weight} kg</span></div>`);
  if (record.height) vitals.push(`<div class="vital-tag">Altura: <span>${record.height} cm</span></div>`);

  return `
    <div class="section-title">Informe Clínico SOAP</div>
    <div class="soap-grid">${soapItems}</div>
    ${vitals.length > 0 ? `<div class="section-title">Constantes Vitales</div><div class="vital-strip">${vitals.join('')}</div>` : ''}
  `;
}

function buildPrescriptionHtml(prescription: NonNullable<AppointmentData['prescription']>): string {
  const medsHtml = prescription.medications.map((med) => `
    <div class="prescription-item">
      <div class="med-row">
        <span class="med-name">${med.name}</span>
        <span class="med-dose">${med.dosage}</span>
      </div>
      <div class="med-meta">${med.frequency} • Durante ${med.duration}</div>
      ${med.instructions ? `<div class="med-instr">${med.instructions}</div>` : ''}
    </div>
  `).join('');

  let validStr = '';
  try { validStr = format(new Date(prescription.valid_until), "d 'de' MMM, yyyy", { locale: es }); } catch { /* empty */ }

  return `
    <div class="section-title">Receta y Medicación</div>
    <div class="prescription-list">${medsHtml}</div>
    ${prescription.instructions ? `
      <div class="meta-box" style="margin-top: 20px;">
        <h4>Instrucciones Generales</h4>
        <div class="meta-content">${prescription.instructions}</div>
      </div>
    ` : ''}
    <div style="margin-top: 20px; font-size: 11px; color: #64748b; font-weight: 500;">
      Vigencia hasta: <span style="color:#0f172a; font-weight:700;">${validStr}</span>
    </div>
  `;
}

function buildFooterHtml(doctor: DoctorPrintInfo | undefined): string {
  return `
    <div class="footer">
      <div class="signature-box" style="margin-bottom: 40px;">
        <div class="signature-container">
          ${doctor?.digital_stamp ? `<img src="${doctor.digital_stamp}" class="stamp-img" alt="Sello">` : ''}
          ${doctor?.digital_signature ? `<img src="${doctor.digital_signature}" class="signature-img" alt="Firma">` : '<div style="height: 60px;"></div>'}
        </div>
        <div class="signature-name">Dr. ${doctor?.first_name} ${doctor?.last_name}</div>
        <div class="signature-specialty">${typeof doctor?.specialty === 'object' ? (doctor.specialty?.name || '') : (doctor?.specialty_name || doctor?.specialty || '')} - MPPS: ${doctor?.mpps_number || ''}</div>
      </div>
      <p>© VilSalud — Consulta Digital Certificada</p>
      <p style="color:#cbd5e1;">Fecha de emisión: ${new Date().toLocaleDateString('es-VE')}</p>
      <div class="qr-placeholder">CÓDIGO DE VERIFICACIÓN DIGITAL — #${Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
    </div>
  `;
}

function openPrintWindow(htmlBody: string) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) { notify.error('Por favor permite las ventanas emergentes para imprimir'); return; }
  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Documento Médico</title>
        <style>${getPrintStyles()}</style>
      </head>
      <body>
        <div class="page">${htmlBody}</div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 500);
}

// ==================== COMPONENT ====================

export default function PatientAppointmentDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [appointment, setAppointment] = useState<AppointmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);

  useEffect(() => {
    if (!authService.isAuthenticated()) { navigate('/auth/login'); return; }
    const currentUser = authService.getUser();
    if (!currentUser || currentUser.type !== 'patient') {
      navigate(`/dashboard/${currentUser?.type || 'doctor'}`);
      return;
    }
    setUser(currentUser);
    loadAppointment();
    api.get('/banks').then(r => setBanks(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, [id, navigate]);

  const [banks, setBanks] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [paymentInstructions, setPaymentInstructions] = useState<any>(null);
  const [paymentData, setPaymentData] = useState({ 
    reference: '', 
    phone: '', 
    bank_name: '',
    date: new Date().toISOString().split('T')[0],
    proof_url: ''
  });
  const [uploadingProof, setUploadingProof] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);

  const loadAppointment = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/appointments/${id}?t=${Date.now()}`);
      const data = response.data;
      if (!data.has_questionnaire && ((data.medical_responses && data.medical_responses.length > 0) || (data.medicalResponses && data.medicalResponses.length > 0))) {
        data.has_questionnaire = true;
      }
      setAppointment(data);

      if (response.data.status?.name === 'pending_payment' && response.data.payment) {
        try {
          const instRes = await api.get(`/payments/${response.data.payment.id}/instructions`);
          setPaymentInstructions(instRes.data.instructions);
        } catch { console.warn('No instructions found'); }
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Error al cargar la cita');
    } finally {
      setLoading(false);
    }
  };

  const handleProofUpload = async (file: File) => {
    if (!file) return;
    setUploadingProof(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/payments/upload-proof', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPaymentData(prev => ({ ...prev, proof_url: res.data.url }));
      notify.success('Comprobante subido exitosamente.');
    } catch (err: any) {
      console.error('Error uploading proof:', err);
      notify.error(err?.response?.data?.message || 'Error al subir el comprobante.');
    } finally {
      setUploadingProof(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleProofUpload(file);
  };

  const handleConfirmPayment = async () => {
    if (!appointment?.payment?.id || !paymentData.reference) return;

    setSubmittingPayment(true);
    try {
      const payload: any = {
        reference_number: paymentData.reference,
        payment_date: paymentData.date,
      };
      if (paymentData.phone) payload.payment_phone = paymentData.phone;
      if (paymentData.bank_name) payload.bank_name = paymentData.bank_name;
      if (paymentData.proof_url) payload.proof_url = paymentData.proof_url;

      await api.post(`/payments/${appointment.payment.id}/confirm`, payload);
      notify.success('Pago registrado correctamente. Notificaremos al doctor.');
      loadAppointment(); // Recargar para actualizar los nuevos estados
    } catch (error: any) {
      console.error('Error confirming payment:', error);
      notify.error(error.response?.data?.message || 'Error al confirmar el pago.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const printMedicalRecord = () => {
    if (!appointment?.medical_record) return;
    const html = buildHeaderHtml(appointment, 'Informe Médico') + buildMedicalRecordHtml(appointment.medical_record) + buildFooterHtml(appointment.doctor);
    openPrintWindow(html);
  };

  const printPrescription = () => {
    if (!appointment?.prescription) return;
    const html = buildHeaderHtml(appointment, 'Receta Médica') + buildPrescriptionHtml(appointment.prescription) + buildFooterHtml(appointment.doctor);
    openPrintWindow(html);
  };

  const printAll = () => {
    if (!appointment) return;
    let body = "";
    
    if (appointment.medical_record) {
        body += '<div class="print-section">';
        body += buildHeaderHtml(appointment, 'Informe Médico');
        body += buildMedicalRecordHtml(appointment.medical_record);
        body += buildFooterHtml(appointment.doctor);
        body += '</div>';
    }

    if (appointment.prescription) {
        body += '<div class="print-section">';
        body += buildHeaderHtml(appointment, 'Receta Médica');
        body += buildPrescriptionHtml(appointment.prescription);
        body += buildFooterHtml(appointment.doctor);
        body += '</div>';
    }

    openPrintWindow(body);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 bg-blue-600 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <DashboardLayout user={user}>
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
          <div className="w-20 h-20 rounded-full bg-rose-50 flex items-center justify-center mb-6">
            <AlertCircle className="h-10 w-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Oops! Algo salió mal</h2>
          <p className="text-slate-500 mb-8 max-w-xs text-center">{error || 'No pudimos encontrar los detalles de esta cita.'}</p>
          <Link to="/dashboard/patient/appointments" className="px-8 py-3 bg-slate-900 text-white rounded-2xl font-semibold transition-all hover:bg-slate-800 shadow-lg shadow-slate-900/20 active:scale-95">
            Volver a mis citas
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const statusName = appointment.status?.name || '';
  const statusCfg = STATUS_CONFIG[statusName] || STATUS_CONFIG['scheduled'];
  const StatusIcon = statusCfg.icon;
  const appointmentDate = appointment.appointment_date || appointment.start_time;
  const formattedDate = appointmentDate ? format(new Date(appointmentDate), "EEEE, d 'de' MMMM", { locale: es }) : '—';
  const formattedYear = appointmentDate ? format(new Date(appointmentDate), "yyyy") : '';
  const formattedTime = appointmentDate ? format(new Date(appointmentDate), 'HH:mm') : '—';

  const record = appointment.medical_record;
  const prescription = appointment.prescription;

  return (
    <DashboardLayout user={user}>
      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
          <div className="flex items-center gap-3.5">
            <Link
              to="/dashboard/patient/appointments"
              className="p-2.5 bg-white border border-slate-200/80 rounded-xl hover:bg-slate-50 transition-all shadow-xs text-slate-600 hover:text-slate-900"
              title="Regresar a mis citas"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${statusCfg.bg} ${statusCfg.color} flex items-center gap-1.5`}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  <span>{statusCfg.label}</span>
                </div>
                <span className="text-xs text-slate-400 font-mono">#{appointment.id.slice(0, 8)}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Detalle de la Consulta
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-normal">
                {formattedDate} de {formattedYear} • {formattedTime} hrs
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {statusName !== 'completed' && statusName !== 'cancelled' && (
              <Button
                onClick={() => setIsRescheduleOpen(true)}
                variant="outline"
                className="h-10 px-4 rounded-xl border-slate-200 font-bold text-xs hover:bg-blue-50 hover:text-blue-700 text-slate-700 transition-all cursor-pointer"
              >
                <Calendar className="h-4 w-4 mr-1.5" />
                <span>Reagendar Cita</span>
              </Button>
            )}
            {(record || prescription) && (
              <>
                <Button
                  onClick={printAll}
                  className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer"
                >
                  <Printer className="h-4 w-4 mr-1.5" />
                  <span>Historia Médica</span>
                </Button>
                {prescription && (
                  <Button
                    onClick={printPrescription}
                    className="h-10 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-all shadow-sm cursor-pointer"
                  >
                    <Download className="h-4 w-4 mr-1.5" />
                    <span>Receta Médica</span>
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 w-full min-w-0">
          {/* Main Info Column */}
          <div className="w-full min-w-0 lg:col-span-2 space-y-6">
            {/* CTA: Completar Pago */}
            {appointment.status?.name === 'pending_payment' && appointment.payment && (
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                {/* Banner de Estado de Pago */}
                <div className="p-5 sm:p-6 rounded-xl bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 text-white shadow-xs flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                  <div className="h-12 w-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/25 shadow-xs">
                    <Clock className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-center sm:text-left flex-1">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider mb-1">
                      Pago Pendiente de Confirmación
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                      Reserva iniciada por {appointment.payment.method === 'pago_movil' ? 'Pago Móvil' : appointment.payment.method === 'zelle' ? 'Zelle' : 'Transferencia Bancaria'}
                    </h2>
                    <p className="text-blue-100 text-xs sm:text-sm mt-0.5 font-normal leading-relaxed">
                      Monto a transferir: <strong className="text-white font-bold">${appointment.payment.amount_usd} USD</strong>. Registra tu comprobante para validar tu cita.
                    </p>
                  </div>
                </div>

                {/* Datos para realizar el pago */}
                {paymentInstructions && (
                  <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
                    <div className="flex items-center gap-2 text-blue-700 text-xs font-bold uppercase tracking-wider pb-3 border-b border-slate-100">
                      <Landmark className="h-4 w-4" />
                      <span>Datos Oficiales para Realizar el Pago</span>
                    </div>

                    {appointment.payment.method === 'pago_movil' && (
                      <div className="grid sm:grid-cols-3 gap-4 pt-1">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Banco Destino</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.bank || 'Banesco'}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Teléfono Receptor</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.phone}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Cédula / RIF</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.document_id}</p>
                        </div>
                      </div>
                    )}

                    {appointment.payment.method === 'zelle' && (
                      <div className="grid sm:grid-cols-2 gap-4 pt-1">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Correo Zelle</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.email}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Titular de la Cuenta</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.holder}</p>
                        </div>
                      </div>
                    )}

                    {appointment.payment.method === 'bank_transfer' && (
                      <div className="grid sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Banco</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.bank_name}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Número de Cuenta</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5 font-mono">{paymentInstructions.details?.account_number}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Titular</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.account_holder}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-[11px] text-slate-400 font-semibold uppercase">Documento</p>
                          <p className="text-sm font-bold text-slate-800 mt-0.5">{paymentInstructions.details?.document_id}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Formulario Registrar Comprobante */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="p-2 bg-blue-100/70 text-blue-700 rounded-xl">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-tight">Registrar Comprobante de Pago</h3>
                      <p className="text-xs text-slate-500">Ingresa los datos de la transferencia o pago realizado</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Selector de Banco */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Banco Emisor</label>
                      <select
                        value={paymentData.bank_name}
                        onChange={(e) => setPaymentData({ ...paymentData, bank_name: e.target.value })}
                        className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-800 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all cursor-pointer"
                      >
                        <option value="">Seleccione el banco emisor...</option>
                        {banks.map((b) => (
                          <option key={b.id} value={b.name}>{b.code} - {b.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Número de Referencia */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Número de Referencia *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. últimos 6 dígitos o ID"
                        value={paymentData.reference}
                        onChange={(e) => setPaymentData({ ...paymentData, reference: e.target.value })}
                        className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-800 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all"
                      />
                    </div>

                    {/* Fecha del Pago */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">Fecha del Pago</label>
                      <input
                        type="date"
                        value={paymentData.date}
                        onChange={(e) => setPaymentData({ ...paymentData, date: e.target.value })}
                        className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-800 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all"
                      />
                    </div>

                    {/* Teléfono Emisor si es Pago Móvil */}
                    {appointment.payment.method === 'pago_movil' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Teléfono Emisor</label>
                        <input
                          type="text"
                          placeholder="Ej. 0414 123 4567"
                          value={paymentData.phone}
                          onChange={(e) => setPaymentData({ ...paymentData, phone: e.target.value })}
                          className="w-full h-11 px-3.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-800 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-all"
                        />
                      </div>
                    )}
                  </div>

                  {/* Subir Archivo de Pago */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Comprobante de Pago (Captura o PDF)
                    </label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={handleFileSelect}
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                        paymentData.proof_url
                          ? 'border-emerald-500 bg-emerald-50/50'
                          : 'border-slate-200 hover:border-blue-500 bg-slate-50/50'
                      }`}
                    >
                      {uploadingProof ? (
                        <div className="flex items-center gap-2 text-blue-700 font-semibold text-sm py-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>Subiendo comprobante...</span>
                        </div>
                      ) : paymentData.proof_url ? (
                        <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm py-2">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          <span>Comprobante adjuntado con éxito (Clic para cambiar)</span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center justify-center text-slate-400 mb-1">
                            <UploadCloud className="h-7 w-7 text-blue-600" />
                          </div>
                          <p className="text-xs font-semibold text-slate-700">
                            Haz clic aquí para seleccionar o arrastra tu comprobante
                          </p>
                          <p className="text-[11px] text-slate-400 font-medium">Formatos: JPG, PNG o PDF (Máx. 2MB)</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={handleConfirmPayment}
                    disabled={submittingPayment || !paymentData.reference}
                    className="w-full h-11 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                  >
                    {submittingPayment ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Confirmando Pago...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Confirmar y Registrar Pago
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
            
            {/* CTA: Questionnaire */}
            {appointment.status?.name !== 'pending_payment' && 
             appointment.status?.name !== 'cancelled' && 
             !appointment.has_questionnaire &&
             (!appointment.medical_responses || appointment.medical_responses.length === 0) &&
             (!(appointment as any).medicalResponses || (appointment as any).medicalResponses.length === 0) && (
              <div className="p-6 md:p-8 rounded-3xl md:rounded-[2rem] bg-gradient-to-br from-primary to-indigo-600 text-white shadow-2xl shadow-primary/20 animate-in zoom-in-95 duration-500 relative overflow-hidden group">
                <div className="absolute right-[-20px] top-[-20px] opacity-10 transition-transform group-hover:scale-110 duration-700">
                  <FileText className="h-48 w-48" />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                  <div className="h-20 w-20 bg-white/20 backdrop-blur-xl rounded-[1.5rem] flex items-center justify-center">
                    <Activity className="h-10 w-10 text-white" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-black mb-2 uppercase tracking-tight">Cuestionario Médico Pendiente</h2>
                    <p className="text-blue-100 font-medium leading-relaxed">
                      Para que el Dr. {appointment.doctor?.first_name} pueda prepararse mejor para su consulta, por favor responda unas breves preguntas sobre su salud.
                    </p>
                  </div>
                  <Link to={`/dashboard/patient/appointments/${appointment.id}/questionnaire`} className="shrink-0 w-full md:w-auto">
                    <Button className="w-full h-14 px-8 rounded-2xl bg-white text-primary hover:bg-white/90 font-black text-lg gap-2 shadow-xl shadow-black/10 active:scale-95 transition-all">
                      Completar Ahora
                      <ChevronRight className="h-6 w-6" />
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {/* Appointment Info */}
            <PremiumCard 
              title="Resumen de Consulta" 
              icon={Calendar}
              action={
                statusName !== 'completed' && statusName !== 'cancelled' ? (
                  <button
                    onClick={() => setIsRescheduleOpen(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs flex items-center gap-1.5 transition-colors border border-blue-100"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Reagendar</span>
                  </button>
                ) : undefined
              }
            >
              <div className="grid sm:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Motivo de Consulta</p>
                    <p className="text-slate-800 font-semibold leading-relaxed text-lg">
                      {appointment.reason || 'Consulta médica general'}
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-600">
                      <Clock className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Duración</p>
                      <p className="text-slate-800 font-bold">30 - 45 Minutos</p>
                    </div>
                  </div>
                </div>

                {appointment.doctor && (
                  <div className="space-y-6">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Profesional Asignado</p>
                    <div className="flex items-center gap-5 p-2 pr-6 rounded-3xl bg-blue-50/50 border border-blue-100/50">
                      <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-black text-xl overflow-hidden">
                        {appointment.doctor.avatar_url ? (
                          <img src={appointment.doctor.avatar_url} alt="Dr." className="w-full h-full object-cover" />
                        ) : <UserIcon className="h-8 w-8" />}
                      </div>
                      <div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-blue-900 font-extrabold text-lg leading-tight">
                              Dr. {appointment.doctor.first_name} {appointment.doctor.last_name}
                            </p>
                            <p className="text-blue-600 font-bold text-sm tracking-wide">
                              {typeof appointment.doctor.specialty === 'object' 
                                ? (appointment.doctor.specialty?.name || 'Generalista')
                                : (appointment.doctor.specialty_name || appointment.doctor.specialty || 'Generalista')}
                            </p>
                          </div>
                          <Link to={`/dashboard/patient/chat?doctor=${appointment.doctor.id}&appointment=${appointment.id}`} className="ml-4">
                            <button className="relative p-3 bg-white text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm border border-blue-100 group/chat">
                              <MessageSquare className="h-5 w-5" />
                              {Number(appointment.unread_messages_count) > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-lg border-2 border-white animate-bounce">
                                  {appointment.unread_messages_count}
                                </span>
                              )}
                            </button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </PremiumCard>

            {/* ========== MEDICAL RECORD ========== */}
            {record && (
              <PremiumCard
                title="Informe Clínico Digital"
                icon={Stethoscope}
                action={
                  <button
                    onClick={printMedicalRecord}
                    className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                    title="Imprimir informe"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                }
              >
                <div className="space-y-8">
                  {/* SOAP Sections */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    {SOAP_SECTIONS.map(({ key, label, desc, color, bg }) => {
                      const value = record[key as keyof typeof record] as string;
                      if (!value) return null;
                      return (
                        <div key={key} className={`${bg} border-l-4 ${color} rounded-2xl p-6 transition-transform hover:scale-[1.02] duration-300`}>
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tighter">{label}</h4>
                            <CheckCircle2 className="h-4 w-4 text-slate-300" />
                          </div>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 italic">{desc}</p>
                          <p className="text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">{value}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Vitals */}
                  {(record.blood_pressure || record.heart_rate || record.temperature || record.weight || record.height) && (
                    <div className="pt-8 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-6">
                        <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-3">
                          <Activity className="h-5 w-5 text-blue-500" />
                          Biometría y Constantes
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                        {record.blood_pressure && (
                          <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 flex flex-col items-center justify-center text-center group cursor-default">
                            <Heart className="h-6 w-6 text-rose-500 mb-2 transition-transform group-hover:scale-110" />
                            <p className="text-[10px] font-bold text-rose-400 uppercase">Presión</p>
                            <p className="text-sm font-black text-rose-900 tracking-tighter">{record.blood_pressure}</p>
                          </div>
                        )}
                        {record.heart_rate && (
                          <div className="p-4 rounded-2xl bg-pink-50/50 border border-pink-100 flex flex-col items-center justify-center text-center group cursor-default">
                            <Activity className="h-6 w-6 text-pink-500 mb-2 transition-transform group-hover:scale-110" />
                            <p className="text-[10px] font-bold text-pink-400 uppercase">Frecuencia</p>
                            <p className="text-sm font-black text-pink-900 tracking-tighter">{record.heart_rate} <span className="text-[10px]">bpm</span></p>
                          </div>
                        )}
                        {record.temperature && (
                          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 flex flex-col items-center justify-center text-center group cursor-default">
                            <Thermometer className="h-6 w-6 text-amber-500 mb-2 transition-transform group-hover:scale-110" />
                            <p className="text-[10px] font-bold text-amber-500 uppercase">Temp.</p>
                            <p className="text-sm font-black text-amber-900 tracking-tighter">{record.temperature} <span className="text-[10px]">°C</span></p>
                          </div>
                        )}
                        {record.weight && (
                          <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex flex-col items-center justify-center text-center group cursor-default">
                            <div className="h-6 w-6 bg-blue-500 rounded-lg flex items-center justify-center text-white text-[10px] font-black mb-2 transition-transform group-hover:scale-110">KG</div>
                            <p className="text-[10px] font-bold text-blue-400 uppercase">Peso</p>
                            <p className="text-sm font-black text-blue-900 tracking-tighter">{record.weight}</p>
                          </div>
                        )}
                        {record.height && (
                          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-col items-center justify-center text-center group cursor-default">
                            <div className="h-6 w-6 bg-emerald-500 rounded-lg flex items-center justify-center text-white text-[10px] font-black mb-2 transition-transform group-hover:scale-110">CM</div>
                            <p className="text-[10px] font-bold text-emerald-400 uppercase">Altura</p>
                            <p className="text-sm font-black text-emerald-900 tracking-tighter">{record.height}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </PremiumCard>
            )}

            {!record && statusName === 'completed' && (
              <div className="p-10 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center bg-slate-50/50">
                <FileText className="h-12 w-12 text-slate-300 mb-4" />
                <h3 className="font-bold text-slate-700">Informe Médico Pendiente</h3>
                <p className="text-slate-500 text-sm max-w-xs mt-2">El doctor está redactando su informe. Estará disponible en unos instantes.</p>
              </div>
            )}

            {/* ========== MEDICAL QUESTIONNAIRE RESULTS ========== */}
            {((appointment.medical_responses && appointment.medical_responses.length > 0) || ((appointment as any).medicalResponses && (appointment as any).medicalResponses.length > 0)) && (
              <PremiumCard title="Información de Triage / Cuestionario" icon={FileSearch}>
                <div className="space-y-10">
                  <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-8">
                      {(appointment.medical_responses || (appointment as any).medicalResponses).map((resp: any) => (
                        <div key={resp.id} className="space-y-2 group">
                          <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest transition-colors group-hover:text-primary">
                            {resp.question?.question_text || 'Antecedente Patológico / Pregunta Médica'}
                          </h4>
                          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100/50 text-slate-700 font-medium leading-relaxed shadow-sm">
                            {resp.response_text || 'Sin respuesta'}
                            {Array.isArray(resp.body_parts) && resp.body_parts.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-4">
                                {resp.body_parts.map((part) => (
                                  <Badge key={part} variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-200 border-none px-3 py-1 rounded-full font-bold">
                                    {part}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {appointment.attachments && appointment.attachments.length > 0 && (
                      <div className="space-y-6">
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
                            <DownloadCloud className="h-5 w-5 text-primary" />
                            Archivos Adjuntos ({appointment.attachments.length})
                        </h4>
                        <div className="grid grid-cols-1 gap-4">
                          {appointment.attachments.map((file) => (
                            <a 
                                key={file.id} 
                                href={file.file_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group"
                            >
                              <div className="flex items-center gap-4">
                                <div className="h-10 w-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                  <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{file.file_name}</p>
                                  <p className="text-[10px] text-slate-400 font-bold uppercase">{file.file_type ? file.file_type.split('/')[1] : 'FILE'}</p>
                                </div>
                              </div>
                              <Download className="h-4 w-4 text-slate-300 group-hover:text-primary" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </PremiumCard>
            )}
          </div>

          {/* Right Column: Prescription & Others */}
          <div className="space-y-8">
            {/* ========== PRESCRIPTION ========== */}
            {prescription ? (
              <PremiumCard
                title="Receta Médica"
                icon={Pill}
                action={
                  <button
                    onClick={printPrescription}
                    className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                    title="Imprimir receta"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                }
              >
                <div className="space-y-6">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center justify-between">
                    Medicamentos
                    <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-md text-[10px]">
                      {prescription.medications.length} ÍTEMS
                    </span>
                  </p>

                  <div className="space-y-4">
                    {prescription.medications.map((med, i) => (
                      <div key={i} className="relative p-5 rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden group hover:border-blue-200 transition-colors">
                        <div className="absolute right-[-10px] top-[-10px] text-slate-50 group-hover:text-blue-50 transition-colors">
                          <Pill className="h-20 w-20" />
                        </div>
                        <div className="relative">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">
                              {i + 1}
                            </div>
                            <h5 className="font-extrabold text-slate-900 transition-colors group-hover:text-blue-600">{med.name}</h5>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Dosis</p>
                              <p className="text-xs font-bold text-slate-700">{med.dosage}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Frecuencia</p>
                              <p className="text-xs font-bold text-slate-700">{med.frequency}</p>
                            </div>
                          </div>
                          {med.instructions && (
                            <p className="mt-3 pt-3 border-t border-slate-50 text-[11px] text-slate-500 font-medium italic">
                              "{med.instructions}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {prescription.instructions && (
                    <div className="p-5 rounded-2xl bg-blue-50 border border-blue-100/50">
                      <p className="text-xs font-bold text-blue-600 uppercase mb-2">Instrucciones</p>
                      <p className="text-xs text-blue-800 font-medium leading-relaxed">{prescription.instructions}</p>
                    </div>
                  )}

                  <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400 uppercase">Vencimiento</span>
                    <span className="text-xs font-extrabold text-rose-600 bg-rose-50 px-3 py-1 rounded-lg">
                      {format(new Date(prescription.valid_until), "d 'de' MMM, yyyy", { locale: es })}
                    </span>
                  </div>
                </div>
              </PremiumCard>
            ) : statusName === 'completed' && (
              <div className="p-8 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center bg-slate-50/50">
                <Pill className="h-10 w-10 text-slate-300 mb-3" />
                <h4 className="font-bold text-slate-700 text-sm">Receta no emitida</h4>
                <p className="text-slate-400 text-xs mt-1">Si el doctor indicó medicación, aparecerá aquí.</p>
              </div>
            )}

            {/* Support Card */}
            <div className="p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl shadow-blue-200 relative overflow-hidden group">
              <div className="absolute right-[-20px] bottom-[-20px] opacity-10 transition-transform group-hover:scale-110 duration-500">
                <Shield className="h-40 w-40" />
              </div>
              <div className="relative z-10">
                <h4 className="font-black text-xl mb-2 italic">Ayuda Médica</h4>
                <p className="text-blue-100 text-xs font-medium mb-6 leading-relaxed">
                  Si tiene dudas sobre su tratamiento o presenta efectos secundarios, contacte a soporte.
                </p>
                <a
                  href="https://wa.me/584242107027"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-white text-blue-600 rounded-2xl font-black flex items-center justify-center gap-3 transition-all hover:bg-blue-50 active:scale-95 shadow-lg shadow-blue-500/10"
                >
                  Contactar Soporte
                  <ChevronRight className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {appointment && appointment.doctor && (
        <RescheduleAppointmentModal
          isOpen={isRescheduleOpen}
          onClose={() => setIsRescheduleOpen(false)}
          appointmentId={appointment.id}
          doctorId={appointment.doctor.id}
          doctorName={`${appointment.doctor.first_name} ${appointment.doctor.last_name}`}
          currentDate={formattedDate ? `${formattedDate} (${formattedTime} hrs)` : undefined}
          onSuccess={(updated) => {
            setAppointment(updated);
            loadAppointment();
          }}
        />
      )}
    </DashboardLayout>
  );
}
