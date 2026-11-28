import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
    BookOpen, 
    Plus, 
    Pencil, 
    Trash2, 
    ChevronLeft,
    CheckCircle2,
    X
} from 'lucide-react';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PaginationControl } from '@/components/ui/PaginationControl';

interface Specialty {
    id: string;
    name: string;
}

export default function AdminSpecialties() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [specialties, setSpecialties] = useState<Specialty[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newSpecialtyName, setNewSpecialtyName] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    const totalPages = Math.ceil(specialties.length / itemsPerPage);
    const paginatedSpecialties = specialties.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => {
        const currentUser = authService.getUser();
        if (!currentUser || currentUser.type !== 'admin') {
            navigate('/dashboard');
            return;
        }
        setUser(currentUser);
        loadSpecialties();
    }, []);

    const loadSpecialties = async () => {
        try {
            const response = await api.get('/admin/specialties');
            setSpecialties(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error loading specialties:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async () => {
        if (!newSpecialtyName.trim()) return;
        try {
            await api.post('/admin/specialties', { name: newSpecialtyName });
            notify.success('Especialidad agregada con éxito.');
            setNewSpecialtyName('');
            setIsAdding(false);
            loadSpecialties();
        } catch (error: any) {
            notify.error(error.response?.data?.message || 'Error al agregar especialidad');
        }
    };

    const handleUpdate = async (id: string) => {
        if (!newSpecialtyName.trim()) return;
        try {
            await api.put(`/admin/specialties/${id}`, { name: newSpecialtyName });
            notify.success('Especialidad actualizada con éxito.');
            setNewSpecialtyName('');
            setEditingId(null);
            loadSpecialties();
        } catch (error: any) {
            notify.error(error.response?.data?.message || 'Error al actualizar especialidad');
        }
    };

    const handleDelete = (id: string) => {
        notify.confirm({
            title: 'Eliminar Especialidad',
            message: '¿Deseas eliminar esta especialidad médica del catálogo?',
            confirmText: 'Sí, eliminar',
            onConfirm: async () => {
                try {
                    await api.delete(`/admin/specialties/${id}`);
                    notify.success('Especialidad eliminada con éxito.');
                    loadSpecialties();
                } catch (error: any) {
                    notify.error(error.response?.data?.message || 'Error al eliminar especialidad');
                }
            }
        });
    };

    if (loading || !user) {
        return <div className="p-20 text-center uppercase font-black tracking-widest text-slate-400">Cargando especialidades...</div>;
    }

    return (
        <DashboardLayout user={user}>
            <div className="max-w-4xl mx-auto space-y-8 pb-20 font-bold">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard/admin" className="p-3 bg-white border border-slate-200/80 rounded-2xl hover:bg-slate-50 transition-all shadow-sm">
                            <ChevronLeft className="h-5 w-5 text-slate-500" />
                        </Link>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Especialidades Médicas</h1>
                            <p className="text-slate-500 text-xs sm:text-sm tracking-wider uppercase">Configuración de catálogo y áreas médicas</p>
                        </div>
                    </div>
                    <Button 
                        onClick={() => { setIsAdding(true); setEditingId(null); setNewSpecialtyName(''); }}
                        className="h-12 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold shadow-md shadow-blue-700/20 gap-2 border-none transition-all active:scale-95 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> Agregar Especialidad
                    </Button>
                </div>

                {/* Content */}
                <div className="grid gap-4">
                    {isAdding && (
                        <Card className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 overflow-hidden animate-in fade-in slide-in-from-top-4 shadow-sm">
                            <CardContent className="p-5 sm:p-6 flex items-center gap-4">
                                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                                    <BookOpen className="w-6 h-6" />
                                </div>
                                <input 
                                    type="text" 
                                    autoFocus
                                    placeholder="Nombre de la especialidad..."
                                    className="flex-1 h-12 bg-white border border-slate-200 rounded-xl px-4 text-sm font-medium focus:ring-2 focus:ring-blue-600 focus:outline-none transition-all"
                                    value={newSpecialtyName}
                                    onChange={(e) => setNewSpecialtyName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                                />
                                <div className="flex gap-2 shrink-0">
                                    <Button onClick={handleAdd} className="bg-blue-700 hover:bg-blue-800 text-white h-12 px-4 rounded-xl font-bold cursor-pointer">
                                        <CheckCircle2 className="w-5 h-5 mr-1 sm:inline hidden" /> Guardar
                                    </Button>
                                    <Button onClick={() => setIsAdding(false)} variant="ghost" className="text-slate-500 hover:bg-slate-100 h-12 w-12 rounded-xl p-0 cursor-pointer">
                                        <X className="w-5 h-5" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    <div className="space-y-4">
                        {specialties.length === 0 ? (
                            <div className="p-16 text-center text-slate-500 tracking-wide font-bold bg-white rounded-2xl border border-slate-200/80 shadow-sm">No hay especialidades configuradas</div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {paginatedSpecialties.map(spec => (
                                    <div key={spec.id} className="group p-4 sm:p-5 flex items-center justify-between bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
                                        {editingId === spec.id ? (
                                            <div className="w-full flex flex-col sm:flex-row items-center gap-2">
                                                <input 
                                                    type="text" 
                                                    autoFocus
                                                    className="w-full h-11 bg-slate-50 border border-blue-300 rounded-xl px-3 text-sm font-medium focus:ring-2 focus:ring-blue-600 transition-all"
                                                    value={newSpecialtyName}
                                                    onChange={(e) => setNewSpecialtyName(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdate(spec.id)}
                                                />
                                                <div className="flex gap-1.5 self-end sm:self-auto shrink-0">
                                                    <Button onClick={() => handleUpdate(spec.id)} className="bg-blue-700 hover:bg-blue-800 text-white h-11 px-3 rounded-xl cursor-pointer font-bold text-xs">
                                                        <CheckCircle2 className="w-4 h-4 mr-1" /> Guardar
                                                    </Button>
                                                    <Button onClick={() => setEditingId(null)} variant="ghost" className="text-slate-500 hover:bg-slate-100 h-11 w-11 rounded-xl p-0 cursor-pointer">
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-3.5 min-w-0">
                                                    <div className="w-11 h-11 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 group-hover:bg-blue-50 group-hover:text-blue-700 transition-colors shrink-0">
                                                        <BookOpen className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-bold text-slate-900 group-hover:text-blue-700 transition-colors text-sm sm:text-base leading-tight truncate">{spec.name}</div>
                                                        <div className="text-[10px] text-purple-600 font-bold tracking-wide mt-1">Especialidad Médica</div>
                                                    </div>
                                                </div>
                                                <div className="flex gap-1 shrink-0 ml-2">
                                                    <Button 
                                                        onClick={() => { setEditingId(spec.id); setNewSpecialtyName(spec.name); setIsAdding(false); }}
                                                        variant="ghost" 
                                                        className="h-9 w-9 p-0 rounded-xl hover:bg-blue-50 hover:text-blue-700 transition-all cursor-pointer text-slate-500"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </Button>
                                                    <Button 
                                                        onClick={() => handleDelete(spec.id)}
                                                        variant="ghost" 
                                                        className="h-9 w-9 p-0 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all cursor-pointer text-slate-500 hover:text-rose-600"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                ))}
                                </div>
                                <PaginationControl
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    totalItems={specialties.length}
                                    itemsPerPage={itemsPerPage}
                                    onPageChange={setCurrentPage}
                                />
                            </>
                        )}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
