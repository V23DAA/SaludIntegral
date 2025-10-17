import { Component, Input, Output, EventEmitter } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { PhysicalDataService } from '../../../services/physicalData.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export default class ModalComponent {
  @Output() cerrar = new EventEmitter<void>();
  @Input() usuarioId: string | null = null;
  @Output() perfilActualizado = new EventEmitter<any>();

  perfilForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  objetivosSeleccionados: string[] = [];
  condicionesMedicasArray: string[] = [];
  alergiasArray: string[] = [];
  
  // Mensajes temporales para confirmación visual
  mensajeCondicion: string = '';
  mensajeAlergia: string = '';

  constructor(
    private fb: FormBuilder,
    private physicalData: PhysicalDataService,
    private router: Router
  ) {
    this.perfilForm = this.fb.group({
      sexo: ['', [Validators.required]],
      fechaNacimiento: ['', [Validators.required]],
      altura: [
        '',
        [Validators.required, Validators.min(0.6), Validators.max(2.5)],
      ],
      peso: [
        '',
        [Validators.required, Validators.min(30), Validators.max(300)],
      ],
      nivelActividad: ['', [Validators.required]],
      experiencia: ['', [Validators.required]],
      objetivos: ['', [Validators.required]],
      condicionesMedicas: [''],
      alergias: [''],
    });
  }

  // Método para agregar condiciones médicas al array
  agregarCondicionMedica(): void {
    const condicion = this.perfilForm.value.condicionesMedicas.trim();
    
    if (condicion !== '') {
      this.condicionesMedicasArray.push(condicion);
      this.perfilForm.patchValue({ condicionesMedicas: '' });
      
      // Mostrar confirmación visual
      this.mensajeCondicion = `"${condicion}" agregada`;
      setTimeout(() => {
        this.mensajeCondicion = '';
      }, 2000);
    } else {
      this.errorMessage = 'El campo no puede estar vacío';
      setTimeout(() => {
        this.errorMessage = '';
      }, 2000);
    }
  }

  // Método para agregar alergias al array
  agregarAlergia(): void {
    const alergia = this.perfilForm.value.alergias.trim();
    
    if (alergia !== '') {
      this.alergiasArray.push(alergia);
      this.perfilForm.patchValue({ alergias: '' });
      
      // Mostrar confirmación visual
      this.mensajeAlergia = `"${alergia}" agregada`;
      setTimeout(() => {
        this.mensajeAlergia = '';
      }, 2000);
    } else {
      this.errorMessage = 'El campo no puede estar vacío';
      setTimeout(() => {
        this.errorMessage = '';
      }, 2000);
    }
  }

  // Método para eliminar condición médica
  eliminarCondicion(index: number): void {
    this.condicionesMedicasArray.splice(index, 1);
  }

  // Método para eliminar alergia
  eliminarAlergia(index: number): void {
    this.alergiasArray.splice(index, 1);
  }

  // Método para manejar cambios en los checkboxes
  onObjetivoChange(event: any): void {
    const value = event.target.value;

    if (event.target.checked) {
      this.objetivosSeleccionados.push(value);
    } else {
      const index = this.objetivosSeleccionados.indexOf(value);
      if (index > -1) {
        this.objetivosSeleccionados.splice(index, 1);
      }
    }

    this.perfilForm.patchValue({
      objetivos: [...this.objetivosSeleccionados],
    });
  }

  async onSubmit(): Promise<void> {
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

    try {
      const formData = {
        sexo: this.perfilForm.value.sexo,
        altura: parseFloat(this.perfilForm.value.altura),
        peso: parseFloat(this.perfilForm.value.peso),
        fechaNacimiento: this.perfilForm.value.fechaNacimiento,
        nivelActividad: this.perfilForm.value.nivelActividad,
        experiencia: this.perfilForm.value.experiencia,
        objetivos: this.objetivosSeleccionados,
        condicionesMedicas: this.condicionesMedicasArray.length > 0 
          ? this.condicionesMedicasArray 
          : ['Ninguna'],
        alergias: this.alergiasArray.length > 0 
          ? this.alergiasArray 
          : ['Ninguna'],
      };

      console.log('Datos a enviar:', formData);

      const response = await this.physicalData.registerPhysicalData(formData);
      this.successMessage = 'Datos físicos guardados exitosamente';
      this.perfilActualizado.emit(response);

      setTimeout(() => {
        this.onCerrar();
      }, 2000);
    } catch (error: any) {
      console.error('Error completo:', error);
      this.errorMessage =
        error?.message || 'Error al guardar los datos físicos';
    } finally {
      this.loading = false;
    }
  }

  onCerrar(): void {
    this.cerrar.emit();
    this.router.navigate(['dashboard/SaludFisica']);
  }

  esInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}