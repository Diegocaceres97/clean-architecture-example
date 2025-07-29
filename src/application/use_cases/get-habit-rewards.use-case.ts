/**
 * CASO DE USO - GET HABIT REWARDS
 * 
 * Este caso de uso implementa la lógica de negocio para obtener las recompensas
 * desbloqueadas de un hábito específico.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { HabitRewardDto } from '../dto/habit.dto';
import { GetHabitRewardsUseCase, HabitRepositoryPort } from '../ports/habit.port';
import { Habit } from '../../domain/models/habit.model';

@Injectable({
  providedIn: 'root'
})
export class GetHabitRewardsUseCaseImpl implements GetHabitRewardsUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para obtener recompensas de un hábito
   * @param id - ID del hábito
   * @returns Observable con array de recompensas
   */
  execute(id: string): Observable<HabitRewardDto[]> {
    return this.habitRepository.getById(id).pipe(
      switchMap(habitDto => {
        if (!habitDto) {
          return throwError(() => new Error('Hábito no encontrado'));
        }

        // Por ahora, retornamos un array vacío ya que las recompensas
        // se manejan internamente en el modelo de dominio
        return of([]);
      }),
      catchError(error => {
        console.error('Error en caso de uso al obtener recompensas:', error);
        return of([]);
      })
    );
  }

  /**
   * Mapea un DTO a entidad de dominio
   * @param dto - DTO del hábito
   * @returns Entidad de dominio
   */
  private mapDtoToHabit(dto: any): Habit {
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

    return habit;
  }
} 