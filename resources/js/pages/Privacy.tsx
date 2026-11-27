import { PublicLayout } from '@/components/layout/PublicLayout';
import { Shield, Lock, FileCheck, UserCheck, ShieldAlert, Mail } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="pt-32 pb-24 bg-gradient-to-b from-[#070b14] via-slate-950 to-[#070b14] min-h-screen relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />

        <div className="container mx-auto px-4 max-w-4xl relative z-10">
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-sm">
              <Shield className="h-4 w-4 text-purple-400" />
              Protección de Datos y Confidencialidad
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              Política de Privacidad
            </h1>
            <p className="text-slate-400 mt-3 text-sm sm:text-base">
              Última actualización: Noviembre 2026 · VilSalud Salud Digital
            </p>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-xl rounded-3xl p-6 sm:p-10 border border-white/10 shadow-2xl space-y-8 text-slate-300 leading-relaxed">
            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Shield className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">1. Compromiso de Confidencialidad Médica</h2>
              </div>
              <p>
                En VilSalud, la privacidad y el secreto profesional médico constituyen el pilar fundamental de nuestra plataforma. Toda interacción entre médicos y pacientes, así como los datos clínicos registrados, están estrictamente resguardados bajo normas de secreto médico y estándares internacionales de telemedicina.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Lock className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">2. Encriptación y Seguridad de Extremo a Extremo</h2>
              </div>
              <p>
                Toda la información transmitida en VilSalud —incluyendo videoconsultas de alta definición, recetas médicas con código QR seguro, notas de evolución y comprobantes de pago— viaja encriptada mediante protocolos criptográficos modernos (TLS 1.3 y AES-256). Las sesiones de videollamada son privadas y no son almacenadas sin el consentimiento expreso de las partes.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <FileCheck className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">3. Tratamiento y Uso de la Información</h2>
              </div>
              <p>
                Los datos personales y clínicos recopilados se utilizan única y exclusivamente para:
              </p>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-300">
                <li>Gestionar y coordinar citas médicas presenciales o virtuales.</li>
                <li>Construir y resguardar tu historia médica digital conforme a regulaciones sanitarias.</li>
                <li>Emitir recetas digitales con verificación de autenticidad en farmacias.</li>
                <li>Validar pagos y transacciones bancarias asociadas al servicio.</li>
              </ul>
              <p className="text-slate-400 text-xs mt-2">
                Bajo ninguna circunstancia comercializamos, cedemos ni compartimos información confidencial de salud con anunciantes ni terceros con propósitos publicitarios.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <UserCheck className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">4. Derechos de Acceso y Rectificación</h2>
              </div>
              <p>
                Como paciente, tienes derecho en cualquier momento a consultar tu expediente médico digital, descargar tus órdenes médicas y recetas, o solicitar la rectificación de tus datos personales a través del panel de configuración de tu cuenta.
              </p>
            </section>

            <section className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-600/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <Mail className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-white">5. Contacto para Asuntos de Privacidad</h2>
              </div>
              <p>
                Si tienes dudas o inquietudes sobre el tratamiento de tus datos personales, puedes contactar a nuestro equipo de seguridad y privacidad a través del correo <span className="text-purple-400 font-semibold">privacidad@vilsalud.com</span>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
