/**
 * SERVICIO DE INFRAESTRUCTURA - HABIT STATISTICS INFRASTRUCTURE SERVICE
 * 
 * Esta es la implementación concreta del servicio de estadísticas que
 * convierte entre entidades de dominio y DTOs, usando Observable.
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { 
  HabitResponseDto, 
  GlobalStatisticsDto, 
  HabitStatisticsDto 
} from '../../application/dto/habit.dto';
import { StatisticsServicePort } from '../../application/ports/habit.port';
import { HabitStatisticsService } from '../../domain/services/habit-statistics.service';
import { Habit } from '../../domain/models/habit.model';

@Injectable({
  providedIn: 'root'
})
export class HabitStatisticsInfrastructureService implements StatisticsServicePort {
  
  constructor(private domainStatisticsService: HabitStatisticsService) {}

  /**
   * Calcula estadísticas de un hábito específico
   * @param habit - DTO del hábito
   * @returns Observable con estadísticas del hábito
   */
  calculateHabitStatistics(habit: HabitResponseDto): Observable<HabitStatisticsDto> {
    // Convertir DTO a entidad de dominio
    const domainHabit = this.mapDtoToHabit(habit);
    
    // Calcular estadísticas usando el servicio de dominio
    const statistics = domainHabit.getStatistics();
    const weeklyProgress = this.domainStatisticsService.calculateWeeklyProgress(domainHabit);
    const trend = this.domainStatisticsService.calculateTrend(domainHabit);

    // Convertir a DTO de respuesta
    const result: HabitStatisticsDto = {
      currentStreak: statistics.currentStreak,
      longestStreak: statistics.longestStreak,
      totalCompletions: statistics.totalCompletions,
      completionRate: statistics.completionRate,

      level: statistics.level,
      experience: statistics.experience,
      rewardsCount: statistics.rewardsCount,
      weeklyProgress,
      trend
    };

    return of(result);
  }

  /**
   * Calcula estadísticas globales de todos los hábitos
   * @param habits - Array de DTOs de hábitos
   * @returns Observable con estadísticas globales
   */
  calculateGlobalStatistics(habits: HabitResponseDto[]): Observable<GlobalStatisticsDto> {
    // Convertir DTOs a entidades de dominio
    const domainHabits = habits.map(habit => this.mapDtoToHabit(habit));
    
    // Calcular estadísticas usando el servicio de dominio
    const domainStats = this.domainStatisticsService.calculateGlobalStatistics(domainHabits);

    // Convertir a DTO de respuesta
    const result: GlobalStatisticsDto = {
      totalHabits: domainStats.totalHabits,
      activeHabits: domainStats.activeHabits,
      totalCompletions: domainStats.totalCompletions,
      averageCompletionRate: domainStats.averageCompletionRate,
      totalExperience: domainStats.totalExperience,
      averageLevel: domainStats.averageLevel,
      totalRewards: domainStats.totalRewards,
      bestStreak: domainStats.bestStreak,
      categories: domainStats.categories.map(cat => ({
        category: cat.category,
        count: cat.count,
        averageCompletionRate: cat.averageCompletionRate,
        totalCompletions: cat.totalCompletions
      }))
    };

    return of(result);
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
} 