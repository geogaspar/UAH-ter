import { useEffect, useMemo, useRef, useState } from 'react';
import { DetalleView } from './components/DetalleView';
import { ListadoView } from './components/ListadoView';
import { ReportarView } from './components/ReportarView';
import { TopNav } from './components/TopNav';
import { ValidacionAseoView } from './components/ValidacionAseoView';
import {
  aplicarReporteEstudiante,
  aplicarValidacionAseo,
  COOLDOWN_DISPOSITIVO_MS,
  createInitialBathrooms,
  normalizarBanosTemporales,
} from './data/initialBathrooms';
import {
  aplicarNuevaResena,
  createInitialReviewsMap,
} from './data/initialReviews';
import {
  Bano,
  CooldownBano,
  EstadisticasResenaBano,
  EstadoRojoDetalle,
  SemaforoEstado,
  TabPrincipal,
  TagConfort,
  TipoAveria,
  VistaActiva,
} from './types/bathroom';
import { getCicloQuincenalInfo, getFechaChile } from './utils/chileTime';

const STORAGE_KEY = 'uah-ter-mvp-banos-v3';
const RESENAS_STORAGE_KEY = 'uah-ter-mvp-resenas-v2';
const DAILY_DATE_KEY = 'uah-ter-daily-date-v1';
const RANKING_CYCLE_KEY = 'uah-ter-ranking-cycle-v1';
const COOLDOWN_STORAGE_KEY = 'uah-ter-cooldowns-v1';
const THEME_STORAGE_KEY = 'uah-ter-theme';
const CODIGO_POR_DEFECTO = 'Salas-A-2-Hom';
const FLUSH_AUDIO_SRC = '/assets/aistudio/SFX_UAHter_2adbffe9.mp3';

type TemaApp = 'light' | 'dark';
type FunnelPhase = 'idle' | 'drain' | 'empty' | 'reappear';

function cargarTemaInicial(): TemaApp {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignorar si localStorage no está disponible
  }
  return 'light';
}

function cargarBanosIniciales(): Bano[] {
  const ahora = Date.now();
  let base: Bano[] | null = null;
  let ultimaFechaGuardada: string | null = null;

  try {
    ultimaFechaGuardada = localStorage.getItem(DAILY_DATE_KEY);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Bano[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        base = parsed;
      }
    }
  } catch {
    // Si localStorage no está disponible, se usan los datos iniciales
  }

  if (!base) {
    const fechaActual = getFechaChile(ahora);
    try {
      localStorage.setItem(DAILY_DATE_KEY, fechaActual);
    } catch {
      // Ignorar
    }
    return createInitialBathrooms(ahora);
  }

  const normalizado = normalizarBanosTemporales(
    base,
    ahora,
    ultimaFechaGuardada,
  );
  try {
    localStorage.setItem(DAILY_DATE_KEY, normalizado.fechaActual);
  } catch {
    // Ignorar
  }
  return normalizado.banos;
}

function cargarResenasIniciales(): Record<string, EstadisticasResenaBano> {
  const ahora = Date.now();
  const cicloActual = getCicloQuincenalInfo(ahora);

  try {
    const cicloGuardado = localStorage.getItem(RANKING_CYCLE_KEY);
    if (cicloGuardado && cicloGuardado !== cicloActual.cycleId) {
      localStorage.setItem(RANKING_CYCLE_KEY, cicloActual.cycleId);
      localStorage.setItem(RESENAS_STORAGE_KEY, JSON.stringify({}));
      return {};
    }
    if (!cicloGuardado) {
      localStorage.setItem(RANKING_CYCLE_KEY, cicloActual.cycleId);
    }

    const raw = localStorage.getItem(RESENAS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<
        string,
        EstadisticasResenaBano
      >;
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // Si localStorage no está disponible, se usan las reseñas iniciales
  }
  return createInitialReviewsMap();
}

function cargarCooldownsIniciales(): Record<string, CooldownBano> {
  try {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, CooldownBano>;
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch {
    // Ignorar
  }
  return {};
}

function leerParametrosIniciales(banos: Bano[]): {
  vista: VistaActiva;
  codigoSeleccionado: string;
} {
  if (typeof window === 'undefined') {
    return { vista: 'lista', codigoSeleccionado: CODIGO_POR_DEFECTO };
  }
  const params = new URLSearchParams(window.location.search);
  const vistaParam = params.get('vista');
  const codigoParamRaw = (params.get('codigo') ?? '').trim();
  const banoCoincidente = banos.find(
    (b) => b.codigo.toUpperCase() === codigoParamRaw.toUpperCase(),
  );
  const codigoResuelto = banoCoincidente?.codigo ?? codigoParamRaw;

  if (vistaParam === 'reportar') {
    return {
      vista: 'reportar',
      codigoSeleccionado: codigoResuelto || CODIGO_POR_DEFECTO,
    };
  }
  if (vistaParam === 'aseo') {
    return {
      vista: 'aseo',
      codigoSeleccionado: codigoResuelto || CODIGO_POR_DEFECTO,
    };
  }
  if (banoCoincidente) {
    return { vista: 'detalle', codigoSeleccionado: banoCoincidente.codigo };
  }
  return { vista: 'lista', codigoSeleccionado: CODIGO_POR_DEFECTO };
}

export default function App() {
  const [banos, setBanos] = useState<Bano[]>(cargarBanosIniciales);
  const [resenasPorBano, setResenasPorBano] = useState<
    Record<string, EstadisticasResenaBano>
  >(cargarResenasIniciales);
  const [cooldownsPorBano, setCooldownsPorBano] = useState<
    Record<string, CooldownBano>
  >(cargarCooldownsIniciales);
  const initialRoute = useMemo(() => leerParametrosIniciales(banos), []);
  const [vista, setVista] = useState<VistaActiva>(initialRoute.vista);
  const [codigoSeleccionado, setCodigoSeleccionado] = useState<string>(
    initialRoute.codigoSeleccionado,
  );
  const [now, setNow] = useState<number>(() => Date.now());
  const [cicloInfo, setCicloInfo] = useState(() =>
    getCicloQuincenalInfo(Date.now()),
  );
  const [tema, setTema] = useState<TemaApp>(cargarTemaInicial);
  const [tabActiva, setTabActiva] = useState<TabPrincipal>('envivo');
  const [listResetTick, setListResetTick] = useState(0);
  const [funnelPhase, setFunnelPhase] = useState<FunnelPhase>('idle');
  const mainRef = useRef<HTMLElement | null>(null);
  const cachedAudioDurationRef = useRef<number | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const tapTimestampsRef = useRef<number[]>([]);
  const singleTapTimeoutRef = useRef<number | null>(null);
  const blockLogoEasterEggUntilRef = useRef<number>(0);
  const funnelTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const probe = new Audio(FLUSH_AUDIO_SRC);
    probe.preload = 'metadata';
    const onMeta = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        cachedAudioDurationRef.current = probe.duration;
      }
    };
    probe.addEventListener('loadedmetadata', onMeta);
    probe.load();

    return () => {
      probe.removeEventListener('loadedmetadata', onMeta);
      if (singleTapTimeoutRef.current !== null) {
        window.clearTimeout(singleTapTimeoutRef.current);
      }
      funnelTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
    };
  }, []);

  // Limpiar conteo de toques y detener cualquier remolino si el usuario sale de "En vivo"
  useEffect(() => {
    if (singleTapTimeoutRef.current !== null) {
      window.clearTimeout(singleTapTimeoutRef.current);
      singleTapTimeoutRef.current = null;
    }
    tapTimestampsRef.current = [];

    if (vista !== 'lista' || tabActiva !== 'envivo') {
      funnelTimersRef.current.forEach((id) => window.clearTimeout(id));
      funnelTimersRef.current = [];
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current.currentTime = 0;
        activeAudioRef.current = null;
      }
      mainRef.current?.style.removeProperty('--flush-duration');
      setFunnelPhase('idle');
    } else {
      blockLogoEasterEggUntilRef.current = performance.now() + 800;
    }
  }, [tabActiva, vista]);

  useEffect(() => {
    const esOscuro = tema === 'dark';
    document.documentElement.classList.toggle('dark', esOscuro);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', esOscuro ? '#121413' : '#F7F8F7');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, tema);
    } catch {
      // Ignorar si localStorage está bloqueado
    }
  }, [tema]);

  // Guardar cambios en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(banos));
    } catch {
      // Ignorar si el navegador bloquea almacenamiento local
    }
  }, [banos]);

  useEffect(() => {
    try {
      localStorage.setItem(
        RESENAS_STORAGE_KEY,
        JSON.stringify(resenasPorBano),
      );
    } catch {
      // Ignorar si el navegador bloquea almacenamiento local
    }
  }, [resenasPorBano]);

  useEffect(() => {
    try {
      localStorage.setItem(
        COOLDOWN_STORAGE_KEY,
        JSON.stringify(cooldownsPorBano),
      );
    } catch {
      // Ignorar si el navegador bloquea almacenamiento local
    }
  }, [cooldownsPorBano]);

  // Sincronizar entre pestañas abiertas del mismo navegador
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Bano[];
          if (Array.isArray(parsed)) {
            setBanos(parsed);
          }
        } catch {
          // Ignorar payload inválido
        }
      }
      if (e.key === RESENAS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Record<
            string,
            EstadisticasResenaBano
          >;
          if (parsed && typeof parsed === 'object') {
            setResenasPorBano(parsed);
          }
        } catch {
          // Ignorar payload inválido
        }
      }
      if (e.key === COOLDOWN_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Record<
            string,
            CooldownBano
          >;
          if (parsed && typeof parsed === 'object') {
            setCooldownsPorBano(parsed);
          }
        } catch {
          // Ignorar payload inválido
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Actualizar reloj relativo cada 15 segundos
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Verificación cada 60 segundos (America/Santiago): reinicio diario 00:00, TTL 3h y ciclo quincenal de Ranking
  useEffect(() => {
    const verificarReglasTemporales = () => {
      const ahora = Date.now();
      let fechaGuardada: string | null = null;
      let cicloGuardado: string | null = null;
      try {
        fechaGuardada = localStorage.getItem(DAILY_DATE_KEY);
        cicloGuardado = localStorage.getItem(RANKING_CYCLE_KEY);
      } catch {
        // Ignorar
      }

      setBanos((prev) => {
        const res = normalizarBanosTemporales(prev, ahora, fechaGuardada);
        try {
          if (fechaGuardada !== res.fechaActual) {
            localStorage.setItem(DAILY_DATE_KEY, res.fechaActual);
          }
        } catch {
          // Ignorar
        }
        return res.huboCambios ? res.banos : prev;
      });

      const cicloActual = getCicloQuincenalInfo(ahora);
      setCicloInfo(cicloActual);
      if (cicloGuardado && cicloGuardado !== cicloActual.cycleId) {
        setResenasPorBano({});
        try {
          localStorage.setItem(RANKING_CYCLE_KEY, cicloActual.cycleId);
        } catch {
          // Ignorar
        }
      } else if (!cicloGuardado) {
        try {
          localStorage.setItem(RANKING_CYCLE_KEY, cicloActual.cycleId);
        } catch {
          // Ignorar
        }
      }
    };

    const interval = window.setInterval(verificarReglasTemporales, 60000);
    return () => window.clearInterval(interval);
  }, []);

  const banoDetalle = useMemo(
    () => banos.find((b) => b.codigo === codigoSeleccionado) ?? banos[0],
    [banos, codigoSeleccionado],
  );

  const navegarA = (nuevaVista: VistaActiva, codigo?: string) => {
    if (codigo) {
      setCodigoSeleccionado(codigo);
    }
    setVista(nuevaVista);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleIrInicio = () => {
    setTabActiva('envivo');
    setListResetTick((prev) => prev + 1);
    setVista('lista');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const activarEmbudoHorizontal = () => {
    if (funnelPhase !== 'idle') return;
    if (vista !== 'lista' || tabActiva !== 'envivo') return;
    if (performance.now() < blockLogoEasterEggUntilRef.current) return;

    if (singleTapTimeoutRef.current !== null) {
      window.clearTimeout(singleTapTimeoutRef.current);
      singleTapTimeoutRef.current = null;
    }
    tapTimestampsRef.current = [];
    funnelTimersRef.current.forEach((id) => window.clearTimeout(id));
    funnelTimersRef.current = [];

    navigator.vibrate?.([100, 50, 200]);

    const audio = new Audio(FLUSH_AUDIO_SRC);
    activeAudioRef.current = audio;

    const obtenerDuracionSegundos = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        return audio.duration;
      }
      if (
        cachedAudioDurationRef.current !== null &&
        Number.isFinite(cachedAudioDurationRef.current) &&
        cachedAudioDurationRef.current > 0
      ) {
        return cachedAudioDurationRef.current;
      }
      return 4.5;
    };

    const aplicarDuracionCSS = (segundos: number) => {
      const duracionSeg = Math.max(0.8, segundos);
      mainRef.current?.style.setProperty('--flush-duration', `${duracionSeg}s`);
    };

    let pausaDisparada = false;
    let fallbackTimer: number | null = null;

    const iniciarPausaYReaparicion = () => {
      if (pausaDisparada) return;
      pausaDisparada = true;
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }

      // Fase 2 (1.0s tras terminar el audio): pausa vacía y limpieza de filtros
      setFunnelPhase('empty');
      setTabActiva('envivo');
      setListResetTick((prev) => prev + 1);
      setVista('lista');
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

      // Fase 3: reaparición suave (transition: opacity 1.5s ease-out)
      const tFase3 = window.setTimeout(() => {
        setFunnelPhase('reappear');
      }, 1000);

      // Finaliza transición y libera bloqueo
      const tFin = window.setTimeout(() => {
        setFunnelPhase('idle');
        mainRef.current?.style.removeProperty('--flush-duration');
        activeAudioRef.current = null;
        funnelTimersRef.current = [];
      }, 2500);

      funnelTimersRef.current = [tFase3, tFin];
    };

    const duracionInicial = obtenerDuracionSegundos();
    aplicarDuracionCSS(duracionInicial);

    audio.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        cachedAudioDurationRef.current = audio.duration;
        aplicarDuracionCSS(audio.duration);
        if (!pausaDisparada) {
          if (fallbackTimer !== null) {
            window.clearTimeout(fallbackTimer);
          }
          const restanteMs =
            Math.max(0, (audio.duration - audio.currentTime) * 1000) + 150;
          fallbackTimer = window.setTimeout(
            iniciarPausaYReaparicion,
            restanteMs,
          );
          funnelTimersRef.current = [fallbackTimer];
        }
      }
    });

    audio.onended = () => {
      iniciarPausaYReaparicion();
    };

    audio.onerror = () => {
      if (!pausaDisparada && fallbackTimer === null) {
        fallbackTimer = window.setTimeout(iniciarPausaYReaparicion, 4500);
        funnelTimersRef.current = [fallbackTimer];
      }
    };

    fallbackTimer = window.setTimeout(
      iniciarPausaYReaparicion,
      duracionInicial * 1000 + 150,
    );
    funnelTimersRef.current = [fallbackTimer];

    // Fase 1: remolino horizontal 3D sincronizado con la duración del audio
    setFunnelPhase('drain');

    void audio.play().catch(() => {
      // Si el navegador bloquea reproducción automática, continúa con fallbackTimer
    });
  };

  const handleLogoTap = () => {
    if (funnelPhase !== 'idle') return;

    if (singleTapTimeoutRef.current !== null) {
      window.clearTimeout(singleTapTimeoutRef.current);
      singleTapTimeoutRef.current = null;
    }

    // Aislamiento estricto: fuera de la vista "En vivo" (p. ej. en Ranking),
    // el logotipo solo navega inmediatamente hacia "En vivo" sin remolino ni audio.
    const ahora = performance.now();
    if (vista !== 'lista' || tabActiva !== 'envivo') {
      tapTimestampsRef.current = [];
      blockLogoEasterEggUntilRef.current = ahora + 800;
      handleIrInicio();
      return;
    }

    if (ahora < blockLogoEasterEggUntilRef.current) {
      tapTimestampsRef.current = [];
      return;
    }

    const prevTaps = tapTimestampsRef.current;

    if (prevTaps.length > 0 && ahora - prevTaps[prevTaps.length - 1] < 300) {
      const nextTaps = [...prevTaps, ahora];
      if (nextTaps.length >= 3) {
        tapTimestampsRef.current = [];
        activarEmbudoHorizontal();
        return;
      }
      tapTimestampsRef.current = nextTaps;
    } else {
      tapTimestampsRef.current = [ahora];
    }

    singleTapTimeoutRef.current = window.setTimeout(() => {
      singleTapTimeoutRef.current = null;
      tapTimestampsRef.current = [];
      handleIrInicio();
    }, 300);
  };

  const handleEnviarReporte = (
    codigo: string,
    estado: SemaforoEstado,
    opciones: {
      faltaPapel?: boolean;
      faltaJabon?: boolean;
      banoSucio?: boolean;
      averias?: TipoAveria[];
      estadoRojoDetalle?: EstadoRojoDetalle;
    },
  ): { ok: boolean; mensaje: string } => {
    const existe = banos.find((b) => b.codigo === codigo);
    if (!existe) {
      return { ok: false, mensaje: 'El código de baño no existe.' };
    }

    const momento = Date.now();
    const ultimoEnvio = cooldownsPorBano[codigo]?.reporteAt;
    if (
      typeof ultimoEnvio === 'number' &&
      momento - ultimoEnvio < COOLDOWN_DISPOSITIVO_MS
    ) {
      return {
        ok: false,
        mensaje: 'Ya enviaste un reporte para este baño hace unos minutos.',
      };
    }

    const { banoActualizado, notaResolucion } = aplicarReporteEstudiante(
      existe,
      estado,
      opciones,
      momento,
    );

    setBanos((prev) =>
      prev.map((b) => (b.codigo === codigo ? banoActualizado : b)),
    );
    setCooldownsPorBano((prev) => ({
      ...prev,
      [codigo]: {
        ...prev[codigo],
        reporteAt: momento,
      },
    }));
    setNow(momento);
    return { ok: true, mensaje: notaResolucion };
  };

  const handleConfirmarAseo = (
    codigo: string,
    accion: 'ok' | 'mantencion',
    observacion: string,
  ): { ok: boolean; mensaje: string } => {
    const existe = banos.find((b) => b.codigo === codigo);
    if (!existe) {
      return { ok: false, mensaje: 'El código de baño no existe.' };
    }

    const momento = Date.now();
    const actualizado = aplicarValidacionAseo(
      existe,
      accion,
      observacion,
      momento,
    );

    setBanos((prev) =>
      prev.map((b) => (b.codigo === codigo ? actualizado : b)),
    );
    setNow(momento);

    if (accion === 'ok') {
      return {
        ok: true,
        mensaje: observacion.trim()
          ? `Baño ${codigo} validado como disponible (Verde). Observación registrada para Operaciones.`
          : `Baño ${codigo} validado como disponible (Verde). Alerta cerrada.`,
      };
    }

    return {
      ok: true,
      mensaje: `Baño ${codigo} marcado como cerrado por mantención (Rojo). Se registró la alerta para la administración del campus.`,
    };
  };

  const handleEnviarResena = (
    codigoBano: string,
    nota: number,
    tags: TagConfort[],
  ): { ok: boolean; mensaje?: string } => {
    const momento = Date.now();
    const ultimoEnvio = cooldownsPorBano[codigoBano]?.resenaAt;
    if (
      typeof ultimoEnvio === 'number' &&
      momento - ultimoEnvio < COOLDOWN_DISPOSITIVO_MS
    ) {
      return {
        ok: false,
        mensaje: 'Ya enviaste un reporte para este baño hace unos minutos.',
      };
    }

    setResenasPorBano((prev) =>
      aplicarNuevaResena(prev, codigoBano, nota, tags),
    );
    setCooldownsPorBano((prev) => ({
      ...prev,
      [codigoBano]: {
        ...prev[codigoBano],
        resenaAt: momento,
      },
    }));
    setNow(momento);
    return { ok: true };
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F7F8F7] text-[#1D2124] transition-colors dark:bg-[#121413] dark:text-[#F4F6F5]">
      <TopNav
        vista={vista}
        codigoDetalle={banoDetalle?.codigo}
        tema={tema}
        onToggleTema={() =>
          setTema((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        onLogoTap={handleLogoTap}
        onIrLista={() => navegarA('lista')}
        onIrReportar={() => navegarA('reportar', codigoSeleccionado)}
        onIrAseo={() => navegarA('aseo', codigoSeleccionado)}
      />

      <main
        ref={mainRef}
        data-funnel-phase={
          vista === 'lista' && tabActiva === 'envivo' && funnelPhase !== 'idle'
            ? funnelPhase
            : undefined
        }
      >
        {vista === 'lista' && (
          <ListadoView
            banos={banos}
            resenasPorBano={resenasPorBano}
            cooldownsPorBano={cooldownsPorBano}
            cicloDiasRestantes={cicloInfo.diasRestantes}
            tabActiva={tabActiva}
            now={now}
            resetSignal={listResetTick}
            onCambiarTab={setTabActiva}
            onVerDetalle={(codigo) => navegarA('detalle', codigo)}
            onReportarBano={(codigo) =>
              navegarA('reportar', codigo ?? CODIGO_POR_DEFECTO)
            }
            onEnviarResena={handleEnviarResena}
          />
        )}

        {vista === 'detalle' && banoDetalle && (
          <DetalleView
            bano={banoDetalle}
            banos={banos}
            now={now}
            onVolver={() => navegarA('lista')}
            onVerDetalle={(codigo) => navegarA('detalle', codigo)}
            onReportar={(codigo) => navegarA('reportar', codigo)}
            onValidarAseo={(codigo) => navegarA('aseo', codigo)}
          />
        )}

        {vista === 'reportar' && (
          <ReportarView
            banos={banos}
            codigoInicial={codigoSeleccionado}
            cooldownsPorBano={cooldownsPorBano}
            now={now}
            onVolver={() => navegarA('lista')}
            onEnviarReporte={handleEnviarReporte}
            onVerDetalle={(codigo) => navegarA('detalle', codigo)}
          />
        )}

        {vista === 'aseo' && (
          <ValidacionAseoView
            banos={banos}
            codigoInicial={codigoSeleccionado}
            now={now}
            onVolver={() => navegarA('lista')}
            onConfirmarValidacion={handleConfirmarAseo}
            onVerDetalle={(codigo) => navegarA('detalle', codigo)}
          />
        )}
      </main>
    </div>
  );
}
