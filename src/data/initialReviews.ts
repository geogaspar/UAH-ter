import {
  Bano,
  EstadisticasResenaBano,
  MAX_TAGS_POR_RESENA,
  OrdenRanking,
  TAGS_NEGATIVAS,
  TAGS_POSITIVAS,
  TagConfort,
} from '../types/bathroom';

const POSITIVAS_SET = new Set<string>(TAGS_POSITIVAS);
const TODAS_LAS_TAGS_SET = new Set<string>([
  ...TAGS_POSITIVAS,
  ...TAGS_NEGATIVAS,
]);

export function esTagPositiva(tag: TagConfort): boolean {
  return POSITIVAS_SET.has(tag);
}

export function createInitialReviewsMap(): Record<string, EstadisticasResenaBano> {
  const seeds: Array<{
    codigoBano: string;
    promedio: number;
    totalResenas: number;
    conteoTags: Partial<Record<TagConfort, number>>;
  }> = [
    {
      codigoBano: 'TICS-1-Muj',
      promedio: 4.9,
      totalResenas: 28,
      conteoTags: {
        'El verdadero VIP': 22,
        'Un manjarsh': 18,
        "Buena señal pa' scrollear": 15,
        'Siempre está limpio': 11,
      },
    },
    {
      codigoBano: 'Huidobro-Mix-Ind2',
      promedio: 4.8,
      totalResenas: 24,
      conteoTags: {
        "Amplio pa' entrar con mochila": 19,
        'Accesibilidad universal': 17,
        'Buen pestillo y privacidad': 13,
        "Hay gancho pa' colgar la mochila": 10,
      },
    },
    {
      codigoBano: 'Salas-A-3-Muj',
      promedio: 4.7,
      totalResenas: 31,
      conteoTags: {
        'Un manjarsh': 21,
        "Buena señal pa' scrollear": 17,
        'Siempre hay papel': 14,
        'Jabón y secador operativos': 11,
      },
    },
    {
      codigoBano: 'Derecho-Muj',
      promedio: 4.6,
      totalResenas: 19,
      conteoTags: {
        'El verdadero VIP': 14,
        "Amplio pa' entrar con mochila": 12,
        'Trono impecable': 10,
      },
    },
    {
      codigoBano: 'Huidobro-Mix-Ind1',
      promedio: 4.5,
      totalResenas: 22,
      conteoTags: {
        'Accesibilidad universal': 16,
        'Buen pestillo y privacidad': 14,
        "Hay gancho pa' colgar la mochila": 11,
      },
    },
    {
      codigoBano: 'Salas-D-2-Muj',
      promedio: 4.4,
      totalResenas: 17,
      conteoTags: {
        "Buena señal pa' scrollear": 12,
        'Siempre está limpio': 10,
        'Siempre hay papel': 8,
      },
    },
    {
      codigoBano: 'Salas-A-2-Hom',
      promedio: 4.2,
      totalResenas: 34,
      conteoTags: {
        "Buena señal pa' scrollear": 21,
        'Siempre hay papel': 18,
        'Fila eterna en recreo': 14,
      },
    },
    {
      codigoBano: 'Salas-E-3-Muj',
      promedio: 4.1,
      totalResenas: 18,
      conteoTags: {
        'Siempre está limpio': 12,
        "Amplio pa' entrar con mochila": 9,
        'Siempre hay papel': 8,
      },
    },
    {
      codigoBano: 'Bigo-1-Patio-Mix',
      promedio: 4.0,
      totalResenas: 15,
      conteoTags: {
        'Bien fresco para el 2': 9,
        "Hay gancho pa' colgar la mochila": 7,
        'Buen pestillo y privacidad': 6,
      },
    },
    {
      codigoBano: 'Abate-Muj',
      promedio: 4.0,
      totalResenas: 12,
      conteoTags: {
        'Siempre está limpio': 8,
        'Trono impecable': 6,
        'Bien fresco para el 2': 5,
      },
    },
    {
      codigoBano: 'Salas-D-1-Hom-Ind',
      promedio: 3.9,
      totalResenas: 14,
      conteoTags: {
        'Buen pestillo y privacidad': 9,
        "Hay gancho pa' colgar la mochila": 7,
        'Siempre hay papel': 6,
      },
    },
    {
      codigoBano: 'TICS-2-Mix-Ind2',
      promedio: 3.8,
      totalResenas: 13,
      conteoTags: {
        "Buena señal pa' scrollear": 8,
        'Buen pestillo y privacidad': 7,
        'Bien fresco para el 2': 5,
      },
    },
    {
      codigoBano: 'Salas-A-1-Hom',
      promedio: 3.6,
      totalResenas: 36,
      conteoTags: {
        'Fila eterna en recreo': 23,
        'Siempre hay papel': 14,
        'Piso mojado / resbaladizo': 10,
      },
    },
    {
      codigoBano: 'Salas-E-2-Muj',
      promedio: 3.5,
      totalResenas: 17,
      conteoTags: {
        'Fila eterna en recreo': 11,
        'Siempre está limpio': 8,
        "Sin gancho pa' la mochila": 6,
      },
    },
    {
      codigoBano: 'Salas-G-Mix',
      promedio: 3.4,
      totalResenas: 15,
      conteoTags: {
        'Buen pestillo y privacidad': 7,
        'Baño chico': 6,
        'Sin jabón': 5,
      },
    },
    {
      codigoBano: 'Salas-A-3-Hom',
      promedio: 2.5,
      totalResenas: 23,
      conteoTags: {
        'Sin papel casi siempre': 15,
        'Fila eterna en recreo': 12,
        "Sin gancho pa' la mochila": 9,
      },
    },
    {
      codigoBano: 'TICS-2-Mix-Ind1',
      promedio: 2.3,
      totalResenas: 16,
      conteoTags: {
        'Baño chico': 11,
        'Sin papel casi siempre': 9,
        'Sin jabón': 7,
      },
    },
    {
      codigoBano: 'Salas-E-2-Hom',
      promedio: 2.2,
      totalResenas: 21,
      conteoTags: {
        'Ventilación horrible': 14,
        'Huele terrible': 12,
        'Sin papel casi siempre': 10,
      },
    },
    {
      codigoBano: 'Bigo-1-Camarines-Hom-Ind',
      promedio: 2.0,
      totalResenas: 15,
      conteoTags: {
        'Pésimo internet': 11,
        "Sin gancho pa' la mochila": 10,
        'Piso mojado / resbaladizo': 8,
      },
    },
    {
      codigoBano: 'FACSO-Mix-Ind',
      promedio: 1.9,
      totalResenas: 19,
      conteoTags: {
        'Baño chico': 14,
        'Sin acceso universal': 12,
        'Pestillo malo / no cierra': 9,
      },
    },
    {
      codigoBano: 'Salas-N-1-Muj',
      promedio: 1.7,
      totalResenas: 18,
      conteoTags: {
        'La cadena nunca funciona': 14,
        'Ventilación horrible': 11,
        'Pésimo internet': 8,
      },
    },
    {
      codigoBano: 'FACSO-Mix',
      promedio: 1.5,
      totalResenas: 29,
      conteoTags: {
        'Ventilación horrible': 21,
        'La cadena nunca funciona': 18,
        "Sin gancho pa' la mochila": 14,
        'Sin acceso universal': 11,
      },
    },
  ];

  const mapa: Record<string, EstadisticasResenaBano> = {};
  for (const s of seeds) {
    mapa[s.codigoBano] = {
      codigoBano: s.codigoBano,
      sumaNotas: Number((s.promedio * s.totalResenas).toFixed(2)),
      totalResenas: s.totalResenas,
      conteoTags: { ...s.conteoTags },
    };
  }
  return mapa;
}

export interface ItemRankingBano {
  bano: Bano;
  promedio: number;
  totalResenas: number;
  topTags: Array<{ tag: TagConfort; votos: number; positiva: boolean }>;
}

export function construirRankingBanos(
  banos: Bano[],
  resenasPorBano: Record<string, EstadisticasResenaBano>,
  orden: OrdenRanking,
): ItemRankingBano[] {
  const items: ItemRankingBano[] = [];

  for (const bano of banos) {
    const stats = resenasPorBano[bano.codigo];
    if (!stats || stats.totalResenas <= 0) continue;

    const promedio = Math.min(5, Math.max(1, stats.sumaNotas / stats.totalResenas));
    const topTags = (
      Object.entries(stats.conteoTags) as Array<[TagConfort, number]>
    )
      .filter(([tag, votos]) => TODAS_LAS_TAGS_SET.has(tag) && votos > 0)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
      .slice(0, MAX_TAGS_POR_RESENA)
      .map(([tag, votos]) => ({
        tag,
        votos,
        positiva: esTagPositiva(tag),
      }));

    items.push({
      bano,
      promedio,
      totalResenas: stats.totalResenas,
      topTags,
    });
  }

  items.sort((a, b) => {
    if (orden === 'mejores') {
      const diff = Number(b.promedio.toFixed(2)) - Number(a.promedio.toFixed(2));
      if (diff !== 0) return diff;
      return b.totalResenas - a.totalResenas;
    }
    if (orden === 'peores') {
      const diff = Number(a.promedio.toFixed(2)) - Number(b.promedio.toFixed(2));
      if (diff !== 0) return diff;
      return b.totalResenas - a.totalResenas;
    }
    // 'mas_votados'
    if (b.totalResenas !== a.totalResenas) {
      return b.totalResenas - a.totalResenas;
    }
    return b.promedio - a.promedio;
  });

  return items;
}

export function aplicarNuevaResena(
  prev: Record<string, EstadisticasResenaBano>,
  codigoBano: string,
  nota: number,
  tags: TagConfort[],
): Record<string, EstadisticasResenaBano> {
  const actual = prev[codigoBano] ?? {
    codigoBano,
    sumaNotas: 0,
    totalResenas: 0,
    conteoTags: {},
  };

  const tagsValidas = Array.from(
    new Set(tags.filter((tag) => TODAS_LAS_TAGS_SET.has(tag))),
  ).slice(0, MAX_TAGS_POR_RESENA);

  const nuevoConteo = { ...actual.conteoTags };
  for (const tag of tagsValidas) {
    nuevoConteo[tag] = (nuevoConteo[tag] ?? 0) + 1;
  }

  return {
    ...prev,
    [codigoBano]: {
      codigoBano,
      sumaNotas: actual.sumaNotas + nota,
      totalResenas: actual.totalResenas + 1,
      conteoTags: nuevoConteo,
    },
  };
}
