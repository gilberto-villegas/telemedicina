'use client';

import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import {
  Stethoscope,
  LayoutDashboard,
  Calendar,
  FileText,
  CreditCard,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Pill,
  MessageSquare,
  Clock,
  ShieldCheck,
  BookMarked,
  Wallet,
  Building2,
  Search,
  ChevronRight
} from 'lucide-react';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { AIAssistant } from '@/components/dashboard/AIAssistant';
import { useNotificationsContext } from '@/contexts/NotificationsContext';

interface DashboardLayoutProps {
  children: React.ReactNode;
  user: User;
  hideNavigation?: boolean;
}

interface NavItem {
  href: string;
  icon: any;
  label: string;
  id?: string;
}

export function DashboardLayout({ children, user, hideNavigation = false }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const pathname = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { unreadCount } = useNotificationsContext();
  const isAdmin = user?.type?.toLowerCase() === 'admin';
  const isDoctor = user?.type?.toLowerCase() === 'doctor';
  const showSidebar = !hideNavigation; // El sidebar se oculta en modo enfoque

  const handleLogout = () => {
    authService.logout();
    window.location.href = '/';
  };

  useEffect(() => {
    // Si es doctor y no tiene avatar_url, y no está ya en settings, redirigir
    if (user?.type === 'doctor' && !user?.avatar_url && !pathname.pathname.includes('/settings')) {
      navigate(`/dashboard/doctor/settings`, { replace: true });
    }
  }, [user?.avatar_url, user?.type, pathname.pathname, navigate]);

  const getNavItems = (): NavItem[] => {
    const baseItems: NavItem[] = [
      { href: `/dashboard/${user.type}`, icon: LayoutDashboard, label: 'Dashboard', id: 'nav-dashboard' },
    ];

    if (user.type === 'patient') {
      return [
        ...baseItems,
        { href: `/dashboard/${user.type}/doctors`, icon: Stethoscope, label: 'Buscar Médicos', id: 'nav-doctors' },
        { href: `/dashboard/${user.type}/appointments`, icon: Calendar, label: 'Mis Citas', id: 'nav-appointments' },
        { href: `/dashboard/${user.type}/medical-records`, icon: FileText, label: 'Historial Clínico', id: 'nav-medical-records' },
        { href: `/dashboard/${user.type}/prescriptions`, icon: Pill, label: 'Recetas', id: 'nav-prescriptions' },
        { href: `/dashboard/${user.type}/payments`, icon: CreditCard, label: 'Pagos', id: 'nav-payments' },
        { href: `/dashboard/${user.type}/chat`, icon: MessageSquare, label: 'Mensajes', id: 'nav-chat' },
        { href: `/dashboard/${user.type}/settings`, icon: Settings, label: 'Configuración', id: 'nav-settings' },
      ];
    }

    if (user.type.toLowerCase() === 'doctor') {
      return [
        ...baseItems,
        { href: `/dashboard/${user.type}/appointments`, icon: Calendar, label: 'Agenda', id: 'nav-doctor-agenda' },
        { href: `/dashboard/${user.type}/patients`, icon: Users, label: 'Pacientes', id: 'nav-doctor-patients' },
        { href: `/dashboard/${user.type}/payments`, icon: CreditCard, label: 'Validar Pagos', id: 'nav-doctor-payments' },
        { href: `/dashboard/${user.type}/wallet`, icon: Wallet, label: 'Mis Ganancias', id: 'nav-doctor-wallet' },
        { href: `/dashboard/${user.type}/availability`, icon: Clock, label: 'Disponibilidad', id: 'nav-doctor-availability' },
        { href: `/dashboard/${user.type}/chat`, icon: MessageSquare, label: 'Mensajes', id: 'nav-doctor-chat' },
        { href: `/dashboard/${user.type}/settings`, icon: Settings, label: 'Configuración', id: 'nav-doctor-settings' },
      ];
    }

    if (user.type.toLowerCase() === 'admin') {
      return [
        ...baseItems,
        { href: `/dashboard/${user.type}/doctors`, icon: Stethoscope, label: 'Médicos', id: 'nav-admin-doctors' },
        { href: `/dashboard/${user.type}/patients`, icon: Users, label: 'Pacientes', id: 'nav-admin-patients' },
        { href: `/dashboard/${user.type}/specialties`, icon: BookMarked, label: 'Especialidades', id: 'nav-admin-specialties' },
        { href: `/dashboard/${user.type}/payments`, icon: CreditCard, label: 'Validar Pagos', id: 'nav-admin-payments' },
        { href: `/dashboard/${user.type}/banks`, icon: Building2, label: 'Bancos', id: 'nav-admin-banks' },
        { href: `/dashboard/${user.type}/wallet-requests`, icon: Wallet, label: 'Pagos a Médicos', id: 'nav-admin-wallet' },
        { href: `/dashboard/${user.type}/admins`, icon: ShieldCheck, label: 'Administradores', id: 'nav-admin-admins' },
        { href: `/dashboard/${user.type}/settings`, icon: Settings, label: 'Configuración', id: 'nav-admin-settings' },
      ];
    }

    return baseItems;
  };

  const navItems = getNavItems();
  const currentNavItem = navItems.find(item => item.href === pathname.pathname);
  const breadcrumbTitle = currentNavItem ? currentNavItem.label : 'Panel Principal';

  const isActive = (href: string) => {
    if (href === `/dashboard/${user?.type}`) {
      return pathname.pathname === href;
    }
    return pathname.pathname === href || pathname.pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full max-w-full overflow-x-clip">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className="fixed left-0 top-0 bottom-0 w-64 bg-gradient-to-b from-blue-900 via-indigo-950 to-purple-950 shadow-2xl flex flex-col z-50 border-r border-white/10 text-white">
          <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20 shadow-sm shrink-0 bg-white">
                <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-lg text-white tracking-tight leading-none">Vil<span className="text-purple-400">Salud</span></span>
                <span className="text-[8px] font-bold uppercase tracking-widest text-purple-300 mt-0.5">Salud Digital</span>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)} className="text-slate-300 hover:text-white hover:bg-white/10">
              <X className="h-5 w-5" />
            </Button>
          </div>
          <nav className="p-3 space-y-1.5 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  id={item.id}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold shadow-md shadow-purple-950/50 border-l-4 border-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 transition-colors ${active ? 'text-white' : 'text-slate-400 group-hover:text-blue-300'}`} />
                  <span className="text-sm flex-1">{item.label}</span>
                  {item.label === 'Mensajes' && unreadCount > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Tarjeta de Soporte */}
          <div className="p-3.5 mx-3 mb-2 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/15 backdrop-blur-md text-white shadow-lg shrink-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-white tracking-wide">Centro de Ayuda</span>
            </div>
            <p className="text-[11px] text-blue-100/80 leading-relaxed mb-2.5">
              Soporte y orientación médica disponible 24/7.
            </p>
            <Link
              to={`/dashboard/${user.type}/chat`}
              onClick={() => setSidebarOpen(false)}
              className="inline-flex items-center justify-center gap-2 w-full py-1.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all border border-white/20 shadow-xs"
            >
              <MessageSquare className="h-3.5 w-3.5 text-purple-300" />
              <span>Contactar Soporte</span>
            </Link>
          </div>

          {/* Perfil y Logout móvil */}
          <div className="p-3 border-t border-white/10 bg-black/25 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 p-0.5 shadow-sm overflow-hidden shrink-0">
                <div className="w-full h-full rounded-[0.45rem] bg-slate-900 flex items-center justify-center overflow-hidden">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-bold text-white">
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </span>
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-[10px] text-purple-300 font-medium capitalize truncate">
                  {user.type}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              title="Cerrar sesión"
              className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 shrink-0 h-8 w-8"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      {showSidebar && (
        <aside 
          className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:z-40 border-r border-white/10 bg-gradient-to-b from-blue-900 via-indigo-950 to-purple-950 text-white shadow-xl"
        >
        <div className="h-16 px-6 border-b border-white/10 flex items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-white/20 shadow-md shrink-0 bg-white">
              <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl text-white tracking-tight leading-none">Vil<span className="text-purple-400">Salud</span></span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-purple-300 mt-0.5">Salud Digital</span>
            </div>
          </div>
        </div>

        <nav className="p-3 space-y-1.5 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                id={item.id}
                to={item.href}
                className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold shadow-md shadow-purple-950/50 border-l-4 border-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 transition-colors ${active ? 'text-white' : 'text-slate-400 group-hover:text-blue-300'}`} />
                <span className="flex-1 text-sm">{item.label}</span>
                {item.label === 'Mensajes' && unreadCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Tarjeta de Soporte Desktop */}
        <div className="p-4 mx-3 mb-3 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/15 backdrop-blur-md text-white shadow-lg shrink-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-white tracking-wide">Centro de Ayuda</span>
          </div>
          <p className="text-[11px] text-blue-100/80 leading-relaxed mb-3">
            ¿Dudas o necesitas asistencia técnica o médica?
          </p>
          <Link
            to={`/dashboard/${user.type}/chat`}
            className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-all border border-white/20 shadow-xs"
          >
            <MessageSquare className="h-3.5 w-3.5 text-purple-300" />
            <span>Contactar Soporte</span>
          </Link>
        </div>

        {/* Perfil de Usuario y Logout Desktop */}
        <div className="p-3 border-t border-white/10 bg-black/25 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 p-0.5 shadow-sm overflow-hidden shrink-0">
              <div className="w-full h-full rounded-[0.5rem] bg-slate-900 flex items-center justify-center overflow-hidden">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs font-bold text-white">
                    {user.first_name?.[0]}{user.last_name?.[0]}
                  </span>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {user.first_name} {user.last_name}
              </p>
              <p className="text-[10px] text-purple-300 font-medium capitalize truncate">
                {user.type}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            title="Cerrar sesión"
            className="text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 shrink-0 h-8 w-8"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </aside>
      )}

      {/* Main content */}
      <div className={!showSidebar ? 'relative w-full flex-1 min-w-0 overflow-x-clip' : 'lg:pl-64 flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-clip'}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs w-full">
          <div className="px-4 sm:px-6 lg:px-8 w-full max-w-full">
            <div className="flex items-center justify-between h-16 w-full gap-4">
              {showSidebar && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden text-slate-700 shrink-0"
                  onClick={() => setSidebarOpen(true)}
                >
                  <Menu className="h-6 w-6" />
                </Button>
              )}

              {/* Breadcrumb + Buscador Global (Desktop) */}
              <div className="hidden lg:flex items-center gap-6 flex-1 max-w-xl">
                <nav className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
                  <span className="font-semibold text-slate-400 hover:text-slate-600">VilSalud</span>
                  <ChevronRight className="h-3 w-3 text-slate-300" />
                  <span className="font-bold text-blue-700 bg-blue-50/70 px-2 py-0.5 rounded-md">{breadcrumbTitle}</span>
                </nav>

                <div className="relative w-full max-w-xs">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/80 hover:bg-slate-100 border border-slate-200/70 rounded-xl text-xs text-slate-400 transition-colors cursor-pointer shadow-2xs">
                    <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">Buscar paciente, médico o pago...</span>
                    <kbd className="ml-auto pointer-events-none inline-flex h-4 select-none items-center gap-0.5 rounded border border-slate-200 bg-white px-1 font-mono text-[9px] font-semibold text-slate-500 shadow-2xs">
                      ⌘K
                    </kbd>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-4 ml-auto shrink-0">
                {!hideNavigation && <NotificationBell />}
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-800">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-purple-600 font-semibold capitalize">{user.type}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-700 to-purple-600 p-0.5 shadow-sm overflow-hidden shrink-0">
                  <div className="w-full h-full rounded-[0.55rem] bg-white flex items-center justify-center overflow-hidden">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-sm font-bold text-blue-700">
                        {user.first_name?.[0]}{user.last_name?.[0]}
                      </span>
                    )}
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout} className="text-slate-500 hover:text-rose-600 transition-colors shrink-0">
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-3 sm:p-6 lg:p-8 flex-1 w-full max-w-full min-w-0 overflow-x-clip" id="dashboard-main">
          {children}
        </main>

        {/* AI Assistant for Patients */}
        {user.type === 'patient' && <AIAssistant />}
      </div>
    </div>
  );
}
