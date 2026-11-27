import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
    Users, 
    Stethoscope, 
    BookOpen, 
    ShieldCheck, 
    ChevronRight,
    UserPlus,
    AlertCircle,
    Settings,
    Activity,
    Clock,
    Building2,
    CreditCard,
    Wallet
} from 'lucide-react';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface AdminStats {
    total_doctors: number;
    total_patients: number;
    pending_doctors: number;
    total_specialties: number;
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [copied, setCopied] = useState(false);
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [loading, setLoading] = useState(true);

    const copyRegistrationLink = () => {
        const link = `${window.location.origin}/auth/register?type=medico`;
        navigator.clipboard.writeText(link).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/auth/login');
            return;
        }

        const currentUser = authService.getUser();
        if (!currentUser || currentUser.type !== 'admin') {
            navigate(`/dashboard/${currentUser?.type || 'patient'}`);
            return;
        }

        setUser(currentUser);
        loadStats();
    }, [navigate]);

    const loadStats = async () => {
        try {
            const response = await api.get('/admin/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error loading admin stats:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    const StatCard = ({ title, value, icon: Icon, badgeColor, iconColor }: { title: string, value: any, icon: any, badgeColor: string, iconColor: string }) => (
        <Card className="bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md transition-all duration-300">
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</p>
                        <h3 className="text-3xl font-black text-slate-900 mt-2">{value}</h3>
                    </div>
                    <div className={`p-3.5 rounded-2xl ${badgeColor} ${iconColor} shadow-xs`}>
                        <Icon className="h-6 w-6" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    const AdminAction = ({ to, icon: Icon, label, color, sub }: { to: string, icon: any, label: string, color: string, sub: string }) => (
        <Link to={to} className="block group">
            <div className="flex items-center gap-4 p-4 rounded-2xl border border-slate-200/80 bg-white hover:bg-slate-50 hover:border-blue-300 hover:shadow-md transition-all duration-300">
                <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0`}>
                    <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors uppercase tracking-tight text-sm truncate">{label}</p>
                    <p className="text-xs text-slate-500 font-medium truncate">{sub}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-blue-700 group-hover:translate-x-1 transition-all shrink-0" />
            </div>
        </Link>
    );

    return (
        <DashboardLayout user={user}>
            <div className="w-full space-y-6 md:space-y-8 pb-12">
                {/* Header Section */}
                <div className="relative overflow-hidden rounded-2xl p-5 md:p-6 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 shadow-sm">
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white/15 backdrop-blur-md rounded-full border border-white/20 text-white text-[11px] font-bold uppercase tracking-wider">
                                Panel de Control Administrativo
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight uppercase">
                                Bienvenido, Administrador
                            </h1>
                            <p className="text-blue-100 text-xs sm:text-sm max-w-xl font-normal">
                                Supervisión y gestión global del sistema de VilSalud.
                            </p>
                        </div>

                        {/* Link Sharing Button */}
                        <div className="flex-shrink-0">
                            <Button 
                                onClick={copyRegistrationLink}
                                className={`w-full md:w-auto h-10 px-4 rounded-xl font-bold text-xs tracking-wider transition-all uppercase shadow-sm ${
                                    copied 
                                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white' 
                                    : 'bg-white text-blue-700 hover:bg-blue-50'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    {copied ? <ShieldCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                                    {copied ? '¡ENLACE COPIADO!' : 'COPIAR REGISTRO MÉDICO'}
                                </div>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard 
                        title="Médicos" 
                        value={stats?.total_doctors || 0} 
                        icon={Stethoscope} 
                        badgeColor="bg-blue-50"
                        iconColor="text-blue-700"
                    />
                    <StatCard 
                        title="Pacientes" 
                        value={stats?.total_patients || 0} 
                        icon={Users} 
                        badgeColor="bg-purple-50"
                        iconColor="text-purple-600"
                    />
                    <StatCard 
                        title="Pendientes" 
                        value={stats?.pending_doctors || 0} 
                        icon={AlertCircle} 
                        badgeColor="bg-amber-50"
                        iconColor="text-amber-600"
                    />
                    <StatCard 
                        title="Especialidades" 
                        value={stats?.total_specialties || 0} 
                        icon={BookOpen} 
                        badgeColor="bg-indigo-50"
                        iconColor="text-indigo-600"
                    />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-xl font-black text-slate-800 px-1 tracking-tight">GESTIÓN DEL SISTEMA</h2>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <AdminAction 
                                to="/dashboard/admin/doctors"
                                icon={Stethoscope}
                                label="Gestionar Médicos"
                                sub="Verificar, bloquear o editar"
                                color="bg-blue-700"
                            />
                            <AdminAction 
                                to="/dashboard/admin/patients"
                                icon={Users}
                                label="Gestionar Pacientes"
                                sub="Control de acceso y perfiles"
                                color="bg-purple-600"
                            />
                            <AdminAction 
                                to="/dashboard/admin/specialties"
                                icon={BookOpen}
                                label="Especialidades"
                                sub="CRUD de especialidades médicas"
                                color="bg-indigo-600"
                            />
                            <AdminAction 
                                to="/dashboard/admin/admins"
                                icon={ShieldCheck}
                                label="Administradores"
                                sub="Gestionar equipo administrativo"
                                color="bg-blue-800"
                            />
                            <AdminAction 
                                to="/dashboard/admin/banks"
                                icon={Building2}
                                label="Bancos"
                                sub="Gestión de entidades bancarias"
                                color="bg-sky-600"
                            />
                            <AdminAction 
                                to="/dashboard/admin/payments"
                                icon={CreditCard}
                                label="Validar Pagos"
                                sub="Verificar transacciones del sistema"
                                color="bg-emerald-600"
                            />
                            <AdminAction 
                                to="/dashboard/admin/wallet-requests"
                                icon={Wallet}
                                label="Pagos a Médicos"
                                sub="Gestionar retiros de doctores"
                                color="bg-blue-600"
                            />
                            <AdminAction 
                                to="/dashboard/admin/settings"
                                icon={Settings}
                                label="Mi Configuración"
                                sub="Perfil y datos de pago"
                                color="bg-purple-700"
                            />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-4">
                            <h2 className="text-xl font-black text-slate-800 px-1 tracking-tight uppercase">ACCESO RÁPIDO</h2>
                            <Card className="rounded-2xl border border-slate-200/80 shadow-xs bg-white p-6 text-center space-y-6">
                                <div className="h-16 w-16 bg-gradient-to-tr from-blue-700 to-purple-600 rounded-2xl flex items-center justify-center mx-auto shadow-md shadow-blue-700/20 text-white">
                                    <UserPlus className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-black text-slate-900 text-lg tracking-tight uppercase">NUEVO ADMINISTRADOR</p>
                                    <p className="text-slate-500 text-xs font-medium">
                                        Concede privilegios de gestión al equipo administrativo.
                                    </p>
                                </div>
                                <Link to="/dashboard/admin/admins" className="block">
                                    <Button className="w-full h-12 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs tracking-wider shadow-md shadow-blue-700/20 transition-all uppercase">
                                        CREAR CUENTA
                                    </Button>
                                </Link>
                            </Card>
                        </div>

                        {/* Recent Activity Mini Widget */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-black text-slate-800 px-1 tracking-tight uppercase">ACTIVIDAD RECIENTE</h2>
                            <Card className="rounded-2xl border border-slate-200/80 shadow-xs bg-white p-5">
                                <div className="space-y-3">
                                    {[
                                        { text: "NUEVA ESPECIALIDAD: NEUROLOGÍA", time: "Hace 5 min", icon: Activity, color: "text-blue-700", bg: "bg-blue-50" },
                                        { text: "MÉDICO VALIDADO: DR. GARCÍA", time: "Hace 12 min", icon: Clock, color: "text-purple-600", bg: "bg-purple-50" },
                                        { text: "SISTEMA ACTUALIZADO", time: "Hace 1 hora", icon: ShieldCheck, color: "text-indigo-600", bg: "bg-indigo-50" }
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-slate-50 transition-all">
                                            <div className={`p-2.5 rounded-xl ${item.bg} ${item.color} shrink-0`}>
                                                <item.icon className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-bold text-slate-800 uppercase tracking-tight truncate">{item.text}</p>
                                                <p className="text-[11px] text-slate-400 font-medium mt-0.5">{item.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
