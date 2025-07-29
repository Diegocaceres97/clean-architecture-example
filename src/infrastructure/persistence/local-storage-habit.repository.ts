/**
 * REPOSITORIO DE INFRAESTRUCTURA - LOCAL STORAGE HABIT REPOSITORY
 * 
 * Esta es la implementación concreta del repositorio de hábitos usando
 * localStorage como mecanismo de persistencia. En Clean Architecture,
 * esta implementación pertenece a la capa de infraestructura.
 */

import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { HabitResponseDto } from '../../application/dto/habit.dto';
import { HabitRepositoryPort } from '../../application/ports/habit.port';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageHabitRepository implements HabitRepositoryPort {
  
  private readonly STORAGE_KEY = 'habits';

  /**
   * Obtiene todos los hábitos desde localStorage
   * @returns Observable con array de hábitos
   */
  getAll(): Observable<HabitResponseDto[]> {
    try {
      const habitsJson = localStorage.getItem(this.STORAGE_KEY);
      if (!habitsJson) {
        return of([]);
      }
      
      const habits = JSON.parse(habitsJson);
      return of(Array.isArray(habits) ? habits : []);
    } catch (error) {
      console.error('Error al obtener hábitos desde localStorage:', error);
      return of([]);
    }
  }

  /**
   * Obtiene un hábito por su ID
   * @param id - ID del hábito
   * @returns Observable con el hábito o null si no existe
   */
  getById(id: string): Observable<HabitResponseDto | null> {
    return this.getAll().pipe(
      map(habits => habits.find(habit => habit.id === id) || null)
    );
  }

  /**
   * Guarda un nuevo hábito en localStorage
   * @param habit - Hábito a guardar
   * @returns Observable con el hábito guardado
   */
  save(habit: HabitResponseDto): Observable<HabitResponseDto> {
    return this.getAll().pipe(
      switchMap(habits => {
        // Verificar que no exista un hábito con el mismo ID
        const existingHabit = habits.find(h => h.id === habit.id);
        if (existingHabit) {
          return throwError(() => new Error('Ya existe un hábito con este ID'));
        }
        
        habits.push(habit);
        return this.saveToStorage(habits).pipe(
          map(() => habit)
        );
      }),
      catchError(error => {
        console.error('Error al guardar hábito:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Actualiza un hábito existente
   * @param habit - Hábito a actualizar
   * @returns Observable con el hábito actualizado
   */
  update(habit: HabitResponseDto): Observable<HabitResponseDto> {
    return this.getAll().pipe(
      switchMap(habits => {
        const index = habits.findIndex(h => h.id === habit.id);
        
        if (index === -1) {
          return throwError(() => new Error('Hábito no encontrado'));
        }
        
        habits[index] = habit;
        return this.saveToStorage(habits).pipe(
          map(() => habit)
        );
      }),
      catchError(error => {
        console.error('Error al actualizar hábito:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Elimina un hábito por su ID
   * @param id - ID del hábito a eliminar
   * @returns Observable con true si se eliminó correctamente
   */
  delete(id: string): Observable<boolean> {
    return this.getAll().pipe(
      switchMap(habits => {
        const index = habits.findIndex(h => h.id === id);
        
        if (index === -1) {
          return of(false);
        }
        
        habits.splice(index, 1);
        return this.saveToStorage(habits).pipe(
          map(() => true)
        );
      }),
      catchError(error => {
        console.error('Error al eliminar hábito:', error);
        return of(false);
      })
    );
  }

  /**
   * Obtiene hábitos por categoría
   * @param category - Categoría a filtrar
   * @returns Observable con array de hábitos filtrados
   */
  getByCategory(category: string): Observable<HabitResponseDto[]> {
    return this.getAll().pipe(
      map(habits => habits.filter(habit => habit.category === category))
    );
  }

  /**
   * Obtiene solo los hábitos activos
   * @returns Observable con array de hábitos activos
   */
  getActive(): Observable<HabitResponseDto[]> {
    return this.getAll().pipe(
      map(habits => habits.filter(habit => habit.isActive))
    );
  }

  /**
   * Obtiene hábitos con recordatorios para hoy
   * @returns Observable con array de hábitos con recordatorios
   */
  getWithRemindersForToday(): Observable<HabitResponseDto[]> {
    return this.getAll().pipe(
      map(habits => habits.filter(habit => habit.hasReminderForToday))
    );
  }

  /**
   * Guarda la lista de hábitos en localStorage
   * @param habits - Array de hábitos a guardar
   * @returns Observable que se completa cuando se guarda
   */
  private saveToStorage(habits: HabitResponseDto[]): Observable<void> {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(habits));
      return of(void 0);
    } catch (error) {
      console.error('Error al guardar en localStorage:', error);
      return throwError(() => error);
    }
  }

  /**
   * Limpia todos los hábitos del localStorage
   * @returns Observable que se completa cuando se limpia
   */
  clearAll(): Observable<void> {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      return of(void 0);
    } catch (error) {
      console.error('Error al limpiar localStorage:', error);
      return throwError(() => error);
    }
  }

  /**
   * Obtiene información del almacenamiento
   * @returns Observable con información del storage
   */
  getStorageInfo(): Observable<{
    totalHabits: number;
    storageSize: number;
    lastModified: string | null;
  }> {
    return this.getAll().pipe(
      map(habits => {
        const habitsJson = localStorage.getItem(this.STORAGE_KEY);
        const storageSize = habitsJson ? new Blob([habitsJson]).size : 0;
        
        return {
          totalHabits: habits.length,
          storageSize,
          lastModified: new Date().toISOString()
        };
      })
    );
  }
} 