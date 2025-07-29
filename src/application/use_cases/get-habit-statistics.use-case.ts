/**
 * CASO DE USO - GET HABIT STATISTICS
 * 
 * Este caso de uso implementa la lógica de negocio para obtener estadísticas
 * específicas de un hábito.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { HabitStatisticsDto } from '../dto/habit.dto';
import { GetHabitStatisticsUseCase, HabitRepositoryPort, StatisticsServicePort } from '../ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class GetHabitStatisticsUseCaseImpl implements GetHabitStatisticsUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort,
    @Inject('StatisticsServicePort') private statisticsService: StatisticsServicePort
  ) {}

  /**
   * Ejecuta el caso de uso para obtener estadísticas de un hábito
   * @param id - ID del hábito
   * @returns Observable con las estadísticas del hábito
   */
  execute(id: string): Observable<HabitStatisticsDto> {
    return this.habitRepository.getById(id).pipe(
      switchMap(habit => {
        if (!habit) {
          return throwError(() => new Error('Hábito no encontrado'));
        }
        return this.statisticsService.calculateHabitStatistics(habit);
      }),
      catchError(error => {
        console.error('Error en caso de uso al obtener estadísticas del hábito:', error);
        return of({
          currentStreak: 0,
          longestStreak: 0,
          totalCompletions: 0,
          completionRate: 0,

          level: 1,
          experience: 0,
          rewardsCount: 0,
          weeklyProgress: [],
          trend: 'stable' as const
        });
      })
    );
  }
} 