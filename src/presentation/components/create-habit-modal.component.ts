/**
 * COMPONENTE DE PRESENTACIÓN - CREATE HABIT MODAL COMPONENT
 * 
 * Este componente es un modal para crear nuevos hábitos.
 * Se encarga únicamente de la interfaz de usuario y emite eventos
 * cuando el usuario interactúa con el formulario.
 */

import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabitController } from '../../interfaces/controllers/habit.controller';
import { CreateHabitDto, HabitResponseDto } from '../../application/dto/habit.dto';

@Component({
  selector: 'app-create-habit-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)">
      <div class="modal-content">
        <!-- Header del modal -->
        <div class="modal-header">
          <h2 class="modal-title">✨ Crear Nuevo Hábito</h2>
          <button class="close-btn" (click)="onClose()">×</button>
        </div>

        <!-- Formulario -->
        <form class="modal-form" (ngSubmit)="onSubmit()" #habitForm="ngForm">
          <div class="form-group">
            <label for="name" class="form-label">Nombre del Hábito *</label>
            <input 
              type="text" 
              id="name" 
              name="name"
              [(ngModel)]="newHabit.name"
              class="form-input"
              placeholder="Ej: Hacer ejercicio"
              required
              minlength="3"
              maxlength="100">
            <div class="error-message" *ngIf="habitForm.submitted && !newHabit.name">
              El nombre del hábito es obligatorio
            </div>
            <div class="error-message" *ngIf="habitForm.submitted && newHabit.name && newHabit.name.length < 3">
              El nombre debe tener al menos 3 caracteres
            </div>
          </div>

          <div class="form-group">
            <label for="description" class="form-label">Descripción</label>
            <textarea 
              id="description" 
              name="description"
              [(ngModel)]="newHabit.description"
              class="form-textarea"
              placeholder="Describe tu hábito (opcional)"
              maxlength="500"
              rows="3"></textarea>
            <div class="char-count" *ngIf="newHabit.description">
              {{ newHabit.description.length }}/500 caracteres
            </div>
          </div>

          <div class="form-group">
            <label for="category" class="form-label">Categoría</label>
            <select 
              id="category" 
              name="category"
              [(ngModel)]="newHabit.category"
              class="form-select">
              <option value="Salud">🏃‍♂️ Salud</option>
              <option value="Productividad">⚡ Productividad</option>
              <option value="Aprendizaje">📚 Aprendizaje</option>
              <option value="Bienestar">🧘‍♀️ Bienestar</option>
              <option value="Finanzas">💰 Finanzas</option>
              <option value="Relaciones">❤️ Relaciones</option>
              <option value="General">📝 General</option>
            </select>
          </div>

          <!-- Acciones del modal -->
          <div class="modal-actions">
            <button 
              type="button" 
              class="btn btn-secondary"
              (click)="onClose()">
              Cancelar
            </button>
            <button 
              type="submit" 
              class="btn btn-primary"
              [disabled]="loading">
              <span class="btn-spinner" *ngIf="loading"></span>
              {{ loading ? 'Creando...' : 'Crear Hábito' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrls: ['./create-habit-modal.component.css']
})
export class CreateHabitModalComponent {
  
  @Output() habitCreated = new EventEmitter<HabitResponseDto>();
  @Output() modalClosed = new EventEmitter<void>();

  newHabit: CreateHabitDto = {
    name: '',
    description: '',
    category: 'General'
  };

  loading = false;

  constructor(private habitController: HabitController) {}

  onSubmit(): void {
    if (!this.newHabit.name || this.newHabit.name.trim().length < 3) {
      return;
    }

    this.loading = true;
    
    this.habitController.createHabit(this.newHabit).subscribe({
      next: (habit) => {
        this.loading = false;
        this.habitCreated.emit(habit);
        this.resetForm();
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al crear hábito:', error);
        alert('Error al crear el hábito. Por favor, intenta de nuevo.');
      }
    });
  }

  onClose(): void {
    this.modalClosed.emit();
    this.resetForm();
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  private resetForm(): void {
    this.newHabit = {
      name: '',
      description: '',
      category: 'General'
    };
  }
} 