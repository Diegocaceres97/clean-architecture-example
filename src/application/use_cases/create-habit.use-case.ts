/**
 * CASO DE USO - CREATE HABIT
 * 
 * Este caso de uso implementa la lógica de negocio para crear un nuevo hábito.
 * En Clean Architecture, los casos de uso orquestan las entidades de dominio
 * y coordinan con los puertos de salida.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { CreateHabitDto, HabitResponseDto } from '../dto/habit.dto';
import { CreateHabitUseCase, HabitRepositoryPort } from '../ports/habit.port';
import { Habit } from '../../domain/models/habit.model';

@Injectable({
  providedIn: 'root'
})
export class CreateHabitUseCaseImpl implements CreateHabitUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para crear un nuevo hábito
   * @param dto - Datos para crear el hábito
   * @returns Observable con el hábito creado
   */
  execute(dto: CreateHabitDto): Observable<HabitResponseDto> {
    try {
      // Validaciones de negocio
      this.validateCreateHabitData(dto);

      // Crear la entidad de dominio
      const habit = new Habit(
        this.generateId(),
        dto.name,
        dto.description || '',
        dto.category || 'General'
      );

      // Convertir a DTO para persistencia
      const habitDto = this.mapHabitToDto(habit);

      // Guardar usando el repositorio
      return this.habitRepository.save(habitDto).pipe(
        catchError(error => {
          console.error('Error en caso de uso al crear hábito:', error);
          return throwError(() => error);
        })
      );
    } catch (error) {
      return throwError(() => error);
    }
  }

  /**
   * Valida los datos de entrada según las reglas de negocio
   * @param dto - Datos a validar
   */
  private validateCreateHabitData(dto: CreateHabitDto): void {
    if (!dto.name || dto.name.trim().length === 0) {
      throw new Error('El nombre del hábito es obligatorio');
    }

    if (dto.name.trim().length < 3) {
      throw new Error('El nombre del hábito debe tener al menos 3 caracteres');
    }

    if (dto.name.trim().length > 100) {
      throw new Error('El nombre del hábito no puede exceder 100 caracteres');
    }

    if (dto.description && dto.description.length > 500) {
      throw new Error('La descripción no puede exceder 500 caracteres');
    }
  }

  /**
   * Genera un ID único para el hábito
   * @returns ID único
   */
  private generateId(): string {
    return `habit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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