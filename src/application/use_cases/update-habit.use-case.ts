/**
 * CASO DE USO - UPDATE HABIT
 * 
 * Este caso de uso implementa la lógica de negocio para actualizar un hábito existente.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { UpdateHabitDto, HabitResponseDto } from '../dto/habit.dto';
import { UpdateHabitUseCase, HabitRepositoryPort } from '../ports/habit.port';
import { Habit } from '../../domain/models/habit.model';

@Injectable({
  providedIn: 'root'
})
export class UpdateHabitUseCaseImpl implements UpdateHabitUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para actualizar un hábito
   * @param dto - Datos para actualizar el hábito
   * @returns Observable con el hábito actualizado
   */
  execute(dto: UpdateHabitDto): Observable<HabitResponseDto> {
    return this.habitRepository.getById(dto.id).pipe(
      switchMap(existingHabit => {
        if (!existingHabit) {
          return throwError(() => new Error('Hábito no encontrado'));
        }

        // Validar datos de entrada
        this.validateUpdateHabitData(dto);

        // Convertir DTO a entidad de dominio
        const habit = this.mapDtoToHabit(existingHabit);

        // Actualizar propiedades
        if (dto.name !== undefined) habit.name = dto.name;
        if (dto.description !== undefined) habit.description = dto.description;
        if (dto.category !== undefined) habit.category = dto.category;
        if (dto.isActive !== undefined) habit.isActive = dto.isActive;

        // Convertir de vuelta a DTO
        const updatedHabitDto = this.mapHabitToDto(habit);

        // Guardar cambios
        return this.habitRepository.update(updatedHabitDto);
      }),
      catchError(error => {
        console.error('Error en caso de uso al actualizar hábito:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Valida los datos de entrada según las reglas de negocio
   * @param dto - Datos a validar
   */
  private validateUpdateHabitData(dto: UpdateHabitDto): void {
    if (dto.name !== undefined && dto.name.trim().length === 0) {
      throw new Error('El nombre del hábito no puede estar vacío');
    }

    if (dto.name !== undefined && dto.name.trim().length < 3) {
      throw new Error('El nombre del hábito debe tener al menos 3 caracteres');
    }

    if (dto.name !== undefined && dto.name.trim().length > 100) {
      throw new Error('El nombre del hábito no puede exceder 100 caracteres');
    }

    if (dto.description !== undefined && dto.description.length > 500) {
      throw new Error('La descripción no puede exceder 500 caracteres');
    }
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