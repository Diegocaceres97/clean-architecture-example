import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

// Importar casos de uso
import { CreateHabitUseCaseImpl } from '../application/use_cases/create-habit.use-case';
import { CompleteHabitUseCaseImpl } from '../application/use_cases/complete-habit.use-case';
import { GetGlobalStatisticsUseCaseImpl } from '../application/use_cases/get-global-statistics.use-case';
import { GetAllHabitsUseCaseImpl } from '../application/use_cases/get-all-habits.use-case';
import { GetHabitUseCaseImpl } from '../application/use_cases/get-habit.use-case';
import { UpdateHabitUseCaseImpl } from '../application/use_cases/update-habit.use-case';
import { DeleteHabitUseCaseImpl } from '../application/use_cases/delete-habit.use-case';
import { SetHabitReminderUseCaseImpl } from '../application/use_cases/set-habit-reminder.use-case';
import { RemoveHabitReminderUseCaseImpl } from '../application/use_cases/remove-habit-reminder.use-case';
import { GetHabitStatisticsUseCaseImpl } from '../application/use_cases/get-habit-statistics.use-case';
import { GetHabitRewardsUseCaseImpl } from '../application/use_cases/get-habit-rewards.use-case';
import { GetHabitsWithRemindersUseCaseImpl } from '../application/use_cases/get-habits-with-reminders.use-case';

// Importar repositorios de infraestructura
import { LocalStorageHabitRepository } from '../infrastructure/persistence/local-storage-habit.repository';

// Importar servicios de infraestructura
import { BrowserNotificationService } from '../infrastructure/external_services/browser-notification.service';
import { HabitStatisticsInfrastructureService } from '../infrastructure/services/habit-statistics-infrastructure.service';

// Importar controladores
import { HabitController } from '../interfaces/controllers/habit.controller';

// Importar servicios de dominio
import { HabitStatisticsService } from '../domain/services/habit-statistics.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    
    // Configurar inyección de dependencias para Clean Architecture
    
    // 1. REPOSITORIOS (Infraestructura -> Aplicación)
    {
      provide: 'HabitRepositoryPort',
      useClass: LocalStorageHabitRepository
    },
    
    // 2. SERVICIOS EXTERNOS (Infraestructura -> Aplicación)
    {
      provide: 'NotificationServicePort',
      useClass: BrowserNotificationService
    },
    
    // 3. SERVICIOS DE ESTADÍSTICAS (Infraestructura -> Aplicación)
    {
      provide: 'StatisticsServicePort',
      useClass: HabitStatisticsInfrastructureService
    },
    
    // 4. SERVICIOS DE DOMINIO
    HabitStatisticsService,
    
    // 4. CASOS DE USO (Aplicación)
    {
      provide: 'CreateHabitUseCase',
      useClass: CreateHabitUseCaseImpl
    },
    {
      provide: 'CompleteHabitUseCase',
      useClass: CompleteHabitUseCaseImpl
    },
    {
      provide: 'GetGlobalStatisticsUseCase',
      useClass: GetGlobalStatisticsUseCaseImpl
    },
    {
      provide: 'GetAllHabitsUseCase',
      useClass: GetAllHabitsUseCaseImpl
    },
    {
      provide: 'GetHabitUseCase',
      useClass: GetHabitUseCaseImpl
    },
    {
      provide: 'UpdateHabitUseCase',
      useClass: UpdateHabitUseCaseImpl
    },
    {
      provide: 'DeleteHabitUseCase',
      useClass: DeleteHabitUseCaseImpl
    },
    {
      provide: 'SetHabitReminderUseCase',
      useClass: SetHabitReminderUseCaseImpl
    },
    {
      provide: 'RemoveHabitReminderUseCase',
      useClass: RemoveHabitReminderUseCaseImpl
    },
    {
      provide: 'GetHabitStatisticsUseCase',
      useClass: GetHabitStatisticsUseCaseImpl
    },
    {
      provide: 'GetHabitRewardsUseCase',
      useClass: GetHabitRewardsUseCaseImpl
    },
    {
      provide: 'GetHabitsWithRemindersUseCase',
      useClass: GetHabitsWithRemindersUseCaseImpl
    },
    
    // 5. CONTROLADORES (Interfaces)
    HabitController
  ]
};
