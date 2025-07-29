/**
 * PÁGINA DE PRESENTACIÓN - HABITS PAGE COMPONENT
 * 
 * Este es el componente principal de la página de hábitos.
 * En Clean Architecture, la capa de presentación se encarga únicamente
 * de la UI y la interacción con el usuario, delegando la lógica
 * de negocio a los controladores.
 */

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabitController } from '../../interfaces/controllers/habit.controller';
import { HabitResponseDto, GlobalStatisticsDto } from '../../application/dto/habit.dto';
import { HabitCardComponent } from '../components/habit-card.component';
import { HabitStatsComponent } from '../components/habit-stats.component';
import { CreateHabitModalComponent } from '../components/create-habit-modal.component';
import { HabitDetailsModalComponent } from '../components/habit-details-modal.component';

@Component({
  selector: 'app-habits-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HabitCardComponent,
    HabitStatsComponent,
    CreateHabitModalComponent,
    HabitDetailsModalComponent
  ],
  template: `
    <div class="habits-page">
      <!-- Header -->
      <header class="page-header">
        <h1 class="page-title">🎯 Gestor de Hábitos</h1>
        <p class="page-subtitle">Construye hábitos positivos y alcanza tus metas</p>
      </header>

      <!-- Estadísticas Globales -->
      <app-habit-stats 
        [globalStats]="globalStats"
        [loading]="loading">
      </app-habit-stats>

      <!-- Lista de Hábitos -->
      <section class="habits-section">
        <div class="habits-grid" *ngIf="!loading && habits.length > 0">
          <app-habit-card
            *ngFor="let habit of habits"
            [habit]="habit"
            (completeHabit)="onCompleteHabit($event)"
            (viewDetails)="onViewHabitDetails($event)"
            (deleteHabit)="onDeleteHabit($event)">
          </app-habit-card>
        </div>

        <!-- Estado vacío -->
        <div class="empty-state" *ngIf="!loading && habits.length === 0">
          <div class="empty-icon">📝</div>
          <h3>No tienes hábitos aún</h3>
          <p>Crea tu primer hábito para comenzar tu viaje de mejora personal</p>
        </div>

        <!-- Estado de carga -->
        <div class="loading-state" *ngIf="loading">
          <div class="loading-spinner"></div>
          <p>Cargando hábitos...</p>
        </div>
      </section>

      <!-- Botón flotante para crear hábito -->
      <button 
        class="floating-action-button"
        (click)="showCreateModal = true">
        <span>✨</span>
        Nuevo Hábito
      </button>

      <!-- Modal de crear hábito -->
      <app-create-habit-modal
        *ngIf="showCreateModal"
        (habitCreated)="onHabitCreated($event)"
        (modalClosed)="showCreateModal = false">
      </app-create-habit-modal>

      <!-- Modal de detalles del hábito -->
      <app-habit-details-modal
        *ngIf="showDetailsModal && selectedHabit"
        [habit]="selectedHabit"
        (modalClosed)="showDetailsModal = false">
      </app-habit-details-modal>
    </div>
  `,
  styleUrls: ['./habits-page.component.css']
})
export class HabitsPageComponent implements OnInit {
  
  // Estado de la UI
  habits: HabitResponseDto[] = [];
  globalStats: GlobalStatisticsDto | null = null;
  loading = true;
  showCreateModal = false;
  showDetailsModal = false;
  selectedHabit: HabitResponseDto | null = null;

  constructor(private habitController: HabitController) {}

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Carga los datos iniciales de la página
   */
  private loadData(): void {
    this.loading = true;
    
    // Cargar hábitos y estadísticas en paralelo
    Promise.all([
      this.habitController.getAllHabits().toPromise(),
      this.habitController.getGlobalStatistics().toPromise()
    ]).then(([habits, stats]) => {
      this.habits = habits || [];
      this.globalStats = stats || null;
      this.loading = false;
    }).catch(error => {
      console.error('Error al cargar datos:', error);
      this.loading = false;
    });
  }

  /**
   * Maneja la creación de un nuevo hábito
   */
  onHabitCreated(habit: HabitResponseDto): void {
    this.habits.unshift(habit);
    this.showCreateModal = false;
    this.loadData(); // Recargar estadísticas
  }

  /**
   * Maneja la completación de un hábito
   */
  onCompleteHabit(habitId: string): void {
    this.habitController.completeHabit({ id: habitId }).subscribe({
      next: (updatedHabit) => {
        // Actualizar el hábito en la lista
        const index = this.habits.findIndex(h => h.id === habitId);
        if (index !== -1) {
          this.habits[index] = updatedHabit;
        }
        this.loadData(); // Recargar estadísticas
      },
      error: (error) => {
        console.error('Error al completar hábito:', error);
        alert('Error al completar el hábito');
      }
    });
  }

  /**
   * Maneja la visualización de detalles de un hábito
   */
  onViewHabitDetails(habitId: string): void {
    this.selectedHabit = this.habits.find(h => h.id === habitId) || null;
    this.showDetailsModal = true;
  }

  /**
   * Maneja la eliminación de un hábito
   */
  onDeleteHabit(habitId: string): void {
    if (confirm('¿Estás seguro de que quieres eliminar este hábito?')) {
      this.habitController.deleteHabit(habitId).subscribe({
        next: (success) => {
          if (success) {
            this.habits = this.habits.filter(h => h.id !== habitId);
            this.loadData(); // Recargar estadísticas
          }
        },
        error: (error) => {
          console.error('Error al eliminar hábito:', error);
          alert('Error al eliminar el hábito');
        }
      });
    }
  }
} 