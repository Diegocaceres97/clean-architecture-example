/**
 * CONTROLADOR DE HÁBITOS - HABIT CONTROLLER
 * 
 * Este controlador actúa como adaptador entre la UI (componentes Angular) y la lógica de aplicación.
 * En Clean Architecture, pertenece a la capa de interfaces y coordina las operaciones
 * entre la presentación y los casos de uso.
 */

import { Injectable, Inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { 
  CreateHabitUseCase,
  UpdateHabitUseCase,
  GetAllHabitsUseCase,
  GetHabitUseCase,
  DeleteHabitUseCase,
  CompleteHabitUseCase,
  GetGlobalStatisticsUseCase,
  SetHabitReminderUseCase,
  RemoveHabitReminderUseCase,
  GetHabitStatisticsUseCase,
  GetHabitRewardsUseCase,
  GetHabitsWithRemindersUseCase
} from '../../application/ports/habit.port';
import { 
  CreateHabitDto, 
  UpdateHabitDto, 
  CompleteHabitDto,
  SetReminderDto,
  HabitResponseDto,
  GlobalStatisticsDto,
  HabitStatisticsDto,
  HabitRewardDto
} from '../../application/dto/habit.dto';

@Injectable({
  providedIn: 'root'
})
export class HabitController {

  constructor(
    @Inject('CreateHabitUseCase') private createHabitUseCase: CreateHabitUseCase,
    @Inject('UpdateHabitUseCase') private updateHabitUseCase: UpdateHabitUseCase,
    @Inject('GetAllHabitsUseCase') private getAllHabitsUseCase: GetAllHabitsUseCase,
    @Inject('GetHabitUseCase') private getHabitUseCase: GetHabitUseCase,
    @Inject('DeleteHabitUseCase') private deleteHabitUseCase: DeleteHabitUseCase,
    @Inject('CompleteHabitUseCase') private completeHabitUseCase: CompleteHabitUseCase,
    @Inject('GetGlobalStatisticsUseCase') private getGlobalStatisticsUseCase: GetGlobalStatisticsUseCase,
    @Inject('SetHabitReminderUseCase') private setHabitReminderUseCase: SetHabitReminderUseCase,
    @Inject('RemoveHabitReminderUseCase') private removeHabitReminderUseCase: RemoveHabitReminderUseCase,
    @Inject('GetHabitStatisticsUseCase') private getHabitStatisticsUseCase: GetHabitStatisticsUseCase,
    @Inject('GetHabitRewardsUseCase') private getHabitRewardsUseCase: GetHabitRewardsUseCase,
    @Inject('GetHabitsWithRemindersUseCase') private getHabitsWithRemindersUseCase: GetHabitsWithRemindersUseCase
  ) {}

  /**
   * Crea un nuevo hábito
   */
  createHabit(createHabitDto: CreateHabitDto): Observable<HabitResponseDto> {
    return this.createHabitUseCase.execute(createHabitDto).pipe(
      catchError(error => {
        console.error('Error en controlador al crear hábito:', error);
        throw error;
      })
    );
  }

  /**
   * Actualiza un hábito existente
   */
  updateHabit(updateHabitDto: UpdateHabitDto): Observable<HabitResponseDto> {
    return this.updateHabitUseCase.execute(updateHabitDto).pipe(
      catchError(error => {
        console.error('Error en controlador al actualizar hábito:', error);
        throw error;
      })
    );
  }

  /**
   * Obtiene todos los hábitos
   */
  getAllHabits(): Observable<HabitResponseDto[]> {
    return this.getAllHabitsUseCase.execute().pipe(
      catchError(error => {
        console.error('Error en controlador al obtener hábitos:', error);
        return of([]);
      })
    );
  }

  /**
   * Obtiene un hábito específico por ID
   */
  getHabit(id: string): Observable<HabitResponseDto | null> {
    return this.getHabitUseCase.execute(id).pipe(
      catchError(error => {
        console.error('Error en controlador al obtener hábito:', error);
        return of(null);
      })
    );
  }

  /**
   * Elimina un hábito
   */
  deleteHabit(id: string): Observable<boolean> {
    return this.deleteHabitUseCase.execute(id).pipe(
      catchError(error => {
        console.error('Error en controlador al eliminar hábito:', error);
        return of(false);
      })
    );
  }

  /**
   * Marca un hábito como completado
   */
  completeHabit(completeHabitDto: CompleteHabitDto): Observable<HabitResponseDto> {
    return this.completeHabitUseCase.execute(completeHabitDto).pipe(
      catchError(error => {
        console.error('Error en controlador al completar hábito:', error);
        throw error;
      })
    );
  }

  /**
   * Obtiene estadísticas globales
   */
  getGlobalStatistics(): Observable<GlobalStatisticsDto> {
    return this.getGlobalStatisticsUseCase.execute().pipe(
      catchError(error => {
        console.error('Error en controlador al obtener estadísticas:', error);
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

  /**
   * Establece un recordatorio para un hábito
   */
  setHabitReminder(setReminderDto: SetReminderDto): Observable<HabitResponseDto> {
    return this.setHabitReminderUseCase.execute(setReminderDto).pipe(
      catchError(error => {
        console.error('Error en controlador al establecer recordatorio:', error);
        throw error;
      })
    );
  }

  /**
   * Elimina el recordatorio de un hábito
   */
  removeHabitReminder(habitId: string): Observable<HabitResponseDto> {
    return this.removeHabitReminderUseCase.execute(habitId).pipe(
      catchError(error => {
        console.error('Error en controlador al eliminar recordatorio:', error);
        throw error;
      })
    );
  }

  /**
   * Obtiene estadísticas de un hábito específico
   */
  getHabitStatistics(habitId: string): Observable<HabitStatisticsDto> {
    return this.getHabitStatisticsUseCase.execute(habitId).pipe(
      catchError(error => {
        console.error('Error en controlador al obtener estadísticas del hábito:', error);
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

  /**
   * Obtiene las recompensas de un hábito
   */
  getHabitRewards(habitId: string): Observable<HabitRewardDto[]> {
    return this.getHabitRewardsUseCase.execute(habitId).pipe(
      catchError(error => {
        console.error('Error en controlador al obtener recompensas:', error);
        return of([]);
      })
    );
  }

  /**
   * Obtiene hábitos con recordatorios para hoy
   */
  getHabitsWithReminders(): Observable<HabitResponseDto[]> {
    return this.getHabitsWithRemindersUseCase.execute().pipe(
      catchError(error => {
        console.error('Error en controlador al obtener hábitos con recordatorios:', error);
        return of([]);
      })
    );
  }
} 