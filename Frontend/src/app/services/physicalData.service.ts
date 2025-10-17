import { Injectable } from '@angular/core';
import axios from 'axios';
import { from, Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { physicalData, User } from '../interfaces/user-interface';

@Injectable({
  providedIn: 'root',
})
export class PhysicalDataService {
  private readonly API_URL = 'http://localhost:5000/physicalData';

  constructor() {}

  async registerPhysicalData(data: {
    sexo: string;
    altura: number;
    peso: number;
    fechaNacimiento: Date;
    nivelActividad: string;
    experiencia: string;
    objetivos: string[];
    condicionesMedicas: string[];
    alergias: string[];
  }): Promise<any> {
    try {
      console.log('Enviando datos al backend:', data); // Para debug

      const response = await axios.post(`${this.API_URL}/register`, data, {
        withCredentials: true,
      });
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error del servidor:', error.response?.data);
        throw error.response?.data || error.message;
      } else {
        throw 'Ocurrió un error desconocido';
      }
    }
  }

  async newMedicalCondition(nuevaCondicion: string): Promise<any> {
    try {
      console.log('Enviando nueva condición:', nuevaCondicion);

      const response = await axios.post(
        `${this.API_URL}/newMedicalCondition`,
        { nuevaCondicion }, 
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Error del servidor:', error.response?.data);
        throw error.response?.data || error.message;
      } else {
        throw 'Ocurrió un error desconocido';
      }
    }
  }

  getPhysicalData(): Observable<physicalData | null> {
    return from(
      axios.get(`${this.API_URL}/get`, {
        withCredentials: true,
      })
    ).pipe(
      map((response) => {
        if (response.data && response.data.success) {
          const rawData = response.data.data;
          const physicalData: physicalData = {
            sexo: rawData.sexo,
            edad: rawData.edad,
            altura: rawData.altura.$numberDecimal
              ? parseFloat(rawData.altura.$numberDecimal)
              : 0,
            peso: rawData.peso.$numberDecimal
              ? parseFloat(rawData.peso.$numberDecimal)
              : 0,
            fechaNacimiento: new Date(rawData.fechaNacimiento),
            nivelActividad: rawData.nivelActividad,
            experiencia: rawData.experiencia,
            objetivos: Array.isArray(rawData.objetivos)
              ? rawData.objetivos
              : [rawData.objetivos],
            condicionesMedicas: rawData.condicionesMedicas,
            alergias: rawData.alergias,
          };
          return physicalData;
        }
        return null;
      }),
      catchError((error) => {
        console.error('Error al obtener datos físicos:', error);
        return from([null]);
      })
    );
  }

  async updatePhysicalData(data: {
    altura: number;
    peso: number;
    nivelActividad: string;
    experiencia: string;
    objetivos: string[];
    condicionesMedicas: string[];
    alergias: string[];
  }): Promise<any> {
    try {
      const response = await axios.put(`${this.API_URL}/update`, data, {
        withCredentials: true,
      });
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        throw error.response?.data || error.message;
      } else {
        throw 'Ocurrió un error desconocido';
      }
    }
  }
}
