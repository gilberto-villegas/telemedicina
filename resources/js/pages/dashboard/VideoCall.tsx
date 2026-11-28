import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authService, User } from '@/lib/auth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { notify } from '@/lib/notify';
import { Card, CardContent } from '@/components/ui/card';
import { LogOut, CheckCircle, MessageSquare } from 'lucide-react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';

import io from 'socket.io-client';

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function VideoCallPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);
  const [showChat, setShowChat] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/auth/login');
      return;
    }
    const currentUser = authService.getUser();
    setUser(currentUser);
    loadAppointment();

    // Socket para notificaciones de chat en vivo
    const ENABLE_SOCKETS = import.meta.env.VITE_ENABLE_SOCKETS === 'true';
    let socket: any = null;

    if (ENABLE_SOCKETS) {
      const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
      socket = io(WS_URL);
      
      socket.on('connect', () => {
        if (currentUser) socket.emit('join-user', currentUser.id);
      });

      socket.on('new-message', () => {
          setHasNewMessage(true);
          setShowChat(true); // Auto-abrir chat al recibir mensaje
      });
    }

    // Cargar script de Jitsi
    const script = document.createElement('script');
    script.src = 'https://meet.jit.si/external_api.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (apiRef.current) {
        apiRef.current.dispose();
      }
      if (socket) socket.disconnect();
      document.body.removeChild(script);
    };
  }, [id]);

  const loadAppointment = async () => {
    try {
      const response = await api.get(`/appointments/${id}`);
      let aptData = response.data;
      const statusName = aptData.status?.name || aptData.status_name;

      // Si la cita está en 'scheduled', hacer join automáticamente para pasarla a 'in_progress'
      if (statusName === 'scheduled') {
        try {
          await api.post(`/appointments/${id}/join`);
          // Recargar la cita para obtener el estado actualizado
          const updatedResponse = await api.get(`/appointments/${id}`);
          aptData = updatedResponse.data;
        } catch (joinError) {
          console.error('Error al unirse a la cita:', joinError);
        }
      }

      setAppointment(aptData);
    } catch (error) {
      console.error('Error loading appointment:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && appointment && user && jitsiContainerRef.current) {
      const domain = 'meet.jit.si';
      const options = {
        roomName: appointment.video_room_id || `Telemed-${id?.substring(0, 8)}`,
        width: '100%',
        height: '100%',
        parentNode: jitsiContainerRef.current,
        userInfo: {
          displayName: `${user.first_name} ${user.last_name}`,
          email: user.email
        },
        lang: 'es',
        configOverwrite: {
          prejoinPageEnabled: false, // Desactivar temporalmente para probar conexión directa
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          disableDeepLinking: true,
          enableWelcomePage: false,
          enableNoAudioDetection: true,
          enableNoVideoDetection: true,
          resolution: 480,
          p2p: { enabled: false }, // Muy importante para estabilidad en ngrok
          doNotStoreRoom: true,
        },
        interfaceConfigOverwrite: {
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
            'hangup', 'profile', 'chat', 'recording',
            'sharedvideo', 'settings', 'raisehand',
            'videoquality', 'filmstrip', 'tileview', 'videobackgroundblur', 'help', 'mute-everyone',
            'security'
          ],
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          DEFAULT_REMOTE_DISPLAY_NAME: 'Participante',
        },
        featureFlags: {
            'call-stats.enabled': true,
            'pip.enabled': true,
            'prejoinpage.enabled': false,
            'welcomepage.enabled': false,
            'chrome-extension-banner.enabled': false,
            'help.enabled': false,
            'lobby-mode.enabled': false, // Desactivar lobby explícitamente
        }
      };

      // Esperar a que el script de Jitsi se cargue si no está listo
      const initJitsi = () => {
        if (window.JitsiMeetExternalAPI) {
          try {
            apiRef.current = new window.JitsiMeetExternalAPI(domain, options);
            
            apiRef.current.addEventListeners({
              readyToClose: () => {
                navigate(`/dashboard/${user.type}/appointments`);
              },
              videoConferenceLeft: () => {
                navigate(`/dashboard/${user.type}/appointments`);
              }
            });
          } catch (err) {
            console.error('Error al inicializar Jitsi:', err);
          }
        } else {
          setTimeout(initJitsi, 500);
        }
      };

      initJitsi();
    }
  }, [loading, appointment, user]);

  const finalizeConsultation = () => {
    notify.confirm({
      title: 'Finalizar Consulta',
      message: '¿Estás seguro de finalizar la consulta? Se marcará como completada.',
      confirmText: 'Sí, finalizar',
      cancelText: 'Volver a la videollamada',
      onConfirm: async () => {
        try {
          await api.post(`/appointments/${id}/finalize`);
          if (apiRef.current) apiRef.current.dispose();
          notify.success('Consulta finalizada con éxito.');
          navigate(`/dashboard/doctor/appointments/${id}/post-consultation`);
        } catch (error) {
          notify.error('Error al finalizar la consulta');
        }
      }
    });
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <DashboardLayout user={user} hideNavigation={true}>
      <div className="flex flex-col h-[calc(100vh-120px)] w-full min-w-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 w-full">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Consulta Virtual</h1>
            <p className="text-xs sm:text-sm text-gray-600">
              {user.type === 'doctor' ? `Paciente: ${appointment?.patient?.first_name} ${appointment?.patient?.last_name}` : `Dr. ${appointment?.doctor?.first_name} ${appointment?.doctor?.last_name}`}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button 
                variant={showChat ? "default" : "outline"} 
                onClick={() => {
                    setShowChat(!showChat);
                    setHasNewMessage(false);
                }}
                className={hasNewMessage && !showChat ? "animate-bounce border-blue-500 text-blue-600" : ""}
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Chat {hasNewMessage && !showChat && "(+1)"}
            </Button>
            {user.type === 'doctor' && (
              <Button variant="default" onClick={finalizeConsultation} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="mr-2 h-4 w-4" />
                Finalizar Consulta
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate(-1)}>
              <LogOut className="mr-2 h-4 w-4" />
              Salir
            </Button>
          </div>
        </div>

        <div className="flex-1 flex gap-4 overflow-hidden relative">
          <Card className="flex-1 overflow-hidden bg-black relative">
            <CardContent className="p-0 h-full">
              <div ref={jitsiContainerRef} className="h-full w-full" />
            </CardContent>
          </Card>

          {showChat && appointment && (
            <div className="absolute inset-y-0 right-0 z-50 w-full sm:w-80 lg:relative lg:w-80 h-full shadow-2xl lg:shadow-none">
               <ChatSidebar 
                  appointmentId={appointment.id} 
                  userId={user.id} 
                  onClose={() => setShowChat(false)} 
               />
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
