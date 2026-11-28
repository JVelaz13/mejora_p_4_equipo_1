import React, { useMemo, useState } from 'react';
import { Search, MapPin, Calendar, Users, ArrowRight, RotateCcw } from 'lucide-react';
import { CATEGORIAS_EVENTO } from '../data/mockData';
import {
  FILTROS_INICIALES,
  MODALIDADES,
  filtrarEventos,
  hayFiltrosActivos,
} from '../utils/eventiaLogic';

/**
 * UI-02: Cartelera Pública de Eventos (RF-011, RF-012, RFG-002, RNF-010 / COMP-05)
 * HU-02: filtro combinado (texto + categoría + modalidad + cupo) y estado vacío con "Limpiar filtros".
 * La lógica de filtrado vive en src/utils/eventiaLogic.js (funciones puras probadas con Vitest).
 */
export default function UI02_Cartelera({ eventos, inscripcionesUsuario, onVerDetalle }) {
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  const actualizarFiltro = (campo, valor) => setFiltros((prev) => ({ ...prev, [campo]: valor }));
  const limpiarFiltros = () => setFiltros(FILTROS_INICIALES);

  const eventosPublicados = useMemo(() => filtrarEventos(eventos, filtros), [eventos, filtros]);
  const totalPublicados = useMemo(() => eventos.filter((ev) => ev.estado === 'PUBLICADO').length, [eventos]);
  const filtrosActivos = hayFiltrosActivos(filtros);

  const formatFecha = (iso) => {
    const d = new Date(iso);
    return d.toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <section>
      <div style={{ marginBottom: '1.25rem' }}>
        <span className="badge badge-blue">UI-02 · COMP-05 (Cartelera Pública)</span>
        <h1 style={{ color: '#003B5C', marginTop: '0.35rem', fontSize: '1.65rem' }}>
          Cartelera de Eventos BUAP
        </h1>
        <p style={{ color: '#475569', fontSize: '0.94rem' }}>
          Explora eventos académicos autorizados e inscríbete en un máximo de 3 clics (RFG-002).
        </p>
      </div>

      {/* Barra de buscador y filtros */}
      <div className="card" style={{ marginBottom: '1.35rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', alignItems: 'end' }}>
          <div>
            <label className="form-label" htmlFor="buscador">Buscar evento, auditorio u organizador</label>
            <input
              id="buscador"
              type="text"
              className="input"
              placeholder="Ej. Arquitecturas, Einstein, Datos..."
              value={filtros.busqueda}
              onChange={(e) => actualizarFiltro('busqueda', e.target.value)}
            />
          </div>

          <div>
            <label className="form-label" htmlFor="filtro-cat">Categoría</label>
            <select
              id="filtro-cat"
              className="select"
              value={filtros.categoria}
              onChange={(e) => actualizarFiltro('categoria', e.target.value)}
            >
              <option value="Todas">Todas las categorías</option>
              {CATEGORIAS_EVENTO.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="filtro-mod">Modalidad</label>
            <select
              id="filtro-mod"
              className="select"
              value={filtros.modalidad}
              onChange={(e) => actualizarFiltro('modalidad', e.target.value)}
            >
              <option value="Todas">Todas las modalidades</option>
              {MODALIDADES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.55rem' }}>
            <input
              id="solo-disponibles"
              type="checkbox"
              checked={filtros.soloDisponibles}
              onChange={(e) => actualizarFiltro('soloDisponibles', e.target.checked)}
              style={{ width: 17, height: 17, accentColor: '#003B5C' }}
            />
            <label htmlFor="solo-disponibles" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
              Mostrar solo con cupo disponible
            </label>
          </div>
        </div>

        <p
          role="status"
          aria-live="polite"
          style={{ marginTop: '0.85rem', fontSize: '0.85rem', color: '#475569' }}
        >
          Mostrando {eventosPublicados.length} de {totalPublicados} eventos publicados
        </p>
      </div>

      {/* Listado de tarjetas / estado vacío */}
      {eventosPublicados.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }} role="status">
          <Search size={32} color="#64748B" style={{ marginBottom: '0.5rem' }} />
          <p style={{ color: '#475569' }}>
            {filtrosActivos
              ? 'No se encontraron eventos con los filtros seleccionados.'
              : 'Aún no hay eventos publicados en la cartelera.'}
          </p>
          {filtrosActivos && (
            <button
              type="button"
              className="btn btn-secondary"
              style={{ marginTop: '0.9rem' }}
              onClick={limpiarFiltros}
            >
              <RotateCcw size={16} /> Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="grid-cards">
          {eventosPublicados.map((ev) => {
            const lleno = ev.cupo_disponible <= 0;
            const yaInscrito = inscripcionesUsuario.includes(ev.id_evento);
            const ocupados = ev.cupo_maximo - ev.cupo_disponible;
            const porcentaje = Math.round((ocupados / ev.cupo_maximo) * 100);

            return (
              <article key={ev.id_evento} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                    <span className="badge badge-blue">{ev.categoria} · {ev.modalidad}</span>
                    {yaInscrito ? (
                      <span className="badge badge-green">Inscrito</span>
                    ) : lleno ? (
                      <span className="badge badge-red">Cupo lleno (RN-002)</span>
                    ) : (
                      <span className="badge badge-green">{ev.cupo_disponible} lugares libres</span>
                    )}
                  </div>

                  <h2 style={{ fontSize: '1.08rem', color: '#003B5C', marginBottom: '0.55rem' }}>
                    {ev.titulo}
                  </h2>

                  <p style={{ fontSize: '0.86rem', color: '#475569', marginBottom: '0.85rem' }}>
                    {ev.descripcion}
                  </p>

                  <div style={{ fontSize: '0.84rem', color: '#334155', display: 'grid', gap: '0.35rem', marginBottom: '0.85rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Calendar size={15} color="#003B5C" /> {formatFecha(ev.fecha_inicio)}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={15} color="#003B5C" /> {ev.espacio_nombre}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Users size={15} color="#003B5C" /> Ocupación: {ocupados} / {ev.cupo_maximo} ({porcentaje}%)
                    </span>
                  </div>

                  <div className="progress-track">
                    <div className={`progress-fill ${lleno ? 'full' : ''}`} style={{ width: `${porcentaje}%` }} />
                  </div>
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '0.9rem' }}
                  onClick={() => onVerDetalle(ev.id_evento)}
                >
                  {yaInscrito ? 'Ver inscripción / cancelar' : lleno ? 'Ver detalle (Sin cupo)' : 'Ver detalle e inscribirme'}
                  <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
