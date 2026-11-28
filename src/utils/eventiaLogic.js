// FASE GREEN — src/utils/eventiaLogic.js (implementación mínima, sin refactorizar).

export function filtrarEventos(eventos, filtros) {
  const q = (filtros.busqueda || '').trim().toLowerCase();
  return eventos.filter((ev) => {
    if (ev.estado !== 'PUBLICADO') return false;
    if (
      q &&
      !(
        ev.titulo.toLowerCase().includes(q) ||
        ev.espacio_nombre.toLowerCase().includes(q) ||
        ev.organizador.toLowerCase().includes(q)
      )
    ) return false;
    if (filtros.categoria !== 'Todas' && ev.categoria !== filtros.categoria) return false;
    if (filtros.modalidad !== 'Todas' && ev.modalidad !== filtros.modalidad) return false;
    if (filtros.soloDisponibles && ev.cupo_disponible <= 0) return false;
    return true;
  });
}

export function hayFiltrosActivos(filtros) {
  return (
    filtros.busqueda.trim() !== '' ||
    filtros.categoria !== 'Todas' ||
    filtros.modalidad !== 'Todas' ||
    filtros.soloDisponibles
  );
}

export function inscribirEnEvento(eventos, idEvento, inscripciones) {
  const ev = eventos.find((e) => e.id_evento === idEvento);
  if (!ev) return { ok: false, codigo: 'EVENTO_NO_ENCONTRADO', eventos, inscripciones };
  if (ev.estado !== 'PUBLICADO') return { ok: false, codigo: 'EVENTO_NO_PUBLICADO', eventos, inscripciones };
  if (inscripciones.includes(idEvento)) return { ok: false, codigo: 'YA_INSCRITO', eventos, inscripciones };
  if (ev.cupo_disponible <= 0) return { ok: false, codigo: 'CUPO_AGOTADO', eventos, inscripciones };
  return {
    ok: true,
    codigo: 'INSCRIPCION_CONFIRMADA',
    eventos: eventos.map((e) =>
      e.id_evento === idEvento ? { ...e, cupo_disponible: e.cupo_disponible - 1 } : e
    ),
    inscripciones: [...inscripciones, idEvento],
  };
}

export function cancelarInscripcion(eventos, idEvento, inscripciones, ahora = new Date()) {
  const ev = eventos.find((e) => e.id_evento === idEvento);
  if (!ev) return { ok: false, codigo: 'EVENTO_NO_ENCONTRADO', eventos, inscripciones };
  if (!inscripciones.includes(idEvento)) return { ok: false, codigo: 'NO_INSCRITO', eventos, inscripciones };
  if (new Date(ev.fecha_inicio) <= ahora) return { ok: false, codigo: 'EVENTO_INICIADO', eventos, inscripciones };
  return {
    ok: true,
    codigo: 'INSCRIPCION_CANCELADA',
    eventos: eventos.map((e) =>
      e.id_evento === idEvento
        ? { ...e, cupo_disponible: Math.min(e.cupo_maximo, e.cupo_disponible + 1) }
        : e
    ),
    inscripciones: inscripciones.filter((id) => id !== idEvento),
  };
}
