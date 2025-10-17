import { Component, OnInit, OnDestroy } from '@angular/core';
import { User } from '../../interfaces/user-interface';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { PhysicalDataService } from '../../services/physicalData.service';
import { UserService } from '../../services/user.service';
import { physicalData } from '../../interfaces/user-interface';
import { Subscription } from 'rxjs';
import ModalComponent from './modal/modal.component';

interface Exercise {
  id: number;
  title: string;
  description: string;
  duration: string;
  category: string;
  completed: boolean;
  fadeOut?: boolean;
}

interface ActivityEntry {
  date: string;
  minutes: number;
}

interface TrainingResource {
  id: number;
  title: string;
  description: string;
  icon: string;
  type: string;
}

interface WaterGlass {
  id: number;
  filled: boolean;
}

@Component({
  selector: 'app-salud-fisica',
  standalone: true,
  imports: [CommonModule, RouterModule, ModalComponent, FormsModule],
  templateUrl: './salud-fisica.component.html',
  styleUrl: './salud-fisica.component.css',
})
export default class SaludFisicaComponent implements OnDestroy, OnInit {
  currentUser: User | null = null;
  physicalDataUser: physicalData | null = null;
  private subscriptions = new Subscription();

  loading = true;
  error = false;
  errorMessage = '';

  // Variables del dashboard
  username: string = '';
  showActivityModal: boolean = false;
  mostrarModalEdicion: boolean = false;
  newActivityLevel: number = 3;
  todaySteps: number = 8547;
  dailyGoal: number = 10000;
  currentDate: Date = new Date();
  recentDays: { date: Date; dayName: string; isToday: boolean }[] = [];

  dailyExercises: Exercise[] = [
    {
      id: 1,
      title: 'Cardio Matutino',
      description: 'Correr o caminar rápido',
      duration: '30 min',
      category: 'cardio',
      completed: true
    },
    {
      id: 2,
      title: 'Entrenamiento de Fuerza',
      description: 'Rutina de pesas o calistenia',
      duration: '45 min',
      category: 'strength',
      completed: false
    },
    {
      id: 3,
      title: 'Estiramientos',
      description: 'Yoga o estiramientos dinámicos',
      duration: '15 min',
      category: 'flexibility',
      completed: false
    },
    {
      id: 4,
      title: 'Actividad Deportiva',
      description: 'Fútbol, básquet o natación',
      duration: '60 min',
      category: 'sports',
      completed: false
    }
  ];

  weeklyStats = {
    totalWorkouts: 5,
    totalMinutes: 245,
    caloriesBurned: 1850
  };

  activityHistory: ActivityEntry[] = [
    { date: 'Lun', minutes: 45 },
    { date: 'Mar', minutes: 60 },
    { date: 'Mié', minutes: 30 },
    { date: 'Jue', minutes: 50 },
    { date: 'Vie', minutes: 40 },
    { date: 'Sáb', minutes: 70 },
    { date: 'Dom', minutes: 35 }
  ];

  trainingResources: TrainingResource[] = [
    {
      id: 1,
      title: 'Calculadoras IMC y PGC',
      description: 'Calculan tu masa y peso corporal.',
      icon: '🧮',
      type: 'cardio'
    },
    {
      id: 2,
      title: 'Gestionar rutinas',
      description: 'Crea rutinas personalizadas acordes a tus objetivos.',
      icon: '💪',
      type: 'strength'
    },

    {
      id: 3,
      title: 'Planes Nutricionales',
      description: 'Guías de alimentación saludable',
      icon: '🥗',
      type: 'nutrition'
    }
  ];

  waterGlasses: WaterGlass[] = [
    { id: 1, filled: true },
    { id: 2, filled: true },
    { id: 3, filled: true },
    { id: 4, filled: true },
    { id: 5, filled: true },
    { id: 6, filled: false },
    { id: 7, filled: false },
    { id: 8, filled: false }
  ];

  sleepHours: number = 7.5;
  bmiValue: string = '22.4';

  constructor(
    private router: Router,
    private authService: AuthService,
    private physicalDataService: PhysicalDataService,
    private userService: UserService
  ) {
    this.userService.getCurrentUser().subscribe(user => {
      this.username = user ? user.nombre : 'Usuario';
    });

    this.generateRecentDays();
    this.updateWeeklyStats();
  }

  ngOnInit(): void {
    this.loadPhysicalData();
    this.loadUserData();
  }

  // Funciones del modal de encuesta
  abrirModalEdicion(): void {
    this.mostrarModalEdicion = true;
  }

  cerrarModalEdicion(): void {
    this.mostrarModalEdicion = false;
    // Recargar datos después de cerrar el modal
    this.loadPhysicalData();
  }

  loadPhysicalData(): void {
    const sub = this.physicalDataService.getPhysicalData().subscribe({
      next: (data) => {
        this.physicalDataUser = data;
        this.loading = false;
        console.log('Datos cargados:', this.physicalDataUser);
      },
      error: (err) => {
        this.error = true;
        this.errorMessage =
          err.response?.data?.message ||
          'Error al cargar los datos del usuario';
        this.loading = false;
        console.error('Error al cargar información del usuario:', err);
      },
    });
    this.subscriptions.add(sub);
  }

  hasPhysicalData(): boolean {
    return this.physicalDataUser !== null;
  }

  // Funciones del dashboard de actividad
  getStepsProgress(): number {
    return Math.min((this.todaySteps / this.dailyGoal) * 100, 100);
  }

  getCurrentActivityEmoji(): string {
    const emojis = ['😴', '😪', '😐', '😊', '🤩'];
    return emojis[this.newActivityLevel - 1] || '😐';
  }

  getCurrentActivityText(): string {
    const activityTexts = [
      'Muy Cansado',
      'Cansado',
      'Normal',
      'Activo',
      'Muy Activo'
    ];
    return activityTexts[this.newActivityLevel - 1] || 'Normal';
  }

  openActivityLogger(): void {
    console.log('Opening modal...');
    this.showActivityModal = true;
    this.newActivityLevel = 3;
  }

  closeActivityModal(): void {
    this.showActivityModal = false;
  }

  saveActivity(): void {
    if (this.newActivityLevel < 1 || this.newActivityLevel > 5) {
      console.error('Invalid activity level');
      return;
    }

    console.log('Nivel de actividad guardado:', this.newActivityLevel);

    // Actualizar el historial del día actual
    const today = new Date();
    const dayName = today.toLocaleDateString('es', { weekday: 'short' });
    const todayEntry = this.activityHistory.find(entry => entry.date === dayName);
    
    if (todayEntry) {
      todayEntry.minutes = this.newActivityLevel * 20;
    }

    this.calculateAverageActivity();
    this.updateWeeklyStats();
    this.closeActivityModal();
  }

  toggleExercise(exercise: Exercise): void {
    exercise.completed = !exercise.completed;
    this.updateWeeklyStats();
    this.saveExerciseProgress();

    console.log(`Ejercicio ${exercise.title} ${exercise.completed ? 'completado' : 'marcado como pendiente'}`);

    // Verificar si todos los ejercicios están completados
    this.checkAndGenerateNewExercises();
  }

  accessResource(resource: TrainingResource): void {
    console.log('Accediendo al recurso:', resource.title);
    switch(resource.type) {
      case 'cardio':
        this.navigateToCalculators();
        break;
      case 'strength':
        this.navigateToRoutines();
        break;
      case 'nutrition':
        this.navigateToNutrition();
        break;
    }
  }

  updateHealthMetrics(): void {
    console.log('Actualizando métricas de salud');
    // Aquí podrías abrir un modal o navegar a una página de actualización
  }

  private calculateAverageActivity(): void {
    const totalMinutes = this.activityHistory.reduce((sum, entry) => sum + entry.minutes, 0);
    const averageMinutes = totalMinutes / this.activityHistory.length;
    console.log('Promedio de actividad semanal:', averageMinutes);
  }

  private checkAndGenerateNewExercises(): void {
    const allCompleted = this.dailyExercises.every(exercise => exercise.completed);
    
    if (allCompleted) {
      console.log('¡Todos los ejercicios completados! Generando nuevos...');
      
      // Agregar clase de fade-out a los ejercicios actuales
      this.dailyExercises.forEach(exercise => {
        exercise.fadeOut = true;
      });
      
      // Esperar a que termine la animación de salida
      setTimeout(() => {
        this.generateNewExercises();
      }, 500);
    }
  }

  private generateNewExercises(): void {
    const exercisePool = [
      // Cardio
      {
        title: 'Trote Ligero',
        description: 'Correr a ritmo moderado',
        duration: '25 min',
        category: 'cardio'
      },
      {
        title: 'Ciclismo',
        description: 'Paseo en bicicleta',
        duration: '40 min',
        category: 'cardio'
      },
      {
        title: 'Saltos de Cuerda',
        description: 'Intervalos de salto',
        duration: '15 min',
        category: 'cardio'
      },
      {
        title: 'Natación',
        description: 'Nado estilo libre',
        duration: '30 min',
        category: 'cardio'
      },
      // Fuerza
      {
        title: 'Flexiones',
        description: 'Series de flexiones de pecho',
        duration: '20 min',
        category: 'strength'
      },
      {
        title: 'Sentadillas',
        description: 'Rutina de piernas',
        duration: '25 min',
        category: 'strength'
      },
      {
        title: 'Plancha',
        description: 'Ejercicio de core',
        duration: '15 min',
        category: 'strength'
      },
      {
        title: 'Dominadas',
        description: 'Pull-ups en barra',
        duration: '20 min',
        category: 'strength'
      },
      // Flexibilidad
      {
        title: 'Yoga Suave',
        description: 'Posturas de relajación',
        duration: '30 min',
        category: 'flexibility'
      },
      {
        title: 'Pilates',
        description: 'Ejercicios de control corporal',
        duration: '25 min',
        category: 'flexibility'
      },
      {
        title: 'Estiramientos Dinámicos',
        description: 'Movilidad articular',
        duration: '10 min',
        category: 'flexibility'
      },
      {
        title: 'Tai Chi',
        description: 'Movimientos fluidos',
        duration: '20 min',
        category: 'flexibility'
      },
      // Deportes
      {
        title: 'Tenis',
        description: 'Partido de tenis',
        duration: '60 min',
        category: 'sports'
      },
      {
        title: 'Baloncesto',
        description: 'Práctica de básquet',
        duration: '45 min',
        category: 'sports'
      },
      {
        title: 'Voleibol',
        description: 'Juego de voleibol',
        duration: '50 min',
        category: 'sports'
      },
      {
        title: 'Caminata en Montaña',
        description: 'Senderismo',
        duration: '90 min',
        category: 'sports'
      }
    ];

    const shuffled = exercisePool.sort(() => 0.5 - Math.random());
    const selectedExercises = shuffled.slice(0, 4);
    
    this.dailyExercises = selectedExercises.map((exercise, index) => ({
      id: Date.now() + index,
      title: exercise.title,
      description: exercise.description,
      duration: exercise.duration,
      category: exercise.category,
      completed: false,
      fadeOut: false
    }));

    console.log('Nuevos ejercicios generados:', this.dailyExercises);
  }

  private loadUserData(): void {
    setTimeout(() => {
      this.todaySteps = Math.floor(Math.random() * 5000) + 5000;
    }, 1000);
  }

  private updateWeeklyStats(): void {
    const completedExercises = this.dailyExercises.filter(e => e.completed).length;
    
    const totalMinutes = this.dailyExercises
      .filter(e => e.completed)
      .reduce((total, exercise) => {
        const minutes = parseInt(exercise.duration.split(' ')[0]);
        return total + minutes;
      }, 0);

    this.weeklyStats.totalWorkouts = completedExercises * 2;
    this.weeklyStats.totalMinutes = totalMinutes * 7;
    this.weeklyStats.caloriesBurned = Math.round(totalMinutes * 35);
  }

  private saveExerciseProgress(): void {
    console.log('Guardando progreso de ejercicios...');
  }

  private navigateToCalculators(): void {
    this.router.navigate(['dashboard/reportes'])
  }

  private navigateToRoutines(): void {
    this.router.navigate(['dashboard/rutinas'])
  }

  private navigateToNutrition(): void {
   this.router.navigate(['dashboard/nutricion'])
  }

  generateRecentDays(): void {
    const days = [];
    for (let i = -3; i <= 3; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      days.push({
        date: date,
        dayName: date.toLocaleDateString('es', { weekday: 'short' }),
        isToday: i === 0
      });
    }
    this.recentDays = days;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}