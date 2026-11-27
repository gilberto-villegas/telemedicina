import { PublicLayout } from '@/components/layout/PublicLayout';
import { FileText, CheckCircle, AlertTriangle, Scale, ShieldCheck, CreditCard } from 'lucide-react';

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="pt-32 pb-24 bg-gradient-to-b from-[#070b14] via-slate-950 to-[#070b14] min-h-screen relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />

        <div className="container mx-auto px-4 max-w-4xl relative z-10">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
              <Scale className="h-4 w-4 text-blue-400" />
              Marco Legal y Condiciones del Servicio
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Términos y Condiciones
            </h1>
            <p className="text-slate-400 mt-3 text-sm sm:text-base">
              Última actualización: Noviembre 2026 · VilSalud Salud Digital
            </p>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 sm:p-10 border border-white/10 shadow-2xl space-y-8 text-slate-300 leading-relaxed">
            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <FileText className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">1. Aceptación del Servicio de Telemedicina</h2>
              </div>
              <p>
                Al registrarse y acceder a los servicios de VilSalud, el usuario reconoce y acepta que la teleconsulta médica constituye una modalidad de atención a distancia diseñada para orientación diagnóstica, seguimiento de patologías crónicas, triaje preliminar y segundas opiniones médicas especializadas.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">2. Exclusión de Emergencias Médicas Graves</h2>
              </div>
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm leading-relaxed">
                <strong>Aviso de Seguridad:</strong> Si experimentas dolor opresivo en el pecho, dificultad respiratoria severa, pérdida de consciencia, parálisis facial o hemorragias graves, <strong>NO utilices la plataforma para esperar atención médica</strong>. Debes acudir inmediatamente al centro hospitalario de emergencias más cercano.
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">3. Responsabilidad Médica y Autonomía Profesional</h2>
              </div>
              <p>
                Los médicos registrados en VilSalud son profesionales debidamente colegiados y acreditados ante el Ministerio del Poder Popular para la Salud (MPPS). Cada médico actúa de forma autónoma bajo su leal saber y entender médico, respetando el código de deontología médica correspondiente.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <CheckCircle className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">4. Emisión y Validez de Récipes Digitales</h2>
              </div>
              <p>
                Los récipes, órdenes de laboratorio e informes generados cuentan con firma electrónica y código de verificación QR único para garantizar su autenticidad ante farmacias e instituciones de salud. La prescripción de sustancias controladas está sujeta a las limitaciones legales de la legislación vigente.
              </p>
            </section>

            <section className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <CreditCard className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">5. Pagos, Reembolsos y Reprogramaciones</h2>
              </div>
              <p>
                Las tarifas de consulta son fijadas por los especialistas y procesadas a través de los canales de pago autorizados (Pago Móvil, Transferencias y pasarelas digitales). El paciente puede reprogramar su cita con un mínimo de 2 horas de anticipación sin costo adicional.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
