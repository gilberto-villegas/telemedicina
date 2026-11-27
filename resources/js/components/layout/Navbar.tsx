import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  transparent?: boolean;
}

export function Navbar({ transparent = false }: NavbarProps) {
  const [headerSolid, setHeaderSolid] = useState(!transparent);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!transparent) return;
    
    const handleScroll = () => {
      setHeaderSolid(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [transparent]);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      headerSolid
        ? 'bg-slate-950/90 backdrop-blur-xl border-b border-white/10 shadow-xl py-3'
        : 'bg-slate-950/30 backdrop-blur-md border-b border-white/10 py-4'
    }`}>
      <div className="container mx-auto px-4 sm:px-6 flex items-center justify-between">
        {/* Logo a la izquierda */}
        <Link to="/" className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 shadow-md shadow-black/30 transition-transform group-hover:scale-105 flex items-center justify-center shrink-0 bg-white">
            <img 
              src="/assets/branding/logo.png" 
              alt="VilSalud" 
              className="w-full h-full object-cover" 
            />
          </div>
          <div className="flex flex-col">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-sm">
              Vil<span className="text-purple-400">Salud</span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-blue-300">
              Salud Digital
            </span>
          </div>
        </Link>

        {/* Desktop Button - Only Login */}
        <div className="hidden sm:flex items-center">
          <Link
            to="/auth/login"
            className="px-6 py-2.5 text-sm font-bold rounded-xl shadow-lg transition-all hover:shadow-xl text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 hover:scale-105 border border-white/15"
          >
            Iniciar Sesión
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="sm:hidden p-2 rounded-xl transition-colors text-white hover:bg-white/10"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Collapsible Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-slate-950/95 backdrop-blur-2xl border-b border-white/10 px-6 py-5 shadow-2xl animate-fade-in-up">
          <div className="flex flex-col gap-3">
            <Link
              to="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-3 text-center text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-md transition-colors"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
