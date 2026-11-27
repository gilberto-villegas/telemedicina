import { PublicLayout } from '@/components/layout/PublicLayout';
import { Shield, Lock, FileCheck } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="py-20 bg-slate-50 min-h-screen">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Protección de Datos</span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">Política de Privacidad</h1>
            <p className="text-slate-500 mt-3 text-sm sm:text-base">Última actualización: Noviembre 2026</p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm space-y-8 text-slate-700 leading-relaxed">
            <section className="space-y-3">
              <div className="flex items-center gap-3 text-blue-700">
                <Shield className="h-6 w-6" />
                <h2 className="text-xl font-bold text-slate-900">1. Compromiso de Confidencialidad Médica</h2>
              </div>
              <p>
                En VilSalud, la privacidad y la confidencialidad de la información médica de nuestros pacientes y profesionales de la salud son nuestra máxima prioridad. Cumplimos rigurosamente con los estándares internacionales y normativas de secreto profesional en telemedicina.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3 text-blue-700">
                <Lock className="h-6 w-6" />
                <h2 className="text-xl font-bold text-slate-900">2. Encriptación y Seguridad</h2>
              </div>
              <p>
                Todos los datos transmitidos en nuestra plataforma, incluyendo historias clínicas, recetas digitales y comunicaciones en videoconsultas, están protegidos mediante cifrado de extremo a extremo y protocolos de alta seguridad (AES-256).
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3 text-blue-700">
                <FileCheck className="h-6 w-6" />
                <h2 className="text-xl font-bold text-slate-900">3. Uso de la Información</h2>
              </div>
              <p>
                La información personal y clínica recopilada se utiliza exclusivamente para la gestión de citas médicas, generación de diagnósticos, emisión de recetas y verificación de pagos en la plataforma. Nunca compartimos sus datos con terceros con fines comerciales.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
