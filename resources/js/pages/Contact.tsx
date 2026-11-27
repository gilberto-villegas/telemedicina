import { PublicLayout } from '@/components/layout/PublicLayout';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <PublicLayout>
      <div className="py-20 bg-slate-50 min-h-screen">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-widest">Soporte y Atención</span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">Contáctanos</h1>
            <p className="text-slate-500 mt-3 text-sm sm:text-base">Estamos aquí para ayudarte. Envíanos tu mensaje o consulta.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-1 space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-3 text-blue-700">
                  <Mail className="h-5 w-5" />
                  <span className="font-bold text-slate-900 text-sm">Correo Electrónico</span>
                </div>
                <p className="text-xs text-slate-600">soporte@vilsalud.com</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-3 text-blue-700">
                  <Phone className="h-5 w-5" />
                  <span className="font-bold text-slate-900 text-sm">Teléfono / WhatsApp</span>
                </div>
                <p className="text-xs text-slate-600">+58 (412) 000-0000</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center gap-3 text-blue-700">
                  <MapPin className="h-5 w-5" />
                  <span className="font-bold text-slate-900 text-sm">Ubicación</span>
                </div>
                <p className="text-xs text-slate-600">Caracas, Venezuela</p>
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
                {submitted ? (
                  <div className="py-12 text-center space-y-3">
                    <div className="w-12 h-12 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto">
                      ✓
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">¡Mensaje Enviado!</h3>
                    <p className="text-slate-500 text-sm">Nuestro equipo de soporte responderá a tu solicitud a la brevedad posible.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Nombre Completo</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        placeholder="Tu nombre"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Correo Electrónico</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        placeholder="tu@correo.com"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">Mensaje o Consulta</label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                        placeholder="¿En qué te podemos ayudar?"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-blue-700/20"
                    >
                      <Send className="h-4 w-4" />
                      Enviar Mensaje
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
