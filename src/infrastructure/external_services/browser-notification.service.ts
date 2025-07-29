/**
 * SERVICIO DE INFRAESTRUCTURA - BROWSER NOTIFICATION SERVICE
 * 
 * Este servicio implementa las notificaciones usando las APIs del navegador.
 * En Clean Architecture, esta implementación pertenece a la capa de infraestructura
 * y maneja la comunicación con servicios externos.
 */

import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { NotificationServicePort } from '../../application/ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class BrowserNotificationService implements NotificationServicePort {
  
  private readonly REMINDERS_KEY = 'habit_reminders';

  /**
   * Programa un recordatorio para un hábito
   * @param habitId - ID del hábito
   * @param time - Hora del recordatorio (formato "HH:MM")
   * @param days - Días de la semana (1-7, donde 1 = lunes)
   */
  scheduleReminder(habitId: string, time: string, days: number[]): Observable<void> {
    return new Observable(observer => {
      try {
        // Verificar permisos de notificación
        if (!('Notification' in window)) {
          console.warn('Este navegador no soporta notificaciones');
          observer.next();
          observer.complete();
          return;
        }

        if (Notification.permission === 'default') {
          Notification.requestPermission().then(permission => {
            if (permission !== 'granted') {
              console.warn('Permisos de notificación denegados');
              observer.next();
              observer.complete();
              return;
            }
            this.completeScheduleReminder(habitId, time, days, observer);
          });
        } else if (Notification.permission !== 'granted') {
          console.warn('Permisos de notificación no otorgados');
          observer.next();
          observer.complete();
        } else {
          this.completeScheduleReminder(habitId, time, days, observer);
        }
      } catch (error) {
        console.error('Error al programar recordatorio:', error);
        observer.error(error);
      }
    });
  }

  private completeScheduleReminder(habitId: string, time: string, days: number[], observer: any): void {
    try {
      // Guardar recordatorio en localStorage
      const reminders = this.getReminders();
      reminders[habitId] = { time, days };
      this.saveReminders(reminders);

      console.log(`Recordatorio programado para hábito ${habitId} a las ${time}`);
      observer.next();
      observer.complete();
    } catch (error) {
      console.error('Error al programar recordatorio:', error);
      observer.error(error);
    }
  }

  /**
   * Cancela un recordatorio
   * @param habitId - ID del hábito
   */
  cancelReminder(habitId: string): Observable<void> {
    try {
      const reminders = this.getReminders();
      delete reminders[habitId];
      this.saveReminders(reminders);

      console.log(`Recordatorio cancelado para hábito ${habitId}`);
      return of(void 0);
    } catch (error) {
      console.error('Error al cancelar recordatorio:', error);
      return throwError(() => error);
    }
  }

  /**
   * Envía una notificación inmediata
   * @param title - Título de la notificación
   * @param message - Mensaje de la notificación
   */
  sendNotification(title: string, message: string): Observable<void> {
    try {
      // Verificar permisos
      if (!('Notification' in window)) {
        console.warn('Este navegador no soporta notificaciones');
        return of(void 0);
      }

      if (Notification.permission !== 'granted') {
        console.warn('Permisos de notificación no otorgados');
        return of(void 0);
      }

      // Crear y mostrar notificación
      const notification = new Notification(title, {
        body: message,
        icon: '/favicon.ico', // Icono por defecto
        badge: '/favicon.ico',
        tag: 'habit-tracker',
        requireInteraction: false,
        silent: false
      });

      // Configurar eventos de la notificación
      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-cerrar después de 5 segundos
      setTimeout(() => {
        notification.close();
      }, 5000);

      console.log('Notificación enviada:', title);
      return of(void 0);
    } catch (error) {
      console.error('Error al enviar notificación:', error);
      return throwError(() => error);
    }
  }

  /**
   * Verifica y envía recordatorios programados
   * Este método debe ser llamado periódicamente
   */
  async checkAndSendReminders(): Promise<void> {
    try {
      const reminders = this.getReminders();
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const currentDay = now.getDay(); // 0 = domingo, 1 = lunes, etc.
      const adjustedDay = currentDay === 0 ? 7 : currentDay; // Convertir a 1-7

      for (const [habitId, reminder] of Object.entries(reminders)) {
        if (reminder.days.includes(adjustedDay) && reminder.time === currentTime) {
          await this.sendNotification(
            'Recordatorio de Hábito',
            `Es hora de completar tu hábito "${habitId}"`
          );
        }
      }
    } catch (error) {
      console.error('Error al verificar recordatorios:', error);
    }
  }

  /**
   * Obtiene todos los recordatorios guardados
   * @returns Objeto con recordatorios
   */
  private getReminders(): Record<string, { time: string; days: number[] }> {
    try {
      const remindersJson = localStorage.getItem(this.REMINDERS_KEY);
      return remindersJson ? JSON.parse(remindersJson) : {};
    } catch (error) {
      console.error('Error al obtener recordatorios:', error);
      return {};
    }
  }

  /**
   * Guarda los recordatorios en localStorage
   * @param reminders - Objeto con recordatorios
   */
  private saveReminders(reminders: Record<string, { time: string; days: number[] }>): void {
    try {
      localStorage.setItem(this.REMINDERS_KEY, JSON.stringify(reminders));
    } catch (error) {
      console.error('Error al guardar recordatorios:', error);
    }
  }

  /**
   * Obtiene información sobre las notificaciones
   * @returns Estado de las notificaciones
   */
  getNotificationInfo(): {
    supported: boolean;
    permission: NotificationPermission;
    remindersCount: number;
  } {
    const supported = 'Notification' in window;
    const permission = supported ? Notification.permission : 'denied';
    const reminders = this.getReminders();
    const remindersCount = Object.keys(reminders).length;

    return {
      supported,
      permission,
      remindersCount
    };
  }

  /**
   * Solicita permisos de notificación
   * @returns Promise con el resultado
   */
  async requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return 'denied';
    }

    return await Notification.requestPermission();
  }
} 