import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Info,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buscarAlternativaCercana,
  formatHaceTiempo,
  formatPiso,
} from '../data/initialBathrooms';
import {
  Bano,
  CooldownBano,
  EstadisticasResenaBano,
  OrdenRanking,
  SemaforoEstado,
  TabPrincipal,
  TagConfort,
} from '../types/bathroom';
import { getHoraMinutoChile } from '../utils/chileTime';
import { EvaluarConfortModal } from './EvaluarConfortModal';
import { RankingView } from './RankingView';
import { SemaforoBadge } from './SemaforoBadge';

interface ListadoViewProps {
  banos: Bano[];
  resenasPorBano: Record<string, EstadisticasResenaBano>;
  cooldownsPorBano: Record<string, CooldownBano>;
  cicloDiasRestantes: number;
  tabActiva: TabPrincipal;
  now: number;
  resetSignal?: number;
  onCambiarTab: (tab: TabPrincipal) => void;
  onVerDetalle: (codigo: string) => void;
  onReportarBano: (codigo?: string) => void;
  onEnviarResena: (
    codigoBano: string,
    nota: number,
    tags: TagConfort[],
  ) => { ok: boolean; mensaje?: string };
}

interface ParticulaLluvia {
  id: number;
  emoji: string;
  xIdx: number;
  sizeIdx: number;
  delayIdx: number;
  durIdx: number;
}

const EMOJIS_LLUVIA = ['💩', '🧻', '🚽'] as const;

function generarParticulasLluvia(): ParticulaLluvia[] {
  const cantidad = 35 + Math.floor(Math.random() * 11); // 35 a 45 partículas
  const particulas: ParticulaLluvia[] = [];
  for (let i = 0; i < cantidad; i += 1) {
    const delayIdx = Math.floor(Math.random() * 9); // 0s a 0.8s
    // Asegura que delay + duration <= 3.95s para que todas terminen antes de los 4s
    const maxDurIdx = delayIdx >= 7 ? 3 : delayIdx >= 5 ? 4 : 5;
    const durIdx = Math.floor(Math.random() * (maxDurIdx + 1)); // 2.5s a 3.5s
    particulas.push({
      id: i,
      emoji: EMOJIS_LLUVIA[i % EMOJIS_LLUVIA.length],
      xIdx: Math.floor(Math.random() * 20),
      sizeIdx: Math.floor(Math.random() * 6),
      delayIdx,
      durIdx,
    });
  }
  return particulas;
}

function formatCategoriaTipologia(bano: Bano): string {
  if (bano.tipologia.startsWith(bano.categoria)) {
    return bano.tipologia;
  }
  return `${bano.categoria} (${bano.tipologia})`;
}

function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function TarjetaBano({
  bano,
  now,
  onVerDetalle,
  onReportarBano,
  funnelClassName = '',
}: {
  bano: Bano;
  now: number;
  onVerDetalle: (codigo: string) => void;
  onReportarBano: (codigo?: string) => void;
  funnelClassName?: string;
}) {
  const tituloUbicacion =
    bano.piso !== null
      ? `${bano.etiquetaLista} · Piso ${bano.piso}`
      : bano.etiquetaLista;

  const verificadoPorAseo =
    bano.ultimoOrigen === 'aseo' &&
    bano.estado === 'verde' &&
    bano.ultimaValidacionAseoAt !== null &&
    !bano.sinReportesHoy;

  return (
    <li
      className={`flex items-center justify-between gap-3 rounded-2xl bg-[#FFFFFF] px-4 py-3.5 shadow-sm transition-shadow hover:shadow-md dark:border dark:border-[#2F3431] dark:bg-[#1E211F] dark:hover:border-[#FF7A38]/50 ${funnelClassName}`.trim()}
    >
      <button
        type="button"
        onClick={() => onVerDetalle(bano.codigo)}
        className="flex min-w-0 flex-1 flex-col items-start text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F36824] dark:focus-visible:ring-[#FF7A38] rounded-md"
      >
        {/* Línea 1: Ubicación · Piso */}
        <span className="w-[269.922px] max-w-full min-h-[25px] text-base font-bold leading-[25px] text-[#1D2124] dark:text-[#F4F6F5]">
          {tituloUbicacion}
        </span>

        {/* Línea 2: Categoría (Tipología) */}
        <span className="mt-0.5 text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
          {formatCategoriaTipologia(bano)}
        </span>

        {/* Línea 3: Semáforo Estado · Tiempo */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
          <SemaforoBadge
            estado={bano.estado}
            cerradoMantencion={bano.cerradoMantencion}
            estadoRojoDetalle={bano.estadoRojoDetalle}
            tieneAveria={Boolean(bano.averias && bano.averias.length > 0)}
            sinReportesHoy={bano.sinReportesHoy}
            papel={bano.papel}
            jabon={bano.jabon}
            limpieza={bano.limpieza}
          />
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {bano.sinReportesHoy
              ? 'Sin reportes hoy'
              : `Actualizado ${formatHaceTiempo(bano.ultimoReporteAt, now)}`}
          </span>
        </div>

        {verificadoPorAseo && bano.ultimaValidacionAseoAt !== null && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              Verificado por Aseo ·{' '}
              {getHoraMinutoChile(bano.ultimaValidacionAseoAt)}
            </span>
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => onReportarBano(bano.codigo)}
        className="min-h-[40px] self-center rounded-full bg-[#F7F8F7] pl-[14px] pr-[14px] py-2 text-xs font-semibold text-[#1D2124] transition-colors hover:bg-[#F36824]/10 hover:text-[#F36824] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        Reportar
      </button>
    </li>
  );
}

export function ListadoView({
  banos,
  resenasPorBano,
  cooldownsPorBano,
  cicloDiasRestantes,
  tabActiva,
  now,
  resetSignal = 0,
  onCambiarTab,
  onVerDetalle,
  onReportarBano,
  onEnviarResena,
}: ListadoViewProps) {
  const [ordenRanking, setOrdenRanking] = useState<OrdenRanking>('mejores');
  const [modalConfortAbierto, setModalConfortAbierto] = useState(false);
  const [codigoModalConfort, setCodigoModalConfort] = useState<
    string | undefined
  >(undefined);
  const [confirmacionResena, setConfirmacionResena] = useState<string | null>(
    null,
  );
  const confirmTimerRef = useRef<number | null>(null);

  const [particulasLluvia, setParticulasLluvia] = useState<
    ParticulaLluvia[] | null
  >(null);
  const rankingTapTimestampsRef = useRef<number[]>([]);
  const rainCleanupTimerRef = useRef<number | null>(null);
  const [infoCicloAbierto, setInfoCicloAbierto] = useState(false);
  const infoCicloRef = useRef<HTMLDivElement | null>(null);

  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<SemaforoEstado | null>(null);
  const [edificio, setEdificio] = useState<string>('todos');
  const [piso, setPiso] = useState<string>('todos');
  const [categoria, setCategoria] = useState<string>('todas');
  const [ubicacionesAbiertas, setUbicacionesAbiertas] = useState<string[]>([]);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
      }
      if (rainCleanupTimerRef.current !== null) {
        window.clearTimeout(rainCleanupTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (tabActiva !== 'ranking') {
      rankingTapTimestampsRef.current = [];
      if (rainCleanupTimerRef.current !== null) {
        window.clearTimeout(rainCleanupTimerRef.current);
        rainCleanupTimerRef.current = null;
      }
      setParticulasLluvia(null);
      setInfoCicloAbierto(false);
    }
  }, [tabActiva]);

  useEffect(() => {
    if (!infoCicloAbierto) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (infoCicloRef.current && target && !infoCicloRef.current.contains(target)) {
        setInfoCicloAbierto(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoCicloAbierto(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [infoCicloAbierto]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setOrdenRanking('mejores');
    setModalConfortAbierto(false);
    setConfirmacionResena(null);
    setParticulasLluvia(null);
    setInfoCicloAbierto(false);
    rankingTapTimestampsRef.current = [];
    if (rainCleanupTimerRef.current !== null) {
      window.clearTimeout(rainCleanupTimerRef.current);
      rainCleanupTimerRef.current = null;
    }
    setBuscadorAbierto(false);
    setTextoBusqueda('');
    setEstadoFiltro(null);
    setEdificio('todos');
    setPiso('todos');
    setCategoria('todas');
    setUbicacionesAbiertas([]);
  }, [resetSignal]);

  const handleRankingTabClick = () => {
    if (tabActiva !== 'ranking') {
      rankingTapTimestampsRef.current = [];
      onCambiarTab('ranking');
      return;
    }

    if (particulasLluvia !== null) return;

    const ahora = performance.now();
    const prevTaps = rankingTapTimestampsRef.current;

    if (prevTaps.length > 0 && ahora - prevTaps[prevTaps.length - 1] < 300) {
      const nextTaps = [...prevTaps, ahora];
      if (nextTaps.length >= 3) {
        rankingTapTimestampsRef.current = [];
        navigator.vibrate?.([40, 30, 40]);
        setParticulasLluvia(generarParticulasLluvia());
        if (rainCleanupTimerRef.current !== null) {
          window.clearTimeout(rainCleanupTimerRef.current);
        }
        rainCleanupTimerRef.current = window.setTimeout(() => {
          setParticulasLluvia(null);
          rainCleanupTimerRef.current = null;
        }, 4000);
        return;
      }
      rankingTapTimestampsRef.current = nextTaps;
    } else {
      rankingTapTimestampsRef.current = [ahora];
    }
  };

  const handleAbrirModalConfort = (codigo?: string) => {
    setCodigoModalConfort(codigo);
    setModalConfortAbierto(true);
  };

  const handleConfirmarResena = (
    codigoBano: string,
    nota: number,
    tags: TagConfort[],
  ): { ok: boolean; mensaje?: string } => {
    const res = onEnviarResena(codigoBano, nota, tags);
    if (!res.ok) {
      return res;
    }
    const bano = banos.find((b) => b.codigo === codigoBano);
    const nombre = bano
      ? `${bano.etiquetaLista} · ${formatPiso(bano.piso)}`
      : codigoBano;
    setConfirmacionResena(
      `Evaluación registrada para ${nombre}. El ranking se actualizó en tiempo real.`,
    );
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
    }
    confirmTimerRef.current = window.setTimeout(() => {
      setConfirmacionResena(null);
      confirmTimerRef.current = null;
    }, 4000);
    return res;
  };

  const edificiosDisponibles = useMemo(
    () => Array.from(new Set(banos.map((b) => b.edificio))),
    [banos],
  );

  const banosPorEdificio = useMemo(() => {
    if (edificio === 'todos') return banos;
    return banos.filter((b) => b.edificio === edificio);
  }, [banos, edificio]);

  const pisosNumericosDisponibles = useMemo(
    () =>
      Array.from(
        new Set(
          banosPorEdificio
            .map((b) => b.piso)
            .filter((p): p is number => p !== null),
        ),
      ).sort((a, b) => a - b),
    [banosPorEdificio],
  );

  const hayPisoSinEspecificar = useMemo(
    () => banosPorEdificio.some((b) => b.piso === null),
    [banosPorEdificio],
  );

  const banosPorEdificioYPiso = useMemo(() => {
    return banosPorEdificio.filter((b) => {
      if (piso === 'sin-especificar') return b.piso === null;
      if (piso !== 'todos') return String(b.piso) === piso;
      return true;
    });
  }, [banosPorEdificio, piso]);

  const categoriasDisponibles = useMemo(
    () => Array.from(new Set(banosPorEdificioYPiso.map((b) => b.categoria))),
    [banosPorEdificioYPiso],
  );

  const handleEdificioChange = (nuevoEdificio: string) => {
    setEdificio(nuevoEdificio);
    const enEdificio =
      nuevoEdificio === 'todos'
        ? banos
        : banos.filter((b) => b.edificio === nuevoEdificio);

    const pisoValido =
      piso === 'todos' ||
      (piso === 'sin-especificar'
        ? enEdificio.some((b) => b.piso === null)
        : enEdificio.some((b) => String(b.piso) === piso));
    const nextPiso = pisoValido ? piso : 'todos';
    if (!pisoValido) {
      setPiso('todos');
    }

    const enEdificioYPiso = enEdificio.filter((b) => {
      if (nextPiso === 'sin-especificar') return b.piso === null;
      if (nextPiso !== 'todos') return String(b.piso) === nextPiso;
      return true;
    });
    const categoriaValida =
      categoria === 'todas' ||
      enEdificioYPiso.some((b) => b.categoria === categoria);
    if (!categoriaValida) {
      setCategoria('todas');
    }
  };

  const handlePisoChange = (nuevoPiso: string) => {
    setPiso(nuevoPiso);
    const enEdificioYPiso = banosPorEdificio.filter((b) => {
      if (nuevoPiso === 'sin-especificar') return b.piso === null;
      if (nuevoPiso !== 'todos') return String(b.piso) === nuevoPiso;
      return true;
    });
    const categoriaValida =
      categoria === 'todas' ||
      enEdificioYPiso.some((b) => b.categoria === categoria);
    if (!categoriaValida) {
      setCategoria('todas');
    }
  };

  const queryNormalizada = normalizarTexto(textoBusqueda.trim());

  const hayFiltros =
    queryNormalizada.length > 0 ||
    estadoFiltro !== null ||
    edificio !== 'todos' ||
    piso !== 'todos' ||
    categoria !== 'todas';

  const filtrados = useMemo(() => {
    return banos.filter((b) => {
      if (estadoFiltro !== null && b.estado !== estadoFiltro) return false;
      if (edificio !== 'todos' && b.edificio !== edificio) return false;
      if (piso === 'sin-especificar' && b.piso !== null) return false;
      if (
        piso !== 'todos' &&
        piso !== 'sin-especificar' &&
        String(b.piso) !== piso
      ) {
        return false;
      }
      if (categoria !== 'todas' && b.categoria !== categoria) return false;
      if (queryNormalizada.length > 0) {
        const textoBano = normalizarTexto(
          `${b.edificio} ${b.etiquetaLista} ${formatPiso(b.piso)} ${b.categoria} ${b.tipologia} ${b.codigo}`,
        );
        if (!textoBano.includes(queryNormalizada)) return false;
      }
      return true;
    });
  }, [banos, estadoFiltro, edificio, piso, categoria, queryNormalizada]);

  const gruposPorUbicacion = useMemo(() => {
    const mapa = new Map<string, Bano[]>();
    for (const b of banos) {
      const lista = mapa.get(b.edificio) ?? [];
      lista.push(b);
      mapa.set(b.edificio, lista);
    }

    return Array.from(mapa.entries()).map(([nombreEdificio, items]) => {
      const ordenados = [...items].sort((a, b) => {
        const pisoA = a.piso ?? 99;
        const pisoB = b.piso ?? 99;
        if (pisoA !== pisoB) return pisoA - pisoB;
        return a.etiquetaLista.localeCompare(b.etiquetaLista, 'es');
      });

      const verdes = ordenados.filter((i) => i.estado === 'verde').length;
      const amarillos = ordenados.filter((i) => i.estado === 'amarillo').length;
      const rojos = ordenados.filter((i) => i.estado === 'rojo').length;

      return {
        edificio: nombreEdificio,
        banos: ordenados,
        verdes,
        amarillos,
        rojos,
      };
    });
  }, [banos]);

  const todosEnRojo =
    filtrados.length > 0 && filtrados.every((b) => b.estado === 'rojo');

  const alternativa = useMemo(() => {
    if (filtrados.length === 0 || todosEnRojo) {
      return buscarAlternativaCercana(banos, edificio, piso, categoria);
    }
    return null;
  }, [banos, filtrados.length, todosEnRojo, edificio, piso, categoria]);

  const resumen = useMemo(() => {
    let verdes = 0;
    let amarillos = 0;
    let rojos = 0;
    for (const b of banos) {
      if (b.estado === 'verde') verdes += 1;
      else if (b.estado === 'amarillo') amarillos += 1;
      else rojos += 1;
    }
    return { total: banos.length, verdes, amarillos, rojos };
  }, [banos]);

  const limpiarFiltros = () => {
    setTextoBusqueda('');
    setEstadoFiltro(null);
    setEdificio('todos');
    setPiso('todos');
    setCategoria('todas');
  };

  const toggleEstadoFiltro = (estado: SemaforoEstado) => {
    setEstadoFiltro((prev) => (prev === estado ? null : estado));
  };

  const toggleUbicacion = (nombreEdificio: string) => {
    setUbicacionesAbiertas((prev) =>
      prev.includes(nombreEdificio)
        ? prev.filter((item) => item !== nombreEdificio)
        : [...prev, nombreEdificio],
    );
  };

  return (
    <div
      className={`mx-auto max-w-6xl px-4 pt-5 md:px-6 md:pb-8 ${
        tabActiva === 'envivo' ? 'pb-20' : 'pb-6'
      }`}
    >
      {/* Cabecera dinámica según pestaña activa */}
      <div>
        <div className="flex items-center justify-between gap-3">
          <h1
            className={`${
              tabActiva === 'envivo' ? 'funnel-item funnel-delay-11 ' : ''
            }text-[26px] font-extrabold leading-[1.18] tracking-tight text-[#1D2124] dark:text-[#F4F6F5] sm:text-[28px]`}
          >
            {tabActiva === 'ranking'
              ? '¿Qué tal estuvo el trámite?'
              : 'Tu UAH-ter al instante'}
          </h1>

          {tabActiva === 'ranking' && (
            <div ref={infoCicloRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setInfoCicloAbierto((prev) => !prev)}
                aria-expanded={infoCicloAbierto}
                aria-controls="popover-ciclo-ranking"
                aria-label="Información sobre el reinicio del ranking"
                className={`inline-flex w-7 h-7 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F36824] dark:focus-visible:ring-[#FF7A38] ${
                  infoCicloAbierto
                    ? 'bg-[#F36824]/15 ring-1 ring-[#F36824]/35 dark:bg-[#FF7A38]/20 dark:ring-[#FF7A38]/40'
                    : 'bg-[#E2E5E3]/60 text-[#5C6360] hover:bg-[#E2E5E3] hover:text-[#1D2124] dark:border dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#9CA3AF] dark:hover:text-[#F4F6F5]'
                }`}
              >
                <Info
                  size={16}
                  className={`transition-colors ${
                    infoCicloAbierto
                      ? 'text-[#F36824] dark:text-[#FF7A38]'
                      : 'text-current'
                  }`}
                  aria-hidden="true"
                />
              </button>

              {infoCicloAbierto && (
                <div
                  id="popover-ciclo-ranking"
                  role="dialog"
                  aria-labelledby="popover-ciclo-titulo"
                  className="absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#E2E5E3] bg-[#FFFFFF] p-4 shadow-lg dark:border-[#2F3431] dark:bg-[#1E211F] sm:w-80"
                >
                  <p
                    id="popover-ciclo-titulo"
                    className="text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]"
                  >
                    Borrón y cuenta nueva
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C6360] dark:text-[#9CA3AF]">
                    Cada 15 días tiramos la cadena del ranking (días 1 y 16) para
                    que los baños arreglados tengan su segunda oportunidad.
                  </p>
                  <p className="mt-3 border-t border-[#E2E5E3]/70 pt-2.5 text-xs font-medium text-[#5C6360] tabular-nums dark:border-[#2F3431] dark:text-[#9CA3AF]">
                    Próximo reinicio en{' '}
                    <span className="font-semibold text-[#F36824] dark:text-[#FF7A38]">
                      {cicloDiasRestantes}{' '}
                      {cicloDiasRestantes === 1 ? 'día' : 'días'}
                    </span>
                    .
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        <p
          className={`${
            tabActiva === 'envivo' ? 'funnel-item funnel-delay-10 ' : ''
          }mt-1.5 text-[14px] font-normal text-[#5C6360] dark:text-[#9CA3AF]`}
        >
          {tabActiva === 'ranking'
            ? "Deja tu review pa' guiar a la comunidad en momentos críticos."
            : 'Estado en vivo de los baños del campus, actualizado por la comunidad.'}
        </p>
      </div>

      {/* Control de Pestañas Segmentadas (Tab Switcher) */}
      <div
        role="tablist"
        aria-label="Modo de visualización"
        className={`${
          tabActiva === 'envivo' ? 'funnel-item funnel-delay-9 ' : ''
        }mt-4 grid grid-cols-2 rounded-full bg-[#E2E5E3]/50 p-1 dark:border dark:border-[#2F3431] dark:bg-[#1E211F]`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === 'envivo'}
          onClick={() => onCambiarTab('envivo')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
            tabActiva === 'envivo'
              ? 'bg-[#FFFFFF] text-[#1D2124] shadow-xs dark:bg-[#2F3431] dark:text-[#F4F6F5]'
              : 'text-[#5C6360] hover:text-[#1D2124] dark:text-[#9CA3AF] dark:hover:text-[#F4F6F5]'
          }`}
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0F9D58] dark:bg-[#4ADE80]"
          />
          <span>En vivo</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tabActiva === 'ranking'}
          onClick={handleRankingTabClick}
          className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition-all touch-manipulation select-none cursor-pointer ${
            tabActiva === 'ranking'
              ? 'bg-[#FFFFFF] text-[#1D2124] shadow-xs dark:bg-[#2F3431] dark:text-[#F4F6F5]'
              : 'text-[#5C6360] hover:text-[#1D2124] dark:text-[#9CA3AF] dark:hover:text-[#F4F6F5]'
          }`}
        >
          <Trophy
            className="h-4 w-4 shrink-0 text-[#F36824] dark:text-[#FF7A38]"
            aria-hidden="true"
          />
          <span>Ranking</span>
        </button>
      </div>

      {tabActiva === 'ranking' ? (
        <RankingView
          banos={banos}
          resenasPorBano={resenasPorBano}
          orden={ordenRanking}
          cicloDiasRestantes={cicloDiasRestantes}
          confirmacionMensaje={confirmacionResena}
          onCambiarOrden={setOrdenRanking}
          onAbrirModalConfort={handleAbrirModalConfort}
          onVerDetalle={onVerDetalle}
        />
      ) : (
        <>
          {/* Buscador horizontal en cápsula + botón circular sólido en naranja UAH */}
          <div className="funnel-item funnel-delay-8 mt-4 flex items-center gap-2.5">
            <div className="flex h-12 flex-1 items-center gap-2.5 rounded-full bg-[#FFFFFF] px-4 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-[#F36824]/30 dark:border dark:border-[#2F3431] dark:bg-[#1E211F] dark:focus-within:ring-[#FF7A38]/30">
              <Search
                className="h-4 w-4 shrink-0 text-[#5C6360] dark:text-[#9CA3AF]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={textoBusqueda}
                onChange={(e) => setTextoBusqueda(e.target.value)}
                placeholder="Buscar y filtrar"
                aria-label="Buscar y filtrar baños"
                className="w-full bg-transparent text-[14px] font-normal text-[#1D2124] placeholder:text-[#5C6360] focus:outline-none dark:text-[#F4F6F5] dark:placeholder:text-[#9CA3AF]"
              />
              {textoBusqueda && (
                <button
                  type="button"
                  onClick={() => setTextoBusqueda('')}
                  aria-label="Limpiar búsqueda"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#5C6360] hover:bg-[#F7F8F7] hover:text-[#1D2124] dark:text-[#9CA3AF] dark:hover:bg-[#121413] dark:hover:text-[#F4F6F5] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setBuscadorAbierto((v) => !v)}
              aria-expanded={buscadorAbierto}
              aria-label={
                buscadorAbierto
                  ? 'Ocultar filtros por ubicación'
                  : 'Mostrar filtros por ubicación'
              }
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F36824] text-white shadow-sm transition-all hover:bg-[#D95617] active:scale-95 dark:bg-[#FF7A38] dark:hover:bg-[#FF8C52] cursor-pointer ${
                buscadorAbierto ||
                edificio !== 'todos' ||
                piso !== 'todos' ||
                categoria !== 'todas'
                  ? 'ring-2 ring-[#F36824]/35 ring-offset-2 ring-offset-[#F7F8F7] dark:ring-[#FF7A38]/40 dark:ring-offset-[#121413]'
                  : ''
              }`}
            >
              <SlidersHorizontal className="h-4 w-4 text-white" aria-hidden="true" />
            </button>
          </div>

          {/* 3 tarjetas métricas compactas de filtro rápido */}
          <div
            role="group"
            aria-label="Filtro rápido por estado"
            className="mt-4 grid grid-cols-3 gap-2"
          >
            <button
              type="button"
              onClick={() => toggleEstadoFiltro('verde')}
              aria-pressed={estadoFiltro === 'verde'}
              className={`funnel-item funnel-delay-7 flex flex-col items-start justify-between rounded-2xl px-3 py-3 text-left transition-all cursor-pointer ${
                estadoFiltro === 'verde'
                  ? 'bg-[#DCFCE7] text-[#15803D] ring-2 ring-[#15803D]/35 dark:bg-[#4ADE80]/25 dark:text-[#4ADE80] dark:ring-[#4ADE80]/45'
                  : 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]/80 dark:bg-[#4ADE80]/15 dark:text-[#4ADE80] dark:hover:bg-[#4ADE80]/25'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="font-bold text-lg leading-none tabular-nums">
                  {resumen.verdes}
                </span>
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#15803D] dark:text-[#4ADE80]"
                  aria-hidden="true"
                />
              </div>
              <span className="mt-1.5 text-xs font-medium leading-tight">
                Libres
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleEstadoFiltro('amarillo')}
              aria-pressed={estadoFiltro === 'amarillo'}
              className={`funnel-item funnel-delay-6 flex flex-col items-start justify-between rounded-2xl px-3 py-3 text-left transition-all cursor-pointer ${
                estadoFiltro === 'amarillo'
                  ? 'bg-[#FEF3C7] text-[#B45309] ring-2 ring-[#B45309]/35 dark:bg-[#FBBF24]/25 dark:text-[#FBBF24] dark:ring-[#FBBF24]/45'
                  : 'bg-[#FEF3C7] text-[#B45309] hover:bg-[#FDE68A]/70 dark:bg-[#FBBF24]/15 dark:text-[#FBBF24] dark:hover:bg-[#FBBF24]/25'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="font-bold text-lg leading-none tabular-nums">
                  {resumen.amarillos}
                </span>
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FBBF24]"
                  aria-hidden="true"
                />
              </div>
              <span className="mt-1.5 text-xs font-medium leading-tight">
                Con alerta
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleEstadoFiltro('rojo')}
              aria-pressed={estadoFiltro === 'rojo'}
              className={`funnel-item funnel-delay-6 flex flex-col items-start justify-between rounded-2xl px-3 py-3 text-left transition-all cursor-pointer ${
                estadoFiltro === 'rojo'
                  ? 'bg-[#FEE2E2] text-[#B91C1C] ring-2 ring-[#B91C1C]/35 dark:bg-[#F87171]/25 dark:text-[#F87171] dark:ring-[#F87171]/45'
                  : 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA]/70 dark:bg-[#F87171]/15 dark:text-[#F87171] dark:hover:bg-[#F87171]/25'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="font-bold text-lg leading-none tabular-nums">
                  {resumen.rojos}
                </span>
                <XCircle
                  className="h-4 w-4 shrink-0 text-[#B91C1C] dark:text-[#F87171]"
                  aria-hidden="true"
                />
              </div>
              <span className="mt-1.5 text-xs font-medium leading-tight">
                Cerrados
              </span>
            </button>
          </div>

      {/* Panel de filtros desplegable */}
      {buscadorAbierto && (
        <section
          aria-label="Filtros de búsqueda"
          className="funnel-item funnel-delay-6 mt-4 rounded-2xl bg-[#FFFFFF] p-4 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F]"
        >
          <div className="flex items-center justify-between gap-2 pb-3">
            <span className="text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]">
              Filtrar baños
            </span>
            <button
              type="button"
              onClick={() => setBuscadorAbierto(false)}
              className="inline-flex min-h-[36px] items-center gap-1 text-[13px] font-medium text-[#5C6360] hover:text-[#F36824] dark:text-[#9CA3AF] dark:hover:text-[#FF7A38] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cerrar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:gap-3">
            <div>
              <label
                htmlFor="filtro-edificio"
                className="mb-1 block text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]"
              >
                Edificio
              </label>
              <select
                id="filtro-edificio"
                value={edificio}
                onChange={(e) => handleEdificioChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-2.5 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38] dark:focus:bg-[#121413]"
              >
                <option value="todos">Todos</option>
                {edificiosDisponibles.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filtro-piso"
                className="mb-1 block text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]"
              >
                Piso
              </label>
              <select
                id="filtro-piso"
                value={piso}
                onChange={(e) => handlePisoChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-2.5 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38] dark:focus:bg-[#121413]"
              >
                <option value="todos">Todos</option>
                {pisosNumericosDisponibles.map((p) => (
                  <option key={p} value={String(p)}>
                    Piso {p}
                  </option>
                ))}
                {hayPisoSinEspecificar && (
                  <option value="sin-especificar">Sin especificar</option>
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="filtro-categoria"
                className="mb-1 block text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]"
              >
                Categoría
              </label>
              <select
                id="filtro-categoria"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-2.5 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38] dark:focus:bg-[#121413]"
              >
                <option value="todas">Todas</option>
                {categoriasDisponibles.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {hayFiltros && (
            <div className="mt-3 flex items-center justify-between border-t border-[#E2E5E3] pt-3 text-xs text-[#5C6360] dark:border-[#2F3431] dark:text-[#9CA3AF]">
              <span className="tabular-nums">
                Mostrando {filtrados.length} de {banos.length} baños
              </span>
              <button
                type="button"
                onClick={limpiarFiltros}
                className="font-semibold text-[#F36824] underline underline-offset-2 hover:text-[#D95617] dark:text-[#FF7A38] dark:hover:text-[#FF8C52] cursor-pointer"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </section>
      )}

      {/* Barra resumen cuando hay filtros activos y el panel está cerrado */}
      {hayFiltros && !buscadorAbierto && (
        <div className="funnel-item funnel-delay-6 mt-4 flex items-center justify-between text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
          <span className="tabular-nums">
            Resultados filtrados: {filtrados.length} de {banos.length} baños
          </span>
          <button
            type="button"
            onClick={limpiarFiltros}
            className="font-semibold text-[#F36824] underline underline-offset-2 hover:text-[#D95617] dark:text-[#FF7A38] dark:hover:text-[#FF8C52] cursor-pointer"
          >
            Ver por ubicación
          </button>
        </div>
      )}

      {/* Modo 1: Resultados filtrados activos */}
      {hayFiltros ? (
        <>
          {todosEnRojo && estadoFiltro !== 'rojo' && alternativa && (
            <div
              role="status"
              className="funnel-item funnel-delay-5 mt-5 flex flex-col gap-3 rounded-2xl bg-[#FEF3C7] p-4 shadow-sm dark:border dark:border-[#FBBF24]/30 dark:bg-[#FBBF24]/15 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309] dark:text-[#FBBF24]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-[#B45309] dark:text-[#FBBF24]">
                    Los baños consultados no están operativos
                  </p>
                  <p className="mt-0.5 text-[13px] font-normal text-[#B45309]/90 dark:text-[#F4F6F5]">
                    Alternativa operativa cercana:{' '}
                    <strong className="font-semibold text-[#B45309] dark:text-[#F4F6F5]">
                      {alternativa.bano.etiquetaLista} ·{' '}
                      {formatPiso(alternativa.bano.piso)}
                    </strong>{' '}
                    ({alternativa.bano.categoria}).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onVerDetalle(alternativa.bano.codigo)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#F36824] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ver alternativa</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {filtrados.length === 0 ? (
            <div className="funnel-item funnel-delay-4 mt-6 rounded-2xl bg-[#FFFFFF] p-6 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F]">
              <h2 className="text-[17px] font-bold text-[#1D2124] dark:text-[#F4F6F5]">
                No existen baños para esta búsqueda
              </h2>
              <p className="mt-1 text-[14px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
                No hay recintos que coincidan con{' '}
                {queryNormalizada ? `"${textoBusqueda.trim()}"` : 'los filtros seleccionados'}.
              </p>

              {alternativa && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#F7F8F7] p-4 dark:border dark:border-[#2F3431] dark:bg-[#121413] sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                      Opción más cercana disponible
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]">
                      {alternativa.bano.etiquetaLista} ·{' '}
                      {formatPiso(alternativa.bano.piso)} ·{' '}
                      {formatCategoriaTipologia(alternativa.bano)}
                    </p>
                    <div className="mt-1">
                      <SemaforoBadge
                        estado={alternativa.bano.estado}
                        cerradoMantencion={alternativa.bano.cerradoMantencion}
                        estadoRojoDetalle={alternativa.bano.estadoRojoDetalle}
                        tieneAveria={Boolean(
                          alternativa.bano.averias &&
                            alternativa.bano.averias.length > 0,
                        )}
                        sinReportesHoy={alternativa.bano.sinReportesHoy}
                        papel={alternativa.bano.papel}
                        jabon={alternativa.bano.jabon}
                        limpieza={alternativa.bano.limpieza}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onVerDetalle(alternativa.bano.codigo)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#F36824] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Ver baño</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={limpiarFiltros}
                className="mt-4 min-h-[44px] rounded-full bg-[#F7F8F7] px-4 py-2 text-sm font-semibold text-[#1D2124] hover:text-[#F36824] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] cursor-pointer"
              >
                Volver a ubicaciones
              </button>
            </div>
          ) : (
            <ul className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {filtrados.map((bano, idx) => {
                const len = filtrados.length;
                const step = Math.max(
                  1,
                  Math.min(
                    5,
                    Math.round(
                      1 + ((len - 1 - idx) / Math.max(1, len - 1)) * 4,
                    ),
                  ),
                );
                return (
                  <TarjetaBano
                    key={bano.codigo}
                    bano={bano}
                    now={now}
                    onVerDetalle={onVerDetalle}
                    onReportarBano={onReportarBano}
                    funnelClassName={`funnel-item funnel-delay-${step}`}
                  />
                );
              })}
            </ul>
          )}
        </>
      ) : (
        /* Modo 2 (por defecto): Agrupado y colapsado por ubicación con barra lateral proporcional */
        <div className="mt-5 space-y-3">
          {gruposPorUbicacion.map((grupo, idx) => {
            const len = gruposPorUbicacion.length;
            const delayStep = Math.max(
              1,
              Math.min(
                5,
                Math.round(1 + ((len - 1 - idx) / Math.max(1, len - 1)) * 4),
              ),
            );
            const estaAbierto = ubicacionesAbiertas.includes(grupo.edificio);
            const resumenPartes: string[] = [];
            if (grupo.verdes > 0)
              resumenPartes.push(`${grupo.verdes} disp.`);
            if (grupo.amarillos > 0)
              resumenPartes.push(`${grupo.amarillos} sin insumos`);
            if (grupo.rojos > 0)
              resumenPartes.push(`${grupo.rojos} cerrados/mant.`);

            const total = grupo.banos.length || 1;
            const hVerde = (grupo.verdes / total) * 100;
            const hAmarillo = (grupo.amarillos / total) * 100;
            const hRojo = (grupo.rojos / total) * 100;

            return (
              <section
                key={grupo.edificio}
                className={`funnel-item funnel-delay-${delayStep} overflow-hidden rounded-2xl bg-[#FFFFFF] shadow-sm transition-shadow hover:shadow-md dark:border dark:border-[#2F3431] dark:bg-[#1E211F]`}
              >
                <button
                  type="button"
                  onClick={() => toggleUbicacion(grupo.edificio)}
                  aria-expanded={estaAbierto}
                  className="flex min-h-[72px] w-full items-stretch justify-between gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-[#F7F8F7]/60 dark:hover:bg-[#252A27] cursor-pointer"
                >
                  <div className="flex min-w-0 flex-1 items-stretch gap-3.5">
                    {/* Barra vertical segmentada izquierda (width: 8px, rounded-full) */}
                    <svg
                      width="8"
                      viewBox="0 0 8 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="w-2 shrink-0 self-stretch overflow-hidden rounded-full bg-[#E2E5E3] dark:bg-[#2F3431]"
                    >
                      {hVerde > 0 && (
                        <rect
                          x={0}
                          y={0}
                          width={8}
                          height={hVerde}
                          className="fill-[#16A34A] dark:fill-[#4ADE80]"
                        />
                      )}
                      {hAmarillo > 0 && (
                        <rect
                          x={0}
                          y={hVerde}
                          width={8}
                          height={hAmarillo}
                          className="fill-[#D97706] dark:fill-[#FBBF24]"
                        />
                      )}
                      {hRojo > 0 && (
                        <rect
                          x={0}
                          y={hVerde + hAmarillo}
                          width={8}
                          height={hRojo}
                          className="fill-[#DC2626] dark:fill-[#F87171]"
                        />
                      )}
                    </svg>

                    <div className="min-w-0 flex-1 self-center">
                      <h2 className="text-[17px] font-bold leading-snug text-[#1D2124] dark:text-[#F4F6F5] truncate">
                        {grupo.edificio}
                      </h2>
                      <p className="mt-0.5 text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF] tabular-nums">
                        {grupo.banos.length}{' '}
                        {grupo.banos.length === 1 ? 'baño' : 'baños'}
                        {resumenPartes.length > 0 && (
                          <>
                            {' '}
                            <span aria-hidden="true">·</span>{' '}
                            {resumenPartes.join(' · ')}
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {estaAbierto ? (
                    <ChevronDown
                      className="h-5 w-5 shrink-0 self-center text-[#F36824] dark:text-[#FF7A38]"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronRight
                      className="h-5 w-5 shrink-0 self-center text-[#F36824] dark:text-[#FF7A38]"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {estaAbierto && (
                  <div className="border-t border-[#E2E5E3]/70 bg-[#F7F8F7] p-3 dark:border-[#2F3431] dark:bg-[#121413]">
                    <ul className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
                      {grupo.banos.map((bano) => (
                        <TarjetaBano
                          key={bano.codigo}
                          bano={bano}
                          now={now}
                          onVerDetalle={onVerDetalle}
                          onReportarBano={onReportarBano}
                        />
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* Pie de página institucional discreto y centrado */}
      <footer
        className={`${
          tabActiva === 'envivo' ? 'funnel-item funnel-delay-0 ' : ''
        }mt-8 border-t border-[#E2E5E3] pt-6 pb-4 text-center text-xs text-[#5C6360] dark:border-[#2F3431] dark:text-[#9CA3AF]`}
      >
        <p className="font-semibold">
          © 2026{' '}
          <span className="text-[#F36824] dark:text-[#FF7A38]">UAH-ter</span>{' '}
          · Universidad Alberto Hurtado
        </p>
        <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 font-normal">
          <span>Desarrollado por</span>
          <span>Mihael Zegers</span>
          <span aria-hidden="true">·</span>
          <span>Manuel Urrutia</span>
          <span aria-hidden="true">·</span>
          <span>Javier Chacana</span>
          <span aria-hidden="true">·</span>
          <span>Gaspar Muñoz</span>
          <span aria-hidden="true">·</span>
          <span>Vicente Quezada</span>
        </p>
      </footer>

      {/* Botón inferior fijo en móvil (<= 15% altura) */}
      {tabActiva === 'envivo' && (
        <div className="funnel-item funnel-delay-0 fixed bottom-0 left-0 right-0 z-20 border-t border-[#E2E5E3]/70 bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur-md dark:border-[#2F3431] dark:bg-[#1E211F]/95 md:hidden">
          <button
            type="button"
            onClick={() => onReportarBano()}
            className="flex h-12 w-full items-center justify-center rounded-full bg-[#F36824] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] active:scale-[0.98]"
          >
            Reportar estado
          </button>
        </div>
      )}

      {/* Modal de Evaluación Rápida (+ Evaluar confort) */}
      <EvaluarConfortModal
        abierto={modalConfortAbierto}
        banos={banos}
        codigoInicial={codigoModalConfort}
        cooldownsPorBano={cooldownsPorBano}
        now={now}
        onCerrar={() => setModalConfortAbierto(false)}
        onEnviarResena={handleConfirmarResena}
      />

      {/* Lluvia visual exclusiva de Ranking (35-45 partículas, limpieza automática a los 4s) */}
      {particulasLluvia && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          {particulasLluvia.map((p) => (
            <span
              key={p.id}
              className={`emoji-rain-particle rain-x-${p.xIdx} rain-size-${p.sizeIdx} rain-delay-${p.delayIdx} rain-dur-${p.durIdx}`}
            >
              {p.emoji}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
