/**
 * CASO DE USO - GET HABIT
 * 
 * Este caso de uso implementa la lógica de negocio para obtener un hábito específico
 * por su ID.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { HabitResponseDto } from '../dto/habit.dto';
import { GetHabitUseCase, HabitRepositoryPort } from '../ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class GetHabitUseCaseImpl implements GetHabitUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para obtener un hábito por ID
   * @param id - ID del hábito
   * @returns Observable con el hábito o null si no existe
   */
  execute(id: string): Observable<HabitResponseDto | null> {
    return this.habitRepository.getById(id).pipe(
      catchError(error => {
        console.error('Error en caso de uso al obtener hábito:', error);
        return of(null);
      })
    );
  }
} 