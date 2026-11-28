import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
    ShieldAlert, 
    Trash2, 
    ChevronLeft,
    Search,
    MoreHorizontal,
    XCircle,
    UserCircle,
    ShieldCheck
} from 'lucide-react';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PaginationControl } from '@/components/ui/PaginationControl';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminPatients() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [patients, setPatients] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    useEffect(() => {
        const currentUser = authService.getUser();
        if (!currentUser || currentUser.type !== 'admin') {
            navigate('/dashboard');
            return;
        }
        setUser(currentUser);
        loadPatients();
    }, []);

    const loadPatients = async () => {
        try {
            const response = await api.get('/admin/patients');
            setPatients(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error loading patients:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBlock = (id: string, currentlyBlocked: boolean) => {
        notify.confirm({
            title: currentlyBlocked ? 'Desbloquear Paciente' : 'Bloquear Paciente',
            message: `¿Deseas ${currentlyBlocked ? 'desbloquear' : 'bloquear'} el acceso de este paciente?`,
            confirmText: currentlyBlocked ? 'Desbloquear' : 'Bloquear',
            onConfirm: async () => {
                try {
                    await api.post(`/admin/users/${id}/block`);
                    notify.success(`Paciente ${currentlyBlocked ? 'desbloqueado' : 'bloqueado'} con éxito.`);
                    loadPatients();
                } catch (error) {
                    notify.error('Error al cambiar estado de bloqueo');
                }
            }
        });
    };

    const handleDelete = (id: string) => {
        notify.confirm({
            title: 'Eliminar Paciente',
            message: '¿Estás SEGURO de eliminar este paciente? Esta acción no se puede deshacer.',
            confirmText: 'Sí, eliminar permanentemente',
            onConfirm: async () => {
                try {
                    await api.delete(`/admin/users/${id}`);
                    notify.success('Paciente eliminado con éxito.');
                    loadPatients();
                } catch (error) {
                    notify.error('Error al eliminar paciente');
                }
            }
        });
    };

    const filteredPatients = patients.filter(p => {
        return `${p.first_name} ${p.last_name} ${p.email} ${p.document_id}`.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);
    const paginatedPatients = filteredPatients.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    if (loading || !user) {
        return <div className="p-20 text-center uppercase font-black tracking-widest text-slate-400">Cargando pacientes...</div>;
    }

    return (
        <DashboardLayout user={user}>
            <div className="max-w-6xl mx-auto space-y-6 pb-20 font-bold">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard/admin" className="p-3 bg-white border border-slate-200/80 rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
                            <ChevronLeft className="h-5 w-5 text-slate-500" />
                        </Link>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Pacientes Registrados</h1>
                            <p className="text-slate-500 text-xs sm:text-sm tracking-wider uppercase">Gestión y control de usuarios en la plataforma</p>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
                    <CardContent className="p-4 sm:p-5">
                        <div className="relative group flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-blue-700 transition-colors" />
                            <input 
                                type="text" 
                                placeholder="Buscar por nombre, email o cédula..."
                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white focus:outline-none transition-all font-medium"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Dual Responsive Container: Cards for mobile, Table for desktop */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    {/* Vista Móvil (Tarjetas Verticales) */}
                    <div className="grid grid-cols-1 gap-3 p-3 md:hidden">
                        {filteredPatients.length === 0 ? (
                            <div className="p-12 text-center text-slate-500 tracking-wide font-bold">No se encontraron pacientes</div>
                        ) : (
                            paginatedPatients.map(p => (
                                <div key={p.id} className={`bg-white rounded-xl border border-slate-200/80 p-4 space-y-3 shadow-2xs ${p.is_blocked ? 'opacity-70 bg-slate-50/50' : ''}`}>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-700 font-bold shrink-0">
                                                {p.avatar_url ? (
                                                    <img src={p.avatar_url} alt="" className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <UserCircle className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="font-bold text-slate-900 text-sm truncate">{p.first_name} {p.last_name}</div>
                                                <div className="text-[10px] text-slate-500 font-semibold tracking-wide mt-0.5">ID: {p.id.slice(0, 8)}</div>
                                            </div>
                                        </div>
                                        <div>
                                            {p.is_blocked ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-full border border-rose-200">
                                                    <XCircle className="w-3 h-3" /> Bloqueado
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200">
                                                    <ShieldCheck className="w-3 h-3" /> Activo
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="p-2.5 bg-slate-50 rounded-lg text-xs space-y-1">
                                        <div className="text-slate-800 font-medium break-all">{p.email}</div>
                                        <div className="text-[11px] text-slate-600 font-medium">CI: {p.document_id || 'N/A'} • TLF: {p.phone || 'N/A'}</div>
                                    </div>

                                    <div className="flex items-center justify-between pt-1">
                                        <span className="text-[11px] text-slate-500 font-medium">Acciones rápidas</span>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 px-3 rounded-lg hover:bg-slate-100 transition-all cursor-pointer text-xs font-bold text-blue-700">
                                                    <MoreHorizontal className="h-4 w-4 mr-1" /> Gestionar
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-56 rounded-2xl border-slate-200 bg-white shadow-xl font-bold p-2">
                                                <DropdownMenuLabel className="text-[10px] tracking-wide text-slate-500 px-2 py-1.5">Opciones de Usuario</DropdownMenuLabel>
                                                <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                <DropdownMenuItem onClick={() => handleBlock(p.id, !!p.is_blocked)} className={`rounded-xl cursor-pointer py-2.5 ${p.is_blocked ? 'focus:bg-emerald-50 focus:text-emerald-700' : 'focus:bg-amber-50 focus:text-amber-700'}`}>
                                                    {p.is_blocked ? <ShieldCheck className="w-4 h-4 mr-2.5 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 mr-2.5 text-amber-600" />}
                                                    <span>{p.is_blocked ? 'Restaurar Acceso' : 'Bloquear Acceso'}</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                <DropdownMenuItem onClick={() => handleDelete(p.id)} className="rounded-xl focus:bg-rose-50 focus:text-rose-700 cursor-pointer py-2.5 text-rose-600">
                                                    <Trash2 className="w-4 h-4 mr-2.5" /> Eliminar Paciente
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Vista Desktop (Tabla completa) */}
                    <div className="hidden md:block overflow-x-auto p-2">
                        <table className="w-full">
                            <thead>
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-800 tracking-wide bg-slate-50 rounded-l-xl">Paciente</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-800 tracking-wide bg-slate-50">Contacto / CI</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-800 tracking-wide bg-slate-50">Estado</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-slate-800 tracking-wide bg-slate-50 rounded-r-xl">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPatients.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-16 text-center text-slate-500 tracking-wide font-bold">No se encontraron pacientes</td>
                                    </tr>
                                ) : (
                                    paginatedPatients.map(p => (
                                        <tr key={p.id} className={`border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors ${p.is_blocked ? 'opacity-60' : ''}`}>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3.5">
                                                    <div className="w-11 h-11 bg-purple-100 rounded-xl flex items-center justify-center text-purple-700 font-bold shrink-0">
                                                        {p.avatar_url ? (
                                                            <img src={p.avatar_url} alt="" className="w-full h-full object-cover rounded-xl" />
                                                        ) : (
                                                            <UserCircle className="w-6 h-6" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 text-sm">{p.first_name} {p.last_name}</div>
                                                        <div className="text-[10px] text-slate-500 font-semibold tracking-wide mt-0.5">ID: {p.id.slice(0,8)}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-xs text-slate-800 font-medium">{p.email}</div>
                                                <div className="text-[11px] text-slate-600 font-medium mt-0.5">CI: {p.document_id || 'N/A'} | TLF: {p.phone || 'N/A'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    {p.is_blocked ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 text-[10px] font-bold rounded-full w-fit border border-rose-200 tracking-wide">
                                                            <XCircle className="w-3.5 h-3.5" /> Bloqueado
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full w-fit border border-emerald-200 tracking-wide">
                                                            <ShieldCheck className="w-3.5 h-3.5" /> Activo
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-9 w-9 p-0 rounded-xl hover:bg-slate-100 transition-all cursor-pointer">
                                                            <MoreHorizontal className="h-5 w-5 text-slate-500" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-56 rounded-2xl border-slate-200 bg-white shadow-xl font-bold p-2">
                                                        <DropdownMenuLabel className="text-[10px] tracking-wide text-slate-500 px-2 py-1.5">Opciones de Usuario</DropdownMenuLabel>
                                                        <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                        <DropdownMenuItem onClick={() => handleBlock(p.id, !!p.is_blocked)} className={`rounded-xl cursor-pointer py-2.5 ${p.is_blocked ? 'focus:bg-emerald-50 focus:text-emerald-700' : 'focus:bg-amber-50 focus:text-amber-700'}`}>
                                                            {p.is_blocked ? <ShieldCheck className="w-4 h-4 mr-2.5 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 mr-2.5 text-amber-600" />}
                                                            <span>{p.is_blocked ? 'Restaurar Acceso' : 'Bloquear Acceso'}</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator className="bg-slate-100 my-1" />
                                                        <DropdownMenuItem onClick={() => handleDelete(p.id)} className="rounded-xl focus:bg-rose-50 focus:text-rose-700 cursor-pointer py-2.5 text-rose-600">
                                                            <Trash2 className="w-4 h-4 mr-2.5" /> Eliminar Paciente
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
                        totalItems={filteredPatients.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                </div>
            </div>
        </DashboardLayout>
    );
}
