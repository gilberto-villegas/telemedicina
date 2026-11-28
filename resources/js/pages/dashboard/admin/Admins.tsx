import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
    ShieldCheck, 
    UserPlus, 
    Trash2, 
    ChevronLeft,
    Mail,
    Phone,
    User as UserIcon,
    Lock,
    Pencil,
    ShieldAlert
} from 'lucide-react';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function AdminAdmins() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [admins, setAdmins] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editingAdmin, setEditingAdmin] = useState<User | null>(null);
    
    // New admin form
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: ''
    });

    useEffect(() => {
        const currentUser = authService.getUser();
        if (!currentUser || currentUser.type !== 'admin') {
            navigate('/dashboard');
            return;
        }
        setUser(currentUser);
        loadAdmins();
    }, []);

    const loadAdmins = async () => {
        try {
            const response = await api.get('/admin/admins');
            setAdmins(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error loading admins:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateOrUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingAdmin) {
                await api.put(`/admin/admins/${editingAdmin.id}`, formData);
            } else {
                await api.post('/admin/admins', formData);
            }
            
            setFormData({
                first_name: '',
                last_name: '',
                email: '',
                phone: '',
                password: '',
                password_confirmation: ''
            });
            setIsAdding(false);
            setEditingAdmin(null);
            loadAdmins();
        } catch (error: any) {
            const errorData = error.response?.data;
            if (errorData?.errors) {
                const messages = Object.values(errorData.errors).flat().join(' ');
                notify.error(`Errores de validación: ${messages}`);
            } else {
                notify.error(errorData?.message || 'Error al procesar solicitud');
            }
        }
    };

    const handleEdit = (adm: User) => {
        setEditingAdmin(adm);
        setFormData({
            first_name: adm.first_name || '',
            last_name: adm.last_name || '',
            email: adm.email,
            phone: adm.phone || '',
            password: '',
            password_confirmation: ''
        });
        setIsAdding(true);
    };

    const handleBlock = (id: string, currentlyBlocked: boolean) => {
        if (id === user?.id) {
            notify.error('No puedes bloquearte a ti mismo.');
            return;
        }
        notify.confirm({
            title: currentlyBlocked ? 'Desbloquear Administrador' : 'Bloquear Administrador',
            message: `¿Deseas ${currentlyBlocked ? 'desbloquear' : 'bloquear'} el acceso a este administrador?`,
            confirmText: currentlyBlocked ? 'Desbloquear' : 'Bloquear',
            onConfirm: async () => {
                try {
                    await api.post(`/admin/users/${id}/block`);
                    notify.success(`Administrador ${currentlyBlocked ? 'desbloqueado' : 'bloqueado'} con éxito.`);
                    loadAdmins();
                } catch (error) {
                    notify.error('Error al cambiar estado de bloqueo');
                }
            }
        });
    };

    const handleDelete = (id: string) => {
        if (admins.length <= 1) {
            notify.error('No puedes eliminar al único administrador del sistema.');
            return;
        }
        notify.confirm({
            title: 'Eliminar Administrador',
            message: '¿Estás seguro de que deseas eliminar este administrador del sistema?',
            confirmText: 'Sí, eliminar',
            onConfirm: async () => {
                try {
                    await api.delete(`/admin/users/${id}`);
                    notify.success('Administrador eliminado con éxito.');
                    loadAdmins();
                } catch (error) {
                    notify.error('Error al eliminar administrador');
                }
            }
        });
    };

    if (loading || !user) {
        return <div className="p-20 text-center uppercase font-black tracking-widest text-slate-400">Cargando equipo administrativo...</div>;
    }

    return (
        <DashboardLayout user={user}>
            <div className="max-w-6xl mx-auto space-y-8 pb-20 font-bold">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard/admin" className="p-3 bg-white border border-slate-200/80 rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
                            <ChevronLeft className="h-5 w-5 text-slate-500" />
                        </Link>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Equipo Administrativo</h1>
                            <p className="text-slate-500 text-xs sm:text-sm tracking-wider uppercase">Control de acceso global al sistema</p>
                        </div>
                    </div>
                    {!isAdding && (
                        <Button 
                            onClick={() => setIsAdding(true)}
                            className="h-12 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold shadow-md shadow-blue-700/20 gap-2 border-none transition-all active:scale-95 cursor-pointer"
                        >
                            <UserPlus className="w-4 h-4" /> Nuevo Administrador
                        </Button>
                    )}
                </div>

                {isAdding ? (
                    <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-md overflow-hidden animate-in fade-in zoom-in-95 duration-300">
                        <CardHeader className="bg-gradient-to-r from-blue-700 via-indigo-600 to-purple-600 text-white p-6 sm:p-8">
                            <CardTitle className="text-xl sm:text-2xl font-black">{editingAdmin ? 'Editar Administrador' : 'Registrar Nuevo Administrador'}</CardTitle>
                            <CardDescription className="text-blue-100 font-medium tracking-wide">
                                {editingAdmin ? 'Modifica los privilegios y datos de acceso' : 'Esta cuenta tendrá privilegios administrativos completos'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 sm:p-8 bg-white">
                            <form onSubmit={handleCreateOrUpdate} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Nombre</label>
                                        <div className="relative">
                                            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                            <input 
                                                required
                                                type="text" 
                                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm font-medium"
                                                value={formData.first_name}
                                                onChange={(e) => setFormData({...formData, first_name: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Apellido</label>
                                        <div className="relative">
                                            <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                            <input 
                                                required
                                                type="text" 
                                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm font-medium"
                                                value={formData.last_name}
                                                onChange={(e) => setFormData({...formData, last_name: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Correo Electrónico</label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                            <input 
                                                required
                                                type="email" 
                                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm font-medium"
                                                value={formData.email}
                                                onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Teléfono</label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                            <input 
                                                required
                                                type="tel" 
                                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm font-medium"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Contraseña</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                            <input 
                                                required={!editingAdmin}
                                                type="password" 
                                                placeholder={editingAdmin ? "Dejar en blanco para no cambiar" : ""}
                                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm font-medium"
                                                value={formData.password}
                                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-slate-700 uppercase tracking-wider ml-1">Confirmar Contraseña</label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                            <input 
                                                required={!editingAdmin && !!formData.password}
                                                type="password" 
                                                placeholder={editingAdmin ? "Dejar en blanco para no cambiar" : ""}
                                                className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all text-sm font-medium"
                                                value={formData.password_confirmation}
                                                onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <Button type="submit" className="flex-1 h-12 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold shadow-md shadow-blue-700/20 cursor-pointer">
                                        {editingAdmin ? 'Guardar Cambios' : 'Guardar Administrador'}
                                    </Button>
                                    <Button type="button" onClick={() => { setIsAdding(false); setEditingAdmin(null); }} variant="ghost" className="px-6 h-12 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer">
                                        Cancelar
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {admins.map(adm => (
                            <Card key={adm.id} className={`rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all group overflow-hidden bg-white ${adm.is_blocked ? 'opacity-60 grayscale' : ''}`}>
                                <div className="h-1.5 bg-gradient-to-r from-blue-700 to-purple-600" />
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors">
                                                <ShieldCheck className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 text-base leading-tight">{adm.first_name} {adm.last_name}</div>
                                                <div className="text-[10px] text-purple-600 font-bold uppercase tracking-wider mt-1">Soporte Admin</div>
                                            </div>
                                        </div>
                                        <div className="flex gap-1.5">
                                            <Button 
                                                onClick={() => handleEdit(adm)}
                                                variant="ghost" 
                                                className="h-9 w-9 p-0 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-all cursor-pointer"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            {adm.email !== user?.email && (
                                                <Button 
                                                    onClick={() => handleBlock(adm.id, !!adm.is_blocked)}
                                                    variant="ghost" 
                                                    className={`h-9 w-9 p-0 rounded-lg transition-all cursor-pointer ${adm.is_blocked ? 'text-amber-600 hover:bg-amber-50' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'}`}
                                                >
                                                    {adm.is_blocked ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2.5 text-slate-600">
                                            <Mail className="w-4 h-4 text-slate-400" />
                                            <span className="text-xs font-medium lowercase truncate">{adm.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2.5 text-slate-600">
                                            <Phone className="w-4 h-4 text-slate-400" />
                                            <span className="text-xs font-medium">{adm.phone || 'Sin teléfono'}</span>
                                        </div>
                                    </div>
                                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Activo
                                        </span>
                                        {adm.email !== user?.email && (
                                            <Button 
                                                onClick={() => handleDelete(adm.id)}
                                                variant="ghost" 
                                                className="h-9 w-9 p-0 rounded-lg hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer text-slate-400"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
