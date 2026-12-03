import { Award, CalendarClock, CheckCircle2, ChevronRight, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { formatPiso } from '../data/initialBathrooms';
import { construirRankingBanos } from '../data/initialReviews';
import {
  Bano,
  EstadisticasResenaBano,
  OrdenRanking,
} from '../types/bathroom';
import { ToiletPaperIcon } from './ToiletPaperIcon';

interface RankingViewProps {
  banos: Bano[];
  resenasPorBano: Record<string, EstadisticasResenaBano>;
  orden: OrdenRanking;
  cicloDiasRestantes: number;
  confirmacionMensaje: string | null;
  onCambiarOrden: (orden: OrdenRanking) => void;
  onAbrirModalConfort: (codigo?: string) => void;
  onVerDetalle: (codigo: string) => void;
}

const OPCIONES_ORDEN: Array<{ valor: OrdenRanking; etiqueta: string }> = [
  { valor: 'mejores', etiqueta: 'Mejores (Top)' },
  { valor: 'peores', etiqueta: 'Peores (Alerta)' },
  { valor: 'mas_votados', etiqueta: 'Más votados' },
];

export function RankingView({
  banos,
  resenasPorBano,
  orden,
  cicloDiasRestantes,
  confirmacionMensaje,
  onCambiarOrden,
  onAbrirModalConfort,
  onVerDetalle,
}: RankingViewProps) {
  const ranking = useMemo(
    () => construirRankingBanos(banos, resenasPorBano, orden),
    [banos, resenasPorBano, orden],
  );

  return (
    <div className="mt-4">
      {/* Indicador discreto del ciclo quincenal vigente (America/Santiago) */}
      <div className="mb-3 flex items-center justify-between gap-2 text-xs text-[#5C6360] dark:text-[#9CA3AF]">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <CalendarClock
            className="h-3.5 w-3.5 shrink-0 text-[#F36824] dark:text-[#FF7A38]"
            aria-hidden="true"
          />
          <span>
            Ciclo quincenal · se reinicia en{' '}
            <strong className="font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
              {cicloDiasRestantes} {cicloDiasRestantes === 1 ? 'día' : 'días'}
            </strong>
          </span>
        </span>
      </div>

      {/* Fila superior: 3 filtros alineados en una sola fila + botón principal debajo */}
      <div className="flex flex-col gap-3">
        <div
          role="group"
          aria-label="Ordenar ranking de baños"
          className="grid grid-cols-3 gap-1.5 w-full"
        >
          {OPCIONES_ORDEN.map((op) => {
            const activo = orden === op.valor;
            const esAlerta = op.valor === 'peores';
            return (
              <button
                key={op.valor}
                type="button"
                onClick={() => onCambiarOrden(op.valor)}
                aria-pressed={activo}
                className={`w-full flex items-center justify-center whitespace-nowrap text-[11px] sm:text-xs font-medium py-2 px-1.5 rounded-full transition-all cursor-pointer ${
                  activo
                    ? esAlerta
                      ? 'bg-[#FEE2E2] text-[#B91C1C] ring-2 ring-[#B91C1C]/30 dark:bg-[#F87171]/20 dark:text-[#F87171] dark:ring-[#F87171]/40'
                      : 'bg-[#FFFFFF] text-[#F36824] shadow-sm ring-2 ring-[#F36824]/30 dark:bg-[#2F3431] dark:text-[#FF7A38] dark:ring-[#FF7A38]/40'
                    : 'bg-[#FFFFFF]/80 text-[#5C6360] shadow-xs hover:text-[#1D2124] dark:border dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#9CA3AF] dark:hover:text-[#F4F6F5]'
                }`}
              >
                {op.etiqueta}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onAbrirModalConfort()}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#F36824] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#D95617] active:scale-[0.98] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] whitespace-nowrap cursor-pointer sm:w-auto sm:self-start"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Califica el trono</span>
        </button>
      </div>

      {/* Confirmación visual breve tras enviar evaluación */}
      {confirmacionMensaje && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2.5 rounded-2xl bg-[#DCFCE7] px-4 py-3 text-xs font-semibold text-[#15803D] shadow-xs dark:border dark:border-[#4ADE80]/30 dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{confirmacionMensaje}</span>
        </div>
      )}

      {/* Listado de Podio y Ranking */}
      {ranking.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-[#FFFFFF] p-6 text-center shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F]">
          <p className="text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]">
            Nuevo ciclo quincenal iniciado
          </p>
          <p className="mt-1 text-xs text-[#5C6360] dark:text-[#9CA3AF]">
            Aún no hay evaluaciones registradas en esta ronda. Toca «+ Califica el
            trono» para enviar la primera reseña.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {ranking.map((item, idx) => {
            const posicion = idx + 1;
            const esPodio = posicion <= 3;

            const estadoBarraClass =
              item.bano.estado === 'verde'
                ? 'bg-[#16A34A] dark:bg-[#4ADE80]'
                : item.bano.estado === 'amarillo'
                  ? 'bg-[#D97706] dark:bg-[#FBBF24]'
                  : 'bg-[#DC2626] dark:bg-[#F87171]';

            const estadoTexto =
              item.bano.estado === 'verde'
                ? item.bano.sinReportesHoy
                  ? 'Libre'
                  : 'Libre ahora'
                : item.bano.estado === 'amarillo'
                  ? 'Con alerta'
                  : 'Cerrado';

            const estadoTextoClass =
              item.bano.estado === 'verde'
                ? 'text-[#15803D] dark:text-[#4ADE80]'
                : item.bano.estado === 'amarillo'
                  ? 'text-[#B45309] dark:text-[#FBBF24]'
                  : 'text-[#B91C1C] dark:text-[#F87171]';

            const posColorClass = esPodio
              ? orden === 'peores'
                ? 'text-[#B91C1C] dark:text-[#F87171]'
                : 'text-[#F36824] dark:text-[#FF7A38]'
              : 'text-[#5C6360] dark:text-[#9CA3AF]';

            return (
              <li
                key={item.bano.codigo}
                className="rounded-2xl bg-[#FFFFFF] shadow-sm transition-shadow hover:shadow-md dark:border dark:border-[#2F3431] dark:bg-[#1E211F]"
              >
                <button
                  type="button"
                  onClick={() => onVerDetalle(item.bano.codigo)}
                  className="flex w-full items-stretch justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
                >
                  <div className="flex min-w-0 flex-1 items-stretch gap-3.5">
                    {/* Barra vertical de disponibilidad actual */}
                    <span
                      aria-hidden="true"
                      className={`w-2 shrink-0 self-stretch rounded-full ${estadoBarraClass}`}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 text-base font-extrabold tabular-nums shrink-0 ${posColorClass}`}
                          >
                            {esPodio && (
                              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                            )}
                            <span>#{posicion}</span>
                          </span>
                          <h2 className="text-[16px] font-bold leading-snug text-[#1D2124] dark:text-[#F4F6F5] truncate sm:text-[17px]">
                            {item.bano.etiquetaLista} · {formatPiso(item.bano.piso)} ·{' '}
                            {item.bano.categoria}
                          </h2>
                        </div>
                      </div>

                      {/* Calificación promedio + total de reseñas + estado en vivo */}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
                        <span className="inline-flex items-center gap-1 font-bold text-[#1D2124] dark:text-[#F4F6F5] tabular-nums">
                          <span>{item.promedio.toFixed(1)}</span>
                          <ToiletPaperIcon className="w-4 h-4 shrink-0 text-[#F36824] dark:text-[#FF7A38]" />
                        </span>
                        <span className="tabular-nums">
                          ({item.totalResenas}{' '}
                          {item.totalResenas === 1 ? 'reseña' : 'reseñas'})
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-medium ${estadoTextoClass}`}>
                          {estadoTexto}
                        </span>
                      </div>

                      {/* Etiquetas destacadas (Top Tags) */}
                      {item.topTags.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {item.topTags.map((t) => (
                            <span
                              key={t.tag}
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                t.positiva
                                  ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]'
                                  : 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#F87171]/15 dark:text-[#F87171]'
                              }`}
                            >
                              {t.tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <ChevronRight
                    className="h-5 w-5 shrink-0 self-center text-[#F36824] dark:text-[#FF7A38]"
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
