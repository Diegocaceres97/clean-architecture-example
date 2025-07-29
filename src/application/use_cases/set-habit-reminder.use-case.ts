/**
 * CASO DE USO - SET HABIT REMINDER
 * 
 * Este caso de uso implementa la lógica de negocio para establecer
 * un recordatorio para un hábito específico.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { SetReminderDto, HabitResponseDto } from '../dto/habit.dto';
import { SetHabitReminderUseCase, HabitRepositoryPort, NotificationServicePort } from '../ports/habit.port';
import { Habit } from '../../domain/models/habit.model';

@Injectable({
  providedIn: 'root'
})
export class SetHabitReminderUseCaseImpl implements SetHabitReminderUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort,
    @Inject('NotificationServicePort') private notificationService: NotificationServicePort
  ) {}

  /**
   * Ejecuta el caso de uso para establecer un recordatorio
   * @param dto - Datos del recordatorio
   * @returns Observable con el hábito actualizado
   */
  execute(dto: SetReminderDto): Observable<HabitResponseDto> {
    return this.habitRepository.getById(dto.id).pipe(
      switchMap(habitDto => {
        if (!habitDto) {
          return throwError(() => new Error('Hábito no encontrado'));
        }

        // Convertir DTO a entidad de dominio
        const habit = this.mapDtoToHabit(habitDto);

        // Establecer recordatorio usando la lógica de dominio
        habit.setReminder(dto.time, dto.days);

        // Programar recordatorio en el servicio de notificaciones
        return this.notificationService.scheduleReminder(
          dto.id,
          dto.time,
          dto.days
        ).pipe(
          switchMap(() => {
            // Convertir de vuelta a DTO
            const updatedHabitDto = this.mapHabitToDto(habit);

            // Guardar cambios
            return this.habitRepository.update(updatedHabitDto);
          })
        );
      }),
      catchError(error => {
        console.error('Error en caso de uso al establecer recordatorio:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Mapea un DTO a entidad de dominio
   * @param dto - DTO del hábito
   * @returns Entidad de dominio
   */
  private mapDtoToHabit(dto: HabitResponseDto): Habit {
    const habit = new Habit(
      dto.id,
      dto.name,
      dto.description,
      dto.category
    );

    // Restaurar propiedades de seguimiento
    habit.currentStreak = dto.currentStreak;
    habit.longestStreak = dto.longestStreak;
    habit.totalCompletions = dto.totalCompletions;
    habit.lastCompletedDate = dto.lastCompletedDate ? new Date(dto.lastCompletedDate) : null;
    habit.isActive = dto.isActive;
    habit.createdAt = new Date(dto.createdAt);

    // Restaurar propiedades de gamificación
    habit.level = dto.level;
    habit.experience = dto.experience;

    // Restaurar propiedades de recordatorios
    habit.reminderTime = dto.reminderTime;
    habit.reminderDays = dto.reminderDays;

    return habit;
  }

  /**
   * Mapea una entidad de dominio a DTO
   * @param habit - Entidad de dominio
   * @returns DTO para la capa de infraestructura
   */
  private mapHabitToDto(habit: Habit): HabitResponseDto {
    const levelInfo = habit.getCurrentLevelInfo();
    
    return {
      id: habit.id,
      name: habit.name,
      description: habit.description,
      category: habit.category,
      createdAt: habit.createdAt.toISOString(),
      isActive: habit.isActive,
      
      // Estadísticas
      currentStreak: habit.currentStreak,
      longestStreak: habit.longestStreak,
      totalCompletions: habit.totalCompletions,
      lastCompletedDate: habit.lastCompletedDate?.toISOString() || null,
      
      // Gamificación
      level: habit.level,
      levelName: levelInfo.name,
      experience: habit.experience,
      levelProgress: habit.getLevelProgress(),
      rewardsCount: habit.rewards.length,
      
      // Estado actual
      isCompletedToday: habit.isCompletedForDate(new Date()),
      hasReminderForToday: habit.hasReminderForToday(),
      
      // Recordatorios
      reminderTime: habit.reminderTime,
      reminderDays: habit.reminderDays
    };
  }
} 