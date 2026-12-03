import { EstadoInsumo, EstadoRojoDetalle, SemaforoEstado } from '../types/bathroom';

interface SemaforoBadgeProps {
  estado: SemaforoEstado;
  cerradoMantencion?: boolean;
  estadoRojoDetalle?: EstadoRojoDetalle;
  tieneAveria?: boolean;
  sinReportesHoy?: boolean;
  papel?: EstadoInsumo;
  jabon?: EstadoInsumo;
  limpieza?: EstadoInsumo;
  size?: 'sm' | 'lg';
  showLabel?: boolean;
}

const ESTADO_INFO: Record<
  SemaforoEstado,
  {
    colorClass: string;
    ringClass: string;
    textClass: string;
    label: string;
  }
> = {
  verde: {
    colorClass: 'bg-[#16A34A] dark:bg-[#4ADE80]',
    ringClass: 'ring-[#DCFCE7] dark:ring-[#4ADE80]/20',
    textClass: 'text-[#15803D] dark:text-[#4ADE80]',
    label: 'Disponible',
  },
  amarillo: {
    colorClass: 'bg-[#D97706] dark:bg-[#FBBF24]',
    ringClass: 'ring-[#FEF3C7] dark:ring-[#FBBF24]/20',
    textClass: 'text-[#B45309] dark:text-[#FBBF24]',
    label: 'Sin papel / sucio',
  },
  rojo: {
    colorClass: 'bg-[#DC2626] dark:bg-[#F87171]',
    ringClass: 'ring-[#FEE2E2] dark:ring-[#F87171]/20',
    textClass: 'text-[#B91C1C] dark:text-[#F87171]',
    label: 'Baño cerrado',
  },
};

function getEtiquetaAmarilla(
  papel?: EstadoInsumo,
  jabon?: EstadoInsumo,
  limpieza?: EstadoInsumo,
): string {
  const sinPapel = papel === 'falta';
  const sinJabon = jabon === 'falta';
  const sucio = limpieza === 'falta' || limpieza === 'critico';

  if (sucio && !sinPapel && !sinJabon) return 'Baño sucio';
  if (sucio && (sinPapel || sinJabon)) return 'Sin insumos / sucio';
  if (sinPapel && sinJabon) return 'Falta papel / jabón';
  if (sinPapel) return 'Falta papel';
  if (sinJabon) return 'Falta jabón';
  return 'Sin papel / sucio';
}

export function SemaforoBadge({
  estado,
  cerradoMantencion = false,
  estadoRojoDetalle,
  tieneAveria = false,
  sinReportesHoy = false,
  papel,
  jabon,
  limpieza,
  size = 'sm',
  showLabel = true,
}: SemaforoBadgeProps) {
  const info = ESTADO_INFO[estado];
  const label =
    estado === 'rojo'
      ? cerradoMantencion || estadoRojoDetalle === 'mantencion'
        ? 'Baño en mantención'
        : tieneAveria
          ? 'Avería reportada'
          : 'Baño cerrado'
      : tieneAveria
        ? 'Avería reportada'
        : estado === 'amarillo'
          ? getEtiquetaAmarilla(papel, jabon, limpieza)
          : sinReportesHoy
            ? 'Libre'
            : info.label;

  if (size === 'lg') {
    return (
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className={`inline-block h-12 w-12 shrink-0 rounded-full border-4 border-[#E2E5E3] dark:border-[#2F3431] ${info.colorClass}`}
        />
        <span className={`font-display text-2xl font-bold tracking-tight ${info.textClass}`}>
          {label}
        </span>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-white ring-2 dark:border-[#121413] ${info.ringClass} ${info.colorClass}`}
      />
      {showLabel && (
        <span className={`text-xs font-medium ${info.textClass}`}>
          {label}
        </span>
      )}
    </span>
  );
}
