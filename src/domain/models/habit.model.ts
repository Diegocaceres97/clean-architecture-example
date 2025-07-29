/**
 * MODELO DE DOMINIO - HABIT
 * 
 * Esta es la entidad central de nuestro dominio. Representa un hábito
 * con toda su lógica de negocio encapsulada.
 * 
 * En Clean Architecture, los modelos de dominio son las entidades más puras
 * y no dependen de ninguna capa externa.
 */

export interface HabitLevel {
  level: number;
  name: string;
  requiredStreak: number;
  color: string;
}

export interface HabitReward {
  id: string;
  name: string;
  description: string;
  unlockedAt: Date;
  levelRequired: number;
}

export class Habit {
  // Propiedades básicas del hábito
  public id: string;
  public name: string;
  public description: string;
  public category: string;
  public createdAt: Date;
  public isActive: boolean;

  // Propiedades de seguimiento
  public currentStreak: number;
  public longestStreak: number;
  public totalCompletions: number;
  public lastCompletedDate: Date | null;

  // Propiedades de gamificación
  public level: number;
  public experience: number;
  public rewards: HabitReward[];

  // Propiedades de recordatorios
  public reminderTime: string | null; // formato "HH:MM"
  public reminderDays: number[]; // [0,1,2,3,4,5,6] donde 0 = domingo

  constructor(
    id: string,
    name: string,
    description: string = '',
    category: string = 'General'
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.category = category;
    this.createdAt = new Date();
    this.isActive = true;
    
    // Inicializar propiedades de seguimiento
    this.currentStreak = 0;
    this.longestStreak = 0;
    this.totalCompletions = 0;
    this.lastCompletedDate = null;
    
    // Inicializar propiedades de gamificación
    this.level = 1;
    this.experience = 0;
    this.rewards = [];
    
    // Inicializar propiedades de recordatorios
    this.reminderTime = null;
    this.reminderDays = [1, 2, 3, 4, 5, 6, 7]; // Todos los días por defecto
  }

  /**
   * MÉTODOS DE NEGOCIO - LÓGICA DE DOMINIO
   * 
   * Estos métodos encapsulan las reglas de negocio relacionadas con los hábitos.
   * Son métodos puros que no dependen de infraestructura externa.
   */

  /**
   * Marca el hábito como completado para una fecha específica
   * @param date - Fecha en la que se completó el hábito
   * @returns true si se pudo completar, false si ya estaba completado
   */
  public markAsCompleted(date: Date = new Date()): boolean {
    // Verificar si ya está completado para hoy
    if (this.isCompletedForDate(date)) {
      return false;
    }

    // Actualizar estadísticas
    this.totalCompletions++;
    this.lastCompletedDate = date;

    // Actualizar streak
    this.updateStreak(date);

    // Actualizar experiencia y nivel
    this.addExperience(10); // 10 puntos por completar

    return true;
  }

  /**
   * Verifica si el hábito está completado para una fecha específica
   * @param date - Fecha a verificar
   * @returns true si está completado para esa fecha
   */
  public isCompletedForDate(date: Date): boolean {
    if (!this.lastCompletedDate) return false;
    
    const checkDate = new Date(date);
    const lastDate = new Date(this.lastCompletedDate);
    
    return checkDate.toDateString() === lastDate.toDateString();
  }

  /**
   * Actualiza el streak basado en la fecha de completado
   * @param date - Fecha de completado
   */
  private updateStreak(date: Date): void {
    const today = new Date(date);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Si el último completado fue ayer, incrementar streak
    if (this.lastCompletedDate && this.isCompletedForDate(yesterday)) {
      this.currentStreak++;
    } else {
      // Si no fue ayer, reiniciar streak
      this.currentStreak = 1;
    }

    // Actualizar longest streak si es necesario
    if (this.currentStreak > this.longestStreak) {
      this.longestStreak = this.currentStreak;
    }
  }

  /**
   * Añade experiencia y actualiza el nivel si es necesario
   * @param points - Puntos de experiencia a añadir
   */
  private addExperience(points: number): void {
    this.experience += points;
    
    // Calcular nuevo nivel
    const newLevel = Math.floor(this.experience / 100) + 1;
    
    if (newLevel > this.level) {
      this.level = newLevel;
      this.checkForRewards();
    }
  }

  /**
   * Verifica si se han desbloqueado nuevas recompensas
   */
  private checkForRewards(): void {
    const availableRewards = this.getAvailableRewards();
    
    availableRewards.forEach(reward => {
      if (this.level >= reward.levelRequired && 
          !this.rewards.find(r => r.id === reward.id)) {
        this.rewards.push({
          ...reward,
          unlockedAt: new Date()
        });
      }
    });
  }

  /**
   * Obtiene las recompensas disponibles para este hábito
   * @returns Array de recompensas disponibles
   */
  private getAvailableRewards(): HabitReward[] {
    return [
      {
        id: 'first_completion',
        name: 'Primer Paso',
        description: 'Completaste tu primer hábito',
        unlockedAt: new Date(),
        levelRequired: 1
      },
      {
        id: 'streak_7',
        name: 'Semana de Éxito',
        description: 'Mantuviste el hábito por 7 días seguidos',
        unlockedAt: new Date(),
        levelRequired: 2
      },
      {
        id: 'streak_30',
        name: 'Mes de Constancia',
        description: 'Mantuviste el hábito por 30 días seguidos',
        unlockedAt: new Date(),
        levelRequired: 5
      },
      {
        id: 'level_10',
        name: 'Maestro del Hábito',
        description: 'Alcanzaste el nivel 10',
        unlockedAt: new Date(),
        levelRequired: 10
      }
    ];
  }

  /**
   * Obtiene el nivel actual con información detallada
   * @returns Información del nivel actual
   */
  public getCurrentLevelInfo(): HabitLevel {
    const levels: HabitLevel[] = [
      { level: 1, name: 'Novato', requiredStreak: 0, color: '#6B7280' },
      { level: 2, name: 'Principiante', requiredStreak: 7, color: '#10B981' },
      { level: 3, name: 'Intermedio', requiredStreak: 14, color: '#3B82F6' },
      { level: 4, name: 'Avanzado', requiredStreak: 30, color: '#8B5CF6' },
      { level: 5, name: 'Experto', requiredStreak: 60, color: '#F59E0B' },
      { level: 6, name: 'Maestro', requiredStreak: 90, color: '#EF4444' },
      { level: 7, name: 'Leyenda', requiredStreak: 180, color: '#EC4899' },
      { level: 8, name: 'Mítico', requiredStreak: 365, color: '#8B5CF6' },
      { level: 9, name: 'Divino', requiredStreak: 500, color: '#F59E0B' },
      { level: 10, name: 'Inmortal', requiredStreak: 1000, color: '#EF4444' }
    ];

    return levels.find(l => l.level === this.level) || levels[0];
  }

  /**
   * Calcula el progreso hacia el siguiente nivel
   * @returns Porcentaje de progreso (0-100)
   */
  public getLevelProgress(): number {
    const currentLevelExp = (this.level - 1) * 100;
    const nextLevelExp = this.level * 100;
    const currentExp = this.experience - currentLevelExp;
    const expNeeded = nextLevelExp - currentLevelExp;
    
    return Math.min(100, Math.max(0, (currentExp / expNeeded) * 100));
  }

  /**
   * Configura un recordatorio para el hábito
   * @param time - Hora del recordatorio (formato "HH:MM")
   * @param days - Días de la semana (1-7, donde 1 = lunes)
   */
  public setReminder(time: string, days: number[]): void {
    this.reminderTime = time;
    this.reminderDays = days;
  }

  /**
   * Elimina el recordatorio del hábito
   */
  public removeReminder(): void {
    this.reminderTime = null;
    this.reminderDays = [];
  }

  /**
   * Verifica si hay un recordatorio para hoy
   * @returns true si hay recordatorio para hoy
   */
  public hasReminderForToday(): boolean {
    if (!this.reminderTime || this.reminderDays.length === 0) {
      return false;
    }

    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = domingo, 1 = lunes, etc.
    const adjustedDay = dayOfWeek === 0 ? 7 : dayOfWeek; // Convertir a 1-7

    return this.reminderDays.includes(adjustedDay);
  }

  /**
   * Obtiene estadísticas del hábito
   * @returns Objeto con estadísticas
   */
  public getStatistics(): {
    totalCompletions: number;
    currentStreak: number;
    longestStreak: number;
    completionRate: number;
    level: number;
    experience: number;
    rewardsCount: number;
  } {
    const daysSinceCreation = Math.ceil(
      (new Date().getTime() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    const completionRate = daysSinceCreation > 0 
      ? (this.totalCompletions / daysSinceCreation) * 100 
      : 0;

    return {
      totalCompletions: this.totalCompletions,
      currentStreak: this.currentStreak,
      longestStreak: this.longestStreak,
      completionRate: Math.min(100, completionRate),
      level: this.level,
      experience: this.experience,
      rewardsCount: this.rewards.length
    };
  }
} 