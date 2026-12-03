import {
  Bano,
  CategoriaBano,
  EstadoInsumo,
  EstadoRojoDetalle,
  EventoReporte,
  SemaforoEstado,
  TipoAveria,
} from '../types/bathroom';
import { getFechaChile } from '../utils/chileTime';

const MIN = 60 * 1000;
export const TTL_ALERTA_MS = 3 * 60 * 60 * 1000;
export const COOLDOWN_DISPOSITIVO_MS = 10 * 60 * 1000;

export const EDIFICIOS_ADYACENTES: Record<string, string[]> = {
  'Salas A (Alameda)': [
    'Espacio Vicente Huidobro (Ex DAE)',
    'Facultad de Ciencias Sociales (FACSO)',
    'Salas E (Erasmo Escala)',
    'TICS',
  ],
  'Salas E (Erasmo Escala)': [
    'Salas D (Casa Esperanza)',
    'Salas A (Alameda)',
    'Casa Pierre Bigo SJ',
    'Casa Abate Molina',
  ],
  'Salas D (Casa Esperanza)': [
    'Salas E (Erasmo Escala)',
    'Casa Pierre Bigo SJ',
    'Salas A (Alameda)',
    'Casa Abate Molina',
  ],
  'Facultad de Ciencias Sociales (FACSO)': [
    'Salas A (Alameda)',
    'Espacio Vicente Huidobro (Ex DAE)',
    'Facultad de Derecho',
    'Salas E (Erasmo Escala)',
  ],
  'Facultad de Derecho': [
    'Facultad de Ciencias Sociales (FACSO)',
    'Salas A (Alameda)',
    'Espacio Vicente Huidobro (Ex DAE)',
    'TICS',
  ],
  'Espacio Vicente Huidobro (Ex DAE)': [
    'Salas A (Alameda)',
    'Facultad de Ciencias Sociales (FACSO)',
    'TICS',
    'Salas N',
  ],
  TICS: [
    'Salas N',
    'Salas G',
    'Espacio Vicente Huidobro (Ex DAE)',
    'Salas A (Alameda)',
  ],
  'Salas N': ['Salas G', 'TICS', 'Espacio Vicente Huidobro (Ex DAE)'],
  'Salas G': ['Salas N', 'TICS', 'Salas A (Alameda)'],
  'Casa Pierre Bigo SJ': [
    'Salas D (Casa Esperanza)',
    'Salas E (Erasmo Escala)',
    'Casa Abate Molina',
    'Salas A (Alameda)',
  ],
  'Casa Abate Molina': [
    'Casa Pierre Bigo SJ',
    'Salas D (Casa Esperanza)',
    'Salas E (Erasmo Escala)',
  ],
};

export function formatPiso(piso: number | null): string {
  return piso === null ? 'Sin especificar' : `Piso ${piso}`;
}

export function createInitialBathrooms(now: number = Date.now()): Bano[] {
  const seed: Array<{
    codigo: string;
    edificio: string;
    piso: number | null;
    categoria: CategoriaBano;
    tipologia: string;
    etiquetaLista: string;
    estado: SemaforoEstado;
    cerradoMantencion?: boolean;
    papel: EstadoInsumo;
    jabon: EstadoInsumo;
    limpieza: EstadoInsumo;
    minutosAtras: number;
    observacionTecnica?: string;
  }> = [
    // Salas A (Alameda)
    {
      codigo: 'Salas-A-1-Hom',
      edificio: 'Salas A (Alameda)',
      piso: 1,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 6,
    },
    {
      codigo: 'Salas-A-1-Muj',
      edificio: 'Salas A (Alameda)',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 9,
    },
    {
      codigo: 'Salas-A-2-Hom',
      edificio: 'Salas A (Alameda)',
      piso: 2,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 3,
    },
    {
      codigo: 'Salas-A-2-Muj',
      edificio: 'Salas A (Alameda)',
      piso: 2,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 7,
    },
    {
      codigo: 'Salas-A-3-Hom',
      edificio: 'Salas A (Alameda)',
      piso: 3,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'amarillo',
      papel: 'falta',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 14,
    },
    {
      codigo: 'Salas-A-3-Muj',
      edificio: 'Salas A (Alameda)',
      piso: 3,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 11,
    },
    {
      codigo: 'Salas-A-4-Hom',
      edificio: 'Salas A (Alameda)',
      piso: 4,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 18,
    },
    {
      codigo: 'Salas-A-4-Muj',
      edificio: 'Salas A (Alameda)',
      piso: 4,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 16,
    },
    {
      codigo: 'Salas-A-5-Hom',
      edificio: 'Salas A (Alameda)',
      piso: 5,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 24,
    },
    {
      codigo: 'Salas-A-5-Muj',
      edificio: 'Salas A (Alameda)',
      piso: 5,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas A (Alameda)',
      estado: 'amarillo',
      papel: 'ok',
      jabon: 'falta',
      limpieza: 'ok',
      minutosAtras: 21,
    },

    // Salas E (Erasmo Escala)
    {
      codigo: 'Salas-E-2-Hom',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 2,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'amarillo',
      papel: 'falta',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 15,
    },
    {
      codigo: 'Salas-E-2-Muj',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 2,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 12,
    },
    {
      codigo: 'Salas-E-3-Hom',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 3,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 19,
    },
    {
      codigo: 'Salas-E-3-Muj',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 3,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 10,
    },
    {
      codigo: 'Salas-E-4-Hom',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 4,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 27,
    },
    {
      codigo: 'Salas-E-4-Muj',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 4,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 20,
    },
    {
      codigo: 'Salas-E-5-Hom',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 5,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 31,
    },
    {
      codigo: 'Salas-E-5-Muj',
      edificio: 'Salas E (Erasmo Escala)',
      piso: 5,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas E (Erasmo Escala)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 29,
    },

    // Salas D (Casa Esperanza)
    {
      codigo: 'Salas-D-1-Hom-Ind',
      edificio: 'Salas D (Casa Esperanza)',
      piso: 1,
      categoria: 'Hombres',
      tipologia: 'Individual',
      etiquetaLista: 'Salas D (Casa Esperanza)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 13,
    },
    {
      codigo: 'Salas-D-1-Muj-Ind',
      edificio: 'Salas D (Casa Esperanza)',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Individual',
      etiquetaLista: 'Salas D (Casa Esperanza)',
      estado: 'amarillo',
      papel: 'ok',
      jabon: 'falta',
      limpieza: 'ok',
      minutosAtras: 22,
    },
    {
      codigo: 'Salas-D-2-Hom',
      edificio: 'Salas D (Casa Esperanza)',
      piso: 2,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas D (Casa Esperanza)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 17,
    },
    {
      codigo: 'Salas-D-2-Muj',
      edificio: 'Salas D (Casa Esperanza)',
      piso: 2,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas D (Casa Esperanza)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 11,
    },

    // FACSO
    {
      codigo: 'FACSO-Mix',
      edificio: 'Facultad de Ciencias Sociales (FACSO)',
      piso: null,
      categoria: 'Mixto',
      tipologia: 'Múltiple',
      etiquetaLista: 'FACSO',
      estado: 'rojo',
      papel: 'sin_registro',
      jabon: 'sin_registro',
      limpieza: 'sin_registro',
      minutosAtras: 45,
    },
    {
      codigo: 'FACSO-Mix-Ind',
      edificio: 'Facultad de Ciencias Sociales (FACSO)',
      piso: null,
      categoria: 'Mixto',
      tipologia: 'Individual',
      etiquetaLista: 'FACSO',
      estado: 'rojo',
      papel: 'sin_registro',
      jabon: 'sin_registro',
      limpieza: 'sin_registro',
      minutosAtras: 38,
    },

    // Facultad de Derecho
    {
      codigo: 'Derecho-Muj',
      edificio: 'Facultad de Derecho',
      piso: null,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Facultad de Derecho',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 8,
    },

    // Espacio Vicente Huidobro (Ex DAE)
    {
      codigo: 'Huidobro-Mix-Ind1',
      edificio: 'Espacio Vicente Huidobro (Ex DAE)',
      piso: null,
      categoria: 'Mixto',
      tipologia: 'Mixto 1 (Individual)',
      etiquetaLista: 'Espacio Vicente Huidobro (Ex DAE)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 8,
    },
    {
      codigo: 'Huidobro-Mix-Ind2',
      edificio: 'Espacio Vicente Huidobro (Ex DAE)',
      piso: null,
      categoria: 'Mixto',
      tipologia: 'Mixto 2 (Individual)',
      etiquetaLista: 'Espacio Vicente Huidobro (Ex DAE)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 5,
    },

    // TICS
    {
      codigo: 'TICS-1-Muj',
      edificio: 'TICS',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Múltiple — Nuevo',
      etiquetaLista: 'TICS',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 4,
    },
    {
      codigo: 'TICS-2-Mix-Ind1',
      edificio: 'TICS',
      piso: 2,
      categoria: 'Mixto',
      tipologia: 'Mixto 1 (Individual)',
      etiquetaLista: 'TICS',
      estado: 'amarillo',
      papel: 'falta',
      jabon: 'falta',
      limpieza: 'ok',
      minutosAtras: 28,
    },
    {
      codigo: 'TICS-2-Mix-Ind2',
      edificio: 'TICS',
      piso: 2,
      categoria: 'Mixto',
      tipologia: 'Mixto 2 (Individual)',
      etiquetaLista: 'TICS',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 12,
    },

    // Salas N
    {
      codigo: 'Salas-N-1-Hom',
      edificio: 'Salas N',
      piso: 1,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas N',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 9,
    },
    {
      codigo: 'Salas-N-1-Muj',
      edificio: 'Salas N',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas N',
      estado: 'rojo',
      cerradoMantencion: true,
      papel: 'sin_registro',
      jabon: 'sin_registro',
      limpieza: 'sin_registro',
      minutosAtras: 55,
      observacionTecnica:
        'Llave de lavamanos con filtración (dato inicial de prueba).',
    },

    // Salas G
    {
      codigo: 'Salas-G-Mix',
      edificio: 'Salas G',
      piso: null,
      categoria: 'Mixto',
      tipologia: 'Múltiple',
      etiquetaLista: 'Salas G',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 9,
    },

    // Casa Pierre Bigo SJ
    {
      codigo: 'Bigo-1-SalasL-Muj',
      edificio: 'Casa Pierre Bigo SJ',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Casa Pierre Bigo SJ (Salas L)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 10,
    },
    {
      codigo: 'Bigo-1-Cancha-Hom',
      edificio: 'Casa Pierre Bigo SJ',
      piso: 1,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Casa Pierre Bigo SJ (Cancha)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 14,
    },
    {
      codigo: 'Bigo-1-Cancha-Muj',
      edificio: 'Casa Pierre Bigo SJ',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Casa Pierre Bigo SJ (Cancha)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 16,
    },
    {
      codigo: 'Bigo-1-Camarines-Hom-Ind',
      edificio: 'Casa Pierre Bigo SJ',
      piso: 1,
      categoria: 'Hombres',
      tipologia: 'Individual',
      etiquetaLista: 'Casa Pierre Bigo SJ (Camarines)',
      estado: 'amarillo',
      papel: 'falta',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 25,
    },
    {
      codigo: 'Bigo-1-Camarines-Muj-Ind',
      edificio: 'Casa Pierre Bigo SJ',
      piso: 1,
      categoria: 'Mujeres',
      tipologia: 'Individual',
      etiquetaLista: 'Casa Pierre Bigo SJ (Camarines)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 18,
    },
    {
      codigo: 'Bigo-1-Patio-Mix',
      edificio: 'Casa Pierre Bigo SJ',
      piso: 1,
      categoria: 'Mixto',
      tipologia: 'Múltiple',
      etiquetaLista: 'Casa Pierre Bigo SJ (Patio)',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 7,
    },

    // Casa Abate Molina
    {
      codigo: 'Abate-Hom',
      edificio: 'Casa Abate Molina',
      piso: null,
      categoria: 'Hombres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Casa Abate Molina',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 12,
    },
    {
      codigo: 'Abate-Muj',
      edificio: 'Casa Abate Molina',
      piso: null,
      categoria: 'Mujeres',
      tipologia: 'Múltiple',
      etiquetaLista: 'Casa Abate Molina',
      estado: 'verde',
      papel: 'ok',
      jabon: 'ok',
      limpieza: 'ok',
      minutosAtras: 15,
    },
  ];

  const fechaHoy = getFechaChile(now);

  return seed.map((item) => ({
    codigo: item.codigo,
    edificio: item.edificio,
    piso: item.piso,
    categoria: item.categoria,
    tipologia: item.tipologia,
    etiquetaLista: item.etiquetaLista,
    estado: item.estado,
    cerradoMantencion: Boolean(item.cerradoMantencion),
    papel: item.papel,
    jabon: item.jabon,
    limpieza: item.limpieza,
    ultimoReporteAt: now - item.minutosAtras * MIN,
    fechaLocal: fechaHoy,
    sinReportesHoy: false,
    ultimoOrigen: 'simulado',
    ultimaValidacionAseoAt: null,
    observacionTecnica: item.observacionTecnica ?? '',
    eventosRecientes: [],
  }));
}

function resetearBanoParaNuevoDia(bano: Bano, fechaHoy: string): Bano {
  return {
    ...bano,
    estado: 'verde',
    cerradoMantencion: false,
    estadoRojoDetalle: undefined,
    papel: 'ok',
    jabon: 'ok',
    limpieza: 'ok',
    fechaLocal: fechaHoy,
    sinReportesHoy: true,
    ultimoOrigen: 'simulado',
    ultimaValidacionAseoAt: null,
    observacionTecnica: '',
    averias: [],
    eventosRecientes: [],
  };
}

/**
 * Aplica reglas temporales en America/Santiago:
 * 1) Reinicio diario a las 00:00 hrs (cambio de fecha local YYYY-MM-DD).
 * 2) Caducidad automática (TTL) de 3 horas para estados Con alerta (amarillo).
 *    Los estados Cerrado (rojo) permanecen activos hasta las 00:00 hrs o validación de aseo.
 */
export function normalizarBanosTemporales(
  banos: Bano[],
  now: number = Date.now(),
  ultimaFechaDiariaGuardada?: string | null,
): { banos: Bano[]; fechaActual: string; huboCambios: boolean } {
  const fechaActual = getFechaChile(now);
  const cambioDeDiaGlobal =
    Boolean(ultimaFechaDiariaGuardada) &&
    ultimaFechaDiariaGuardada !== fechaActual;

  let huboCambios = false;

  const actualizados = banos.map((b) => {
    const fechaBano = b.fechaLocal ?? getFechaChile(b.ultimoReporteAt);

    if (cambioDeDiaGlobal || fechaBano !== fechaActual) {
      huboCambios = true;
      return resetearBanoParaNuevoDia(b, fechaActual);
    }

    if (b.estado === 'amarillo' && now - b.ultimoReporteAt >= TTL_ALERTA_MS) {
      huboCambios = true;
      return {
        ...b,
        estado: 'verde' as SemaforoEstado,
        papel: 'ok' as EstadoInsumo,
        jabon: 'ok' as EstadoInsumo,
        limpieza: 'ok' as EstadoInsumo,
        averias: [],
        observacionTecnica: '',
        sinReportesHoy: true,
        fechaLocal: fechaActual,
      };
    }

    if (!b.fechaLocal) {
      huboCambios = true;
      return {
        ...b,
        fechaLocal: fechaBano,
      };
    }

    return b;
  });

  return { banos: actualizados, fechaActual, huboCambios };
}

export function getMotivoEstadoBano(bano: Bano): string {
  if (bano.averias && bano.averias.length > 0) {
    return `Avería: ${bano.averias.join(', ')}`;
  }

  if (bano.estado === 'rojo') {
    const base =
      bano.cerradoMantencion || bano.estadoRojoDetalle === 'mantencion'
        ? 'Cerrado por mantención'
        : 'Baño cerrado';
    return bano.observacionTecnica ? `${base} — ${bano.observacionTecnica}` : base;
  }

  if (bano.estado === 'amarillo') {
    const partes: string[] = [];
    if (bano.papel === 'falta') partes.push('Falta papel');
    if (bano.jabon === 'falta') partes.push('Falta jabón');
    if (bano.limpieza === 'falta' || bano.limpieza === 'critico') {
      partes.push('Baño sucio');
    }
    const base = partes.length > 0 ? partes.join(' · ') : 'Alerta de insumos o aseo';
    return bano.observacionTecnica ? `${base} — ${bano.observacionTecnica}` : base;
  }

  return bano.observacionTecnica || 'Operativo';
}

export function formatTiempoTranscurrido(timestamp: number, now: number = Date.now()): string {
  const diffMin = Math.max(0, Math.floor((now - timestamp) / MIN));
  if (diffMin === 0) {
    return 'Ahora';
  }
  if (diffMin < 60) {
    return `${diffMin} min`;
  }
  const horas = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  return mins > 0 ? `${horas} h ${mins} min` : `${horas} h`;
}

export function formatHaceTiempo(timestamp: number, now: number = Date.now()): string {
  const diffMin = Math.max(0, Math.floor((now - timestamp) / MIN));
  if (diffMin === 0) {
    return 'hace instantes';
  }
  if (diffMin === 1) {
    return 'hace 1 min';
  }
  if (diffMin < 60) {
    return `hace ${diffMin} min`;
  }
  const horas = Math.floor(diffMin / 60);
  return horas === 1 ? 'hace 1 h' : `hace ${horas} h`;
}

/**
 * Sugiere una alternativa cercana cuando una combinación de filtros no tiene baños
 * o cuando todos los baños filtrados están en estado rojo (CU-01 excepciones).
 */
export function buscarAlternativaCercana(
  todos: Bano[],
  filtroEdificio: string,
  filtroPiso: string,
  filtroCategoria: string,
): { bano: Bano; motivo: string } | null {
  const operativos = todos.filter((b) => b.estado !== 'rojo');
  const candidatosBase = operativos.length > 0 ? operativos : todos;

  const ordenEdificios =
    filtroEdificio !== 'todos'
      ? [filtroEdificio, ...(EDIFICIOS_ADYACENTES[filtroEdificio] ?? [])]
      : [];

  const puntuar = (b: Bano): number => {
    let score = 0;
    if (filtroCategoria !== 'todas') {
      score += b.categoria === filtroCategoria ? 1000 : 0;
    }
    if (b.estado === 'verde') score += 300;
    else if (b.estado === 'amarillo') score += 150;

    if (ordenEdificios.length > 0) {
      const idx = ordenEdificios.indexOf(b.edificio);
      if (idx === 0) score += 200;
      else if (idx > 0) score += Math.max(20, 140 - idx * 25);
    }

    if (filtroPiso !== 'todos' && filtroPiso !== 'sin-especificar' && b.piso !== null) {
      const pisoObjetivo = Number(filtroPiso);
      score += Math.max(0, 40 - Math.abs(b.piso - pisoObjetivo) * 15);
    }

    return score;
  };

  const ordenados = [...candidatosBase].sort((a, b) => puntuar(b) - puntuar(a));
  const mejor = ordenados[0];
  if (!mejor) return null;

  const pisoTexto = formatPiso(mejor.piso);

  if (filtroEdificio !== 'todos' && mejor.edificio === filtroEdificio) {
    return {
      bano: mejor,
      motivo: `En ${mejor.etiquetaLista}, ${pisoTexto} (${mejor.categoria})`,
    };
  }

  return {
    bano: mejor,
    motivo: `Alternativa cercana en ${mejor.etiquetaLista}, ${pisoTexto} (${mejor.categoria})`,
  };
}

const VENTANA_CONTRADICCION_MS = 2 * 60 * 1000;

export interface ResultadoReporteEstudiante {
  banoActualizado: Bano;
  notaResolucion: string;
}

export function aplicarReporteEstudiante(
  bano: Bano,
  nuevoEstado: SemaforoEstado,
  opciones: {
    faltaPapel?: boolean;
    faltaJabon?: boolean;
    banoSucio?: boolean;
    averias?: TipoAveria[];
    estadoRojoDetalle?: EstadoRojoDetalle;
  },
  now: number = Date.now(),
): ResultadoReporteEstudiante {
  const averias = opciones.averias ?? [];
  const tieneAverias = averias.length > 0;
  const soloJaboneraRota =
    tieneAverias && averias.length === 1 && averias[0] === 'Jabonera rota';

  const estadoFinalReporte: SemaforoEstado = tieneAverias
    ? soloJaboneraRota
      ? 'amarillo'
      : 'rojo'
    : nuevoEstado;

  const estadoRojoDetalle: EstadoRojoDetalle | undefined =
    estadoFinalReporte === 'rojo' && !tieneAverias
      ? opciones.estadoRojoDetalle ?? 'cerrado'
      : undefined;

  const esCerradoOMantencion =
    estadoFinalReporte === 'rojo' && !tieneAverias;

  const papel: EstadoInsumo = esCerradoOMantencion
    ? 'sin_registro'
    : estadoFinalReporte === 'verde'
      ? 'ok'
      : tieneAverias
        ? bano.papel
        : opciones.faltaPapel !== false
          ? 'falta'
          : 'ok';

  const jabon: EstadoInsumo = esCerradoOMantencion
    ? 'sin_registro'
    : averias.includes('Jabonera rota')
      ? 'critico'
      : estadoFinalReporte === 'verde'
        ? 'ok'
        : tieneAverias
          ? bano.jabon
          : opciones.faltaJabon !== false
            ? 'falta'
            : 'ok';

  const limpieza: EstadoInsumo = esCerradoOMantencion
    ? 'sin_registro'
    : tieneAverias && !soloJaboneraRota
      ? 'falta'
      : estadoFinalReporte === 'amarillo' && opciones.banoSucio
        ? 'falta'
        : 'ok';

  const observacionAveria = tieneAverias
    ? `Avería reportada: ${averias.join(', ')}.`
    : '';

  const fechaHoy = getFechaChile(now);

  const eventoNuevo: EventoReporte = {
    id: `rep-${now}-${Math.random().toString(36).slice(2, 6)}`,
    codigoBano: bano.codigo,
    timestamp: now,
    fechaLocal: fechaHoy,
    origen: 'estudiante',
    estado: estadoFinalReporte,
    papel,
    jabon,
    limpieza,
    observacion: observacionAveria || undefined,
    averias: tieneAverias ? averias : undefined,
    estadoRojoDetalle,
  };

  const eventosEnVentana = bano.eventosRecientes.filter(
    (e) => now - e.timestamp < VENTANA_CONTRADICCION_MS,
  );
  const eventosActualizados = [...eventosEnVentana, eventoNuevo];

  if (
    bano.ultimaValidacionAseoAt !== null &&
    now - bano.ultimaValidacionAseoAt < VENTANA_CONTRADICCION_MS &&
    bano.estado !== estadoFinalReporte
  ) {
    return {
      banoActualizado: {
        ...bano,
        eventosRecientes: eventosActualizados,
      },
      notaResolucion:
        'El personal de aseo validó este baño hace menos de 2 minutos. Se priorizó la validación de aseo y tu aviso quedó registrado.',
    };
  }

  const reportesEstudiantesRecientes = eventosActualizados.filter(
    (e) => e.origen === 'estudiante',
  );
  const estadosDistintos = new Set(reportesEstudiantesRecientes.map((e) => e.estado));

  if (reportesEstudiantesRecientes.length >= 2 && estadosDistintos.size > 1) {
    const conteo: Record<SemaforoEstado, number> = { verde: 0, amarillo: 0, rojo: 0 };
    for (const r of reportesEstudiantesRecientes) {
      conteo[r.estado] += 1;
    }

    let estadoConsenso: SemaforoEstado = estadoFinalReporte;
    const maxVotos = Math.max(conteo.verde, conteo.amarillo, conteo.rojo);
    const empatados = (['rojo', 'amarillo', 'verde'] as SemaforoEstado[]).filter(
      (k) => conteo[k] === maxVotos,
    );

    estadoConsenso = empatados[0];

    const ultimoDelConsenso =
      [...reportesEstudiantesRecientes]
        .reverse()
        .find((r) => r.estado === estadoConsenso) ?? eventoNuevo;

    return {
      banoActualizado: {
        ...bano,
        estado: estadoConsenso,
        cerradoMantencion: ultimoDelConsenso.estadoRojoDetalle === 'mantencion',
        estadoRojoDetalle: ultimoDelConsenso.estadoRojoDetalle,
        papel: ultimoDelConsenso.papel,
        jabon: ultimoDelConsenso.jabon,
        limpieza: ultimoDelConsenso.limpieza,
        ultimoReporteAt: now,
        fechaLocal: fechaHoy,
        sinReportesHoy: false,
        ultimoOrigen: 'estudiante',
        observacionTecnica: ultimoDelConsenso.observacion ?? '',
        averias: ultimoDelConsenso.averias ?? [],
        eventosRecientes: eventosActualizados,
      },
      notaResolucion:
        'Se detectaron reportes contradictorios en menos de 2 minutos. Se aplicó el estado por consenso reciente.',
    };
  }

  return {
    banoActualizado: {
      ...bano,
      estado: estadoFinalReporte,
      cerradoMantencion: estadoRojoDetalle === 'mantencion',
      estadoRojoDetalle,
      papel,
      jabon,
      limpieza,
      ultimoReporteAt: now,
      fechaLocal: fechaHoy,
      sinReportesHoy: false,
      ultimoOrigen: 'estudiante',
      observacionTecnica: tieneAverias
        ? observacionAveria
        : estadoFinalReporte === 'verde' || esCerradoOMantencion
          ? ''
          : bano.observacionTecnica,
      averias: tieneAverias ? averias : [],
      eventosRecientes: eventosActualizados,
    },
    notaResolucion: tieneAverias
      ? 'Avería reportada. Se registró la alerta en el tablero y para el equipo de mantención.'
      : estadoRojoDetalle === 'mantencion'
        ? 'Reporte enviado: Baño en mantención. El tablero se actualizó en tiempo real.'
        : estadoRojoDetalle === 'cerrado'
          ? 'Reporte enviado: Baño cerrado. El tablero se actualizó en tiempo real.'
          : 'Reporte enviado. El tablero se actualizó en tiempo real.',
  };
}

export function aplicarValidacionAseo(
  bano: Bano,
  accion: 'ok' | 'mantencion',
  observacion: string,
  now: number = Date.now(),
): Bano {
  const esOk = accion === 'ok';
  const estado: SemaforoEstado = esOk ? 'verde' : 'rojo';
  const papel: EstadoInsumo = esOk ? 'ok' : 'sin_registro';
  const jabon: EstadoInsumo = esOk ? 'ok' : 'sin_registro';
  const limpieza: EstadoInsumo = esOk ? 'ok' : 'sin_registro';
  const fechaHoy = getFechaChile(now);

  const evento: EventoReporte = {
    id: `aseo-${now}-${Math.random().toString(36).slice(2, 6)}`,
    codigoBano: bano.codigo,
    timestamp: now,
    fechaLocal: fechaHoy,
    origen: 'aseo',
    estado,
    papel,
    jabon,
    limpieza,
    observacion: observacion.trim() || undefined,
    estadoRojoDetalle: esOk ? undefined : 'mantencion',
  };

  return {
    ...bano,
    estado,
    cerradoMantencion: !esOk,
    estadoRojoDetalle: esOk ? undefined : 'mantencion',
    papel,
    jabon,
    limpieza,
    ultimoReporteAt: now,
    fechaLocal: fechaHoy,
    sinReportesHoy: false,
    ultimoOrigen: 'aseo',
    ultimaValidacionAseoAt: now,
    observacionTecnica: observacion.trim(),
    averias: esOk ? [] : bano.averias,
    eventosRecientes: [
      ...bano.eventosRecientes.filter((e) => now - e.timestamp < VENTANA_CONTRADICCION_MS),
      evento,
    ],
  };
}
