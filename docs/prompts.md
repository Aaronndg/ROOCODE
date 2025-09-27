# Registro de Prompts (Guía para el Reto)

Ajusta los prompts según tu experiencia usando Roo Code. A continuación se listan ejemplos de prompts efectivos por fase.

## 1. Fase de Diseño y Planificación (Modo Architect)

### 1.1 Diseño de Esquemático y Rutas
Prompt:
> Diseña una API REST para la entidad `appointments` con Node.js + Express. Incluye rutas CRUD mínimas, el contrato de entrada/salida y un esquema de base de datos en Postgres. La API debe prevenir duplicados por combinación `date` (YYYY-MM-DD) y `time` (HH:MM). Devuelve un resumen estructurado y SQL.

Resultado clave (esperado):
- Rutas GET/POST/DELETE y contrato JSON.
- SQL con índice único en (date, time).

Justificación: Define el borde del sistema y el modelo desde el inicio.

### 1.2 Estrategia de Validación (anti-duplicados)
Prompt:
> Propón la lógica de validación para evitar crear citas duplicadas (misma fecha y hora) en el endpoint POST. Indica pseudocódigo y contempla fallos de concurrencia. Sugiere validación adicional con índice único.

Resultado clave: Pseudocódigo + recomendación de índice único.

Justificación: Captura la política de negocio y resiliencia a condiciones de carrera.

### 1.3 Plan de Desarrollo de Frontend
Prompt:
> Especifica un plan paso a paso para construir un formulario HTML/JS que cree una cita vía fetch a la API, liste citas, permita filtrar por fecha y eliminar. Incluye estructura mínima de HTML y flujo de eventos.

Resultado clave: Flujo y estructura de pantalla.

Justificación: Reduce ambigüedad del trabajo de UI.

## 2. Fase de Implementación y Solución de Problemas (Modo Code/Developer)

### 2.1 Generación del POST
Prompt:
> Genera el código de Express para POST `/api/appointments` que normalice `date` y `time`, valide formatos, consulte duplicados `date+time` y cree el registro. Devuelve JSON 201 o 409.

Resultado clave: Endpoint robusto con validaciones.

### 2.2 Refactorización de Datos
Prompt:
> Refactoriza el endpoint para garantizar que `date` se almacene en ISO `YYYY-MM-DD` y `time` en `HH:MM` 24h. Ajusta la consulta de duplicados a esos formatos.

Resultado clave: Estandarización de formatos.

### 2.3 Introducción y Corrección de Bug
Prompt:
> Introduje un error cambiando `>=` por `>` en la validación de hora. Revisa el endpoint POST y encuentra la condición incorrecta que permite crear duplicados o rechaza válidos. Propón el fix y agrega una prueba mínima.

Resultado clave: Diagnóstico y corrección.

---
Adjunta capturas de configuración del modelo usado en Roo Code y evidencia de ejecución del servidor (terminal).
