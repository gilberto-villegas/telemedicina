import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
    Stethoscope, 
    ShieldCheck, 
    ShieldAlert, 
    Trash2, 
    ChevronLeft,
    Search,
    MoreHorizontal,
    CheckCircle2,
    XCircle,
    ExternalLink,
    Calendar,
    UserCircle,
    Globe,
    Eye
} from 'lucide-react';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { PaginationControl } from '@/components/ui/PaginationControl';

export default function AdminDoctors() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [doctors, setDoctors] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('all');
    const [selectedDoctor, setSelectedDoctor] = useState<any | null>(null);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filter]);

    useEffect(() => {
        const currentUser = authService.getUser();
        if (!currentUser || currentUser.type !== 'admin') {
            navigate('/dashboard');
            return;
        }
        setUser(currentUser);
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        try {
            const response = await api.get('/admin/doctors');
            setDoctors(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error loading doctors:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = (id: string) => {
        notify.confirm({
            title: 'Verificar Médico',
            message: '¿Deseas verificar las credenciales y habilitar públicamente a este médico?',
            confirmText: 'Sí, verificar',
            onConfirm: async () => {
                try {
                    await api.post(`/admin/doctors/${id}/verify`);
                    notify.success('Médico verificado exitosamente.');
                    loadDoctors();
                } catch (error) {
                    notify.error('Error al verificar médico');
                }
            }
        });
    };

    const handleBlock = (id: string, currentlyBlocked: boolean) => {
        notify.confirm({
            title: currentlyBlocked ? 'Desbloquear Médico' : 'Bloquear Médico',
            message: `¿Deseas ${currentlyBlocked ? 'desbloquear' : 'bloquear'} el acceso de este médico?`,
            confirmText: currentlyBlocked ? 'Desbloquear' : 'Bloquear',
            onConfirm: async () => {
                try {
                    await api.post(`/admin/users/${id}/block`);
                    notify.success(`Médico ${currentlyBlocked ? 'desbloqueado' : 'bloqueado'} con éxito.`);
                    loadDoctors();
                } catch (error) {
                    notify.error('Error al cambiar estado de bloqueo');
                }
            }
        });
    };

    const handleDelete = (id: string) => {
        notify.confirm({
            title: 'Eliminar Médico',
            message: '¿Estás SEGURO de eliminar este médico? Esta acción no se puede deshacer.',
            confirmText: 'Sí, eliminar permanentemente',
            onConfirm: async () => {
                try {
                    await api.delete(`/admin/users/${id}`);
                    notify.success('Médico eliminado con éxito.');
                    loadDoctors();
                } catch (error) {
                    notify.error('Error al eliminar médico');
                }
            }
        });
    };

    const filteredDoctors = doctors.filter(doc => {
        const matchesSearch = `${doc.first_name} ${doc.last_name} ${doc.email} ${doc.specialty}`.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filter === 'all' || (filter === 'verified' ? doc.is_verified : !doc.is_verified);
        return matchesSearch && matchesFilter;
    });

    const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);
    const paginatedDoctors = filteredDoctors.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    if (loading || !user) {
        return <div className="p-20 text-center uppercase font-black">Cargando médicos...</div>;
    }

    return (
        <DashboardLayout user={user}>
            <div className="max-w-7xl mx-auto space-y-4 md:space-y-8 pb-20 px-4 md:px-0 uppercase font-bold">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard/admin" className="p-3 bg-white border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
                            <ChevronLeft className="h-5 w-5 text-slate-500" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Médicos Registrados</h1>
                            <p className="text-slate-500 text-sm">GESTIÓN DE PROFESIONALES DE LA SALUD</p>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/50 overflow-hidden">
                    <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row gap-4 items-center">
                            <div className="relative flex-1 group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                                <input 
                                    type="text" 
                                    placeholder="BUSCAR POR NOMBRE, EMAIL O ESPECIALIDAD..."
                                    className="w-full h-14 pl-12 pr-4 bg-slate-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/20 transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2 bg-slate-50 p-1.5 rounded-2xl">
                                {(['all', 'verified', 'pending'] as const).map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFilter(f)}
                                        className={`px-6 py-3 rounded-xl text-[10px] font-black tracking-widest transition-all ${filter === f ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-white'}`}
                                    >
                                        {f === 'all' ? 'TODOS' : f === 'verified' ? 'VERIFICADOS' : 'PENDIENTES'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Dual Responsive Container: Cards for mobile, Table for desktop */}
                <div className="overflow-hidden">
                    {/* Vista Móvil (Tarjetas Verticales) */}
                    <div className="grid grid-cols-1 gap-3 p-1 md:hidden">
                        {filteredDoctors.length === 0 ? (
                            <div className="p-12 text-center text-slate-500 font-bold bg-white rounded-2xl border border-slate-200">No se encontraron médicos</div>
                        ) : (
                            paginatedDoctors.map(doc => (
                                <div key={doc.id} className={`bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs ${doc.is_blocked ? 'opacity-70' : ''}`}>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-700 font-bold shrink-0">
                                                {doc.avatar_url ? (
                                                    <img src={doc.avatar_url} alt="" className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <Stethoscope className="w-6 h-6" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-bold text-slate-900 text-sm truncate">Dr. {doc.first_name} {doc.last_name}</div>
                                                <div className="text-[11px] text-blue-700 font-semibold tracking-wide truncate">{doc.specialty || 'Sin especialidad'}</div>
                                            </div>
                                        </div>
                                        <div>
                                            {doc.is_verified ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">
                                                    <ShieldCheck className="w-3 h-3" /> Verificado
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200">
                                                    <ShieldAlert className="w-3 h-3" /> Pendiente
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-2.5 bg-slate-50 rounded-xl text-xs space-y-1">
                                        <div className="text-slate-800 font-medium break-all">{doc.email}</div>
                                        <div className="text-[11px] text-slate-600 font-medium flex items-center justify-between">
                                            <span>TLF: {doc.phone || 'N/A'}</span>
                                            {doc.mpps_number && <span className="bg-white px-1.5 py-0.5 rounded border border-slate-200 font-mono text-[10px]">MPPS: {doc.mpps_number}</span>}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                                        <button 
                                            onClick={() => {
                                                setSelectedDoctor(doc);
                                                setIsDetailModalOpen(true);
                                            }}
                                            className="text-xs font-bold text-blue-700 hover:underline flex items-center gap-1"
                                        >
                                            <Eye className="w-3.5 h-3.5" /> Ver expediente
                                        </button>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 px-2.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer text-xs font-bold text-slate-600">
                                                    <MoreHorizontal className="h-4 w-4 mr-1" /> Acciones
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-56 rounded-2xl border-slate-200 bg-white shadow-xl font-bold p-2">
                                                <DropdownMenuLabel className="text-[10px] tracking-wide text-slate-500 px-2 py-1.5">Acciones Profesionales</DropdownMenuLabel>
                                                <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                {!doc.is_verified && (
                                                    <DropdownMenuItem onClick={() => handleVerify(doc.id)} className="rounded-xl focus:bg-emerald-50 focus:text-emerald-700 cursor-pointer py-2.5 text-emerald-700">
                                                        <CheckCircle2 className="w-4 h-4 mr-2.5" /> Verificar Credenciales
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem onClick={() => handleBlock(doc.id, !!doc.is_blocked)} className={`rounded-xl cursor-pointer py-2.5 ${doc.is_blocked ? 'focus:bg-blue-50 focus:text-blue-700' : 'focus:bg-amber-50 focus:text-amber-700'}`}>
                                                    {doc.is_blocked ? <ShieldCheck className="w-4 h-4 mr-2.5 text-blue-600" /> : <ShieldAlert className="w-4 h-4 mr-2.5 text-amber-600" />}
                                                    <span>{doc.is_blocked ? 'Restaurar Acceso' : 'Suspender Cuenta'}</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                <DropdownMenuItem onClick={() => handleDelete(doc.id)} className="rounded-xl focus:bg-rose-50 focus:text-rose-700 cursor-pointer py-2.5 text-rose-600">
                                                    <Trash2 className="w-4 h-4 mr-2.5" /> Eliminar Registro
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Vista Desktop (Tabla completa) */}
                    <div className="hidden md:block overflow-x-auto p-1">
                        <table className="w-full border-separate border-spacing-y-3">
                            <thead>
                                <tr className="text-slate-500">
                                    <th className="px-4 md:px-8 py-4 text-left text-xs font-bold tracking-wide bg-slate-50 first:rounded-l-2xl last:rounded-r-2xl">Médico / Especialidad</th>
                                    <th className="px-4 md:px-8 py-4 text-left text-xs font-bold tracking-wide bg-slate-50">Email / Teléfono</th>
                                    <th className="px-4 md:px-8 py-4 text-left text-xs font-bold tracking-wide bg-slate-50">Estado</th>
                                    <th className="px-4 md:px-8 py-4 text-right text-xs font-bold tracking-wide bg-slate-50 first:rounded-l-2xl last:rounded-r-2xl">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDoctors.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 md:px-8 py-16 text-center text-slate-500 font-bold bg-white rounded-2xl border border-slate-200">No se encontraron médicos</td>
                                    </tr>
                                ) : (
                                    paginatedDoctors.map(doc => (
                                        <tr key={doc.id} className={`group transition-all hover:scale-[1.005] hover:shadow-md bg-white ${doc.is_blocked ? 'opacity-60' : ''}`}>
                                            <td className="px-4 md:px-8 py-5 bg-white rounded-l-2xl border-y border-l border-slate-200/80">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-700 font-bold shrink-0">
                                                        {doc.avatar_url ? (
                                                            <img src={doc.avatar_url} alt="" className="w-full h-full object-cover rounded-xl" />
                                                        ) : (
                                                            <Stethoscope className="w-6 h-6" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 text-base tracking-tight leading-tight">Dr. {doc.first_name} {doc.last_name}</div>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <div className="text-xs text-blue-700 font-semibold tracking-wide">{doc.specialty || 'Sin especialidad'}</div>
                                                            {doc.mpps_number && (
                                                                <div className="flex items-center gap-1 text-[11px] text-slate-600 font-medium bg-slate-100 px-2 py-0.5 rounded-md">
                                                                    MPPS: {doc.mpps_number}
                                                                    <button 
                                                                        onClick={() => window.open('https://sistemas.sacs.gob.ve/consultas/prfsnal_salud', '_blank')}
                                                                        className="text-blue-500 hover:text-blue-700 ml-1"
                                                                        title="Verificar en SACS"
                                                                    >
                                                                        <ExternalLink className="w-3 h-3" />
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 md:px-8 py-5 bg-white border-y border-slate-200/80">
                                                <div className="text-sm text-slate-900 font-semibold">{doc.email}</div>
                                                <div className="text-xs text-slate-600 font-medium mt-0.5">{doc.phone}</div>
                                            </td>
                                            <td className="px-8 py-5 bg-white border-y border-slate-200/80">
                                                <div className="flex flex-col gap-1">
                                                    {doc.is_verified ? (
                                                        <div className="space-y-1">
                                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full w-fit border border-emerald-200">
                                                                <ShieldCheck className="w-3.5 h-3.5" /> Verificado
                                                            </span>
                                                            {doc.verified_at && (
                                                                <div className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                                                                    <Calendar className="w-3 h-3" /> {new Date(doc.verified_at).toLocaleDateString()}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full w-fit border border-amber-200">
                                                            <ShieldAlert className="w-3.5 h-3.5" /> Pendiente
                                                        </span>
                                                    )}
                                                    {doc.is_blocked && (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 text-xs font-bold rounded-full w-fit border border-rose-200">
                                                            <XCircle className="w-3.5 h-3.5" /> Bloqueado
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 md:px-8 py-5 bg-white rounded-r-2xl border-y border-r border-slate-200/80 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-9 w-9 p-0 rounded-xl hover:bg-slate-100 transition-all text-slate-500">
                                                            <MoreHorizontal className="h-5 w-5" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-60 rounded-2xl border-slate-200 bg-white shadow-xl font-bold p-2">
                                                        <DropdownMenuLabel className="text-[10px] tracking-wide text-slate-500 px-2 py-1.5">Acciones Profesionales</DropdownMenuLabel>
                                                        <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                        
                                                        <DropdownMenuItem onClick={() => {
                                                            setSelectedDoctor(doc);
                                                            setIsDetailModalOpen(true);
                                                        }} className="rounded-xl focus:bg-blue-50 focus:text-blue-700 cursor-pointer py-2.5 text-slate-700">
                                                            <Eye className="w-4 h-4 mr-2.5 text-blue-700" /> Ver Expediente Completo
                                                        </DropdownMenuItem>

                                                        {!doc.is_verified && (
                                                            <DropdownMenuItem onClick={() => handleVerify(doc.id)} className="rounded-xl focus:bg-emerald-50 focus:text-emerald-700 cursor-pointer py-2.5 text-emerald-700">
                                                                <CheckCircle2 className="w-4 h-4 mr-2.5" /> Verificar Credenciales
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem onClick={() => handleBlock(doc.id, !!doc.is_blocked)} className={`rounded-xl cursor-pointer py-2.5 ${doc.is_blocked ? 'focus:bg-blue-50 focus:text-blue-700' : 'focus:bg-amber-50 focus:text-amber-700'}`}>
                                                            {doc.is_blocked ? <ShieldCheck className="w-4 h-4 mr-2.5 text-blue-600" /> : <ShieldAlert className="w-4 h-4 mr-2.5 text-amber-600" />}
                                                            <span>{doc.is_blocked ? 'Restaurar Acceso' : 'Suspender Cuenta'}</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                        <DropdownMenuItem onClick={() => handleDelete(doc.id)} className="rounded-xl focus:bg-rose-50 focus:text-rose-700 cursor-pointer py-2.5 text-rose-600">
                                                            <Trash2 className="w-4 h-4 mr-2.5" /> Eliminar Registro
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    <PaginationControl
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredDoctors.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>

                <DoctorDetailsModal 
                    doctor={selectedDoctor} 
                    isOpen={isDetailModalOpen} 
                    onClose={() => setIsDetailModalOpen(false)} 
                />
            </div>
        </DashboardLayout>
    );
}

const InfoRow = ({ label, value, icon: Icon }: { label: string, value: string | null | undefined, icon?: any }) => (
    <div className="flex flex-col gap-1 p-3 bg-slate-50/50 rounded-xl border border-slate-100/50">
        <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest flex items-center gap-1.5">
            {Icon && <Icon className="w-3 h-3 text-blue-500" />} {label}
        </span>
        <span className="text-sm text-slate-900 font-bold break-words">{value || 'NO ESPECIFICADO'}</span>
    </div>
);

const DoctorDetailsModal = ({ doctor, isOpen, onClose }: { doctor: any | null, isOpen: boolean, onClose: () => void }) => {
    if (!doctor) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] border-none shadow-2xl p-0 gap-0">
                <DialogHeader className="sr-only">
                    <DialogTitle>Expediente de DR. {doctor.first_name} {doctor.last_name}</DialogTitle>
                    <DialogDescription>Detalles profesionales, de contacto y métodos de pago del médico.</DialogDescription>
                </DialogHeader>
                
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
                    <div className="relative flex items-center gap-6">
                        <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/30 shadow-2xl">
                            {doctor.avatar_url ? (
                                <img src={doctor.avatar_url} alt="" className="w-full h-full object-cover rounded-3xl" />
                            ) : (
                                <Stethoscope className="w-12 h-12 text-white" />
                            )}
                        </div>
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black tracking-widest border border-white/30 uppercase mb-2">
                                EXPEDIENTE PROFESIONAL
                            </div>
                            <h2 className="text-3xl font-black tracking-tight leading-tight">DR. {doctor.first_name} {doctor.last_name}</h2>
                            <p className="text-blue-100 font-bold uppercase tracking-wider text-xs mt-1">{doctor.specialty_name}</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-8 uppercase font-bold">
                    {/* Professional & Contact */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-xs font-black text-slate-400 border-b border-slate-100 pb-2 tracking-[0.2em]">INFORMACIÓN PROFESIONAL</h3>
                            <div className="grid grid-cols-1 gap-3">
                                <InfoRow label="Número MPPS" value={doctor.mpps_number} icon={ShieldCheck} />
                                <InfoRow label="Cédula / Documento" value={doctor.document_id} icon={UserCircle} />
                                <InfoRow label="Precio Consulta" value={doctor.consultation_price_usd ? `$${doctor.consultation_price_usd}` : null} icon={CheckCircle2} />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-xs font-black text-slate-400 border-b border-slate-100 pb-2 tracking-[0.2em]">DATOS DE CONTACTO</h3>
                            <div className="grid grid-cols-1 gap-3">
                                <InfoRow label="Correo Electrónico" value={doctor.email} icon={Search} />
                                <InfoRow label="Teléfono / WhatsApp" value={doctor.phone} icon={ShieldAlert} />
                                <InfoRow label="Ubicación" value={doctor.location || 'CONSULTA DIGITAL'} icon={Globe} />
                            </div>
                        </div>
                    </div>

                    {/* Payment Info - This is crucial for Admin validation */}
                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-slate-400 border-b border-slate-100 pb-2 tracking-[0.2em]">MÉTODOS DE PAGO Y COBRO (VENEZUELA)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Transferencia */}
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="text-[10px] text-blue-600 font-black flex items-center gap-2">TRANSFERENCIA BANCARIA</div>
                                <div className="space-y-2">
                                    <div className="text-xs font-bold text-slate-500">BANCO: <span className="text-slate-900">{doctor.bank?.name || 'N/A'}</span></div>
                                    <div className="text-xs font-bold text-slate-500">CUENTA: <span className="text-slate-900">{doctor.bank_account_number || 'N/A'}</span></div>
                                    <div className="text-xs font-bold text-slate-500">TITULAR: <span className="text-slate-900">{doctor.bank_account_holder || 'N/A'}</span></div>
                                </div>
                            </div>
                            {/* Pago Móvil */}
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="text-[10px] text-indigo-600 font-black flex items-center gap-2">PAGO MÓVIL</div>
                                <div className="space-y-2">
                                    <div className="text-xs font-bold text-slate-500">BANCO: <span className="text-slate-900">{doctor.pago_movil_bank?.name || 'N/A'}</span></div>
                                    <div className="text-xs font-bold text-slate-500">TELÉFONO: <span className="text-slate-900">{doctor.pago_movil_phone || 'N/A'}</span></div>
                                    <div className="text-xs font-bold text-slate-500">CÉDULA: <span className="text-slate-900">{doctor.pago_movil_document_id || 'N/A'}</span></div>
                                </div>
                            </div>
                            {/* Zelle */}
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                                <div className="text-[10px] text-purple-600 font-black flex items-center gap-2">ZELLE / DIVISAS</div>
                                <div className="space-y-2">
                                    <div className="text-xs font-bold text-slate-500">EMAIL: <span className="text-slate-900">{doctor.zelle_email || 'N/A'}</span></div>
                                    <div className="text-xs font-bold text-slate-500">TITULAR: <span className="text-slate-900">{doctor.zelle_holder || 'N/A'}</span></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Verification & Traceability */}
                    <div className="p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="text-[10px] text-emerald-600 font-black mb-1">ESTADO DE VERIFICACIÓN</div>
                            <div className="flex items-center gap-2 text-emerald-700">
                                {doctor.is_verified ? (
                                    <>
                                        <Badge className="bg-emerald-500 border-none shadow-lg">VERIFICADO</Badge>
                                        <span className="text-xs">EL MÉDICO CUMPLE CON TODOS LOS REQUISITOS</span>
                                    </>
                                ) : (
                                    <>
                                        <Badge variant="outline" className="text-amber-600 border-amber-300">PENDIENTE</Badge>
                                        <span className="text-xs text-amber-700">REQUIERE REVISIÓN DE DOCUMENTACIÓN</span>
                                    </>
                                )}
                            </div>
                        </div>
                        {doctor.is_verified && doctor.verified_at && (
                            <div className="text-right">
                                <div className="text-[10px] text-slate-400 font-black mb-1">FECHA DE APROBACIÓN</div>
                                <div className="text-xs text-slate-600">{new Date(doctor.verified_at).toLocaleString()}</div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 rounded-b-[2.5rem]">
                    <Button variant="outline" onClick={onClose} className="rounded-xl px-8 h-12 uppercase font-black text-[10px] tracking-widest border-slate-200 hover:bg-white shadow-sm">
                        CERRAR
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
