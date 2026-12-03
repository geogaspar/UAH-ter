import {
  ArrowRight,
  Check,
  ChevronLeft,
  Copy,
  Lock,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buscarAlternativaCercana,
  formatHaceTiempo,
  formatPiso,
} from '../data/initialBathrooms';
import { Bano, EstadoInsumo } from '../types/bathroom';
import { getHoraMinutoChile } from '../utils/chileTime';
import { SemaforoBadge } from './SemaforoBadge';

interface DetalleViewProps {
  bano: Bano;
  banos: Bano[];
  now: number;
  onVolver: () => void;
  onVerDetalle: (codigo: string) => void;
  onReportar: (codigo: string) => void;
  onValidarAseo: (codigo: string) => void;
}

function textoInsumo(
  tipo: 'papel' | 'jabon' | 'limpieza',
  estado: EstadoInsumo,
): { texto: string; tono: string } {
  if (estado === 'sin_registro') {
    return {
      texto: 'Sin registro',
      tono: 'text-[#5C6360] dark:text-[#9CA3AF]',
    };
  }
  if (estado === 'ok') {
    return {
      texto: tipo === 'limpieza' ? 'Limpio' : 'Disponible',
      tono: 'text-[#15803D] dark:text-[#4ADE80]',
    };
  }
  if (estado === 'falta') {
    return {
      texto: tipo === 'limpieza' ? 'Sucio' : 'Sin stock',
      tono: 'text-[#B45309] dark:text-[#FBBF24]',
    };
  }
  return {
    texto: tipo === 'limpieza' ? 'Requiere aseo' : 'No disponible',
    tono: 'text-[#B91C1C] dark:text-[#F87171]',
  };
}

function IconoPapel() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-9 w-9 text-[#1D2124] dark:text-[#F4F6F5]"
      aria-hidden="true"
    >
      <ellipse cx="14" cy="7" rx="5" ry="3" />
      <ellipse cx="14" cy="7" rx="1.5" ry="0.9" />
      <path d="M9 7v10c0 1.66 2.24 3 5 3s5-1.34 5-3V7" />
      <path d="M9 12H5a1 1 0 0 0-1 1v7l2-1 2 1v-7" />
    </svg>
  );
}

function IconoJabon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-9 w-9 text-[#1D2124] dark:text-[#F4F6F5]"
      aria-hidden="true"
    >
      <path d="M9 4h6" />
      <path d="M12 4v3" />
      <path d="M15 4h2a2 2 0 0 1 2 2v1" />
      <rect x="7" y="7" width="10" height="14" rx="3" />
      <path d="M7 13h10" />
    </svg>
  );
}

function IconoLimpieza() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-9 w-9 text-[#1D2124] dark:text-[#F4F6F5]"
      aria-hidden="true"
    >
      <path d="M18 3l-6 9" />
      <path d="M8 10l6 4-4 7H4l4-11z" />
      <path d="M6 17l-1 4" />
      <path d="M9 17l-1 4" />
      <path d="M4 5h2M5 4v2" />
    </svg>
  );
}

export function DetalleView({
  bano,
  banos,
  now,
  onVolver,
  onVerDetalle,
  onReportar,
  onValidarAseo,
}: DetalleViewProps) {
  const [copiado, setCopiado] = useState(false);

  const esCerradoOMantencion =
    bano.estado === 'rojo' &&
    (bano.cerradoMantencion ||
      bano.estadoRojoDetalle === 'cerrado' ||
      bano.estadoRojoDetalle === 'mantencion' ||
      !(bano.averias && bano.averias.length > 0));

  const esMantencion =
    bano.cerradoMantencion || bano.estadoRojoDetalle === 'mantencion';

  const alternativaCercana = useMemo(() => {
    if (!esCerradoOMantencion) return null;
    const otros = banos.filter((item) => item.codigo !== bano.codigo);
    return buscarAlternativaCercana(
      otros,
      bano.edificio,
      bano.piso === null ? 'sin-especificar' : String(bano.piso),
      bano.categoria,
    );
  }, [esCerradoOMantencion, banos, bano]);

  const infoPapel = textoInsumo('papel', bano.papel);
  const infoJabon = textoInsumo('jabon', bano.jabon);
  const infoLimpieza = textoInsumo('limpieza', bano.limpieza);

  const verificadoPorAseo =
    bano.ultimoOrigen === 'aseo' &&
    bano.estado === 'verde' &&
    bano.ultimaValidacionAseoAt !== null &&
    !bano.sinReportesHoy;

  const origenTexto = bano.sinReportesHoy
    ? 'Sin reportes hoy'
    : verificadoPorAseo
      ? 'Validado por personal de aseo'
      : bano.ultimoOrigen === 'aseo'
        ? 'Validado por personal de aseo'
        : bano.ultimoOrigen === 'estudiante'
          ? 'Reporte de estudiante'
          : 'Dato inicial de prueba';

  const enlaceDirecto =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?vista=reportar&codigo=${bano.codigo}`
      : `/?vista=reportar&codigo=${bano.codigo}`;

  const copiarEnlace = async () => {
    try {
      await navigator.clipboard.writeText(enlaceDirecto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-12">
      {/* Navegación Volver en escritorio */}
      <button
        type="button"
        onClick={onVolver}
        className="funnel-item funnel-delay-10 mb-5 hidden items-center gap-1 text-sm font-medium text-[#5C6360] hover:text-[#F36824] dark:text-[#9CA3AF] dark:hover:text-[#FF7A38] md:inline-flex cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Volver al tablero</span>
      </button>

      <div className="funnel-item funnel-delay-6 rounded-2xl bg-[#FFFFFF] p-6 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F] md:p-8">
        {/* Título y ubicación */}
        <div className="border-b border-[#E2E5E3]/70 pb-5 dark:border-[#2F3431]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#1D2124] dark:text-[#F4F6F5] sm:text-2xl">
              Detalle:{' '}
              <span className="font-code text-[#F36824] dark:text-[#FF7A38] break-all">
                {bano.codigo}
              </span>
            </h2>
            <span className="text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]">
              {origenTexto}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#5C6360] dark:text-[#9CA3AF]">
            {bano.etiquetaLista} <span aria-hidden="true">·</span>{' '}
            {formatPiso(bano.piso)} <span aria-hidden="true">·</span>{' '}
            {bano.categoria} <span aria-hidden="true">·</span> {bano.tipologia}
          </p>
        </div>

        {/* Semáforo principal */}
        <div className="flex flex-col items-center gap-3 py-8">
          <SemaforoBadge
            estado={bano.estado}
            cerradoMantencion={bano.cerradoMantencion}
            estadoRojoDetalle={bano.estadoRojoDetalle}
            tieneAveria={Boolean(bano.averias && bano.averias.length > 0)}
            sinReportesHoy={bano.sinReportesHoy}
            papel={bano.papel}
            jabon={bano.jabon}
            limpieza={bano.limpieza}
            size="lg"
          />
          {verificadoPorAseo && bano.ultimaValidacionAseoAt !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-semibold text-[#15803D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                Verificado por Aseo ·{' '}
                {getHoraMinutoChile(bano.ultimaValidacionAseoAt)}
              </span>
            </span>
          )}
        </div>

        {/* Bloques operativos o mensaje amigable si está cerrado / en mantención */}
        {esCerradoOMantencion ? (
          <div className="rounded-2xl bg-[#F7F8F7] px-5 py-6 text-center dark:border dark:border-[#2F3431] dark:bg-[#121413]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFFFF] text-[#1D2124] shadow-xs dark:border dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5]">
              {esMantencion ? (
                <IconoLimpieza />
              ) : (
                <Lock className="h-6 w-6 text-[#B91C1C] dark:text-[#F87171]" aria-hidden="true" />
              )}
            </div>
            <p className="mt-3 font-display text-base font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
              {esMantencion
                ? 'Estamos dejando este baño listo'
                : 'Este baño no está habilitado en este momento'}
            </p>
            <p className="mt-1 text-sm text-[#5C6360] dark:text-[#9CA3AF]">
              {esMantencion
                ? 'En breve estará disponible, ¡prefiere otro baño mientras tanto!'
                : 'Por ahora permanece cerrado, ¡prefiere otro baño cercano!'}
            </p>

            {alternativaCercana && (
              <button
                type="button"
                onClick={() => onVerDetalle(alternativaCercana.bano.codigo)}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#F36824] shadow-xs transition-colors hover:bg-[#F36824]/10 dark:border dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#FF7A38] dark:hover:border-[#FF7A38] cursor-pointer"
              >
                <span>
                  Ver alternativa: {alternativaCercana.bano.etiquetaLista} ·{' '}
                  {formatPiso(alternativaCercana.bano.piso)} (
                  {alternativaCercana.bano.codigo})
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center rounded-2xl bg-[#F7F8F7] px-2 py-4 text-center dark:border dark:border-[#2F3431] dark:bg-[#121413]">
              <IconoPapel />
              <span className="mt-2.5 text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
                Papel
              </span>
              <span className={`mt-0.5 text-xs font-medium ${infoPapel.tono}`}>
                {infoPapel.texto}
              </span>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-[#F7F8F7] px-2 py-4 text-center dark:border dark:border-[#2F3431] dark:bg-[#121413]">
              <IconoJabon />
              <span className="mt-2.5 text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
                Jabón
              </span>
              <span className={`mt-0.5 text-xs font-medium ${infoJabon.tono}`}>
                {infoJabon.texto}
              </span>
            </div>

            <div className="flex flex-col items-center rounded-2xl bg-[#F7F8F7] px-2 py-4 text-center dark:border dark:border-[#2F3431] dark:bg-[#121413]">
              <IconoLimpieza />
              <span className="mt-2.5 text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
                Limpieza
              </span>
              <span className={`mt-0.5 text-xs font-medium ${infoLimpieza.tono}`}>
                {infoLimpieza.texto}
              </span>
            </div>
          </div>
        )}

        {/* Observación técnica (si existe) */}
        {bano.observacionTecnica && (
          <div className="mt-5 rounded-2xl bg-[#FEF3C7] p-4 dark:border dark:border-[#FBBF24]/30 dark:bg-[#FBBF24]/15">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
              <Wrench className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
              <span>Observación de mantenimiento / aseo</span>
            </div>
            <p className="mt-1 text-sm text-[#B45309] dark:text-[#F4F6F5]">
              {bano.observacionTecnica}
            </p>
          </div>
        )}

        {/* Último reporte */}
        <p className="mt-6 text-center text-sm text-[#5C6360] dark:text-[#9CA3AF] tabular-nums">
          {bano.sinReportesHoy
            ? 'Sin reportes hoy'
            : `Último reporte: Actualizado ${formatHaceTiempo(bano.ultimoReporteAt, now)}`}
        </p>

        {/* Acciones principales en escritorio */}
        <div className="mt-6 hidden flex-col gap-3 sm:flex-row md:flex">
          <button
            type="button"
            onClick={() => onReportar(bano.codigo)}
            className="flex h-12 flex-1 items-center justify-center rounded-full bg-[#F36824] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] cursor-pointer"
          >
            Reportar estado
          </button>
          <button
            type="button"
            onClick={() => onValidarAseo(bano.codigo)}
            className="flex h-12 items-center justify-center rounded-full bg-[#F7F8F7] px-5 text-sm font-semibold text-[#1D2124] transition-colors hover:bg-[#F36824]/10 hover:text-[#F36824] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] whitespace-nowrap cursor-pointer"
          >
            Validar aseo
          </button>
        </div>

        {/* Acceso directo HTTPS sin cámara / QR */}
        <div className="mt-6 border-t border-[#E2E5E3]/70 pt-4 dark:border-[#2F3431]">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5C6360] dark:text-[#9CA3AF]">
            <span className="truncate">
              Enlace directo de reporte:{' '}
              <span className="font-code text-[#1D2124] dark:text-[#F4F6F5]">
                ?vista=reportar&amp;codigo={bano.codigo}
              </span>
            </span>
            <button
              type="button"
              onClick={copiarEnlace}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#F7F8F7] px-3 py-1 text-xs font-medium text-[#1D2124] hover:text-[#F36824] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiado ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#15803D] dark:text-[#4ADE80]" aria-hidden="true" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copiar enlace</span>
                </>
              )}
            </button>
          </div>
          <div className="mt-2 md:hidden">
            <button
              type="button"
              onClick={() => onValidarAseo(bano.codigo)}
              className="text-xs font-semibold text-[#F36824] underline underline-offset-2 dark:text-[#FF7A38]"
            >
              ¿Eres personal de aseo? Validar este baño
            </button>
          </div>
        </div>
      </div>

      {/* Botón inferior fijo en móvil */}
      <div className="funnel-item funnel-delay-0 fixed bottom-0 left-0 right-0 z-20 border-t border-[#E2E5E3]/70 bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur-md dark:border-[#2F3431] dark:bg-[#1E211F]/95 md:hidden">
        <button
          type="button"
          onClick={() => onReportar(bano.codigo)}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[#F36824] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] active:scale-[0.98]"
        >
          Reportar estado
        </button>
      </div>
    </div>
  );
}
