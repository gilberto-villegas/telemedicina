import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { authService, User } from '@/lib/auth';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Check, AlertCircle, Stethoscope, Clock, Calendar as CalendarIcon, FileUp, Loader2, FileText, CheckCircle } from 'lucide-react';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface Slot {
  time: string;
  available: boolean;
  is_booked?: boolean;
}

interface Doctor {
  id: string;
  first_name: string;
  last_name: string;
  specialty: string;
  consultation_price_usd: number;
}

export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const type = queryParams.get('type') || 'videoconsulta'; // Default to video if not specified
  const [user, setUser] = useState<User | null>(null);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(startOfToday());
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reason, setReason] = useState('');
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  
  // Drag & Drop States
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  
  // Payment States
  const [step, setStep] = useState<'datetime' | 'payment' | 'confirmation'>('datetime');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [paymentInstructions, setPaymentInstructions] = useState<any>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);
  const [appointmentId, setAppointmentId] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState({
    reference: '',
    phone: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    const currentUser = authService.getUser();
    if (!currentUser || currentUser.type !== 'patient') {
      navigate('/auth/login');
      return;
    }
    setUser(currentUser);
    loadDoctor();
    loadExchangeRate();
  }, [id]);

  const loadExchangeRate = async () => {
    try {
      const response = await api.get('/exchange-rate');
      setExchangeRate(response.data.rate);
    } catch (error) {
      console.error('Error loading exchange rate:', error);
    }
  };

  useEffect(() => {
    if (doctor) {
      loadSlots();
    }
  }, [selectedDate, doctor]);

  const loadDoctor = async () => {
    try {
      const response = await api.get(`/doctors/${id}`);
      setDoctor(response.data);
    } catch (error) {
      console.error('Error loading doctor:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async () => {
    setLoadingSlots(true);
    try {
      const formattedDate = format(selectedDate, 'yyyy-MM-dd');
      const response = await api.get(`/doctors/${id}/slots`, {
        params: { date: formattedDate }
      });
      setSlots(response.data.slots || []);
      setSelectedSlot(null);
      setStep('datetime');
    } catch (error) {
      console.error('Error loading slots:', error);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    
    setUploadingProof(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/payments/upload-proof', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setProofUrl(response.data.url);
      notify.success('Comprobante subido exitosamente.');
    } catch (error) {
      console.error('Error uploading proof:', error);
      notify.error('Error al subir el comprobante. Inténtalo de nuevo.');
    } finally {
      setUploadingProof(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleCreateAppointmentAndPayment = async () => {
    if (!selectedSlot || !selectedMethod) return;

    setSubmitting(true);
    try {
      // 1. Create Appointment (status: scheduled, but pending payment)
      const appointmentDate = `${format(selectedDate, 'yyyy-MM-dd')} ${selectedSlot}:00`;
      const appoResponse = await api.post('/appointments', {
        doctor_id: id,
        appointment_date: appointmentDate,
        reason: reason || 'Consulta médica',
        duration_minutes: 30,
        type: type // Send selected type to backend
      });

      const appointmentId = appoResponse.data.appointment.id;
      setAppointmentId(appointmentId);

      // 2. Create Payment Intent
      const paymentResponse = await api.post('/payments/intent', {
        appointment_id: appointmentId,
        method: selectedMethod
      });

      setPaymentId(paymentResponse.data.payment.id);
      setPaymentInstructions(paymentResponse.data.instructions);
      setStep('payment');
    } catch (error: any) {
      console.error('Error in flow:', error);
      notify.error(error.response?.data?.message || 'Error al procesar la solicitud.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!paymentId || !paymentData.reference) return;

    setSubmitting(true);
    try {
      await api.post(`/payments/${paymentId}/confirm`, {
        reference_number: paymentData.reference,
        payment_date: paymentData.date,
        payment_phone: paymentData.phone,
        proof_url: proofUrl,
      });
      notify.success('Pago confirmado exitosamente.');
      setStep('confirmation');
    } catch (error: any) {
      console.error('Error confirming payment:', error);
      notify.error('Error al confirmar el pago.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoToQuestionnaire = async () => {
    if (appointmentId) {
      navigate(`/dashboard/patient/appointments/${appointmentId}/questionnaire`);
    } else {
      navigate('/dashboard/patient/appointments');
    }
  };

  const handleFinalBooking = async () => {
    navigate('/dashboard/patient/appointments');
  };

  if (loading || !user || !doctor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const next7Days = Array.from({ length: 7 }, (_, i) => addDays(startOfToday(), i));

  return (
    <DashboardLayout user={user}>
      <div className="max-w-4xl mx-auto space-y-6 w-full min-w-0">
        <Link 
          to="/dashboard/patient/doctors"
          className="group inline-flex items-center gap-2 text-slate-500 hover:text-blue-700 transition-colors mb-2"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider">Volver a Médicos</span>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full min-w-0">
          {/* Doctor Info Sidebar */}
          <div className="w-full min-w-0 space-y-6">
            <Card className="overflow-hidden border border-slate-200/80 shadow-sm bg-white rounded-2xl w-full min-w-0">
              <CardContent className="p-5 sm:p-6 text-center space-y-4">
                <div className="h-20 w-20 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto shadow-xs border border-blue-100">
                  <Stethoscope className="h-10 w-10 text-blue-700" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">Dr. {doctor.first_name} {doctor.last_name}</h2>
                  <p className="text-blue-700 font-semibold text-sm">{doctor.specialty}</p>
                </div>
                <div className="pt-1">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-block",
                    type === 'videoconsulta' ? "bg-blue-100 text-blue-700" :
                    type === 'teleconsulta' ? "bg-emerald-100 text-emerald-700" :
                    "bg-purple-100 text-purple-700"
                  )}>
                    {type === 'videoconsulta' ? 'Videoconsulta' : 'Teleconsulta'}
                  </span>
                </div>
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Costo de Consulta</p>
                  <p className="text-2xl sm:text-3xl font-black text-blue-700 mt-1">${doctor.consultation_price_usd} USD</p>
                  {exchangeRate && (
                    <div className="mt-2 space-y-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tasa BCV: {exchangeRate.toLocaleString('es-VE', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} BS</p>
                      <p className="text-base sm:text-lg font-bold text-slate-700 tracking-tight italic">
                        ≈ {(doctor.consultation_price_usd * exchangeRate).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} VES
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="border border-slate-200/80 rounded-2xl bg-white shadow-xs">
              <CardHeader className="p-4 sm:p-5 pb-2">
                <CardTitle className="text-xs font-bold uppercase text-slate-500 tracking-wider">Nota importante</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 pt-0">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Las citas tienen una duración estándar de 30 minutos. Asegúrate de estar disponible 5 minutos antes de la hora seleccionada.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="w-full min-w-0 md:col-span-2 space-y-6">
            {step === 'datetime' && (
              <>
                <Card className="border border-slate-200/80 shadow-xs bg-white rounded-2xl w-full min-w-0 overflow-hidden">
                  <CardHeader className="p-4 sm:p-6 pb-2">
                    <CardTitle className="text-lg sm:text-xl font-bold text-slate-900">1. Selecciona una Fecha</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0 w-full min-w-0 overflow-hidden">
                    <div className="w-full min-w-0 overflow-x-auto pb-3 pt-1 scrollbar-hide">
                      <div className="flex gap-2.5 sm:gap-3 w-max">
                        {next7Days.map((date) => (
                          <button
                            key={date.toISOString()}
                            onClick={() => setSelectedDate(date)}
                            className={cn(
                              "flex flex-col items-center justify-center w-20 h-22 sm:h-24 rounded-2xl border-2 transition-all duration-200 shrink-0",
                              isSameDay(date, selectedDate)
                                ? "bg-blue-700 border-blue-700 text-white shadow-md shadow-blue-700/20 scale-102"
                                : "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-700"
                            )}
                          >
                            <span className="text-[11px] font-bold uppercase opacity-80">
                              {format(date, 'eee', { locale: es })}
                            </span>
                            <span className="text-xl sm:text-2xl font-black">{format(date, 'd')}</span>
                            <span className="text-[11px] font-medium opacity-90">{format(date, 'MMM', { locale: es })}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border border-slate-200/80 shadow-xs bg-white rounded-2xl w-full min-w-0 overflow-hidden">
                  <CardHeader className="p-4 sm:p-6 pb-2">
                    <CardTitle className="text-lg sm:text-xl font-bold text-slate-900">2. Horarios Disponibles</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 sm:p-6 pt-0 w-full min-w-0">
                    {loadingSlots ? (
                      <div className="flex justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700"></div>
                      </div>
                    ) : slots.length === 0 ? (
                      <div className="text-center py-10 space-y-2 bg-slate-50 rounded-xl border border-slate-100">
                        <AlertCircle className="h-8 w-8 text-slate-400 mx-auto" />
                        <p className="text-slate-500 font-medium text-sm">No hay horarios disponibles para este día.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3 w-full min-w-0">
                        {slots.map((slot) => (
                          <button
                            key={slot.time}
                            disabled={!slot.available}
                            onClick={() => setSelectedSlot(slot.time)}
                            className={cn(
                              "flex flex-col items-center justify-center py-2.5 px-2 rounded-xl font-bold border-2 transition-all min-h-[58px]",
                              selectedSlot === slot.time
                                ? "bg-blue-700 border-blue-700 text-white shadow-md shadow-blue-700/20"
                                : slot.available
                                  ? "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 text-slate-800"
                                  : slot.is_booked
                                    ? "bg-rose-50 border-rose-100 text-rose-400 cursor-not-allowed"
                                    : "bg-slate-50 border-transparent text-slate-400 cursor-not-allowed"
                            )}
                          >
                            <span className="text-sm font-extrabold">{slot.time}</span>
                            {slot.is_booked && <span className="text-[9px] uppercase mt-0.5">Reservado</span>}
                          </button>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {selectedSlot && (
                  <Card className="border border-slate-200/80 shadow-xs bg-white rounded-2xl w-full min-w-0 overflow-hidden animate-in slide-in-from-bottom-2 duration-300">
                    <CardHeader className="p-4 sm:p-6 pb-2">
                       <CardTitle className="text-lg sm:text-xl font-bold flex items-center gap-2 text-slate-900">
                          <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
                            <FileText className="h-4 w-4" />
                          </div>
                          3. Motivo de la Consulta
                       </CardTitle>
                       <p className="text-xs text-slate-500 font-medium pl-10">Describe brevemente tus síntomas o el motivo de tu visita</p>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 pt-2 space-y-3">
                       <Textarea 
                         placeholder="Ej: Tengo dolor de cabeza persistente y fiebre desde ayer..."
                         className="min-h-[100px] rounded-xl border border-slate-200 focus:border-blue-500 transition-all bg-white p-3.5 text-sm font-medium"
                         value={reason}
                         onChange={(e) => setReason(e.target.value)}
                       />
                       <div className="flex items-center gap-2 pl-1">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                          <p className="text-[11px] text-slate-400 font-medium">Información confidencial para el médico</p>
                       </div>
                    </CardContent>
                  </Card>
                )}

                {selectedSlot && (
                  <Card className="border border-slate-200/80 shadow-xs bg-white rounded-2xl w-full min-w-0 overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                    <CardHeader className="p-4 sm:p-6 pb-2">
                      <CardTitle className="text-lg sm:text-xl font-bold text-slate-900">4. Método de Pago</CardTitle>
                      <p className="text-xs sm:text-sm text-slate-500 font-normal">Selecciona cómo deseas pagar la consulta</p>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 pt-2 space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'pago_movil', name: 'Pago Móvil', icon: <Clock className="h-5 w-5" /> },
                          { id: 'zelle', name: 'Zelle', icon: <Check className="h-5 w-5" /> },
                          { id: 'bank_transfer', name: 'Transferencia', icon: <CalendarIcon className="h-5 w-5" /> },
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setSelectedMethod(m.id)}
                            className={cn(
                              "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all",
                              selectedMethod === m.id
                                ? "border-blue-700 bg-blue-50/50 text-blue-700 font-bold"
                                : "border-slate-200 hover:border-blue-300 text-slate-700 font-medium"
                            )}
                          >
                            <div className="mb-2">{m.icon}</div>
                            <span className="text-sm">{m.name}</span>
                          </button>
                        ))}
                      </div>

                      <Button 
                        className="w-full h-12 rounded-xl text-base font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-md shadow-blue-700/20"
                        disabled={submitting || !selectedMethod}
                        onClick={handleCreateAppointmentAndPayment}
                      >
                        {submitting ? 'Procesando...' : 'Continuar al Pago'}
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {step === 'payment' && (
              <Card className="border border-slate-200/80 shadow-xs bg-white rounded-2xl w-full min-w-0 overflow-hidden animate-in fade-in duration-500">
                <CardHeader className="p-4 sm:p-6 pb-2">
                  <CardTitle className="text-xl sm:text-2xl font-bold text-slate-900">Información de Pago</CardTitle>
                  <p className="text-xs sm:text-sm text-slate-500">Realiza el pago a los siguientes datos:</p>
                </CardHeader>
                <CardContent className="p-4 sm:p-6 pt-2 space-y-6">
                  {/* Instructions Display */}
                  <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-4">
                    {selectedMethod === 'pago_movil' && paymentInstructions && (
                      <div className="text-center space-y-2">
                        <p className="text-xs font-bold uppercase text-blue-700">Datos para Pago Móvil</p>
                        <div className="bg-white py-2 px-4 rounded-xl border border-slate-200 mb-4 inline-block shadow-xs">
                           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Monto a pagar</p>
                           <p className="text-2xl font-black text-blue-700">
                             {(doctor.consultation_price_usd * (exchangeRate || 1)).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} VES
                           </p>
                        </div>
                        <p className="text-xl font-black text-slate-900">{paymentInstructions.details.bank}</p>
                        {paymentInstructions.details.bank_code && (
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider -mt-1">{paymentInstructions.details.bank_code}</p>
                        )}
                        <p className="text-xl font-bold text-slate-900">{paymentInstructions.details.phone}</p>
                        <p className="text-base font-medium text-slate-600">{paymentInstructions.details.document_id}</p>
                      </div>
                    )}
                    {selectedMethod === 'zelle' && paymentInstructions && (
                      <div className="text-center space-y-2">
                        <p className="text-xs font-bold uppercase text-blue-700">Datos para Zelle</p>
                        <p className="text-2xl font-black text-slate-900 break-all">{paymentInstructions.details.email}</p>
                        <p className="text-xl font-bold text-slate-700">{paymentInstructions.details.holder}</p>
                      </div>
                    )}
                    {selectedMethod === 'bank_transfer' && paymentInstructions && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold uppercase text-blue-700 text-center">Datos para Transferencia</p>
                        <div className="bg-white py-3 px-4 rounded-xl border border-slate-200 mb-4 text-center shadow-xs">
                           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Total en Bolívares</p>
                           <p className="text-xl font-black text-blue-700">
                             {(doctor.consultation_price_usd * (exchangeRate || 1)).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} VES
                           </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                          <span className="text-slate-500">Banco:</span>
                          <span className="font-bold text-slate-900">
                            {paymentInstructions.details.bank_name}
                            {paymentInstructions.details.bank_code && <span className="text-xs text-slate-500 ml-2">({paymentInstructions.details.bank_code})</span>}
                          </span>
                          <span className="text-slate-500">Cuenta:</span>
                          <span className="font-bold text-slate-900 break-all">{paymentInstructions.details.account_number}</span>
                          <span className="text-slate-500">Titular:</span>
                          <span className="font-bold text-slate-900">{paymentInstructions.details.account_holder}</span>
                          <span className="text-slate-500">Documento:</span>
                          <span className="font-bold text-slate-900">{paymentInstructions.details.document_id}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payment Data Form */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Input
                        placeholder="Introduce los últimos 6 dígitos o ID"
                        value={paymentData.reference}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPaymentData({ ...paymentData, reference: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-muted-foreground uppercase">Fecha en que se hizo el pago *</label>
                      <Input
                        type="date"
                        required
                        value={paymentData.date}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPaymentData({ ...paymentData, date: e.target.value })}
                      />
                    </div>
                    {selectedMethod === 'pago_movil' && (
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-muted-foreground uppercase">Teléfono Emisor</label>
                        <Input
                          placeholder="Desde qué número pagaste"
                          value={paymentData.phone}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPaymentData({ ...paymentData, phone: e.target.value })}
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-muted-foreground uppercase">Captura de pantalla (Opcional)</label>
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*,.pdf"
                        onChange={handleFileSelect}
                      />
                      <div 
                        onDragOver={onDragOver}
                        onDragLeave={onDragLeave}
                        onDrop={onDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={cn(
                          "border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2",
                          isDragging ? "border-primary bg-primary/5 scale-102" : "border-muted hover:border-primary/50",
                          proofUrl ? "border-emerald-500 bg-emerald-50" : ""
                        )}
                      >
                        {uploadingProof ? (
                          <>
                            <Loader2 className="h-8 w-8 text-primary animate-spin" />
                            <p className="text-sm text-primary font-bold">Subiendo archivo...</p>
                          </>
                        ) : proofUrl ? (
                          <>
                            <Check className="h-10 w-10 text-emerald-600 bg-emerald-100 rounded-full p-2" />
                            <p className="text-sm text-emerald-700 font-bold uppercase">Comprobante adjuntado con éxito</p>
                            <p className="text-[10px] text-emerald-600 underline">Haga clic para cambiar el archivo</p>
                          </>
                        ) : (
                          <>
                            <FileUp className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                            <div className="space-y-1">
                              <p className="text-sm text-slate-600 font-bold">
                                Haz clic para subir o arrastra tu comprobante
                              </p>
                              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">
                                JPG, PNG o PDF (Máx. 2MB)
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button 
                    className="w-full h-14 rounded-xl text-lg font-bold shadow-xl shadow-primary/20"
                    disabled={submitting || !paymentData.reference}
                    onClick={handleConfirmPayment}
                  >
                    {submitting ? 'Verificando...' : 'Confirmar Registro de Pago'}
                  </Button>
                </CardContent>
              </Card>
            )}

            {step === 'confirmation' && (
              <Card className="border-none shadow-2xl animate-in zoom-in duration-500 text-center">
                <CardHeader>
                  <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="h-10 w-10 text-green-600" />
                  </div>
                  <CardTitle className="text-3xl font-bold">¡Casi Listos!</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2 text-muted-foreground">
                    <p>Tu solicitud de cita para el <strong>{format(selectedDate, "d 'de' MMMM", { locale: es })}</strong> a las <strong>{selectedSlot}</strong> ha sido registrada.</p>
                    <p>Estamos validando tu pago con el doctor e inmediatamente te notificaremos.</p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-muted/50">
                    <p className="text-sm font-bold text-slate-700 bg-amber-50 p-4 rounded-xl border border-amber-100 italic">
                      Para ayudar a tu doctor a preparar la consulta, es muy importante que completes un breve cuestionario sobre tus síntomas actuales.
                    </p>
                    
                    <Button 
                      className="w-full h-14 rounded-xl text-lg font-bold shadow-xl shadow-blue-500/20 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2"
                      disabled={submitting}
                      onClick={handleGoToQuestionnaire}
                    >
                      Completar Cuestionario de Triage
                    </Button>

                    <Button 
                      variant="outline"
                      className="w-full h-12 rounded-xl font-bold text-slate-500 hover:text-slate-800"
                      disabled={submitting}
                      onClick={handleFinalBooking}
                    >
                      Hacerlo más tarde (Ir a mis citas)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
