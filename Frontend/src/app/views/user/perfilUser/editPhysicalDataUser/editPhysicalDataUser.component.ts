import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { PhysicalDataService } from '../../../../services/physicalData.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-edit-physical-data-user',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './editPhysicalDataUser.component.html',
  styleUrl: './editPhysicalDataUser.component.css',
})
export default class EditPhysicalDataUserComponent implements OnInit {
  @Output() cerrar = new EventEmitter<void>();
  @Output() datosActualizados = new EventEmitter<any>();

  physicalForm: FormGroup;
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  mensajeCondicion: string = '';
  mensajeAlergia: string = '';
  datosExistentes: any = null;

  nivelesActividad = [
    'sedentario',
    'ligero',
    'moderado',
    'activo',
    'muy Activo',
  ];
  nivelesExperiencia = ['Principiante', 'Intermedio', 'Avanzado'];
  objetivosDisponibles = [
    'perder peso',
    'ganar masa muscular',
    'mejorar resistencia',
    'mantener salud general',
  ];

  constructor(
    private fb: FormBuilder,
    private physicaldataservice: PhysicalDataService,
    private router: Router
  ) {
    this.physicalForm = this.fb.group({
      altura: ['', [Validators.min(1.3), Validators.max(2.5)]],
      peso: ['', [Validators.min(30), Validators.max(300)]],
      nivelActividad: [''],
      experiencia: [''],
      objetivos: [[]],
      condicionesMedicas: [[]],
      alergias: [[]],
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarDatosExistentes();
  }

  async cargarDatosExistentes(): Promise<void> {
    try {
      const response = await this.physicaldataservice
        .getPhysicalData()
        .toPromise();
      if (response) {
        this.datosExistentes = response;
        this.poblarFormularioConDatosExistentes();
      }
    } catch (error) {
      console.error('Error cargando datos existentes:', error);
    }
  }

  poblarFormularioConDatosExistentes(): void {
    if (!this.datosExistentes) return;

    // Poblar campos individuales
    if (this.datosExistentes.altura) {
      this.physicalForm.patchValue({ altura: this.datosExistentes.altura });
    }

    if (this.datosExistentes.peso) {
      this.physicalForm.patchValue({ peso: this.datosExistentes.peso });
    }

    if (this.datosExistentes.nivelActividad) {
      this.physicalForm.patchValue({
        nivelActividad: this.datosExistentes.nivelActividad,
      });
    }

    if (this.datosExistentes.experiencia) {
      this.physicalForm.patchValue({
        experiencia: this.datosExistentes.experiencia,
      });
    }

    // Poblar arrays (condiciones médicas, alergias, objetivos)
    if (
      this.datosExistentes.condicionesMedicas &&
      Array.isArray(this.datosExistentes.condicionesMedicas)
    ) {
      this.physicalForm.patchValue({
        condicionesMedicas: [...this.datosExistentes.condicionesMedicas],
      });
    }

    if (
      this.datosExistentes.alergias &&
      Array.isArray(this.datosExistentes.alergias)
    ) {
      this.physicalForm.patchValue({
        alergias: [...this.datosExistentes.alergias],
      });
    }

    if (
      this.datosExistentes.objetivos &&
      Array.isArray(this.datosExistentes.objetivos)
    ) {
      this.physicalForm.patchValue({
        objetivos: [...this.datosExistentes.objetivos],
      });
    }
  }

  async onSubmit(): Promise<void> {
    const formValues = this.physicalForm.value;

    // Verificar si al menos un campo tiene valor
    const isAnyFieldFilled =
      (formValues.altura && formValues.altura > 0) ||
      (formValues.peso && formValues.peso > 0) ||
      formValues.nivelActividad ||
      formValues.experiencia ||
      (formValues.objetivos && formValues.objetivos.length > 0) ||
      (formValues.condicionesMedicas &&
        formValues.condicionesMedicas.length > 0) ||
      (formValues.alergias && formValues.alergias.length > 0);

    if (!isAnyFieldFilled) {
      this.errorMessage = 'Debes completar al menos un campo para actualizar.';
      return;
    }

    if (this.physicalForm.invalid) {
      Object.keys(this.physicalForm.controls).forEach((field) => {
        const control = this.physicalForm.get(field);
        control?.markAsTouched({ onlySelf: true });
      });
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Preparar datos para enviar (solo los que tienen valor)
    const physicalData: any = {};

    if (formValues.altura) physicalData.altura = formValues.altura;
    if (formValues.peso) physicalData.peso = formValues.peso;
    if (formValues.nivelActividad)
      physicalData.nivelActividad = formValues.nivelActividad;
    if (formValues.experiencia)
      physicalData.experiencia = formValues.experiencia;
    if (formValues.objetivos?.length)
      physicalData.objetivos = formValues.objetivos;
    if (formValues.condicionesMedicas?.length)
      physicalData.condicionesMedicas = formValues.condicionesMedicas;
    if (formValues.alergias?.length)
      physicalData.alergias = formValues.alergias;

    try {
      const response = await this.physicaldataservice.updatePhysicalData(
        physicalData
      );
      this.loading = false;
      this.successMessage = 'Datos físicos actualizados exitosamente';
      this.datosActualizados.emit(response.data);

      setTimeout(() => {
        this.onCerrar();
      }, 1500);
    } catch (error: any) {
      this.loading = false;
      this.errorMessage =
        error.message || 'Error al actualizar los datos físicos';
      console.error('Error:', error);
    }
  }

  onCerrar(): void {
    this.cerrar.emit();
  }

  esInvalido(campo: string): boolean {
    const control = this.physicalForm.get(campo);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  toggleObjetivo(objetivo: string): void {
    const objetivos = this.physicalForm.get('objetivos')?.value || [];
    const index = objetivos.indexOf(objetivo);

    if (index > -1) {
      objetivos.splice(index, 1);
    } else {
      objetivos.push(objetivo);
    }

    this.physicalForm.patchValue({ objetivos });
  }

  isObjetivoSelected(objetivo: string): boolean {
    const objetivos = this.physicalForm.get('objetivos')?.value || [];
    return objetivos.includes(objetivo);
  }

  agregarCondicionMedica(input: HTMLInputElement): void {
    const value = input.value.trim();

    if (value) {
      const condiciones =
        this.physicalForm.get('condicionesMedicas')?.value || [];
      if (!condiciones.includes(value)) {
        condiciones.push(value);
        this.physicalForm.patchValue({ condicionesMedicas: condiciones });
        this.mensajeCondicion = `"${value}" agregado correctamente`;

        setTimeout(() => {
          this.mensajeCondicion = '';
        }, 2000);
      }
      input.value = '';
    }
  }

  eliminarCondicion(index: number): void {
    const condiciones =
      this.physicalForm.get('condicionesMedicas')?.value || [];
    condiciones.splice(index, 1);
    this.physicalForm.patchValue({ condicionesMedicas: condiciones });
  }

  agregarAlergia(input: HTMLInputElement): void {
    const value = input.value.trim();

    if (value) {
      const alergias = this.physicalForm.get('alergias')?.value || [];
      if (!alergias.includes(value)) {
        alergias.push(value);
        this.physicalForm.patchValue({ alergias });
        this.mensajeAlergia = `"${value}" agregado correctamente`;

        setTimeout(() => {
          this.mensajeAlergia = '';
        }, 2000);
      }
      input.value = '';
    }
  }

  eliminarAlergia(index: number): void {
    const alergias = this.physicalForm.get('alergias')?.value || [];
    alergias.splice(index, 1);
    this.physicalForm.patchValue({ alergias });
  }
}
