import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    Calendar,
    FileText,
    CreditCard,
    Stethoscope,
    Clock,
    TrendingUp,
    Users,
    ChevronRight,
    Settings,
    Wallet,
    Activity,
    Building2
} from 'lucide-react';
import { api } from '@/lib/api';

interface DashboardStats {
    upcomingAppointments?: number;
    totalAppointments?: number;
    totalPatients?: number;
    totalRevenue?: number;
}

export default function DashboardType() {
    const navigate = useNavigate();
    const { type } = useParams<{ type: string }>();

    const [user, setUser] = useState<User | null>(null);
    const [stats, setStats] = useState<DashboardStats>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/auth/login');
            return;
        }

        const currentUser = authService.getUser();
        // If type is provided in URL, it must match user type. 
        // If not provided (index route), we trust the user type.
        if (!currentUser || (type && currentUser.type !== type)) {
            navigate(`/dashboard/${currentUser?.type || 'patient'}`);
            return;
        }

        if (currentUser.type === 'admin') {
            navigate('/dashboard/admin');
            return;
        }

        setUser(currentUser);
        loadStats(currentUser.type);
    }, [type, navigate]);

    const loadStats = async (userType: string) => {
        try {
            const response = await api.get('/appointments');
            const appointments = Array.isArray(response.data) ? response.data : [];

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const todayApts = appointments.filter((apt: any) => {
                if (!apt.appointment_date) return false;
                const aptDate = new Date(apt.appointment_date);
                return aptDate >= today && aptDate < tomorrow && apt.status_name !== 'cancelled';
            });

            setStats({
                upcomingAppointments: todayApts.length,
                totalAppointments: appointments.length,
                totalPatients: userType === 'doctor' ? new Set(appointments.map((apt: any) => apt.patient?.id).filter(Boolean)).size : 0,
                totalRevenue: userType === 'doctor' ? appointments
                    .filter((apt: any) => apt.status_name === 'completed')
                    .reduce((sum: number, apt: any) => sum + Number(apt.price_usd || 0), 0) : 0,
            });
        } catch (error) {
            console.error('Error loading stats:', error);
            setStats({
                upcomingAppointments: 0,
                totalAppointments: 0,
                totalPatients: 0,
                totalRevenue: 0,
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-gray-600">Cargando...</p>
                </div>
            </div>
        );
    }
    const StatCard = ({ title, value, icon: Icon, sub, badgeColor, iconColor }: { title: string, value: any, icon: any, sub: string, badgeColor: string, iconColor: string }) => (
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
                <p className="text-slate-500 text-xs mt-4 flex items-center gap-1 font-medium">
                    <TrendingUp className="h-3.5 w-3.5 text-blue-700" />
                    {sub}
                </p>
            </CardContent>
        </Card>
    );

    const QuickActionButton = ({ to, icon: Icon, label, color, sub }: { to: string, icon: any, label: string, color: string, sub: string }) => (
        <Link to={to} className="block group">
            <div className="flex items-center gap-4 p-4 rounded-2xl border border-slate-200/80 bg-white hover:bg-slate-50 hover:border-blue-300 hover:shadow-md transition-all duration-300">
                <div className={`h-12 w-12 rounded-xl ${color} flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform shrink-0`}>
                    <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors text-sm truncate">{label}</p>
                    <p className="text-xs text-slate-500 font-medium truncate">{sub}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-blue-700 group-hover:translate-x-1 transition-all shrink-0" />
            </div>
        </Link>
    );

    if (user.type === 'patient') {
        return (
            <DashboardLayout user={user}>
                <div className="w-full space-y-6 md:space-y-8 pb-12">
                    {/* Header Section */}
                    <div className="relative overflow-hidden rounded-2xl p-5 md:p-6 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 shadow-sm">
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                            <div className="space-y-1.5">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white/15 backdrop-blur-md rounded-full border border-white/20 text-white text-[11px] font-bold uppercase tracking-wider">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                                    </span>
                                    Portal del Paciente
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                                    ¡Hola, {user.first_name}! 👋
                                </h1>
                                <p className="text-blue-100 text-xs sm:text-sm max-w-xl font-normal">
                                    Bienvenido a tu portal de salud. Estamos listos para cuidar de ti hoy.
                                </p>
                            </div>
                            <div className="flex gap-4 w-full md:w-auto shrink-0">
                                <Link to={`/dashboard/${user.type}/doctors`} className="w-full md:w-auto">
                                    <Button className="w-full md:w-auto h-10 px-5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs uppercase font-bold tracking-wider shadow-sm border-none group">
                                        Agendar Cita
                                        <ChevronRight className="ml-1.5 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard 
                            title="Próximas Citas" 
                            value={stats.upcomingAppointments || 0} 
                            icon={Calendar} 
                            sub="Citas programadas para hoy"
                            badgeColor="bg-blue-50"
                            iconColor="text-blue-700"
                        />
                        <StatCard 
                            title="Total Citas" 
                            value={stats.totalAppointments || 0} 
                            icon={Clock} 
                            sub="Historial médico completo"
                            badgeColor="bg-indigo-50"
                            iconColor="text-indigo-600"
                        />
                        <StatCard 
                            title="Recetas" 
                            value="-" 
                            icon={FileText} 
                            sub="Prescripciones emitidas"
                            badgeColor="bg-purple-50"
                            iconColor="text-purple-600"
                        />
                        <StatCard 
                            title="Pagos" 
                            value="-" 
                            icon={CreditCard} 
                            sub="Historial financiero"
                            badgeColor="bg-emerald-50"
                            iconColor="text-emerald-600"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Quick Actions */}
                        <div className="lg:col-span-2 space-y-4">
                            <div className="flex items-center justify-between px-1">
                                <h2 className="text-xl font-black text-slate-800 tracking-tight">Acciones Rápidas</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/doctors`}
                                    icon={Stethoscope}
                                    label="Buscar Médico"
                                    sub="Especialistas de primer nivel"
                                    color="bg-blue-700"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/appointments`}
                                    icon={Calendar}
                                    label="Mis Citas"
                                    sub="Ver agenda y videollamadas"
                                    color="bg-indigo-600"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/medical-records`}
                                    icon={FileText}
                                    label="Historial"
                                    sub="Accede a tus informes médicos"
                                    color="bg-purple-600"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/payments`}
                                    icon={CreditCard}
                                    label="Mis Pagos"
                                    sub="Historial y comprobantes de pago"
                                    color="bg-emerald-600"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/settings`}
                                    icon={Users}
                                    label="Mi Perfil"
                                    sub="Datos personales y avisos"
                                    color="bg-blue-800"
                                />
                            </div>
                        </div>

                        {/* Side Card */}
                        <Card className="rounded-2xl border border-slate-200/80 shadow-xs bg-white overflow-hidden">
                            <div className="h-2 bg-gradient-to-r from-blue-700 to-purple-600" />
                            <CardHeader className="p-6">
                                <CardTitle className="text-lg font-black text-slate-900">Agenda Médica</CardTitle>
                                <CardDescription className="text-slate-500">¿Necesitas atención profesional?</CardDescription>
                            </CardHeader>
                            <CardContent className="p-6 pt-0 space-y-6">
                                <div className="p-5 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                                    <p className="text-slate-600 text-xs italic leading-relaxed">
                                        "Tu salud y bienestar en manos de especialistas certificados."
                                    </p>
                                </div>
                                <Link to={`/dashboard/${user.type}/doctors`} className="block">
                                    <Button className="w-full h-12 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-md shadow-blue-700/20 transition-all">
                                        Explorar Especialistas
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (user.type === 'doctor') {
        return (
            <DashboardLayout user={user}>
                <div className="w-full space-y-6 md:space-y-8 pb-12">
                    {/* Header Section */}
                    <div className="relative overflow-hidden rounded-2xl p-5 md:p-6 bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 shadow-sm">
                        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
                            <div className="space-y-1.5">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-white/15 backdrop-blur-md rounded-full border border-white/20 text-white text-[11px] font-bold uppercase tracking-wider">
                                    Panel de Especialista
                                </div>
                                <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                                    Bienvenido, Dr. {user.last_name}
                                </h1>
                                <p className="text-blue-100 text-xs sm:text-sm max-w-xl font-normal">
                                    Gestiona tu práctica médica y atiende a tus pacientes con la mejor tecnología.
                                </p>
                            </div>
                            <div className="flex gap-4 w-full md:w-auto shrink-0">
                                <Link to={`/dashboard/${user.type}/appointments`} className="w-full md:w-auto">
                                    <Button className="w-full md:w-auto h-10 px-5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs uppercase font-bold tracking-wider shadow-sm border-none group">
                                        Ver Agenda de Hoy
                                        <ChevronRight className="ml-1.5 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Alert for incomplete profile */}
                    {(!user.consultation_price_usd || !user.pago_movil_phone) && (
                        <div className="relative group overflow-hidden bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-6 shadow-xs">
                            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-amber-500 rounded-xl text-white shadow-xs">
                                        <Clock className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-amber-900">Configuración Pendiente</h3>
                                        <p className="text-amber-800/80 text-xs font-medium max-w-md mt-1">
                                            Debes configurar tu precio y métodos de pago para poder recibir citas de pacientes.
                                        </p>
                                    </div>
                                </div>
                                <Link to={`/dashboard/${user.type}/settings`}>
                                    <Button className="h-11 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs uppercase shadow-xs">
                                        Completar Ahora
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    )}

                    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard 
                            title="Citas Hoy" 
                            value={stats.upcomingAppointments || 0} 
                            icon={Calendar} 
                            sub="Consultas programadas"
                            badgeColor="bg-blue-50"
                            iconColor="text-blue-700"
                        />
                        <StatCard 
                            title="Total Mensual" 
                            value={stats.totalAppointments || 0} 
                            icon={TrendingUp} 
                            sub="Citas realizadas este mes"
                            badgeColor="bg-indigo-50"
                            iconColor="text-indigo-600"
                        />
                        <StatCard 
                            title="Pacientes" 
                            value={stats.totalPatients || 0} 
                            icon={Users} 
                            sub="Pacientes activos"
                            badgeColor="bg-purple-50"
                            iconColor="text-purple-600"
                        />
                        <StatCard 
                            title="Ingresos" 
                            value={`$${stats.totalRevenue || 0}`} 
                            icon={CreditCard} 
                            sub="Total acumulado mensual"
                            badgeColor="bg-emerald-50"
                            iconColor="text-emerald-600"
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2 space-y-4">
                            <h2 className="text-xl font-black text-slate-800 px-1 tracking-tight">Gestión Médica</h2>
                            <div className="grid sm:grid-cols-2 gap-4">
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/appointments`}
                                    icon={Calendar}
                                    label="Ver Agenda"
                                    sub="Gestiona tus citas diarias"
                                    color="bg-blue-700"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/availability`}
                                    icon={Clock}
                                    label="Disponibilidad"
                                    sub="Configura tus horarios"
                                    color="bg-indigo-600"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/wallet`}
                                    icon={Wallet}
                                    label="Mi Billetera"
                                    sub="Ver ingresos y cobrar"
                                    color="bg-purple-600"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/patients`}
                                    icon={Users}
                                    label="Mis Pacientes"
                                    sub="Ver historial y documentos"
                                    color="bg-blue-800"
                                />
                                <QuickActionButton 
                                    to={`/dashboard/${user.type}/settings`}
                                    icon={Settings}
                                    label="Mi Perfil"
                                    sub="Control de tarifa y datos"
                                    color="bg-emerald-600"
                                />
                            </div>
                        </div>

                        {/* Recent Appointments Placeholder or Side info */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-black text-slate-800 px-1 tracking-tight">Próximas Citas</h2>
                            <Card className="rounded-2xl border border-slate-200/80 shadow-xs bg-white overflow-hidden p-6 text-center space-y-4">
                                <div className="h-16 w-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto border border-blue-100">
                                    <Calendar className="h-8 w-8 text-blue-700" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-bold text-slate-800">Sin citas para hoy</p>
                                    <p className="text-slate-500 text-xs">Aprovecha para revisar tus pendientes o configurar tus horarios.</p>
                                </div>
                                <Link to={`/dashboard/${user.type}/appointments`} className="block">
                                    <Button variant="outline" className="w-full h-11 rounded-xl font-bold transition-all border-slate-200 text-slate-700 hover:bg-slate-50">
                                        Ver Agenda Completa
                                    </Button>
                                </Link>
                            </Card>
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout user={user}>
            <div className="max-w-4xl mx-auto py-20 text-center space-y-6">
                <div className="h-24 w-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto animate-bounce">
                    <Stethoscope className="h-12 w-12 text-blue-600" />
                </div>
                <h1 className="text-4xl font-black text-slate-800">Dashboard</h1>
                <p className="text-xl text-slate-500">Bienvenido a VilSalud</p>
            </div>
        </DashboardLayout>
    );
}
