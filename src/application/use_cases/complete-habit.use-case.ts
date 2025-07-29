/**
 * CASO DE USO - COMPLETE HABIT
 * 
 * Este caso de uso implementa la lógica de negocio para marcar un hábito
 * como completado. Incluye la lógica de gamificación y actualización de estadísticas.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { CompleteHabitDto, HabitResponseDto } from '../dto/habit.dto';
import { CompleteHabitUseCase, HabitRepositoryPort, NotificationServicePort } from '../ports/habit.port';
import { Habit } from '../../domain/models/habit.model';

@Injectable({
  providedIn: 'root'
})
export class CompleteHabitUseCaseImpl implements CompleteHabitUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort,
    @Inject('NotificationServicePort') private notificationService: NotificationServicePort
  ) {}

  /**
   * Ejecuta el caso de uso para marcar un hábito como completado
   * @param dto - Datos para completar el hábito
   * @returns Observable con el hábito actualizado
   */
  execute(dto: CompleteHabitDto): Observable<HabitResponseDto> {
    return this.habitRepository.getById(dto.id).pipe(
      switchMap(currentHabit => {
        if (!currentHabit) {
          return throwError(() => new Error('Hábito no encontrado'));
        }

        // Convertir DTO a entidad de dominio
        const habit = this.mapDtoToHabit(currentHabit);

        // Determinar la fecha de completado
        const completionDate = dto.date ? new Date(dto.date) : new Date();

        // Marcar como completado usando la lógica de dominio
        const wasCompleted = habit.markAsCompleted(completionDate);

        if (!wasCompleted) {
          return throwError(() => new Error('El hábito ya está completado para esta fecha'));
        }

        // Verificar si se desbloqueó una nueva recompensa
        const newRewards = habit.rewards.length - currentHabit.rewardsCount;
        
        // Convertir de vuelta a DTO
        const updatedHabitDto = this.mapHabitToDto(habit);

        // Guardar cambios
        return this.habitRepository.update(updatedHabitDto).pipe(
          switchMap(savedHabit => {
            // Enviar notificación si se desbloqueó una recompensa
            if (newRewards > 0) {
              return this.notificationService.sendNotification(
                '¡Nueva Recompensa Desbloqueada!',
                `Has desbloqueado ${newRewards} nueva(s) recompensa(s) en "${habit.name}"`
              ).pipe(
                map(() => savedHabit)
              );
            }
            return of(savedHabit);
          })
        );
      }),
      catchError(error => {
        console.error('Error en caso de uso al completar hábito:', error);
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
      
      // Recordatorios
      reminderTime: habit.reminderTime,
      reminderDays: habit.reminderDays,
      
      // Estado actual
      isCompletedToday: habit.isCompletedForDate(new Date()),
      hasReminderForToday: habit.hasReminderForToday()
    };
  }
} 