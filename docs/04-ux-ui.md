# Investigación UX/UI y diseño

## Productos revisados

| Producto | Patrón observado | Aplicación en MediCitas |
|---|---|---|
| Zocdoc | Búsqueda y reserva rápida con disponibilidad visible | Flujo corto de selección paciente–médico–fecha–hora |
| Doctolib | Agenda central, estados visuales y administración desde una vista | Agenda diaria, filtros y tarjetas de estado |
| Jane | Calendario organizado, codificación visual y énfasis en facilidad de recepción | Jerarquía clara, paneles suaves y acciones próximas al contexto |
| NexHealth | Automatización de front office y sincronización en tiempo real | Indicadores operativos y arquitectura preparada para recordatorios |

No se copió identidad visual, textos ni componentes propietarios. Se extrajeron patrones comunes del sector.

## Principios de experiencia

1. La agenda es la tarea principal y debe estar a un clic.
2. Una operación frecuente no debe exigir más campos de los necesarios.
3. Los estados combinan texto y color; el color nunca es la única señal.
4. Las acciones destructivas se separan de las primarias.
5. Los errores explican qué pasó y cómo corregirlo.
6. En móvil se conserva la tarea, no se intenta replicar una tabla de escritorio completa.

## Sistema visual

- Navegación azul marino para estabilidad institucional.
- Verde azulado como acción principal y señal de salud.
- Superficies blancas, bordes suaves y baja densidad visual.
- Tipografía de sistema para rendimiento y legibilidad.
- Radios de 10–18 px y espaciado base de 4/8 px.

## Accesibilidad objetivo

- WCAG 2.2 nivel AA como referencia.
- Etiquetas visibles para entradas.
- Controles operables con teclado.
- Foco visible.
- Tamaño táctil cercano a 44 px para acciones principales.
- Mensajes con `role=alert`.
- Encabezados y regiones semánticas.

## Flujo de crear cita

```mermaid
flowchart LR
  A[Abrir Agenda] --> B[Nueva cita]
  B --> C[Elegir paciente]
  C --> D[Elegir médico]
  D --> E[Fecha]
  E --> F[Mostrar solo horarios disponibles]
  F --> G[Motivo]
  G --> H[Confirmar]
  H --> I{Conflicto}
  I -- No --> J[Cita programada]
  I -- Sí --> K[Mensaje y nueva selección]
```

## Fuentes de inspiración

- Zocdoc: https://www.zocdoc.com/
- Doctolib: https://www.doctolib.fr/
- Jane: https://jane.app/features/online-booking
- NexHealth: https://www.nexhealth.com/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
