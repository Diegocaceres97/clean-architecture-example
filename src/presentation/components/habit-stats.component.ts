/**
 * COMPONENTE DE PRESENTACIÓN - HABIT STATS COMPONENT
 * 
 * Este componente muestra las estadísticas globales de los hábitos.
 * Se encarga únicamente de presentar la información de manera visual.
 */

import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GlobalStatisticsDto } from '../../application/dto/habit.dto';

@Component({
  selector: 'app-habit-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="stats-section" *ngIf="!loading">
      <div class="stats-grid">
        <!-- Total de Hábitos -->
        <div class="stat-card">
          <div class="stat-icon">📝</div>
          <div class="stat-content">
            <h3>{{ globalStats?.totalHabits || 0 }}</h3>
            <p>Total Hábitos</p>
            <div class="stat-trend">
              <span class="trend-indicator positive">+{{ globalStats?.activeHabits || 0 }} activos</span>
            </div>
          </div>
        </div>

        <!-- Total de Completaciones -->
        <div class="stat-card">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <h3>{{ globalStats?.totalCompletions || 0 }}</h3>
            <p>Completaciones</p>
            <div class="stat-trend">
              <span class="trend-indicator positive">+{{ globalStats?.averageCompletionRate || 0 }}% tasa</span>
            </div>
          </div>
        </div>

        <!-- Mejor Racha -->
        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-content">
            <h3>{{ globalStats?.bestStreak || 0 }}</h3>
            <p>Mejor Racha</p>
            <div class="stat-trend">
              <span class="trend-indicator positive">+{{ globalStats?.totalExperience || 0 }} exp</span>
            </div>
          </div>
        </div>

        <!-- Recompensas -->
        <div class="stat-card">
          <div class="stat-icon">🏆</div>
          <div class="stat-content">
            <h3>{{ globalStats?.totalRewards || 0 }}</h3>
            <p>Recompensas</p>
            <div class="stat-trend">
              <span class="trend-indicator positive">Nivel {{ globalStats?.averageLevel || 1 }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Categorías -->
      <div class="categories-section" *ngIf="globalStats && globalStats.categories && globalStats.categories.length > 0">
        <h3 class="categories-title">Hábitos por Categoría</h3>
        <div class="categories-grid">
          <div 
            class="category-item" 
            *ngFor="let category of globalStats!.categories">
            <div class="category-info">
              <span class="category-name">{{ category.category }}</span>
              <span class="category-count">{{ category.count }} hábitos</span>
            </div>
            <div class="category-stats">
              <span class="category-completions">{{ category.totalCompletions }} completaciones</span>
              <span class="category-rate">{{ category.averageCompletionRate }}% tasa</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Estado de carga -->
    <div class="stats-loading" *ngIf="loading">
      <div class="loading-spinner"></div>
      <p>Cargando estadísticas...</p>
    </div>
  `,
  styleUrls: ['./habit-stats.component.css']
})
export class HabitStatsComponent {
  
  @Input() globalStats: GlobalStatisticsDto | null = null;
  @Input() loading = false;
} 