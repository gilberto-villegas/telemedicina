import { PublicLayout } from '@/components/layout/PublicLayout';
import { FileText, CheckCircle, AlertTriangle } from 'lucide-react';

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="py-20 bg-slate-50 min-h-screen">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Términos Legales</span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">Términos y Condiciones del Servicio</h1>
            <p className="text-slate-500 mt-3 text-sm sm:text-base">Última actualización: Noviembre 2026</p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 leading-relaxed">
            <section className="space-y-3">
              <div className="flex items-center gap-3 text-blue-700">
                <FileText className="h-6 w-6" />
                <h2 className="text-xl font-bold text-slate-900">1. Aceptación del Servicio de Telemedicina</h2>
              </div>
              <p>
                Al registrarse y utilizar VilSalud, el usuario acepta que los servicios médicos prestados a distancia constituyen una alternativa complementaria de atención médica y no reemplazan la atención presencial para urgencias con riesgo vital.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3 text-blue-700">
                <AlertTriangle className="h-6 w-6" />
                <h2 className="text-xl font-bold text-slate-900">2. Casos de Emergencia Médica</h2>
              </div>
              <p>
                En caso de presentar síntomas graves o emergencias médicas de riesgo inmediato para la vida, el paciente debe acudir inmediatamente al centro asistencial de salud más cercano o comunicarse con los servicios de emergencia locales.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3 text-blue-700">
                <CheckCircle className="h-6 w-6" />
                <h2 className="text-xl font-bold text-slate-900">3. Emisión de Recetas y Pagos</h2>
              </div>
              <p>
                Las recetas médicas son emitidas bajo el criterio profesional exclusivo de los médicos colegiados y certificados en VilSalud. Todo pago registrado está sujeto a validación y a las políticas de cancelación y reprogramación establecidas en el sistema.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
