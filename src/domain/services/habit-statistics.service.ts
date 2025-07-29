/**
 * SERVICIO DE DOMINIO - HABIT STATISTICS SERVICE
 * 
 * Este servicio encapsula la lógica de negocio relacionada con estadísticas
 * agregadas de hábitos. En Clean Architecture, los servicios de dominio
 * contienen lógica de negocio que no pertenece a una entidad específica.
 */

import { Habit } from '../models/habit.model';

export interface GlobalStatistics {
  totalHabits: number;
  activeHabits: number;
  totalCompletions: number;
  averageCompletionRate: number;
  totalExperience: number;
  averageLevel: number;
  totalRewards: number;
  bestStreak: number;
  categories: CategoryStatistics[];
}

export interface CategoryStatistics {
  category: string;
  count: number;
  averageCompletionRate: number;
  totalCompletions: number;
}

export class HabitStatisticsService {
  /**
   * Calcula estadísticas globales de todos los hábitos
   * @param habits - Array de hábitos
   * @returns Estadísticas globales
   */
  public calculateGlobalStatistics(habits: Habit[]): GlobalStatistics {
    const activeHabits = habits.filter(habit => habit.isActive);
    const totalHabits = habits.length;
    const activeHabitsCount = activeHabits.length;

    // Calcular totales
    const totalCompletions = habits.reduce((sum, habit) => 
      sum + habit.totalCompletions, 0);
    
    const totalExperience = habits.reduce((sum, habit) => 
      sum + habit.experience, 0);
    
    const totalRewards = habits.reduce((sum, habit) => 
      sum + habit.rewards.length, 0);

    // Calcular promedios
    const averageCompletionRate = activeHabits.length > 0 
      ? activeHabits.reduce((sum, habit) => 
          sum + habit.getStatistics().completionRate, 0) / activeHabits.length
      : 0;

    const averageLevel = habits.length > 0 
      ? habits.reduce((sum, habit) => sum + habit.level, 0) / habits.length
      : 0;

    // Encontrar el mejor streak
    const bestStreak = habits.length > 0 
      ? Math.max(...habits.map(habit => habit.longestStreak))
      : 0;

    // Calcular estadísticas por categoría
    const categories = this.calculateCategoryStatistics(habits);

    return {
      totalHabits,
      activeHabits: activeHabitsCount,
      totalCompletions,
      averageCompletionRate: Math.round(averageCompletionRate * 100) / 100,
      totalExperience,
      averageLevel: Math.round(averageLevel * 100) / 100,
      totalRewards,
      bestStreak,
      categories
    };
  }

  /**
   * Calcula estadísticas por categoría
   * @param habits - Array de hábitos
   * @returns Estadísticas por categoría
   */
  private calculateCategoryStatistics(habits: Habit[]): CategoryStatistics[] {
    const categoryMap = new Map<string, Habit[]>();

    // Agrupar hábitos por categoría
    habits.forEach(habit => {
      const category = habit.category;
      if (!categoryMap.has(category)) {
        categoryMap.set(category, []);
      }
      categoryMap.get(category)!.push(habit);
    });

    // Calcular estadísticas para cada categoría
    return Array.from(categoryMap.entries()).map(([category, categoryHabits]) => {
      const activeHabits = categoryHabits.filter(habit => habit.isActive);
      const totalCompletions = categoryHabits.reduce((sum, habit) => 
        sum + habit.totalCompletions, 0);

      const averageCompletionRate = activeHabits.length > 0 
        ? activeHabits.reduce((sum, habit) => 
            sum + habit.getStatistics().completionRate, 0) / activeHabits.length
        : 0;

      return {
        category,
        count: categoryHabits.length,
        averageCompletionRate: Math.round(averageCompletionRate * 100) / 100,
        totalCompletions
      };
    });
  }

  /**
   * Obtiene los hábitos más exitosos (por completaciones)
   * @param habits - Array de hábitos
   * @param limit - Número máximo de hábitos a retornar
   * @returns Array de hábitos ordenados por completaciones
   */
  public getTopHabits(habits: Habit[], limit: number = 5): Habit[] {
    return habits
      .filter(habit => habit.isActive)
      .sort((a, b) => b.totalCompletions - a.totalCompletions)
      .slice(0, limit);
  }

  /**
   * Obtiene los hábitos con mejor streak
   * @param habits - Array de hábitos
   * @param limit - Número máximo de hábitos a retornar
   * @returns Array de hábitos ordenados por streak
   */
  public getBestStreakHabits(habits: Habit[], limit: number = 5): Habit[] {
    return habits
      .filter(habit => habit.isActive)
      .sort((a, b) => b.longestStreak - a.longestStreak)
      .slice(0, limit);
  }

  /**
   * Obtiene los hábitos de mayor nivel
   * @param habits - Array de hábitos
   * @param limit - Número máximo de hábitos a retornar
   * @returns Array de hábitos ordenados por nivel
   */
  public getHighestLevelHabits(habits: Habit[], limit: number = 5): Habit[] {
    return habits
      .filter(habit => habit.isActive)
      .sort((a, b) => b.level - a.level)
      .slice(0, limit);
  }

  /**
   * Calcula el progreso semanal de un hábito
   * @param habit - Hábito a analizar
   * @param weeks - Número de semanas a analizar
   * @returns Array con el progreso de cada semana
   */
  public calculateWeeklyProgress(habit: Habit, weeks: number = 4): number[] {
    const progress: number[] = [];
    const today = new Date();

    for (let i = weeks - 1; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i * 7));
      
      let completionsThisWeek = 0;
      
      // Contar completaciones en esta semana
      for (let day = 0; day < 7; day++) {
        const checkDate = new Date(weekStart);
        checkDate.setDate(checkDate.getDate() + day);
        
        if (habit.isCompletedForDate(checkDate)) {
          completionsThisWeek++;
        }
      }
      
      progress.push(completionsThisWeek);
    }

    return progress;
  }

  /**
   * Calcula la tendencia de un hábito (mejorando, estable, empeorando)
   * @param habit - Hábito a analizar
   * @returns 'improving', 'stable', o 'declining'
   */
  public calculateTrend(habit: Habit): 'improving' | 'stable' | 'declining' {
    const weeklyProgress = this.calculateWeeklyProgress(habit, 4);
    
    if (weeklyProgress.length < 2) return 'stable';
    
    const recentWeeks = weeklyProgress.slice(-2);
    const olderWeeks = weeklyProgress.slice(0, -2);
    
    const recentAverage = recentWeeks.reduce((sum, val) => sum + val, 0) / recentWeeks.length;
    const olderAverage = olderWeeks.reduce((sum, val) => sum + val, 0) / olderWeeks.length;
    
    if (recentAverage > olderAverage + 0.5) return 'improving';
    if (recentAverage < olderAverage - 0.5) return 'declining';
    return 'stable';
  }
} 