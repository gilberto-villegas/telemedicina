<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use App\Models\Appointment;

class PaymentVerifiedDoctorNotification extends Notification
{
    use Queueable;

    protected $appointment;

    public function __construct(Appointment $appointment)
    {
        $this->appointment = $appointment->load(['patient', 'doctor']);
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $patient = $this->appointment->patient;
        $doctor = $this->appointment->doctor;
        $date = $this->appointment->start_time ? $this->appointment->start_time->format('d/m/Y') : 'Por definir';
        $time = $this->appointment->start_time ? $this->appointment->start_time->format('H:i') : 'Por definir';

        return (new MailMessage)
            ->subject('Pago Validado: Cita Confirmada con ' . ($patient ? $patient->full_name : 'Paciente'))
            ->greeting('¡Hola Dr. ' . ($doctor ? $doctor->last_name : '') . '!')
            ->line('El pago para tu próxima consulta médica ha sido validado exitosamente por administración.')
            ->line('Detalles de la cita confirmada:')
            ->line('• Paciente: ' . ($patient ? $patient->full_name : 'N/A'))
            ->line('• Fecha: ' . $date)
            ->line('• Hora: ' . $time)
            ->action('Ver mi agenda de citas', url('/dashboard/doctor/appointments'))
            ->line('La cita ya se encuentra en estatus programada.');
    }

    public function toArray(object $notifiable): array
    {
        $patient = $this->appointment->patient;
        $date = $this->appointment->start_time ? $this->appointment->start_time->format('d/m/Y H:i') : '';

        return [
            'appointment_id' => $this->appointment->id,
            'message' => 'Pago validado. Cita confirmada con ' . ($patient ? $patient->full_name : 'paciente') . ($date ? " para el $date" : ''),
            'type' => 'payment_verified'
        ];
    }
}
