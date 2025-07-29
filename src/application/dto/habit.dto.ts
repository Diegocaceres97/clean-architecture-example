/**
 * DTOs (DATA TRANSFER OBJECTS) - APPLICATION LAYER
 * 
 * Los DTOs son objetos que se usan para transferir datos entre capas
 * sin exponer la estructura interna del dominio. En Clean Architecture,
 * los DTOs pertenecen a la capa de aplicación.
 */

// DTO para crear un nuevo hábito
export interface CreateHabitDto {
  name: string;
  description?: string;
  category?: string;
}

// DTO para actualizar un hábito
export interface UpdateHabitDto {
  id: string;
  name?: string;
  description?: string;
  category?: string;
  isActive?: boolean;
}

// DTO para marcar un hábito como completado
export interface CompleteHabitDto {
  id: string;
  date?: string; // formato ISO string
}

// DTO para configurar recordatorio
export interface SetReminderDto {
  id: string;
  time: string; // formato "HH:MM"
  days: number[]; // [1,2,3,4,5,6,7] donde 1 = lunes
}

// DTO para respuesta de hábito (sin exponer lógica interna)
export interface HabitResponseDto {
  id: string;
  name: string;
  description: string;
  category: string;
  createdAt: string; // ISO string
  isActive: boolean;
  
  // Estadísticas
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  lastCompletedDate: string | null; // ISO string
  
  // Gamificación
  level: number;
  levelName: string;
  experience: number;
  levelProgress: number;
  rewardsCount: number;
  
  // Recordatorios
  reminderTime: string | null;
  reminderDays: number[];
  
  // Estado actual
  isCompletedToday: boolean;
  hasReminderForToday: boolean;
}

// DTO para estadísticas de hábito
export interface HabitStatisticsDto {
  totalCompletions: number;
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  level: number;
  experience: number;
  rewardsCount: number;
  weeklyProgress: number[];
  trend: 'improving' | 'stable' | 'declining';
}

// DTO para recompensa
export interface HabitRewardDto {
  id: string;
  name: string;
  description: string;
  unlockedAt: string; // ISO string
  levelRequired: number;
}

// DTO para estadísticas globales
export interface GlobalStatisticsDto {
  totalHabits: number;
  activeHabits: number;
  totalCompletions: number;
  averageCompletionRate: number;
  totalExperience: number;
  averageLevel: number;
  totalRewards: number;
  bestStreak: number;
  categories: CategoryStatisticsDto[];
}

// DTO para estadísticas por categoría
export interface CategoryStatisticsDto {
  category: string;
  count: number;
  averageCompletionRate: number;
  totalCompletions: number;
}

// DTO para filtros de búsqueda
export interface HabitFiltersDto {
  category?: string;
  isActive?: boolean;
  hasReminders?: boolean;
  minLevel?: number;
  maxLevel?: number;
}

// DTO para ordenamiento
export interface HabitSortDto {
  field: 'name' | 'createdAt' | 'totalCompletions' | 'currentStreak' | 'level';
  direction: 'asc' | 'desc';
} 