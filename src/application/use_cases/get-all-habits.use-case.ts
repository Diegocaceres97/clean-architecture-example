/**
 * CASO DE USO - OBTENER TODOS LOS HÁBITOS
 * 
 * Este caso de uso implementa la lógica de negocio para obtener todos los hábitos
 * del usuario. En Clean Architecture, pertenece a la capa de aplicación y
 * coordina entre el dominio y la infraestructura.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { GetAllHabitsUseCase } from '../ports/habit.port';
import { HabitRepositoryPort } from '../ports/habit.port';
import { HabitResponseDto } from '../dto/habit.dto';

@Injectable({
  providedIn: 'root'
})
export class GetAllHabitsUseCaseImpl implements GetAllHabitsUseCase {

  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para obtener todos los hábitos
   * @returns Observable con la lista de hábitos convertidos a DTOs
   */
  execute(): Observable<HabitResponseDto[]> {
    return this.habitRepository.getAll().pipe(
      map(habits => habits.map(habit => ({
        id: habit.id,
        name: habit.name,
        description: habit.description,
        category: habit.category,
        createdAt: habit.createdAt,
        isActive: habit.isActive,
        currentStreak: habit.currentStreak,
        longestStreak: habit.longestStreak,
        totalCompletions: habit.totalCompletions,
        lastCompletedDate: habit.lastCompletedDate,
        level: habit.level,
        levelName: this.getLevelName(habit.level),
        experience: habit.experience,
        levelProgress: habit.levelProgress,
        rewardsCount: habit.rewardsCount,
        isCompletedToday: habit.isCompletedToday,
        hasReminderForToday: habit.hasReminderForToday,
        reminderTime: habit.reminderTime,
        reminderDays: habit.reminderDays
      })))
    );
  }

  /**
   * Obtiene el nombre del nivel basado en el número
   * @param level Número del nivel
   * @returns Nombre del nivel
   */
  private getLevelName(level: number): string {
    const levelNames: { [key: number]: string } = {
      1: 'Principiante',
      2: 'Aprendiz',
      3: 'Entusiasta',
      4: 'Dedicado',
      5: 'Consistente',
      6: 'Experto',
      7: 'Maestro',
      8: 'Leyenda',
      9: 'Mítico',
      10: 'Supremo'
    };
    
    return levelNames[level] || 'Desconocido';
  }
} 