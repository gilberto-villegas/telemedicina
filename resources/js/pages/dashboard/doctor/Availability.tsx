import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Plus, Trash2, Save, Clock, CheckCircle, ArrowLeft, Calendar, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';

interface AvailabilitySlot {
  id?: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

// 7 días ordenados de Lunes a Domingo
const DAYS_ORDERED = [
  { dayIndex: 1, label: 'Lunes',     short: 'Lun', weekend: false },
  { dayIndex: 2, label: 'Martes',    short: 'Mar', weekend: false },
  { dayIndex: 3, label: 'Miércoles', short: 'Mié', weekend: false },
  { dayIndex: 4, label: 'Jueves',    short: 'Jue', weekend: false },
  { dayIndex: 5, label: 'Viernes',   short: 'Vie', weekend: false },
  { dayIndex: 6, label: 'Sábado',    short: 'Sáb', weekend: true },
  { dayIndex: 0, label: 'Domingo',   short: 'Dom', weekend: true },
];

export default function AvailabilityPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(1); // Lunes por defecto
  const [newStartTime, setNewStartTime] = useState<string>('08:00');
  const [newEndTime, setNewEndTime] = useState<string>('12:00');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!authService.isAuthenticated()) { navigate('/auth/login'); return; }
    const currentUser = authService.getUser();
    if (!currentUser || currentUser.type !== 'doctor') { navigate(`/dashboard/${currentUser?.type || 'patient'}`); return; }
    setUser(currentUser);
    loadAvailability();
  }, [navigate]);

  const loadAvailability = async () => {
    try {
      const response = await api.get('/doctors/me/availability');
      setAvailability(response.data || []);
    } catch { } finally { setLoading(false); }
  };

  const addSlotForSelectedDay = () => {
    if (!newStartTime || !newEndTime) {
      notify.error('Ingresa la hora de inicio y de fin.');
      return;
    }
    if (newStartTime >= newEndTime) {
      notify.error('La hora de inicio debe ser anterior a la hora de fin.');
      return;
    }
    setAvailability([
      ...availability,
      {
        day_of_week: selectedDay,
        start_time: newStartTime,
        end_time: newEndTime,
        is_available: true,
      },
    ]);
  };

  const removeSlot = (originalIndex: number) => {
    setAvailability(availability.filter((_, i) => i !== originalIndex));
  };

  const updateSlot = (originalIndex: number, field: keyof AvailabilitySlot, value: any) => {
    const updated = [...availability];
    updated[originalIndex] = { ...updated[originalIndex], [field]: value };
    setAvailability(updated);
  };

  const handleSave = async () => {
    const hasInvalidSlots = availability.some(slot => slot.start_time >= slot.end_time);
    if (hasInvalidSlots) {
      notify.error('La hora de inicio debe ser anterior a la hora de fin en todos los horarios.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/doctors/me/availability', { slots: availability });
      notify.success('Disponibilidad guardada correctamente.');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      notify.error('Error al guardar la disponibilidad');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
      </div>
    );
  }

  // Agrupar horarios por día
  const groupedByDay = availability.reduce((acc, slot, index) => {
    if (!acc[slot.day_of_week]) acc[slot.day_of_week] = [];
    acc[slot.day_of_week].push({ ...slot, _index: index });
    return acc;
  }, {} as Record<number, Array<AvailabilitySlot & { _index: number }>>);

  const selectedDayConfig = DAYS_ORDERED.find(d => d.dayIndex === selectedDay) || DAYS_ORDERED[0];
  const activeSlotsForSelected = groupedByDay[selectedDay] || [];

  const totalSlots = availability.length;
  const activeDaysCount = Object.keys(groupedByDay).length;

  return (
    <DashboardLayout user={user}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Superior */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div>
            <Link
              to="/dashboard/doctor"
              className="group inline-flex items-center gap-2 text-slate-400 hover:text-blue-700 transition-colors mb-2"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span className="text-xs font-bold uppercase tracking-wider">Panel Principal</span>
            </Link>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Disponibilidad Médica</h1>
            <p className="text-slate-500 text-sm mt-0.5">Configura tus bloques y turnos de atención para tus pacientes</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-all ${
                saved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-blue-700 hover:bg-blue-800 text-white'
              } disabled:opacity-60`}
            >
              {saved ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  <span>Guardado</span>
                </>
              ) : saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Resumen rápido */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm text-center">
            <span className="text-2xl font-black text-blue-700">{activeDaysCount} / 7</span>
            <p className="text-xs font-semibold text-slate-500 mt-1">Días con Horarios</p>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm text-center">
            <span className="text-2xl font-black text-purple-600">{totalSlots}</span>
            <p className="text-xs font-semibold text-slate-500 mt-1">Turnos Totales</p>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm text-center">
            <span className="text-2xl font-black text-slate-800">
              {availability.reduce((sum, s) => {
                const [sh, sm] = s.start_time.split(':').map(Number);
                const [eh, em] = s.end_time.split(':').map(Number);
                return sum + ((eh * 60 + em) - (sh * 60 + sm)) / 60;
              }, 0).toFixed(0)}h
            </span>
            <p className="text-xs font-semibold text-slate-500 mt-1">Horas Semanales Aprox.</p>
          </div>
        </div>

        {/* Layout Principal de 2 Columnas (Desktop) / Apiladas (Mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna Izquierda: Calendario Semanal de 7 columnas */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-700" />
                <h2 className="font-bold text-slate-800">Selector Semanal</h2>
              </div>
              <span className="text-xs text-slate-500 font-medium">Selecciona un día para gestionar</span>
            </div>

            {/* Grid 7 columnas Lun - Dom */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {DAYS_ORDERED.map((day) => {
                const isSelected = selectedDay === day.dayIndex;
                const hasSlots = (groupedByDay[day.dayIndex] || []).length > 0;
                const slotCount = (groupedByDay[day.dayIndex] || []).length;

                return (
                  <button
                    key={day.dayIndex}
                    type="button"
                    onClick={() => setSelectedDay(day.dayIndex)}
                    className={`relative flex flex-col items-center justify-center py-4 px-1 rounded-xl transition-all duration-200 text-center ${
                      isSelected
                        ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20 ring-2 ring-blue-700 ring-offset-2'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/60'
                    }`}
                  >
                    <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                      {day.short}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold mt-1">
                      {day.label.slice(0, 3)}
                    </span>

                    {/* Indicador con punto purple-600 para días con horarios */}
                    <div className="h-2 flex items-center justify-center mt-2">
                      {hasSlots && (
                        <span
                          className={`w-2 h-2 rounded-full ring-2 ${
                            isSelected ? 'bg-white ring-blue-700' : 'bg-purple-600 ring-purple-100'
                          }`}
                          title={`${slotCount} horario(s)`}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Lista resumen de todos los días */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Resumen Semanal</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DAYS_ORDERED.map((day) => {
                  const slots = groupedByDay[day.dayIndex] || [];
                  const isCurrent = selectedDay === day.dayIndex;
                  return (
                    <div
                      key={day.dayIndex}
                      onClick={() => setSelectedDay(day.dayIndex)}
                      className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                        isCurrent
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200/70 hover:bg-slate-50'
                      }`}
                    >
                      <span className="font-bold text-slate-800">{day.label}</span>
                      <div className="flex items-center gap-1.5">
                        {slots.length > 0 ? (
                          <>
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                            <span className="font-semibold text-purple-700">{slots.length} turnos</span>
                          </>
                        ) : (
                          <span className="text-slate-400 font-medium">Sin turnos</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Columna Derecha: Panel de Horarios para el Día Seleccionado */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-purple-600">Gestión de Turnos</span>
                <h2 className="text-lg font-black text-slate-900">{selectedDayConfig.label}</h2>
              </div>
              <span className="px-2.5 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-lg">
                {activeSlotsForSelected.length} {activeSlotsForSelected.length === 1 ? 'horario' : 'horarios'}
              </span>
            </div>

            {/* Formulario para añadir horario */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
              <span className="text-xs font-bold text-slate-700 block">Añadir nuevo horario</span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={newEndTime}
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-lg border border-slate-200 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={addSlotForSelectedDay}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Añadir horario</span>
              </button>
            </div>

            {/* Listado de horarios actuales del día */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Horarios Asignados</span>
              {activeSlotsForSelected.length === 0 ? (
                <div className="p-6 text-center border-2 border-dashed border-slate-200 rounded-xl">
                  <Clock className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-500">No hay horarios registrados para {selectedDayConfig.label.toLowerCase()}</p>
                  <p className="text-xs text-slate-400 mt-1">Usa los selectores arriba para añadir tus bloques de consulta</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {activeSlotsForSelected.map((slot) => (
                    <div
                      key={slot._index}
                      className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100/80 p-3 rounded-xl border border-slate-200/80 transition-colors"
                    >
                      <Clock className="h-4 w-4 text-purple-600 shrink-0" />
                      <input
                        type="time"
                        value={slot.start_time}
                        onChange={(e) => updateSlot(slot._index, 'start_time', e.target.value)}
                        className="w-24 px-2 py-1 bg-white rounded-md border border-slate-200 text-xs font-bold text-slate-800 text-center"
                      />
                      <span className="text-slate-400 text-xs font-bold">a</span>
                      <input
                        type="time"
                        value={slot.end_time}
                        onChange={(e) => updateSlot(slot._index, 'end_time', e.target.value)}
                        className="w-24 px-2 py-1 bg-white rounded-md border border-slate-200 text-xs font-bold text-slate-800 text-center"
                      />
                      <button
                        type="button"
                        onClick={() => removeSlot(slot._index)}
                        title="Eliminar este horario"
                        className="ml-auto p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Botón de Guardar en panel */}
            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition-all disabled:opacity-60"
              >
                {saved ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>¡Cambios Guardados!</span>
                  </>
                ) : saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Guardando Cambios...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Guardar Cambios</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
