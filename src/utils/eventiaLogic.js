/**
 * Lógica pura de EVENTIA (sin React, sin efectos secundarios).
 * Cubre HU-01 (cancelación con liberación de cupo) y HU-02 (filtro combinado).
 *
 * Reglas aplicadas:
 *  - RN-002: 0 <= cupo_disponible <= cupo_maximo en todo momento.
 *  - RN-009 (interpretación de P4): un mismo usuario no puede inscribirse dos veces al mismo evento.
 *  - RF-014: solo se puede cancelar antes de la fecha de inicio.
 *
 * Todas las funciones devuelven datos nuevos; nunca mutan sus argumentos.
 */

/* ---------- Constantes ---------- */

export const MODALIDADES = ['Presencial', 'Híbrido', 'En línea'];

export const FILTROS_INICIALES = Object.freeze({
  busqueda: '',
  categoria: 'Todas',
  modalidad: 'Todas',
  soloDisponibles: false,
});

export const RESULTADO = Object.freeze({
  INSCRIPCION_CONFIRMADA: 'INSCRIPCION_CONFIRMADA',
  INSCRIPCION_CANCELADA: 'INSCRIPCION_CANCELADA',
  CUPO_AGOTADO: 'CUPO_AGOTADO',
  YA_INSCRITO: 'YA_INSCRITO',
  NO_INSCRITO: 'NO_INSCRITO',
  EVENTO_INICIADO: 'EVENTO_INICIADO',
  EVENTO_NO_ENCONTRADO: 'EVENTO_NO_ENCONTRADO',
  EVENTO_NO_PUBLICADO: 'EVENTO_NO_PUBLICADO',
  SIN_SESION: 'SIN_SESION',
});

export const MENSAJES_RESULTADO = Object.freeze({
  [RESULTADO.INSCRIPCION_CONFIRMADA]: 'Inscripción confirmada.',
  [RESULTADO.INSCRIPCION_CANCELADA]: 'Inscripción cancelada. Se liberó 1 lugar en el cupo del evento.',
  [RESULTADO.CUPO_AGOTADO]: 'Cupo agotado (RN-002): el último lugar ya fue ocupado.',
  [RESULTADO.YA_INSCRITO]: 'Ya estás inscrito en este evento (RN-009).',
  [RESULTADO.NO_INSCRITO]: 'No tienes una inscripción activa en este evento.',
  [RESULTADO.EVENTO_INICIADO]: 'No es posible cancelar: el evento ya inició (RF-014).',
  [RESULTADO.EVENTO_NO_ENCONTRADO]: 'El evento solicitado no existe.',
  [RESULTADO.EVENTO_NO_PUBLICADO]: 'El evento aún no está publicado en la cartelera (RN-003).',
  [RESULTADO.SIN_SESION]: 'Inicia sesión institucional para continuar.',
});

/* ---------- Helpers internos ---------- */

const normalizar = (texto = '') => texto.trim().toLowerCase();

const coincideTexto = (ev, q) =>
  !q ||
  ev.titulo.toLowerCase().includes(q) ||
  ev.espacio_nombre.toLowerCase().includes(q) ||
  ev.organizador.toLowerCase().includes(q);

const coincideOpcion = (valor, seleccion) => seleccion === 'Todas' || valor === seleccion;

const buscarEvento = (eventos, idEvento) => eventos.find((e) => e.id_evento === idEvento);

const resultadoFallido = (codigo, eventos, inscripciones) => ({ ok: false, codigo, eventos, inscripciones });

/** Ajusta el cupo de un evento garantizando RN-002 (0 <= cupo_disponible <= cupo_maximo). */
const actualizarCupo = (eventos, idEvento, delta) =>
  eventos.map((ev) =>
    ev.id_evento === idEvento
      ? { ...ev, cupo_disponible: Math.min(ev.cupo_maximo, Math.max(0, ev.cupo_disponible + delta)) }
      : ev
  );

/* ---------- HU-02: filtrado ---------- */

/** Devuelve solo eventos PUBLICADOS que cumplen TODOS los filtros activos. */
export function filtrarEventos(eventos, filtros = {}) {
  const { busqueda, categoria, modalidad, soloDisponibles } = { ...FILTROS_INICIALES, ...filtros };
  const q = normalizar(busqueda);

  return eventos.filter(
    (ev) =>
      ev.estado === 'PUBLICADO' &&
      coincideTexto(ev, q) &&
      coincideOpcion(ev.categoria, categoria) &&
      coincideOpcion(ev.modalidad, modalidad) &&
      (!soloDisponibles || ev.cupo_disponible > 0)
  );
}

/** true si hay al menos un filtro distinto del estado inicial (controla el botón "Limpiar filtros"). */
export function hayFiltrosActivos(filtros = {}) {
  const f = { ...FILTROS_INICIALES, ...filtros };
  return (
    normalizar(f.busqueda) !== '' ||
    f.categoria !== FILTROS_INICIALES.categoria ||
    f.modalidad !== FILTROS_INICIALES.modalidad ||
    f.soloDisponibles !== FILTROS_INICIALES.soloDisponibles
  );
}

/* ---------- Inscripción y HU-01: cancelación ---------- */

/**
 * @param {Array} eventos
 * @param {string} idEvento
 * @param {string[]} inscripciones IDs de eventos en los que ya está inscrito el usuario activo
 * @returns {{ok: boolean, codigo: string, eventos: Array, inscripciones: string[]}}
 */
export function inscribirEnEvento(eventos, idEvento, inscripciones) {
  const ev = buscarEvento(eventos, idEvento);
  if (!ev) return resultadoFallido(RESULTADO.EVENTO_NO_ENCONTRADO, eventos, inscripciones);
  if (ev.estado !== 'PUBLICADO') return resultadoFallido(RESULTADO.EVENTO_NO_PUBLICADO, eventos, inscripciones);
  if (inscripciones.includes(idEvento)) return resultadoFallido(RESULTADO.YA_INSCRITO, eventos, inscripciones);
  if (ev.cupo_disponible <= 0) return resultadoFallido(RESULTADO.CUPO_AGOTADO, eventos, inscripciones);

  return {
    ok: true,
    codigo: RESULTADO.INSCRIPCION_CONFIRMADA,
    eventos: actualizarCupo(eventos, idEvento, -1),
    inscripciones: [...inscripciones, idEvento],
  };
}

/**
 * @param {Date} [ahora] inyectable para pruebas deterministas
 */
export function cancelarInscripcion(eventos, idEvento, inscripciones, ahora = new Date()) {
  const ev = buscarEvento(eventos, idEvento);
  if (!ev) return resultadoFallido(RESULTADO.EVENTO_NO_ENCONTRADO, eventos, inscripciones);
  if (!inscripciones.includes(idEvento)) return resultadoFallido(RESULTADO.NO_INSCRITO, eventos, inscripciones);
  if (new Date(ev.fecha_inicio) <= ahora) return resultadoFallido(RESULTADO.EVENTO_INICIADO, eventos, inscripciones);

  return {
    ok: true,
    codigo: RESULTADO.INSCRIPCION_CANCELADA,
    eventos: actualizarCupo(eventos, idEvento, +1),
    inscripciones: inscripciones.filter((id) => id !== idEvento),
  };
}
