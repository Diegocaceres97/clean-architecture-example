/**
 * CASO DE USO - GET GLOBAL STATISTICS
 * 
 * Este caso de uso implementa la lógica de negocio para obtener estadísticas
 * globales de todos los hábitos del usuario.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { GlobalStatisticsDto } from '../dto/habit.dto';
import { GetGlobalStatisticsUseCase, HabitRepositoryPort, StatisticsServicePort } from '../ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class GetGlobalStatisticsUseCaseImpl implements GetGlobalStatisticsUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort,
    @Inject('StatisticsServicePort') private statisticsService: StatisticsServicePort
  ) {}

  /**
   * Ejecuta el caso de uso para obtener estadísticas globales
   * @returns Observable con las estadísticas globales
   */
  execute(): Observable<GlobalStatisticsDto> {
    return this.habitRepository.getAll().pipe(
      switchMap(habits => this.statisticsService.calculateGlobalStatistics(habits)),
      catchError(error => {
        console.error('Error en caso de uso al obtener estadísticas globales:', error);
        return of({
          totalHabits: 0,
          activeHabits: 0,
          totalCompletions: 0,
          averageCompletionRate: 0,
          totalExperience: 0,
          averageLevel: 0,
          totalRewards: 0,
          bestStreak: 0,
          categories: []
        });
      })
    );
  }
} 