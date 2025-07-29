/**
 * COMPONENTE DE PRESENTACIÓN - HABIT CARD COMPONENT
 * 
 * Este componente representa una tarjeta individual de hábito.
 * Se encarga únicamente de mostrar la información del hábito
 * y emitir eventos cuando el usuario interactúa con él.
 */

import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HabitResponseDto } from '../../application/dto/habit.dto';

@Component({
  selector: 'app-habit-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="habit-card" [class.completed]="habit.isCompletedToday">
      <!-- Header de la tarjeta -->
      <div class="card-header">
        <div class="habit-info">
          <h3 class="habit-name">{{ habit.name }}</h3>
          <p class="habit-description" *ngIf="habit.description">
            {{ habit.description }}
          </p>
        </div>
        <div class="habit-category">
          <span class="category-badge">{{ habit.category }}</span>
        </div>
      </div>

      <!-- Contenido principal -->
      <div class="card-content">
        <!-- Estadísticas principales -->
        <div class="stats-row">
          <div class="stat-item">
            <span class="stat-label">Racha Actual</span>
            <span class="stat-value">{{ habit.currentStreak }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Total</span>
            <span class="stat-value">{{ habit.totalCompletions }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Mejor Racha</span>
            <span class="stat-value">{{ habit.longestStreak }}</span>
          </div>
        </div>

        <!-- Nivel y progreso -->
        <div class="level-section">
          <div class="level-badge level-{{ habit.level }}">
            <span class="level-number">{{ habit.level }}</span>
            <span class="level-name">{{ habit.levelName }}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" [style.width.%]="habit.levelProgress"></div>
          </div>
          <span class="progress-text">{{ habit.levelProgress }}%</span>
        </div>

        <!-- Estado de completado -->
        <div class="completion-status" *ngIf="habit.isCompletedToday">
          <span class="completed-icon">✅</span>
          <span class="completed-text">Completado hoy</span>
        </div>
      </div>

      <!-- Acciones -->
      <div class="card-actions">
        <button 
          class="action-btn complete-btn"
          [class.disabled]="habit.isCompletedToday"
          (click)="onCompleteHabit()"
          [disabled]="habit.isCompletedToday">
          <span class="btn-icon">🎯</span>
          {{ habit.isCompletedToday ? 'Completado' : 'Completar Hoy' }}
        </button>
        
        <button 
          class="action-btn details-btn"
          (click)="onViewDetails()">
          <span class="btn-icon">📊</span>
          Ver Detalles
        </button>
        
        <button 
          class="action-btn delete-btn"
          (click)="onDeleteHabit()">
          <span class="btn-icon">🗑️</span>
          Eliminar
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./habit-card.component.css']
})
export class HabitCardComponent {
  
  @Input() habit!: HabitResponseDto;
  
  @Output() completeHabit = new EventEmitter<string>();
  @Output() viewDetails = new EventEmitter<string>();
  @Output() deleteHabit = new EventEmitter<string>();

  onCompleteHabit(): void {
    this.completeHabit.emit(this.habit.id);
  }

  onViewDetails(): void {
    this.viewDetails.emit(this.habit.id);
  }

  onDeleteHabit(): void {
    this.deleteHabit.emit(this.habit.id);
  }
} 