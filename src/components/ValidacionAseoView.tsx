import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  formatHaceTiempo,
  formatPiso,
  getMotivoEstadoBano,
} from '../data/initialBathrooms';
import { Bano } from '../types/bathroom';

interface ValidacionAseoViewProps {
  banos: Bano[];
  codigoInicial?: string;
  now: number;
  onVolver: () => void;
  onConfirmarValidacion: (
    codigo: string,
    accion: 'ok' | 'mantencion',
    observacion: string,
  ) => { ok: boolean; mensaje: string };
  onVerDetalle: (codigo: string) => void;
}

export function ValidacionAseoView({
  banos,
  codigoInicial = '',
  now,
  onVolver,
  onConfirmarValidacion,
  onVerDetalle,
}: ValidacionAseoViewProps) {
  const [codigoInput, setCodigoInput] = useState(
    codigoInicial || 'Salas-A-2-Hom',
  );
  const [accion, setAccion] = useState<'ok' | 'mantencion'>('ok');
  const [observacion, setObservacion] = useState('');
  const [resultado, setResultado] = useState<{
    tipo: 'ok' | 'error';
    mensaje: string;
    codigoValidado?: string;
  } | null>(null);

  useEffect(() => {
    if (codigoInicial) {
      setCodigoInput(codigoInicial);
      setResultado(null);
    }
  }, [codigoInicial]);

  const codigoNormalizado = codigoInput.trim().toUpperCase();

  const banoEncontrado = useMemo(
    () => banos.find((b) => b.codigo.toUpperCase() === codigoNormalizado) ?? null,
    [banos, codigoNormalizado],
  );

  const banosPrioritarios = useMemo(() => {
    return banos
      .filter((b) => b.estado === 'rojo' || b.estado === 'amarillo')
      .sort((a, b) => {
        if (a.estado !== b.estado) {
          return a.estado === 'rojo' ? -1 : 1;
        }
        return b.ultimoReporteAt - a.ultimoReporteAt;
      });
  }, [banos]);

  const banosConObservacion = useMemo(
    () => banos.filter((b) => b.cerradoMantencion || b.observacionTecnica),
    [banos],
  );

  const handleMarcarLimpioRepuestoDirecto = (codigo: string) => {
    const res = onConfirmarValidacion(codigo, 'ok', '');
    setCodigoInput(codigo);
    setAccion('ok');
    setObservacion('');
    setResultado({
      tipo: res.ok ? 'ok' : 'error',
      mensaje: res.mensaje,
      codigoValidado: codigo,
    });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!banoEncontrado) {
      setResultado({
        tipo: 'error',
        mensaje:
          'Código de baño no encontrado. Ingresa un código válido o selecciónalo en el selector manual.',
      });
      return;
    }

    const res = onConfirmarValidacion(banoEncontrado.codigo, accion, observacion);
    setResultado({
      tipo: res.ok ? 'ok' : 'error',
      mensaje: res.mensaje,
      codigoValidado: banoEncontrado.codigo,
    });
    if (res.ok) {
      setObservacion('');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-12">
      <button
        type="button"
        onClick={onVolver}
        className="funnel-item funnel-delay-10 mb-5 hidden items-center gap-1 text-sm font-medium text-[#5C6360] hover:text-[#F36824] dark:text-[#9CA3AF] dark:hover:text-[#FF7A38] md:inline-flex cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Volver al tablero</span>
      </button>

      {/* Cola prioritaria: baños Con alerta o Cerrado con motivo, tiempo y resolución directa */}
      <section
        aria-label="Baños prioritarios por atender"
        className="funnel-item funnel-delay-8 mb-5 rounded-2xl bg-[#FFFFFF] p-5 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F] md:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[17px] font-bold text-[#1D2124] dark:text-[#F4F6F5]">
              Cola prioritaria de atención
            </h2>
            <p className="mt-0.5 text-xs text-[#5C6360] dark:text-[#9CA3AF]">
              Baños cerrados o con alerta ordenados por prioridad.
            </p>
          </div>
          <span className="rounded-full bg-[#F7F8F7] px-3 py-1 text-xs font-semibold text-[#1D2124] tabular-nums dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5]">
            {banosPrioritarios.length}{' '}
            {banosPrioritarios.length === 1 ? 'pendiente' : 'pendientes'}
          </span>
        </div>

        {banosPrioritarios.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#15803D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Todos los baños del campus están libres sin alertas activas.</span>
          </div>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {banosPrioritarios.map((b) => {
              const esRojo = b.estado === 'rojo';
              const motivo = getMotivoEstadoBano(b);
              return (
                <li
                  key={b.codigo}
                  className="flex flex-col gap-3 rounded-2xl border border-[#E2E5E3]/80 bg-[#F7F8F7] p-3.5 dark:border-[#2F3431] dark:bg-[#121413] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          esRojo
                            ? 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#F87171]/20 dark:text-[#F87171]'
                            : 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#FBBF24]/20 dark:text-[#FBBF24]'
                        }`}
                      >
                        {esRojo ? (
                          <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{esRojo ? 'Cerrado' : 'Con alerta'}</span>
                      </span>
                      <span className="font-code text-xs font-semibold text-[#F36824] dark:text-[#FF7A38]">
                        {b.codigo}
                      </span>
                      <span className="text-xs text-[#5C6360] dark:text-[#9CA3AF] tabular-nums">
                        · Reportado {formatHaceTiempo(b.ultimoReporteAt, now)}
                      </span>
                    </div>

                    <p className="mt-1 text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]">
                      {b.etiquetaLista} · {formatPiso(b.piso)} ({b.categoria})
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C6360] dark:text-[#9CA3AF]">
                      Motivo: <span className="font-medium text-[#1D2124] dark:text-[#F4F6F5]">{motivo}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMarcarLimpioRepuestoDirecto(b.codigo)}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#15803D] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#166534] dark:bg-[#4ADE80] dark:text-[#121413] dark:hover:bg-[#22C55E] whitespace-nowrap cursor-pointer"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Marcar como limpio / repuesto</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <form
        onSubmit={handleSubmit}
        className="funnel-item funnel-delay-7 rounded-2xl bg-[#FFFFFF] p-6 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F] md:p-8"
      >
        <div className="hidden md:block">
          <h2 className="text-2xl font-extrabold text-[#1D2124] dark:text-[#F4F6F5]">
            Validación Aseo
          </h2>
          <p className="mt-1 text-sm text-[#5C6360] dark:text-[#9CA3AF]">
            Acceso rápido para personal de aseo sin credenciales complejas.
          </p>
        </div>

        {/* Código de baño + selector manual de respaldo */}
        <div className="md:mt-5">
          <label
            htmlFor="codigo-bano-aseo"
            className="block text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]"
          >
            Código de baño
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              id="codigo-bano-aseo"
              type="text"
              value={codigoInput}
              onChange={(e) => {
                setCodigoInput(e.target.value);
                setResultado(null);
              }}
              placeholder="Ej. Salas-A-2-Hom"
              autoComplete="off"
              className="font-code h-12 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-4 text-sm font-semibold tracking-wide text-[#1D2124] placeholder:text-[#5C6360]/60 focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:placeholder:text-[#9CA3AF]/60 dark:focus:border-[#FF7A38] dark:focus:bg-[#121413] sm:text-base"
            />
            <select
              aria-label="Seleccionar baño manualmente"
              value={banoEncontrado ? banoEncontrado.codigo : ''}
              onChange={(e) => {
                if (e.target.value) {
                  setCodigoInput(e.target.value);
                  setResultado(null);
                }
              }}
              className="h-12 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-3 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38] dark:focus:bg-[#121413]"
            >
              <option value="">Seleccionar manualmente...</option>
              {banos.map((b) => (
                <option key={b.codigo} value={b.codigo}>
                  {b.codigo} — {b.etiquetaLista} · {formatPiso(b.piso)} (
                  {b.categoria})
                </option>
              ))}
            </select>
          </div>
          {banoEncontrado ? (
            <p className="mt-2 text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]">
              Recinto:{' '}
              <span className="font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
                {banoEncontrado.etiquetaLista} ·{' '}
                {formatPiso(banoEncontrado.piso)} · {banoEncontrado.categoria} ·{' '}
                {banoEncontrado.tipologia}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-xs font-medium text-[#B91C1C] dark:text-[#F87171]">
              Ingresa o selecciona un código de baño válido.
            </p>
          )}
        </div>

        {/* Botones de acción (exactos al wireframe 4) */}
        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={() => setAccion('ok')}
            aria-pressed={accion === 'ok'}
            className={`flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold transition-all cursor-pointer ${
              accion === 'ok'
                ? 'bg-[#15803D] text-white ring-4 ring-[#15803D]/20 dark:bg-[#4ADE80] dark:text-[#121413] dark:ring-[#4ADE80]/25'
                : 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0] dark:border dark:border-[#4ADE80]/35 dark:bg-[#4ADE80]/15 dark:text-[#4ADE80] dark:hover:bg-[#4ADE80]/25'
            }`}
          >
            Marcar como limpio / repuesto
          </button>

          <button
            type="button"
            onClick={() => setAccion('mantencion')}
            aria-pressed={accion === 'mantencion'}
            className={`flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold transition-all cursor-pointer ${
              accion === 'mantencion'
                ? 'bg-[#B91C1C] text-white ring-4 ring-[#B91C1C]/20 dark:bg-[#F87171] dark:text-[#121413] dark:ring-[#F87171]/25'
                : 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] dark:border dark:border-[#F87171]/35 dark:bg-[#F87171]/15 dark:text-[#F87171] dark:hover:bg-[#F87171]/25'
            }`}
          >
            Cerrado por mantención
          </button>
        </div>

        {/* Observaciones técnicas */}
        <div className="mt-5">
          <label
            htmlFor="observaciones-tecnicas"
            className="block text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]"
          >
            Observaciones técnicas (opcional)
          </label>
          <textarea
            id="observaciones-tecnicas"
            rows={4}
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
            placeholder="Ej. Filtración en lavamanos, puerta dañada o reposición completa realizada..."
            className="mt-2 w-full rounded-2xl border border-[#E2E5E3] bg-[#F7F8F7] p-4 text-sm text-[#1D2124] placeholder:text-[#5C6360]/60 focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:placeholder:text-[#9CA3AF]/60 dark:focus:border-[#FF7A38] dark:focus:bg-[#121413]"
          />
        </div>

        {resultado && (
          <div
            role="status"
            className={`mt-5 rounded-2xl border p-4 text-sm ${
              resultado.tipo === 'ok'
                ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#14532D] dark:border-[#4ADE80]/35 dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]'
                : 'border-[#FECACA] bg-[#FEE2E2] text-[#7F1D1D] dark:border-[#F87171]/35 dark:bg-[#F87171]/15 dark:text-[#F87171]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {resultado.tipo === 'ok' ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A] dark:text-[#4ADE80]"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626] dark:text-[#F87171]"
                  aria-hidden="true"
                />
              )}
              <div className="flex-1">
                <p className="font-medium dark:text-[#F4F6F5]">{resultado.mensaje}</p>
                {resultado.tipo === 'ok' && resultado.codigoValidado && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onVolver}
                      className="min-h-[40px] rounded-xl bg-[#F36824] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] cursor-pointer"
                    >
                      Volver al tablero
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerDetalle(resultado.codigoValidado!)}
                      className="min-h-[40px] rounded-xl border border-[#E2E5E3] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#1D2124] hover:border-[#F36824] hover:text-[#F36824] dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] cursor-pointer"
                    >
                      Ver detalle {resultado.codigoValidado}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Confirmar validación (escritorio) */}
        <div className="mt-6 hidden md:block">
          <button
            type="submit"
            className="flex h-12 w-full items-center justify-center rounded-full bg-[#F36824] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] cursor-pointer"
          >
            Confirmar validación
          </button>
        </div>
      </form>

      {/* Registro interno de alertas / observaciones para Dirección de Operaciones */}
      {banosConObservacion.length > 0 && (
        <section className="funnel-item funnel-delay-3 mt-6 rounded-2xl bg-[#FFFFFF] p-5 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F]">
          <h3 className="text-[17px] font-bold text-[#1D2124] dark:text-[#F4F6F5]">
            Alertas y observaciones técnicas registradas
          </h3>
          <ul className="mt-3 divide-y divide-[#E2E5E3]/70 dark:divide-[#2F3431]">
            {banosConObservacion.map((b) => (
              <li
                key={b.codigo}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
                    <span className="font-code text-[#F36824] dark:text-[#FF7A38] break-all">
                      {b.codigo}
                    </span>{' '}
                    · {b.etiquetaLista} ({formatPiso(b.piso)})
                    {b.cerradoMantencion ? ' — Cerrado por mantención' : ''}
                  </p>
                  {b.observacionTecnica && (
                    <p className="mt-0.5 text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
                      {b.observacionTecnica}
                    </p>
                  )}
                </div>
                <span className="text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF] tabular-nums shrink-0">
                  {formatHaceTiempo(b.ultimoReporteAt, now)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Confirmar validación fijo en móvil */}
      <div className="funnel-item funnel-delay-0 fixed bottom-0 left-0 right-0 z-20 border-t border-[#E2E5E3]/70 bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur-md dark:border-[#2F3431] dark:bg-[#1E211F]/95 md:hidden">
        <button
          type="button"
          onClick={() => handleSubmit()}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[#F36824] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] active:scale-[0.98]"
        >
          Confirmar validación
        </button>
      </div>
    </div>
  );
}
