<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\User;

class WelcomeNotification extends Notification
{
    use Queueable;

    protected $user;

    public function __construct(User $user)
    {
        $this->user = $user;
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $roleName = match($this->user->type) {
            'doctor' => 'Médico Especialista',
            'patient' => 'Paciente',
            'admin' => 'Administrador',
            default => 'Usuario'
        };

        $dashboardUrl = match($this->user->type) {
            'doctor' => url('/dashboard/doctor'),
            'admin' => url('/dashboard/admin'),
            default => url('/dashboard/patient')
        };

        $message = (new MailMessage)
            ->subject('¡Bienvenido a VilSalud Salud Digital!')
            ->greeting('¡Hola ' . $this->user->first_name . '!')
            ->line('Te damos la más cordial bienvenida a VilSalud, tu plataforma de telemedicina y consultas especializadas.')
            ->line('Tu cuenta ha sido creada exitosamente con el perfil: ' . $roleName . '.');

        if ($this->user->type === 'doctor') {
            $message->line('Puedes ingresar a configurar tu disponibilidad de horarios y perfil profesional para comenzar a recibir pacientes.');
        } else {
            $message->line('Ya puedes acceder a agendar citas con especialistas, consultar tus recetas y gestionar tu historial médico.');
        }

        return $message
            ->action('Ingresar a mi Panel', $dashboardUrl)
            ->line('Gracias por formar parte de nuestra comunidad de salud.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'user_id' => $this->user->id,
            'message' => '¡Bienvenido a VilSalud! Tu cuenta ha sido activada con éxito.',
            'type' => 'welcome',
            'action_url' => match($this->user->type) {
                'doctor' => '/dashboard/doctor',
                'admin' => '/dashboard/admin',
                default => '/dashboard/patient'
            }
        ];
    }
}
