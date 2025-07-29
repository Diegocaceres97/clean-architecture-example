/**
 * COMPONENTE DE PRESENTACIÓN - HABIT DETAILS MODAL COMPONENT
 * 
 * Este componente es un modal para mostrar los detalles completos de un hábito.
 * Se encarga únicamente de presentar la información de manera visual.
 */

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HabitResponseDto } from '../../application/dto/habit.dto';

@Component({
  selector: 'app-habit-details-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal-content">
        <!-- Header del modal -->
        <div class="modal-header">
          <h2 class="modal-title">📊 Detalles del Hábito</h2>
          <button class="close-btn" (click)="onClose()">×</button>
        </div>

        <!-- Contenido del modal -->
        <div class="modal-body" *ngIf="habit">
          <!-- Información básica -->
          <div class="detail-section">
            <h3 class="section-title">Información Básica</h3>
            <div class="detail-grid">
              <div class="detail-item">
                <span class="detail-label">Nombre</span>
                <span class="detail-value">{{ habit.name }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Categoría</span>
                <span class="detail-value category-badge">{{ habit.category }}</span>
              </div>
              <div class="detail-item" *ngIf="habit.description">
                <span class="detail-label">Descripción</span>
                <span class="detail-value">{{ habit.description }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">Fecha de Creación</span>
                <span class="detail-value">{{ formatDate(habit.createdAt) }}</span>
              </div>
            </div>
          </div>

          <!-- Estadísticas -->
          <div class="detail-section">
            <h3 class="section-title">Estadísticas</h3>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon">🔥</div>
                <div class="stat-info">
                  <span class="stat-value">{{ habit.currentStreak }}</span>
                  <span class="stat-label">Racha Actual</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">🏆</div>
                <div class="stat-info">
                  <span class="stat-value">{{ habit.longestStreak }}</span>
                  <span class="stat-label">Mejor Racha</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-info">
                  <span class="stat-value">{{ habit.totalCompletions }}</span>
                  <span class="stat-label">Total Completaciones</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">📅</div>
                <div class="stat-info">
                  <span class="stat-value">{{ formatDate(habit.lastCompletedDate) || 'Nunca' }}</span>
                  <span class="stat-label">Última Completación</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Gamificación -->
          <div class="detail-section">
            <h3 class="section-title">Gamificación</h3>
            <div class="gamification-info">
              <div class="level-display">
                <div class="level-badge level-{{ habit.level }}">
                  <span class="level-number">{{ habit.level }}</span>
                  <span class="level-name">{{ habit.levelName }}</span>
                </div>
                <div class="experience-info">
                  <span class="exp-text">{{ habit.experience }} XP</span>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="habit.levelProgress"></div>
                  </div>
                  <span class="progress-text">{{ habit.levelProgress }}% al siguiente nivel</span>
                </div>
              </div>
              <div class="rewards-info">
                <span class="rewards-count">{{ habit.rewardsCount }} recompensas desbloqueadas</span>
              </div>
            </div>
          </div>

          <!-- Estado actual -->
          <div class="detail-section">
            <h3 class="section-title">Estado Actual</h3>
            <div class="status-grid">
              <div class="status-item" [class.completed]="habit.isCompletedToday">
                <span class="status-icon">{{ habit.isCompletedToday ? '✅' : '⏳' }}</span>
                <span class="status-text">
                  {{ habit.isCompletedToday ? 'Completado hoy' : 'Pendiente para hoy' }}
                </span>
              </div>
              <div class="status-item" [class.active]="habit.hasReminderForToday">
                <span class="status-icon">{{ habit.hasReminderForToday ? '🔔' : '🔕' }}</span>
                <span class="status-text">
                  {{ habit.hasReminderForToday ? 'Recordatorio activo' : 'Sin recordatorio' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Recordatorios -->
          <div class="detail-section" *ngIf="habit.reminderTime">
            <h3 class="section-title">Recordatorios</h3>
            <div class="reminder-info">
              <div class="reminder-item">
                <span class="reminder-label">Hora:</span>
                <span class="reminder-value">{{ habit.reminderTime }}</span>
              </div>
              <div class="reminder-item">
                <span class="reminder-label">Días:</span>
                <span class="reminder-value">{{ formatReminderDays(habit.reminderDays) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Acciones del modal -->
        <div class="modal-actions">
          <button class="btn btn-secondary" (click)="onClose()">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./habit-details-modal.component.css']
})
export class HabitDetailsModalComponent {
  
  @Input() habit!: HabitResponseDto;
  @Output() modalClosed = new EventEmitter<void>();

  onClose(): void {
    this.modalClosed.emit();
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatReminderDays(days: number[]): string {
    if (!days || days.length === 0) return 'Ninguno';
    
    const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    return days.map(day => dayNames[day - 1]).join(', ');
  }
} 