/**
 * PUERTOS (PORTS) - APPLICATION LAYER
 * 
 * Los puertos definen los contratos de entrada y salida para la capa de aplicación.
 * En Clean Architecture, los puertos son interfaces que definen cómo la aplicación
 * se comunica con el mundo exterior.
 * 
 * - Input Ports: Definen qué puede hacer la aplicación (casos de uso)
 * - Output Ports: Definen qué necesita la aplicación del exterior (repositorios, servicios externos)
 */

import { Observable } from 'rxjs';
import { 
  CreateHabitDto, 
  UpdateHabitDto, 
  CompleteHabitDto, 
  SetReminderDto,
  HabitResponseDto,
  HabitStatisticsDto,
  GlobalStatisticsDto,
  HabitFiltersDto,
  HabitSortDto,
  HabitRewardDto
} from '../dto/habit.dto';

/**
 * INPUT PORTS - CASOS DE USO
 * 
 * Los input ports definen las operaciones que la aplicación puede realizar.
 * Son los casos de uso que orquestan la lógica de negocio.
 */

export interface CreateHabitUseCase {
  execute(dto: CreateHabitDto): Observable<HabitResponseDto>;
}

export interface UpdateHabitUseCase {
  execute(dto: UpdateHabitDto): Observable<HabitResponseDto>;
}

export interface DeleteHabitUseCase {
  execute(id: string): Observable<boolean>;
}

export interface GetHabitUseCase {
  execute(id: string): Observable<HabitResponseDto | null>;
}

export interface GetAllHabitsUseCase {
  execute(filters?: HabitFiltersDto, sort?: HabitSortDto): Observable<HabitResponseDto[]>;
}

export interface CompleteHabitUseCase {
  execute(dto: CompleteHabitDto): Observable<HabitResponseDto>;
}

export interface SetHabitReminderUseCase {
  execute(dto: SetReminderDto): Observable<HabitResponseDto>;
}

export interface RemoveHabitReminderUseCase {
  execute(id: string): Observable<HabitResponseDto>;
}

export interface GetHabitStatisticsUseCase {
  execute(id: string): Observable<HabitStatisticsDto>;
}

export interface GetGlobalStatisticsUseCase {
  execute(): Observable<GlobalStatisticsDto>;
}

export interface GetHabitRewardsUseCase {
  execute(id: string): Observable<HabitRewardDto[]>;
}

export interface GetHabitsWithRemindersUseCase {
  execute(): Observable<HabitResponseDto[]>;
}

/**
 * OUTPUT PORTS - CONTRATOS DE SALIDA
 * 
 * Los output ports definen qué necesita la aplicación del exterior.
 * Son interfaces que serán implementadas por la capa de infraestructura.
 */

export interface HabitRepositoryPort {
  getAll(): Observable<HabitResponseDto[]>;
  getById(id: string): Observable<HabitResponseDto | null>;
  save(habit: HabitResponseDto): Observable<HabitResponseDto>;
  update(habit: HabitResponseDto): Observable<HabitResponseDto>;
  delete(id: string): Observable<boolean>;
  getByCategory(category: string): Observable<HabitResponseDto[]>;
  getActive(): Observable<HabitResponseDto[]>;
  getWithRemindersForToday(): Observable<HabitResponseDto[]>;
}

export interface NotificationServicePort {
  scheduleReminder(habitId: string, time: string, days: number[]): Observable<void>;
  cancelReminder(habitId: string): Observable<void>;
  sendNotification(title: string, message: string): Observable<void>;
}

export interface StatisticsServicePort {
  calculateHabitStatistics(habit: HabitResponseDto): Observable<HabitStatisticsDto>;
  calculateGlobalStatistics(habits: HabitResponseDto[]): Observable<GlobalStatisticsDto>;
} 