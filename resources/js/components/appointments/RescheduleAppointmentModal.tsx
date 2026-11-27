import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, AlertCircle, CheckCircle2, ChevronRight, X } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { format, addDays } from 'date-fns';
import { es } from 'date-fns/locale';

interface Slot {
  time: string;
  available: boolean;
  is_booked?: boolean;
  is_past?: boolean;
}

interface RescheduleAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
  doctorId: string;
  doctorName: string;
  currentDate?: string;
  onSuccess: (updatedAppointment: any) => void;
}

export function RescheduleAppointmentModal({
  isOpen,
  onClose,
  appointmentId,
  doctorId,
  doctorName,
  currentDate,
  onSuccess,
}: RescheduleAppointmentModalProps) {
  const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const [selectedDate, setSelectedDate] = useState<string>(tomorrowStr);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [reason, setReason] = useState<string>('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Generate next 7 days for quick day selection
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i + 1);
    return {
      date: format(d, 'yyyy-MM-dd'),
      dayName: format(d, 'EEE', { locale: es }),
      dayNumber: format(d, 'd'),
      month: format(d, 'MMM', { locale: es }),
    };
  });

  useEffect(() => {
    if (isOpen && doctorId && selectedDate) {
      loadSlots();
    }
  }, [isOpen, doctorId, selectedDate]);

  const loadSlots = async () => {
    try {
      setLoadingSlots(true);
      setErrorMsg(null);
      setSelectedSlot(null);
      const res = await api.get(`/doctors/${doctorId}/slots?date=${selectedDate}`);
      setSlots(res.data.slots || []);
    } catch (err: any) {
      console.error('Error al cargar horarios:', err);
      setErrorMsg('No se pudieron obtener los horarios disponibles.');
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleConfirm = async () => {
    if (!selectedSlot) {
      setErrorMsg('Por favor selecciona una hora para la cita.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg(null);
      const newDateTime = `${selectedDate}T${selectedSlot}:00`;
      const res = await api.post(`/appointments/${appointmentId}/reschedule`, {
        appointment_date: newDateTime,
        reason: reason || undefined,
      });

      onSuccess(res.data.appointment);
      onClose();
    } catch (err: any) {
      console.error('Error al reagendar cita:', err);
      setErrorMsg(err.response?.data?.message || 'Error al reagendar la cita.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg w-[95vw] max-h-[90vh] overflow-y-auto p-0 border border-slate-200/80 bg-white rounded-3xl shadow-2xl">
        {/* Header Strip */}
        <div className="bg-gradient-to-r from-blue-700 to-purple-600 p-5 sm:p-6 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-black">Reagendar Consulta</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="text-xs sm:text-sm text-blue-100 mt-2">
            Especialista: <span className="font-bold text-white">Dr. {doctorName}</span>
          </p>
          {currentDate && (
            <p className="text-[11px] text-blue-200/90 mt-0.5">
              Fecha anterior programada: {currentDate}
            </p>
          )}
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 text-xs sm:text-sm font-semibold">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Quick Day Selector */}
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2 block">
              1. Selecciona el Día
            </label>
            <div className="w-full min-w-0 overflow-x-auto pb-2 scrollbar-hide">
              <div className="flex gap-2 w-max">
                {days.map((d) => {
                  const isSelected = selectedDate === d.date;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => setSelectedDate(d.date)}
                      className={cn(
                        "flex flex-col items-center justify-center py-2.5 px-3 rounded-2xl border-2 transition-all min-w-[70px]",
                        isSelected
                          ? "bg-blue-700 border-blue-700 text-white shadow-md shadow-blue-700/20"
                          : "bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50"
                      )}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">{d.dayName}</span>
                      <span className="text-base font-black my-0.5">{d.dayNumber}</span>
                      <span className="text-[9px] font-semibold uppercase opacity-70">{d.month}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-2 block">
              2. Selecciona la Nueva Hora
            </label>
            {loadingSlots ? (
              <div className="py-8 text-center">
                <div className="animate-spin rounded-full h-7 w-7 border-2 border-blue-700 border-t-transparent mx-auto" />
                <p className="text-xs text-slate-400 mt-2 font-medium">Buscando horarios disponibles...</p>
              </div>
            ) : slots.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center text-xs text-slate-500">
                El especialista no tiene horarios configurados o disponibles para este día. Elige otro día.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
                {slots.map((s) => (
                  <button
                    key={s.time}
                    type="button"
                    disabled={!s.available}
                    onClick={() => setSelectedSlot(s.time)}
                    className={cn(
                      "py-2 px-2 rounded-xl text-xs font-bold border-2 transition-all text-center",
                      selectedSlot === s.time
                        ? "bg-blue-700 border-blue-700 text-white shadow-sm shadow-blue-700/20"
                        : s.available
                          ? "bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-slate-50"
                          : "bg-slate-100 border-transparent text-slate-400 cursor-not-allowed opacity-50"
                    )}
                  >
                    {s.time}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Motivo Opcional */}
          <div>
            <label className="text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 block">
              Motivo del reagendamiento (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: Compromiso imprevisto, cambio de turno..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full text-xs sm:text-sm p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600 transition-colors"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 rounded-xl h-11 text-xs sm:text-sm font-semibold border-slate-200"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={submitting || !selectedSlot}
              className="flex-1 rounded-xl h-11 text-xs sm:text-sm font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-md shadow-blue-700/20"
            >
              {submitting ? 'Reagendando...' : 'Confirmar Nueva Fecha'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
