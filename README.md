# Equipo01_EVENTIA_Practica3

Prototipo funcional del frontend de **EVENTIA** (Plataforma de Gestión de Eventos Universitarios — FCC BUAP), asignatura *Ingeniería de Software I* (Otoño 2026).

| Entrega | Versión | Contenido |
| :--- | :--- | :--- |
| Práctica 3 (línea base) | `v0.1.0` | Prototipo de 5 vistas (UI-01, UI-02, UI-03, UI-07, UI-08) con datos simulados. |
| **Práctica 4 · Sprint 1** | **`v0.2.0`** | HU-01 (cancelación de inscripción) y HU-02 (filtro combinado + estado vacío), lógica pura probada con Vitest. |

> **Aviso de alcance (Mitigación R-01):** este repositorio contiene únicamente un **prototipo funcional estático del frontend** con datos simulados en memoria (`src/data/mockData.js`). **No** incluye backend, API REST, PostgreSQL 16 ni soporte real para 500 usuarios concurrentes; esos módulos corresponden a los Incrementos 1c, 2 y 3.

## Integrantes — Equipo 01 (FCC BUAP)

| Integrante | Matrícula | Rol en la Práctica 4 |
| :--- | :--- | :--- |
| José Gael Leyva Alvarado | 202510481 | Product Owner / Trazabilidad |
| Jonathan Araiza Guzmán | 202501620 | Scrum Master / QA / Kanban |
| Edgardo Flores Gutiérrez | 202511900 | Dev Frontend líder |
| Ibrahim García Ibañez | 202508576 | Dev Lógica / Datos / TDD |
| Joseph Diego Luna Velazquez | 202510909 | Dev UI/UX y Regresión |

## Alcance del incremento (Práctica 4 · Sprint 1)

| Historia | Requisitos | Descripción | Archivos |
| :--- | :--- | :--- | :--- |
| **HU-01** | RF-014, RF-015, CU-05, RN-002, RN-009 | El participante inscrito puede pulsar **«Cancelar mi inscripción»** en UI-03; el cupo se libera de inmediato (+1) sin superar `cupo_maximo`. No se permite cancelar si el evento ya inició. Las inscripciones se guardan **por usuario**. | `src/utils/eventiaLogic.js`, `src/App.jsx`, `src/pages/UI03_DetalleInscripcion.jsx` |
| **HU-02** | RF-011, RNF-010 | Filtro combinado por texto, categoría, **modalidad** y cupo disponible en UI-02, con estado vacío y botón **«Limpiar filtros»**. | `src/utils/eventiaLogic.js`, `src/pages/UI02_Cartelera.jsx` |

Navegación: la inscripción sigue en ≤ 3 clics (Cartelera → Detalle → Confirmar) y la cancelación en 2 clics (Cartelera → Detalle → Cancelar). UI-01, UI-07 y UI-08 no cambian.

**Fuera de alcance / pendiente:** validación de choque de horarios del participante (la RN-009 del SRS), backend, autenticación real, notificación por correo al cancelar (Incremento 2).

## Ejecución local

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # compilación de producción
npm test         # pruebas unitarias (Vitest, "vitest run")
```

## Pruebas (TDD)

`src/utils/eventiaLogic.test.js` contiene los casos CP-01 a CP-11 sobre funciones puras: filtrado combinado y lista vacía, inscripción con descuento de cupo, bloqueo con cupo 0, duplicidad (RN-009), cancelación con +1 de cupo, frontera `cupo_maximo` y evento ya iniciado. El historial de commits refleja el ciclo **Red → Green → Refactor**. No hay pipeline de CI: las pruebas se ejecutan localmente.

## Estructura del proyecto

```text
Equipo01_EVENTIA_Practica3/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── docs/
│   └── diagrama_despliegue_eventia.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/theme.css
    ├── data/mockData.js
    ├── utils/
    │   ├── eventiaLogic.js          # lógica pura (HU-01, HU-02)
    │   └── eventiaLogic.test.js     # pruebas Vitest
    ├── components/Navbar.jsx
    └── pages/
        ├── UI01_Login.jsx
        ├── UI02_Cartelera.jsx
        ├── UI03_DetalleInscripcion.jsx
        ├── UI07_PropuestaEvento.jsx
        └── UI08_PanelCoordinacion.jsx
```

## Enlaces

- Repositorio: https://github.com/Edgardo2501/Equipo01_EVENTIA_Practica3
- Demo desplegada (línea base P3): https://equipo01-eventia-practica3.vercel.app/
- Tablero Kanban / Scrum: https://github.com/users/JVelaz13/projects/1/views/2
- Documento 4 (PDF): "Entregado en plataforma institucional Teams: Equipo01_EVENTIA_Practica4_v1.pdf").

## Uso de inteligencia artificial

La propuesta de código y pruebas del Sprint 1 se generó con apoyo de **Claude (Anthropic)**. Todo el código debe ser revisado, ejecutado (`npm test`, `npm run build`) y entendido por el equipo antes de integrarse. Prompts, correcciones manuales y verificaciones reales.

## Módulos pendientes

- Backend API REST bajo Monolito Modular en Capas (`ADR-01`) y PostgreSQL 16 (`ENT-01` a `ENT-08`, `ADR-02`).
- Incremento 2: pase de lista con privacidad (`UI-05`/`COMP-06`) y cola SMTP Outbox (`ADR-03`/`COMP-07`).
- Incremento 3: reportes de ocupación y bitácora inmutable particionada (`UI-06`/`COMP-08`/`RNF-008`).
