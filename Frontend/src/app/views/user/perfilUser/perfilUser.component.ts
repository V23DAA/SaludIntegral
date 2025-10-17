import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../services/user.service';
import { User, physicalData } from '../../../interfaces/user-interface';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { PhysicalDataService } from '../../../services/physicalData.service';
import Swal from 'sweetalert2';
import EditPhysicalDataUserComponent from "./editPhysicalDataUser/editPhysicalDataUser.component";
import EditarPerfilComponent from "./editUser/editUser.component";

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, EditPhysicalDataUserComponent, EditarPerfilComponent],
  templateUrl: './perfilUser.component.html',
  styleUrl: './perfilUser.component.css',
})
export default class ProfileComponent implements OnInit {


  currentUser: User | null = null;
  physicalDataUser: physicalData | null = null;
  loading = true;
  error = false;
  errorMessage = '';
  usuarioId: string | null = null;

  mostrarModalPerfil = false;
  mostrarModalDatosFisicos = false;

  constructor(
    private userService: UserService,
    private router: Router,
    private physicalData: PhysicalDataService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
  }

  abrirModalPerfil() {
    this.mostrarModalPerfil = true;
  }

  cerrarModalPerfil() {
    this.mostrarModalPerfil = false;
  }

  abrirModalDatosFisicos() {
    this.mostrarModalDatosFisicos = true;
  }

  cerrarModalDatosFisicos() {
    this.mostrarModalDatosFisicos = false;
  }

  onPerfilActualizado(datosActualizados: any) {
    console.log('Perfil actualizado:', datosActualizados);
    this.loadUserInfo();
    this.cerrarModalPerfil(); 
  }

  onDatosFisicosActualizados(datosActualizados: any) {
    console.log('Datos físicos actualizados:', datosActualizados);
    this.loadUserInfo();
    this.cerrarModalDatosFisicos(); 
  }

  loadUserInfo(): void {
    this.loading = true;
    this.error = false;

    // Cargar información del usuario
    this.userService.getUserInfo().subscribe({
      next: (user) => {
        this.currentUser = user;
        this.usuarioId = user._id || null;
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

    // Cargar datos físicos del usuario
    this.physicalData.getPhysicalData().subscribe({
      next: (physicalDataUser) => {
        this.physicalDataUser = physicalDataUser;
        this.loading = false;
      },
      error: (err) => {
        // Si no hay datos físicos, no mostramos error completo
        console.warn('No se encontraron datos físicos:', err);
        this.loading = false;
      },
    });
  }

  async handleDeleteUser() {
    try {
      const result = await Swal.fire({
        title: '¿Estás seguro?',
        html: '<p style="color: #666;">Esta acción es permanente y no se puede deshacer.</p><p style="color: #666;">Se eliminarán todos tus datos.</p>',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminar cuenta',
        cancelButtonText: 'Cancelar',
        background: '#fff',
        backdrop: `
          rgba(0,0,0,0.4)
        `,
        customClass: {
          popup: 'swal-custom',
          confirmButton: 'swal-btn-confirm',
          cancelButton: 'swal-btn-cancel',
        },
      });

      if (result.isConfirmed) {
        // Mostrar loading mientras se elimina
        Swal.fire({
          title: 'Eliminando cuenta...',
          html: 'Por favor espera un momento',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });

        const deleteResult = await this.userService.deleteUser();

        await Swal.fire({
          title: '¡Eliminado!',
          text: 'Tu cuenta ha sido eliminada exitosamente.',
          icon: 'success',
          confirmButtonColor: '#00857c',
          timer: 2000,
          timerProgressBar: true,
          customClass: {
            popup: 'swal-custom',
          },
        });

        // Cerrar sesión y redirigir
        await this.authService.logoutUser();
        await this.router.navigateByUrl('/');
        window.location.reload();
      }
    } catch (error: unknown) {
      let errorMsg = 'Ocurrió un error desconocido';

      if (error instanceof Error) {
        errorMsg = error.message;
      } else if (typeof error === 'object' && error !== null) {
        errorMsg = (error as any).message || errorMsg;
      }

      await Swal.fire({
        title: 'Error',
        text: errorMsg,
        icon: 'error',
        confirmButtonColor: '#dc3545',
        customClass: {
          popup: 'swal-custom',
        },
      });
    }
  }
}