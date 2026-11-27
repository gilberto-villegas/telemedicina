import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from './Navbar';

interface PublicLayoutProps {
  children: React.ReactNode;
  transparentNavbar?: boolean;
}

export function PublicLayout({ children, transparentNavbar = false }: PublicLayoutProps) {
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 overflow-x-hidden flex flex-col justify-between selection:bg-purple-500 selection:text-white">
      <Navbar transparent={transparentNavbar} />
      <main className="flex-1">
        {children}
      </main>
      
      {/* Footer Dark Luxury */}
      <footer className="bg-slate-950 py-14 border-t border-white/10 relative z-10">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/20 shadow-md bg-white">
              <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
            </div>
            <span className="text-2xl font-black text-white tracking-tight">Vil<span className="text-purple-400">Salud</span></span>
          </div>
          <p className="text-slate-400 max-w-md mx-auto mb-8 font-normal text-sm">
            La plataforma de salud digital que está transformando el acceso médico en Venezuela y el mundo.
          </p>
          <div className="flex justify-center gap-6 text-sm text-slate-400 mb-8 font-medium">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacidad</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Términos</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contacto</Link>
          </div>
          <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.25em] py-6 border-t border-white/10">
            © {new Date().getFullYear()} VilSalud. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
