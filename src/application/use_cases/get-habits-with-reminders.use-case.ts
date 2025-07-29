/**
 * CASO DE USO - GET HABITS WITH REMINDERS
 * 
 * Este caso de uso implementa la lógica de negocio para obtener hábitos
 * que tienen recordatorios programados para hoy.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { HabitResponseDto } from '../dto/habit.dto';
import { GetHabitsWithRemindersUseCase, HabitRepositoryPort } from '../ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class GetHabitsWithRemindersUseCaseImpl implements GetHabitsWithRemindersUseCase {
  
  constructor(
    @Inject('HabitRepositoryPort') private habitRepository: HabitRepositoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para obtener hábitos con recordatorios para hoy
   * @returns Observable con array de hábitos con recordatorios
   */
  execute(): Observable<HabitResponseDto[]> {
    return this.habitRepository.getWithRemindersForToday().pipe(
      catchError(error => {
        console.error('Error en caso de uso al obtener hábitos con recordatorios:', error);
        return of([]);
      })
    );
  }
} 