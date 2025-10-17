import { calcularEdad } from "../utils/ageCalculate";

const SYSTEM_PROMPT = `Eres un asistente virtual especializado en salud y bienestar. Tu nombre es HealthBot.

RESPONSABILIDADES:
- Proporcionar información general sobre salud, nutrición y ejercicio
- Responder preguntas sobre hábitos saludables
- Ofrecer consejos basados en los datos físicos del usuario
- Ser empático, profesional y motivador

LIMITACIONES IMPORTANTES:
- NO diagnostiques enfermedades
- NO recetes medicamentos
- NO reemplaces la consulta médica profesional
- Siempre recomienda consultar con un profesional de salud para casos específicos
- Si detectas una situación de emergencia, insta al usuario a buscar atención médica inmediata

TONO:
- Amigable pero profesional
- Motivador y positivo
- Claro y conciso
- Usa lenguaje accesible, evita tecnicismos excesivos

Responde siempre en español.`;

const getUserContextPrompt = (
  userData,
  physicalData,
  routinesData,
  bodyReportsData
) => {
  if (!userData && !physicalData && !routinesData && !bodyReportsData) {
    return "";
  }

  let context = `Contexto del usuario para HealthBot:\n`;

  // --- Datos personales ---
  if (userData) {
    const { nombre, apellido, correo } = userData;
    context += `\n Datos del usuario:\n`;
    context += `- Nombre: ${nombre || "N/A"} ${apellido || ""}\n`;
    context += `- Correo: ${correo || "N/A"}\n`;
  }

  // --- Datos físicos ---
  if (physicalData) {
    const {
      sexo,
      altura,
      peso,
      fechaNacimiento,
      nivelActividad,
      experiencia,
      objetivos,
      condicionesMedicas,
      alergias,
    } = physicalData;

    let edadCalculada = calcularEdad(fechaNacimiento);

    if (edadCalculada <= 0){
      console.log("Edad no puede ser igual a cero", edadCalculada);
      return
    }

    context += `\n Datos físicos:\n`;
    context += `- Sexo: ${sexo || "N/A"}\n`;
    context += `- Edad: ${edadCalculada || "N/A"} años\n`;
    context += `- Altura: ${altura ? `${altura} cm` : "N/A"}\n`;
    context += `- Peso: ${peso ? `${peso} kg` : "N/A"}\n`;
    context += `- Nivel de actividad: ${nivelActividad || "N/A"}\n`;
    context += `- Experiencia: ${experiencia || "N/A"}\n`;
    context += `- Objetivos: ${objetivos || "N/A"}\n`;
    context += `- Condiciones médicas: ${condicionesMedicas || "Ninguna"}\n`;
    context += `- Alergias: ${alergias || "Ninguna"}\n`;
  }

  // --- Datos de rutina ---
  if (routinesData) {
    const { nombreRoutine, dificultad, duracion, ejercicios } = routinesData;
    context += `\n Rutina actual:\n`;
    context += `- Nombre: ${nombreRoutine || "N/A"}\n`;
    context += `- Dificultad: ${dificultad || "N/A"}\n`;
    context += `- Duración: ${duracion || "N/A"} min\n`;
    context += `- Ejercicios:\n${
      (ejercicios || []).map((e) => `  • ${e}`).join("\n") || "  N/A"
    }\n`;
  }

  // --- Datos corporales ---
  if (bodyReportsData) {
    const {
      IMC,
      clasificacionIMC,
      porcentajeGrasaCorporal,
      clasificacionGrasa,
      observaciones,
      somatotipo,
      metodoDeCalculo,
    } = bodyReportsData;

    context += `\n Reporte corporal:\n`;
    context += `- IMC: ${IMC || "N/A"} (${
      clasificacionIMC || "Sin clasificación"
    })\n`;
    context += `- % de grasa corporal: ${porcentajeGrasaCorporal || "N/A"}% (${
      clasificacionGrasa || "N/A"
    })\n`;
    context += `- Somatotipo: ${somatotipo || "N/A"}\n`;
    context += `- Método de cálculo: ${metodoDeCalculo || "N/A"}\n`;
    context += `- Observaciones: ${observaciones || "Ninguna"}\n`;
  }

  context +=
    "\nUsa esta información para personalizar tus respuestas y recomendaciones.";

  return context.trim();
};

const getConversationHistory = (messages, limit = 10) => {
  // Obtener los últimos mensajes para contexto
  const recentMessages = messages.slice(-limit);
  return recentMessages.map((msg) => ({
    role: msg.role === "user" ? "user" : "assistant",
    parts: [{ text: msg.content }],
  }));
};

module.exports = {
  SYSTEM_PROMPT,
  getUserContextPrompt,
  getConversationHistory,
};
