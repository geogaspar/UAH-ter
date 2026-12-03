export type SemaforoEstado = 'verde' | 'amarillo' | 'rojo';

export type CategoriaBano =
  | 'Hombres'
  | 'Mujeres'
  | 'Mixto'
  | 'Accesibilidad universal';

export type EstadoInsumo = 'ok' | 'falta' | 'critico' | 'sin_registro';

export type OrigenReporte = 'simulado' | 'estudiante' | 'aseo';

export type VistaActiva = 'lista' | 'detalle' | 'reportar' | 'aseo';

export type TipoAveria =
  | 'Lavamanos tapado'
  | 'Inodoro tapado'
  | 'Inodoro sin cadena'
  | 'Llave del lavamanos rota'
  | 'Jabonera rota';

export const TIPOS_AVERIA: TipoAveria[] = [
  'Lavamanos tapado',
  'Inodoro tapado',
  'Inodoro sin cadena',
  'Llave del lavamanos rota',
  'Jabonera rota',
];

export type EstadoRojoDetalle = 'mantencion' | 'cerrado';

export interface EventoReporte {
  id: string;
  codigoBano: string;
  timestamp: number;
  fechaLocal?: string;
  origen: OrigenReporte;
  estado: SemaforoEstado;
  papel: EstadoInsumo;
  jabon: EstadoInsumo;
  limpieza: EstadoInsumo;
  observacion?: string;
  averias?: TipoAveria[];
  estadoRojoDetalle?: EstadoRojoDetalle;
}

export interface Bano {
  codigo: string;
  edificio: string;
  piso: number | null;
  categoria: CategoriaBano;
  tipologia: string;
  etiquetaLista: string;
  estado: SemaforoEstado;
  cerradoMantencion: boolean;
  estadoRojoDetalle?: EstadoRojoDetalle;
  papel: EstadoInsumo;
  jabon: EstadoInsumo;
  limpieza: EstadoInsumo;
  ultimoReporteAt: number;
  fechaLocal?: string;
  sinReportesHoy?: boolean;
  ultimoOrigen: OrigenReporte;
  ultimaValidacionAseoAt: number | null;
  observacionTecnica: string;
  averias?: TipoAveria[];
  eventosRecientes: EventoReporte[];
}

export interface CooldownBano {
  reporteAt?: number;
  resenaAt?: number;
}

export type TabPrincipal = 'envivo' | 'ranking';

export type OrdenRanking = 'mejores' | 'peores' | 'mas_votados';

export const MAX_TAGS_POR_RESENA = 3;

export const TAGS_POSITIVAS = [
  'Trono impecable',
  'Siempre hay papel',
  'Bien fresco para el 2',
  'Siempre está limpio',
  'Buen pestillo y privacidad',
  'Jabón y secador operativos',
  'Un manjarsh',
  'El verdadero VIP',
  "Amplio pa' entrar con mochila",
  "Hay gancho pa' colgar la mochila",
  "Buena señal pa' scrollear",
  'Accesibilidad universal',
] as const;

export const TAGS_NEGATIVAS = [
  'Huele terrible',
  'Sin papel casi siempre',
  'Piso mojado / resbaladizo',
  'Pestillo malo / no cierra',
  'Fila eterna en recreo',
  'Sin jabón',
  'Baño chico',
  'La cadena nunca funciona',
  'Ventilación horrible',
  'Sin acceso universal',
  'Pésimo internet',
  "Sin gancho pa' la mochila",
] as const;

export type TagPositiva = (typeof TAGS_POSITIVAS)[number];
export type TagNegativa = (typeof TAGS_NEGATIVAS)[number];
export type TagConfort = TagPositiva | TagNegativa;

export interface EstadisticasResenaBano {
  codigoBano: string;
  sumaNotas: number;
  totalResenas: number;
  conteoTags: Partial<Record<TagConfort, number>>;
}

