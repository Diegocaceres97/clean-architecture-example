/**
 * INTERFAZ DEL REPOSITORIO DE DOMINIO - HABIT REPOSITORY
 * 
 * Esta interfaz define el contrato que debe cumplir cualquier implementación
 * del repositorio de hábitos. En Clean Architecture, las interfaces de repositorio
 * pertenecen al dominio y definen las operaciones que el dominio necesita.
 * 
 * La implementación concreta estará en la capa de infraestructura.
 */

import { Habit } from '../models/habit.model';

export interface HabitRepository {
  /**
   * Obtiene todos los hábitos
   * @returns Promise con array de hábitos
   */
  getAll(): Promise<Habit[]>;

  /**
   * Obtiene un hábito por su ID
   * @param id - ID del hábito
   * @returns Promise con el hábito o null si no existe
   */
  getById(id: string): Promise<Habit | null>;

  /**
   * Guarda un nuevo hábito
   * @param habit - Hábito a guardar
   * @returns Promise con el hábito guardado
   */
  save(habit: Habit): Promise<Habit>;

  /**
   * Actualiza un hábito existente
   * @param habit - Hábito a actualizar
   * @returns Promise con el hábito actualizado
   */
  update(habit: Habit): Promise<Habit>;

  /**
   * Elimina un hábito por su ID
   * @param id - ID del hábito a eliminar
   * @returns Promise con true si se eliminó, false si no existía
   */
  delete(id: string): Promise<boolean>;

  /**
   * Obtiene hábitos por categoría
   * @param category - Categoría a filtrar
   * @returns Promise con array de hábitos de esa categoría
   */
  getByCategory(category: string): Promise<Habit[]>;

  /**
   * Obtiene hábitos activos
   * @returns Promise con array de hábitos activos
   */
  getActive(): Promise<Habit[]>;

  /**
   * Obtiene hábitos con recordatorios para hoy
   * @returns Promise con array de hábitos con recordatorios
   */
  getWithRemindersForToday(): Promise<Habit[]>;
} 