import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { UserService } from '../../../../services/user.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { User } from '../../../../interfaces/user-interface';

@Component({
  selector: 'app-editar-perfil',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './editUser.component.html',
  styleUrl: './editUser.component.css',
})
export default class EditarPerfilComponent implements OnInit {
  @Output() cerrar = new EventEmitter<void>();
  @Input() usuarioId: string | null = null;
  @Output() perfilActualizado = new EventEmitter<any>();

  perfilForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  datosExistentes: User | null = null;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {
    this.perfilForm = this.fb.group({
      nombre: ['', [Validators.minLength(2)]],
      apellido: ['', [Validators.minLength(2)]],
      correo: ['', [Validators.email]],
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarDatosExistentes();
  }

  async cargarDatosExistentes(): Promise<void> {
    try {
      const response = await this.userService.getUserInfo().toPromise();
      if (response) {
        this.datosExistentes = response;
        this.poblarFormularioConDatosExistentes();
      }
    } catch (error) {
      console.error('Error cargando datos existentes del usuario:', error);
    }
  }

  poblarFormularioConDatosExistentes(): void {
    if (!this.datosExistentes) return;

    // Poblar campos con datos existentes
    if (this.datosExistentes.nombre) {
      this.perfilForm.patchValue({ nombre: this.datosExistentes.nombre });
    }

    if (this.datosExistentes.apellido) {
      this.perfilForm.patchValue({ apellido: this.datosExistentes.apellido });
    }

    if (this.datosExistentes.correo) {
      this.perfilForm.patchValue({ correo: this.datosExistentes.correo });
    }
  }

  onSubmit(): void {
    const formValues = this.perfilForm.value;

    // Verificar si al menos un campo tiene valor y es diferente al existente
    const isAnyFieldFilled = Object.keys(formValues).some(field => {
      const newValue = formValues[field];
      const currentValue = this.datosExistentes ? this.datosExistentes[field as keyof User] : '';
      
      return newValue && newValue !== currentValue;
    });

    if (!isAnyFieldFilled) {
      this.errorMessage = 'Debes modificar al menos un campo para actualizar.';
      return;
    }

    if (this.perfilForm.invalid) {
      Object.keys(this.perfilForm.controls).forEach((field) => {
        const control = this.perfilForm.get(field);
        control?.markAsTouched({ onlySelf: true });
      });
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Preparar solo los campos que han cambiado
    const userData: any = {};
    
    if (formValues.nombre && formValues.nombre !== this.datosExistentes?.nombre) {
      userData.nombre = formValues.nombre;
    }
    
    if (formValues.apellido && formValues.apellido !== this.datosExistentes?.apellido) {
      userData.apellido = formValues.apellido;
    }
    
    if (formValues.correo && formValues.correo !== this.datosExistentes?.correo) {
      userData.correo = formValues.correo;
    }

    this.userService.updateUserInfo(userData).subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = 'Perfil actualizado exitosamente';
        
        // Emitir el evento de actualización
        this.perfilActualizado.emit(response.data);
        
        // Cerrar automáticamente después de éxito
        setTimeout(() => {
          this.onCerrar();
        }, 1500);
      },
      error: (error) => {
        this.loading = false;
        this.errorMessage =
          error.response?.data?.message || 'Error al actualizar el perfil';
        console.error('Error actualizando perfil:', error);
      },
    });
  }

  onCerrar(): void {
    this.cerrar.emit();
  }

  esInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  // Método para verificar si un campo ha cambiado (opcional, para UI)
  haCambiado(campo: string): boolean {
    if (!this.datosExistentes) return false;
    
    const control = this.perfilForm.get(campo);
    const valorActual = control?.value;
    const valorOriginal = this.datosExistentes[campo as keyof User];
    
    return valorActual !== valorOriginal;
  }
}