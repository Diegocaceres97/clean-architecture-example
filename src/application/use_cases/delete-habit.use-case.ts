/**
 * CASO DE USO - DELETE HABIT
 * 
 * Este caso de uso implementa la lógica de negocio para eliminar un hábito.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { DeleteHabitUseCase, HabitRepositoryPort } from '../ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class DeleteHabitUseCaseImpl implements DeleteHabitUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para eliminar un hábito
   * @param id - ID del hábito a eliminar
   * @returns Observable con true si se eliminó correctamente
   */
  execute(id: string): Observable<boolean> {
    return this.habitRepository.delete(id).pipe(
      catchError(error => {
        console.error('Error en caso de uso al eliminar hábito:', error);
        return of(false);
      })
    );
  }
} 