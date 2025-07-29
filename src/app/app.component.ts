/**
 * COMPONENTE PRINCIPAL - APP COMPONENT
 * 
 * Este componente maneja la lógica de presentación y coordina con los controladores
 * para mostrar y manipular datos. En Clean Architecture, este componente pertenece
 * a la capa de interfaces y actúa como adaptador entre la UI y la lógica de aplicación.
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HabitController } from '../interfaces/controllers/habit.controller';
import { 
  HabitResponseDto, 
  CreateHabitDto, 
  GlobalStatisticsDto,
  CompleteHabitDto 
} from '../application/dto/habit.dto';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  
  // Estado de la aplicación
  habits: HabitResponseDto[] = [];
  filteredHabits: HabitResponseDto[] = [];
  globalStats: GlobalStatisticsDto | null = null;
  selectedHabit: HabitResponseDto | null = null;
  
  // Estado del formulario
  showCreateForm = false;
  isCreating = false;
  isCompleting: string | null = null;
  
  // Datos del nuevo hábito
  newHabit: CreateHabitDto = {
    name: '',
    description: '',
    category: 'General'
  };
  
  // Filtros
  selectedCategory = '';
  categories: string[] = [];
  
  // Subscripciones para limpiar
  private subscriptions: Subscription[] = [];

  constructor(private habitController: HabitController) {}

  ngOnInit(): void {
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  /**
   * Carga los datos iniciales de la aplicación
   */
  private loadInitialData(): void {
    // Cargar hábitos
    const habitsSub = this.habitController.getAllHabits().subscribe({
      next: (habits) => {
        this.habits = habits;
        this.filteredHabits = habits;
        this.extractCategories();
      },
      error: (error) => {
        console.error('Error al cargar hábitos:', error);
      }
    });

    // Cargar estadísticas globales
    const statsSub = this.habitController.getGlobalStatistics().subscribe({
      next: (stats) => {
        this.globalStats = stats;
      },
      error: (error) => {
        console.error('Error al cargar estadísticas:', error);
      }
    });

    this.subscriptions.push(habitsSub, statsSub);
  }

  /**
   * Extrae las categorías únicas de los hábitos
   */
  private extractCategories(): void {
    const categorySet = new Set(this.habits.map(habit => habit.category));
    this.categories = Array.from(categorySet).sort();
  }

  /**
   * Alterna la visibilidad del formulario de creación
   */
  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetNewHabit();
    }
  }

  /**
   * Cancela la creación de un hábito
   */
  cancelCreate(): void {
    this.showCreateForm = false;
    this.resetNewHabit();
  }

  /**
   * Resetea el formulario de nuevo hábito
   */
  private resetNewHabit(): void {
    this.newHabit = {
      name: '',
      description: '',
      category: 'General'
    };
  }

  /**
   * Crea un nuevo hábito
   */
  createHabit(): void {
    if (!this.newHabit.name.trim()) {
      return;
    }

    this.isCreating = true;
    
    const sub = this.habitController.createHabit(this.newHabit).subscribe({
      next: (createdHabit) => {
        this.habits.unshift(createdHabit);
        this.filteredHabits = this.habits;
        this.extractCategories();
        this.showCreateForm = false;
        this.resetNewHabit();
        this.isCreating = false;
        
        // Recargar estadísticas
        this.loadGlobalStats();
      },
      error: (error) => {
        console.error('Error al crear hábito:', error);
        alert('Error al crear el hábito: ' + error.message);
        this.isCreating = false;
      }
    });

    this.subscriptions.push(sub);
  }

  /**
   * Marca un hábito como completado
   */
  completeHabit(habitId: string): void {
    this.isCompleting = habitId;
    
    const completeDto: CompleteHabitDto = {
      id: habitId
    };
    
    const sub = this.habitController.completeHabit(completeDto).subscribe({
      next: (updatedHabit) => {
        // Actualizar el hábito en la lista
        const index = this.habits.findIndex(h => h.id === habitId);
        if (index !== -1) {
          this.habits[index] = updatedHabit;
          this.filteredHabits = this.habits;
        }
        
        this.isCompleting = null;
        
        // Recargar estadísticas
        this.loadGlobalStats();
      },
      error: (error) => {
        console.error('Error al completar hábito:', error);
        alert('Error al completar el hábito: ' + error.message);
        this.isCompleting = null;
      }
    });

    this.subscriptions.push(sub);
  }

  /**
   * Filtra los hábitos por categoría
   */
  filterHabits(): void {
    if (!this.selectedCategory) {
      this.filteredHabits = this.habits;
    } else {
      this.filteredHabits = this.habits.filter(
        habit => habit.category === this.selectedCategory
      );
    }
  }

  /**
   * Muestra los detalles de un hábito
   */
  showHabitDetails(habit: HabitResponseDto): void {
    this.selectedHabit = habit;
  }

  /**
   * Cierra el modal de detalles
   */
  closeHabitDetails(): void {
    this.selectedHabit = null;
  }



  /**
   * Recarga las estadísticas globales
   */
  private loadGlobalStats(): void {
    const sub = this.habitController.getGlobalStatistics().subscribe({
      next: (stats) => {
        this.globalStats = stats;
      },
      error: (error) => {
        console.error('Error al recargar estadísticas:', error);
      }
    });

    this.subscriptions.push(sub);
  }

  /**
   * Elimina un hábito
   */
  deleteHabit(habitId: string): void {
    if (confirm('¿Estás seguro de que quieres eliminar este hábito?')) {
      const sub = this.habitController.deleteHabit(habitId).subscribe({
        next: (deleted) => {
          if (deleted) {
            this.habits = this.habits.filter(h => h.id !== habitId);
            this.filteredHabits = this.habits;
            this.extractCategories();
            this.loadGlobalStats();
          }
        },
        error: (error) => {
          console.error('Error al eliminar hábito:', error);
          alert('Error al eliminar el hábito');
        }
      });

      this.subscriptions.push(sub);
    }
  }

  /**
   * Obtiene hábitos con recordatorios para hoy
   */
  loadHabitsWithReminders(): void {
    const sub = this.habitController.getHabitsWithReminders().subscribe({
      next: (habitsWithReminders) => {
        console.log('Hábitos con recordatorios para hoy:', habitsWithReminders);
        // Aquí podrías mostrar una notificación o destacar estos hábitos
      },
      error: (error) => {
        console.error('Error al obtener hábitos con recordatorios:', error);
      }
    });

    this.subscriptions.push(sub);
  }
}
