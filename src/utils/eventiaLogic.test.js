import { describe, it, expect } from 'vitest';
import {
  filtrarEventos,
  hayFiltrosActivos,
  inscribirEnEvento,
  cancelarInscripcion,
} from './eventiaLogic.js';

/* ---------- Fixtures (datos ficticios, sin datos personales) ---------- */
const evento = (o = {}) => ({
  id_evento: 'EVT-X',
  titulo: 'Evento',
  categoria: 'Seminario',
  modalidad: 'Presencial',
  espacio_nombre: 'Sala',
  organizador: 'Org',
  estado: 'PUBLICADO',
  cupo_maximo: 10,
  cupo_disponible: 5,
  fecha_inicio: '2026-12-10T10:00',
  ...o,
});

const EVENTOS = [
  evento({ id_evento: 'EVT-1', titulo: 'Taller de Arquitecturas Limpias', categoria: 'Taller Técnico', modalidad: 'Presencial', cupo_maximo: 40, cupo_disponible: 3 }),
  evento({ id_evento: 'EVT-2', titulo: 'Seminario de Datos', categoria: 'Seminario', modalidad: 'Híbrido', cupo_maximo: 35, cupo_disponible: 1 }),
  evento({ id_evento: 'EVT-3', titulo: 'Conferencia de Seguridad Web', categoria: 'Conferencia', modalidad: 'Presencial', cupo_maximo: 60, cupo_disponible: 0 }),
  evento({ id_evento: 'EVT-4', titulo: 'Hackathon Campus', categoria: 'Hackathon', modalidad: 'Presencial', cupo_maximo: 120, cupo_disponible: 28 }),
  evento({ id_evento: 'EVT-5', titulo: 'Foro Pendiente', modalidad: 'Híbrido', estado: 'PENDIENTE' }),
];

const AHORA = new Date('2026-12-01T09:00:00');
const filtros = (o = {}) => ({ busqueda: '', categoria: 'Todas', modalidad: 'Todas', soloDisponibles: false, ...o });
const ids = (lista) => lista.map((e) => e.id_evento);
const cupoDe = (lista, id) => lista.find((e) => e.id_evento === id).cupo_disponible;

/* ---------- HU-02: filtrado (RF-011) ---------- */
describe('HU-02 · filtrarEventos', () => {
  it('CP-01: combina modalidad + cupo disponible y excluye eventos no publicados', () => {
    expect(ids(filtrarEventos(EVENTOS, filtros({ modalidad: 'Presencial', soloDisponibles: true })))).toEqual(['EVT-1', 'EVT-4']);
    expect(ids(filtrarEventos(EVENTOS, filtros({ modalidad: 'Híbrido' })))).toEqual(['EVT-2']);
  });

  it('CP-01b: combina texto + categoría + modalidad', () => {
    expect(ids(filtrarEventos(EVENTOS, filtros({ busqueda: 'datos', categoria: 'Seminario', modalidad: 'Híbrido' })))).toEqual(['EVT-2']);
  });

  it('CP-02: devuelve lista vacía cuando ninguna combinación coincide', () => {
    expect(filtrarEventos(EVENTOS, filtros({ busqueda: 'zzz-inexistente' }))).toEqual([]);
    expect(filtrarEventos(EVENTOS, filtros({ categoria: 'Hackathon', modalidad: 'Híbrido' }))).toEqual([]);
  });

  it('CP-02b: hayFiltrosActivos distingue reinicio de filtros vigentes', () => {
    expect(hayFiltrosActivos(filtros())).toBe(false);
    expect(hayFiltrosActivos(filtros({ busqueda: '   ' }))).toBe(false);
    expect(hayFiltrosActivos(filtros({ modalidad: 'Híbrido' }))).toBe(true);
    expect(hayFiltrosActivos(filtros({ soloDisponibles: true }))).toBe(true);
  });
});

/* ---------- Inscripción (regresión RF-011/RF-012, RN-002, RN-009) ---------- */
describe('inscribirEnEvento', () => {
  it('CP-03: inscripción exitosa descuenta 1 cupo sin mutar el arreglo original', () => {
    const r = inscribirEnEvento(EVENTOS, 'EVT-1', []);
    expect(r.ok).toBe(true);
    expect(cupoDe(r.eventos, 'EVT-1')).toBe(2);
    expect(r.inscripciones).toEqual(['EVT-1']);
    expect(cupoDe(EVENTOS, 'EVT-1')).toBe(3);
  });

  it('CP-04 (negativo): bloquea cuando cupo_disponible === 0 (RN-002)', () => {
    const r = inscribirEnEvento(EVENTOS, 'EVT-3', []);
    expect(r.ok).toBe(false);
    expect(r.codigo).toBe('CUPO_AGOTADO');
    expect(r.eventos).toBe(EVENTOS);
    expect(r.inscripciones).toEqual([]);
  });

  it('CP-05: impide inscripción duplicada del mismo usuario (RN-009)', () => {
    const r = inscribirEnEvento(EVENTOS, 'EVT-1', ['EVT-1']);
    expect(r.ok).toBe(false);
    expect(r.codigo).toBe('YA_INSCRITO');
    expect(cupoDe(r.eventos, 'EVT-1')).toBe(3);
  });

  it('CP-06 (frontera): el último lugar lo toma el primero y el segundo es bloqueado', () => {
    const primero = inscribirEnEvento(EVENTOS, 'EVT-2', []);
    expect(primero.ok).toBe(true);
    expect(cupoDe(primero.eventos, 'EVT-2')).toBe(0);
    const segundo = inscribirEnEvento(primero.eventos, 'EVT-2', []);
    expect(segundo.ok).toBe(false);
    expect(segundo.codigo).toBe('CUPO_AGOTADO');
  });

  it('CP-06b: rechaza eventos inexistentes o no publicados', () => {
    expect(inscribirEnEvento(EVENTOS, 'EVT-999', []).codigo).toBe('EVENTO_NO_ENCONTRADO');
    expect(inscribirEnEvento(EVENTOS, 'EVT-5', []).codigo).toBe('EVENTO_NO_PUBLICADO');
  });
});

/* ---------- HU-01: cancelación (RF-014, RF-015, CU-05) ---------- */
describe('HU-01 · cancelarInscripcion', () => {
  it('CP-07: cancelar libera +1 cupo y retira el evento de las inscripciones', () => {
    const r = cancelarInscripcion(EVENTOS, 'EVT-1', ['EVT-1'], AHORA);
    expect(r.ok).toBe(true);
    expect(cupoDe(r.eventos, 'EVT-1')).toBe(4);
    expect(r.inscripciones).toEqual([]);
  });

  it('CP-08 (frontera): nunca excede cupo_maximo (RN-002)', () => {
    const lleno = [evento({ id_evento: 'EVT-9', cupo_maximo: 10, cupo_disponible: 10 })];
    const r = cancelarInscripcion(lleno, 'EVT-9', ['EVT-9'], AHORA);
    expect(r.ok).toBe(true);
    expect(cupoDe(r.eventos, 'EVT-9')).toBe(10);
    expect(r.inscripciones).toEqual([]);
  });

  it('CP-09 (negativo): no cancela si el usuario no está inscrito', () => {
    const r = cancelarInscripcion(EVENTOS, 'EVT-1', [], AHORA);
    expect(r.ok).toBe(false);
    expect(r.codigo).toBe('NO_INSCRITO');
    expect(r.eventos).toBe(EVENTOS);
  });

  it('CP-10 (negativo): no cancela si el evento ya inició (RF-014)', () => {
    const iniciado = [evento({ id_evento: 'EVT-8', fecha_inicio: '2026-11-30T10:00', cupo_disponible: 4 })];
    const r = cancelarInscripcion(iniciado, 'EVT-8', ['EVT-8'], AHORA);
    expect(r.ok).toBe(false);
    expect(r.codigo).toBe('EVENTO_INICIADO');
    expect(cupoDe(r.eventos, 'EVT-8')).toBe(4);
    expect(r.inscripciones).toEqual(['EVT-8']);
  });

  it('CP-11 (regresión): inscribir y cancelar regresa al cupo original', () => {
    const ins = inscribirEnEvento(EVENTOS, 'EVT-4', []);
    const can = cancelarInscripcion(ins.eventos, 'EVT-4', ins.inscripciones, AHORA);
    expect(cupoDe(can.eventos, 'EVT-4')).toBe(28);
    expect(can.inscripciones).toEqual([]);
  });
});
