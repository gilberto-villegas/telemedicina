import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { authService } from '@/lib/auth';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { BodyMap } from '@/components/medical/BodyMap';
import { Upload, ChevronRight, ChevronLeft, Save, X, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface Question {
  id: string;
  question_text: string;
  type: 'text' | 'select' | 'body_map' | 'file';
  options?: string[];
  is_required: boolean;
  order: number;
}

export default function PatientQuestionnaire() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user] = useState(authService.getUser());
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [currentStep, setCurrentStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/medical-questions');
      setQuestions(res.data);
    } catch (error) {
      console.error('Error loading questions:', error);
      notify.error('Error al cargar las preguntas');
    } finally {
      setLoading(false);
    }
  };

  const handleResponseChange = (questionId: string, value: any) => {
    setResponses(prev => ({ ...prev, [questionId]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    try {
      setUploading(true);
      const formData = new FormData();
      
      const formattedResponses = Object.entries(responses).map(([questionId, value]) => {
        const question = questions.find(q => q.id === questionId);
        if (question?.type === 'body_map') {
            return {
                question_id: questionId,
                response_text: value.join(', '),
                body_parts: value
            };
        }
        return {
          question_id: questionId,
          response_text: value,
        };
      });

      formData.append('responses', JSON.stringify(formattedResponses));
      files.forEach((file) => {
        formData.append('attachments[]', file);
      });

      await api.post(`/appointments/${id}/responses`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      notify.success('Cuestionario enviado con éxito');
      navigate(`/dashboard/patient/appointments/${id}`, { replace: true, state: { questionnaireSubmitted: true, timestamp: Date.now() } });
    } catch (error) {
      console.error('Error submitting questionnaire:', error);
      notify.error('Error al enviar el cuestionario');
    } finally {
      setUploading(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const steps = [
    { title: 'Motivo y Ubicación', icon: AlertCircle },
    { title: 'Documentación', icon: Upload },
    { title: 'Antecedentes', icon: FileText },
  ];

  const progress = (currentStep / steps.length) * 100;

  return (
    <DashboardLayout user={user}>
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 pb-12 w-full min-w-0">
        <div className="space-y-3">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-blue-700" />
            </div>
            Cuestionario Médico Pre-Consulta
          </h1>
          <p className="text-slate-500 font-medium text-sm sm:text-base">
            Complete esta información para que su doctor pueda brindarle una mejor atención.
          </p>
          
          <div className="pt-2 space-y-2">
            <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-600">
              <span>Progreso: {Math.round(progress)}%</span>
              <span>Paso {currentStep} de {steps.length}</span>
            </div>
            <Progress value={progress} className="h-2.5 rounded-full bg-slate-100" />
          </div>
        </div>

        <Card className="border border-slate-200/80 shadow-xs rounded-2xl w-full min-w-0 overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-4 sm:p-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-white shadow-xs flex items-center justify-center border border-slate-200/80 shrink-0">
                {React.createElement(steps[currentStep - 1].icon, { className: "h-5 w-5 sm:h-6 sm:w-6 text-blue-700" })}
              </div>
              <div className="min-w-0">
                <CardTitle className="text-lg sm:text-2xl font-black text-slate-900 truncate">{steps[currentStep - 1].title}</CardTitle>
                <CardDescription className="text-slate-500 font-medium text-xs sm:text-sm">Información vital para su diagnóstico</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6 space-y-6 sm:space-y-8 w-full min-w-0">
            {currentStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 w-full min-w-0">
                <div className="space-y-6">
                  {questions.filter(q => q.order <= 2).map((q) => (
                    <div key={q.id} className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                        {q.question_text}
                        {q.is_required && <span className="text-rose-500">*</span>}
                      </label>
                      <Textarea
                        placeholder="Escriba aquí los detalles..."
                        className="min-h-[130px] rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white text-slate-800 placeholder:text-slate-400 text-sm leading-relaxed"
                        value={responses[q.id] || ''}
                        onChange={(e) => handleResponseChange(q.id, e.target.value)}
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  {questions.filter(q => q.type === 'body_map').map((q) => (
                    <div key={q.id} className="space-y-3">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                        {q.question_text}
                      </label>
                      <div className="bg-slate-50/70 rounded-2xl p-3 sm:p-5 border border-slate-200 flex justify-center">
                        <BodyMap
                          selectedParts={responses[q.id] || []}
                          onSelectPart={(part) => {
                            const current = responses[q.id] || [];
                            const next = current.includes(part)
                              ? current.filter((p: string) => p !== part)
                              : [...current, part];
                            handleResponseChange(q.id, next);
                          }}
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {(responses[q.id] || []).map((part: string) => (
                          <span key={part} className="px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full text-xs font-bold border border-emerald-200 flex items-center gap-1.5 shadow-2xs animate-in zoom-in-95 duration-150">
                             <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" /> {part}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="flex flex-col items-center justify-center p-12 bg-primary/5 rounded-[2.5rem] border-2 border-dashed border-primary/20 transition-colors hover:bg-primary/10 group cursor-pointer relative">
                    <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} />
                    <div className="h-20 w-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center text-primary mb-6 transition-transform group-hover:scale-110">
                        <Upload className="h-10 w-10" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-900">Subir Documentación</h3>
                    <p className="text-slate-500 font-medium text-center mt-2 max-w-sm">
                        Cargue radiografías, resultados de exámenes, fotos o videos que puedan ayudar a su médico.
                    </p>
                </div>

                {files.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    {files.map((file, idx) => (
                      <div key={idx} className="group relative p-4 bg-white rounded-2xl border border-slate-200 shadow-sm transition-all hover:shadow-md">
                        <button 
                            onClick={() => removeFile(idx)}
                            className="absolute -top-2 -right-2 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        >
                            <X className="h-3 w-3" />
                        </button>
                        <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mb-3">
                            <Upload className="h-6 w-6" />
                        </div>
                        <p className="text-xs font-bold text-slate-900 truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium uppercase">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6 max-w-2xl mx-auto">
                {questions.filter(q => q.order >= 5).map((q) => (
                  <div key={q.id} className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      {q.question_text}
                    </label>
                    {q.type === 'select' ? (
                      <Select 
                        onValueChange={(val) => handleResponseChange(q.id, val)}
                        value={responses[q.id] || ''}
                      >
                        <SelectTrigger className="h-11 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-800">
                          <SelectValue placeholder="Seleccione una opción" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl shadow-lg border border-slate-200">
                          {q.options?.map(opt => (
                            <SelectItem key={opt} value={opt} className="rounded-lg py-2.5 text-sm font-medium">
                                {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Textarea
                        placeholder="Escriba aquí sus dudas o notas iniciales..."
                        className="min-h-[130px] rounded-xl bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white text-slate-800 placeholder:text-slate-400 text-sm leading-relaxed"
                        value={responses[q.id] || ''}
                        onChange={(e) => handleResponseChange(q.id, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>

          <CardFooter className="p-4 sm:p-6 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
              className="h-10 rounded-xl font-bold text-xs uppercase tracking-wider gap-1.5 text-slate-600 hover:text-slate-900 border-slate-200"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            {currentStep < steps.length ? (
              <Button
                onClick={() => setCurrentStep(prev => Math.min(steps.length, prev + 1))}
                className="h-10 rounded-xl px-6 font-bold text-xs uppercase tracking-wider gap-1.5 bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Siguiente
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={uploading}
                className="h-10 rounded-xl px-6 font-bold text-xs uppercase tracking-wider gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
              >
                {uploading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Finalizar y Enviar
                  </>
                )}
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </DashboardLayout>
  );
}
