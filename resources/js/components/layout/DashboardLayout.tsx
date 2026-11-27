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
  Building2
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
  const isActive = (href: string) => {
    if (href === `/dashboard/${user?.type}`) {
      return pathname.pathname === href;
    }
    return pathname.pathname === href || pathname.pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full max-w-full overflow-x-hidden">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? '' : 'hidden'}`}>
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className="fixed left-0 top-0 bottom-0 w-64 bg-white shadow-2xl flex flex-col z-10 border-r border-slate-200">
          <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-200 shadow-sm shrink-0">
                <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
              </div>
              <span className="font-black text-lg text-blue-700 tracking-tight">Vil<span className="text-purple-600">Salud</span></span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5 text-slate-500" />
            </Button>
          </div>
          <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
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
                      ? 'bg-gradient-to-r from-blue-50 to-purple-50/50 text-blue-700 font-bold border-l-4 border-blue-700 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-blue-700 font-medium'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 transition-colors ${active ? 'text-blue-700' : 'text-slate-400 group-hover:text-blue-600'}`} />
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
        </div>
      </div>

      {/* Desktop sidebar */}
      {showSidebar && (
        <aside 
          className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:z-50 lg:border-r lg:border-slate-200/80 bg-white shadow-sm"
        >
        <div className="h-16 px-6 border-b border-slate-200/80 flex items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 shadow-sm shrink-0">
              <img src="/assets/branding/logo.png" alt="VilSalud" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col">
              <span className="font-black text-xl text-blue-700 tracking-tight leading-none">Vil<span className="text-purple-600">Salud</span></span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-purple-600 mt-0.5">Salud Digital</span>
            </div>
          </div>
        </div>
        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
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
                    ? 'bg-gradient-to-r from-blue-50 to-purple-50/50 text-blue-700 font-bold border-l-4 border-blue-700 shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-blue-700 font-medium'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 transition-colors ${active ? 'text-blue-700' : 'text-slate-400 group-hover:text-blue-600'}`} />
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
      </aside>
      )}

      {/* Main content */}
      <div className={!showSidebar ? 'relative w-full flex-1 min-w-0 overflow-x-hidden' : 'lg:pl-64 flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden'}>
        {/* Top bar */}
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs w-full max-w-full">
          <div className="px-4 sm:px-6 lg:px-8 w-full max-w-full">
            <div className="flex items-center justify-between h-16 w-full">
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
        <main className="p-3 sm:p-6 lg:p-8 flex-1 w-full max-w-full min-w-0 overflow-x-hidden" id="dashboard-main">
          {children}
        </main>

        {/* AI Assistant for Patients */}
        {user.type === 'patient' && <AIAssistant />}
      </div>
    </div>
  );
}
