import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Wrench,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { COOLDOWN_DISPOSITIVO_MS, formatPiso } from '../data/initialBathrooms';
import {
  Bano,
  CooldownBano,
  EstadoRojoDetalle,
  SemaforoEstado,
  TIPOS_AVERIA,
  TipoAveria,
} from '../types/bathroom';

type ModoReporte = 'verde' | 'amarillo' | 'rojo' | 'averia';

interface ReportarViewProps {
  banos: Bano[];
  codigoInicial?: string;
  cooldownsPorBano: Record<string, CooldownBano>;
  now: number;
  onVolver: () => void;
  onEnviarReporte: (
    codigo: string,
    estado: SemaforoEstado,
    opciones: {
      faltaPapel?: boolean;
      faltaJabon?: boolean;
      banoSucio?: boolean;
      averias?: TipoAveria[];
      estadoRojoDetalle?: EstadoRojoDetalle;
    },
  ) => { ok: boolean; mensaje: string };
  onVerDetalle: (codigo: string) => void;
}

export function ReportarView({
  banos,
  codigoInicial = '',
  cooldownsPorBano,
  now,
  onVolver,
  onEnviarReporte,
  onVerDetalle,
}: ReportarViewProps) {
  const [codigoInput, setCodigoInput] = useState(
    codigoInicial || 'Salas-A-2-Hom',
  );
  const [modoReporte, setModoReporte] = useState<ModoReporte>('verde');
  const [faltaPapel, setFaltaPapel] = useState(true);
  const [faltaJabon, setFaltaJabon] = useState(true);
  const [banoSucio, setBanoSucio] = useState(false);
  const [estadoRojoDetalle, setEstadoRojoDetalle] =
    useState<EstadoRojoDetalle>('mantencion');
  const [averiasSeleccionadas, setAveriasSeleccionadas] = useState<
    TipoAveria[]
  >([]);
  const [mostrarSelectorLista, setMostrarSelectorLista] = useState(false);

  const [filtroEdificio, setFiltroEdificio] = useState('');
  const [filtroPiso, setFiltroPiso] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');

  const [resultado, setResultado] = useState<{
    tipo: 'ok' | 'error';
    mensaje: string;
    codigoReportado?: string;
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

  const codigoInvalido = codigoNormalizado.length > 0 && !banoEncontrado;

  const ultimoReporteDispositivo = banoEncontrado
    ? cooldownsPorBano[banoEncontrado.codigo]?.reporteAt
    : undefined;
  const enCooldown =
    typeof ultimoReporteDispositivo === 'number' &&
    now - ultimoReporteDispositivo < COOLDOWN_DISPOSITIVO_MS;

  const edificios = useMemo(
    () => Array.from(new Set(banos.map((b) => b.edificio))),
    [banos],
  );

  const banosPorEdificio = useMemo(() => {
    if (!filtroEdificio) return banos;
    return banos.filter((b) => b.edificio === filtroEdificio);
  }, [banos, filtroEdificio]);

  const pisosNumericos = useMemo(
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

  const haySinEspecificar = useMemo(
    () => banosPorEdificio.some((b) => b.piso === null),
    [banosPorEdificio],
  );

  const banosPorEdificioYPiso = useMemo(() => {
    return banosPorEdificio.filter((b) => {
      if (filtroPiso === 'sin-especificar') return b.piso === null;
      if (filtroPiso) return String(b.piso) === filtroPiso;
      return true;
    });
  }, [banosPorEdificio, filtroPiso]);

  const categorias = useMemo(
    () => Array.from(new Set(banosPorEdificioYPiso.map((b) => b.categoria))),
    [banosPorEdificioYPiso],
  );

  const handleEdificioChange = (nuevoEdificio: string) => {
    setFiltroEdificio(nuevoEdificio);
    const enEdificio = nuevoEdificio
      ? banos.filter((b) => b.edificio === nuevoEdificio)
      : banos;

    const pisoValido =
      !filtroPiso ||
      (filtroPiso === 'sin-especificar'
        ? enEdificio.some((b) => b.piso === null)
        : enEdificio.some((b) => String(b.piso) === filtroPiso));
    const nextPiso = pisoValido ? filtroPiso : '';
    if (!pisoValido) {
      setFiltroPiso('');
    }

    const enEdificioYPiso = enEdificio.filter((b) => {
      if (nextPiso === 'sin-especificar') return b.piso === null;
      if (nextPiso) return String(b.piso) === nextPiso;
      return true;
    });
    const categoriaValida =
      !filtroCategoria ||
      enEdificioYPiso.some((b) => b.categoria === filtroCategoria);
    if (!categoriaValida) {
      setFiltroCategoria('');
    }
  };

  const handlePisoChange = (nuevoPiso: string) => {
    setFiltroPiso(nuevoPiso);
    const enEdificioYPiso = banosPorEdificio.filter((b) => {
      if (nuevoPiso === 'sin-especificar') return b.piso === null;
      if (nuevoPiso) return String(b.piso) === nuevoPiso;
      return true;
    });
    const categoriaValida =
      !filtroCategoria ||
      enEdificioYPiso.some((b) => b.categoria === filtroCategoria);
    if (!categoriaValida) {
      setFiltroCategoria('');
    }
  };

  const banosFiltradosSelector = useMemo(() => {
    return banos.filter((b) => {
      if (filtroEdificio && b.edificio !== filtroEdificio) return false;
      if (filtroPiso === 'sin-especificar' && b.piso !== null) return false;
      if (
        filtroPiso &&
        filtroPiso !== 'sin-especificar' &&
        String(b.piso) !== filtroPiso
      ) {
        return false;
      }
      if (filtroCategoria && b.categoria !== filtroCategoria) return false;
      return true;
    });
  }, [banos, filtroEdificio, filtroPiso, filtroCategoria]);

  const toggleAveria = (averia: TipoAveria) => {
    setResultado(null);
    setAveriasSeleccionadas((prev) =>
      prev.includes(averia)
        ? prev.filter((item) => item !== averia)
        : [...prev, averia],
    );
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!banoEncontrado) {
      setMostrarSelectorLista(true);
      setResultado({
        tipo: 'error',
        mensaje:
          'El código ingresado no es válido. Selecciona el baño desde la lista desplegable.',
      });
      return;
    }

    if (enCooldown) {
      setResultado({
        tipo: 'error',
        mensaje: 'Ya enviaste un reporte para este baño hace unos minutos.',
      });
      return;
    }

    if (modoReporte === 'averia' && averiasSeleccionadas.length === 0) {
      setResultado({
        tipo: 'error',
        mensaje: 'Selecciona al menos una avería de la lista para enviar el reporte.',
      });
      return;
    }

    const estadoBase: SemaforoEstado =
      modoReporte === 'averia' ? 'rojo' : modoReporte;

    const res = onEnviarReporte(banoEncontrado.codigo, estadoBase, {
      faltaPapel,
      faltaJabon,
      banoSucio,
      averias: modoReporte === 'averia' ? averiasSeleccionadas : undefined,
      estadoRojoDetalle: modoReporte === 'rojo' ? estadoRojoDetalle : undefined,
    });

    setResultado({
      tipo: res.ok ? 'ok' : 'error',
      mensaje: res.mensaje,
      codigoReportado: banoEncontrado.codigo,
    });
  };

  return (
    <div className="mx-auto max-w-xl px-4 pt-5 pb-28 md:px-6 md:pt-8 md:pb-12">
      <button
        type="button"
        onClick={onVolver}
        className="funnel-item funnel-delay-10 mb-5 hidden items-center gap-1 text-sm font-medium text-[#5C6360] hover:text-[#F36824] dark:text-[#9CA3AF] dark:hover:text-[#FF7A38] md:inline-flex cursor-pointer"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span>Volver al tablero</span>
      </button>

      <form
        onSubmit={handleSubmit}
        className="funnel-item funnel-delay-6 rounded-2xl bg-[#FFFFFF] p-6 shadow-sm dark:border dark:border-[#2F3431] dark:bg-[#1E211F] md:p-8"
      >
        <h2 className="hidden text-2xl font-extrabold text-[#1D2124] dark:text-[#F4F6F5] md:block">
          Reportar Estado
        </h2>

        {/* Campo Código de baño */}
        <div className="md:mt-5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="codigo-bano-reportar"
              className="block text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]"
            >
              Código de baño
            </label>
            <button
              type="button"
              onClick={() => setMostrarSelectorLista((v) => !v)}
              className="text-xs font-medium text-[#F36824] underline underline-offset-2 hover:text-[#D95617] dark:text-[#FF7A38] dark:hover:text-[#FF8C52] cursor-pointer"
            >
              {mostrarSelectorLista ? 'Ocultar lista' : 'Elegir desde lista'}
            </button>
          </div>

          <input
            id="codigo-bano-reportar"
            type="text"
            value={codigoInput}
            onChange={(e) => {
              setCodigoInput(e.target.value);
              setResultado(null);
            }}
            placeholder="Ej. Salas-A-2-Hom"
            autoComplete="off"
            className={`font-code mt-2 h-12 w-full rounded-xl border px-4 text-sm font-semibold tracking-wide text-[#1D2124] placeholder:text-[#5C6360]/60 focus:outline-none dark:text-[#F4F6F5] dark:placeholder:text-[#9CA3AF]/60 sm:text-base ${
              codigoInvalido
                ? 'border-[#DC2626] bg-[#FEE2E2] focus:border-[#DC2626] dark:border-[#F87171] dark:bg-[#F87171]/15 dark:focus:border-[#F87171]'
                : 'border-[#E2E5E3] bg-[#F7F8F7] focus:border-[#F36824] focus:bg-[#FFFFFF] dark:border-[#2F3431] dark:bg-[#121413] dark:focus:border-[#FF7A38] dark:focus:bg-[#121413]'
            }`}
          />

          {banoEncontrado ? (
            <p className="mt-2 text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]">
              Recinto identificado:{' '}
              <span className="font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
                {banoEncontrado.etiquetaLista} ·{' '}
                {formatPiso(banoEncontrado.piso)} · {banoEncontrado.categoria} ·{' '}
                {banoEncontrado.tipologia}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-xs font-medium text-[#B91C1C] dark:text-[#F87171]">
              {codigoNormalizado.length === 0
                ? 'Ingresa el código impreso en la puerta del baño o elígelo en la lista.'
                : `El código "${codigoInput.trim()}" no existe en el catálogo. Selecciónalo abajo por edificio, piso y categoría.`}
            </p>
          )}
        </div>

        {/* Excepción CU-03/CU-04: Selector desplegable por edificio, piso y categoría */}
        {(codigoInvalido || !banoEncontrado || mostrarSelectorLista) && (
          <div className="mt-4 rounded-2xl bg-[#F7F8F7] p-4 dark:border dark:border-[#2F3431] dark:bg-[#121413]">
            <p className="text-xs font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
              Seleccionar baño por ubicación
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                aria-label="Filtrar por edificio"
                value={filtroEdificio}
                onChange={(e) => handleEdificioChange(e.target.value)}
                className="h-10 rounded-lg border border-[#E2E5E3] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1D2124] focus:border-[#F36824] focus:outline-none dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
              >
                <option value="">Edificio (Todos)</option>
                {edificios.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrar por piso"
                value={filtroPiso}
                onChange={(e) => handlePisoChange(e.target.value)}
                className="h-10 rounded-lg border border-[#E2E5E3] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1D2124] focus:border-[#F36824] focus:outline-none dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
              >
                <option value="">Piso (Todos)</option>
                {pisosNumericos.map((p) => (
                  <option key={p} value={String(p)}>
                    Piso {p}
                  </option>
                ))}
                {haySinEspecificar && (
                  <option value="sin-especificar">Sin especificar</option>
                )}
              </select>

              <select
                aria-label="Filtrar por categoría"
                value={filtroCategoria}
                onChange={(e) => setFiltroCategoria(e.target.value)}
                className="h-10 rounded-lg border border-[#E2E5E3] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#1D2124] focus:border-[#F36824] focus:outline-none dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
              >
                <option value="">Categoría (Todas)</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <select
              aria-label="Elegir baño"
              value={banoEncontrado ? banoEncontrado.codigo : ''}
              onChange={(e) => {
                if (e.target.value) {
                  setCodigoInput(e.target.value);
                  setResultado(null);
                }
              }}
              className="mt-2.5 h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:outline-none dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
            >
              <option value="">
                -- Elige un baño ({banosFiltradosSelector.length} disponibles) --
              </option>
              {banosFiltradosSelector.map((b) => (
                <option key={b.codigo} value={b.codigo}>
                  {b.codigo} — {b.etiquetaLista} · {formatPiso(b.piso)} ·{' '}
                  {b.categoria}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Opciones de estado (exactas al wireframe 3 + averías) */}
        <fieldset className="mt-6 space-y-3">
          <legend className="text-sm font-semibold text-[#1D2124] dark:text-[#F4F6F5]">
            Estado observado
          </legend>

          <button
            type="button"
            onClick={() => {
              setModoReporte('verde');
              setResultado(null);
            }}
            aria-pressed={modoReporte === 'verde'}
            className={`flex min-h-[60px] w-full items-center gap-4 rounded-2xl px-4 py-3 text-left transition-colors cursor-pointer ${
              modoReporte === 'verde'
                ? 'bg-[#DCFCE7] ring-2 ring-[#15803D]/30 dark:border dark:border-[#4ADE80] dark:bg-[#4ADE80]/15 dark:ring-[#4ADE80]/25'
                : 'bg-[#F7F8F7] hover:bg-[#ECEFED] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:hover:bg-[#252A27]'
            }`}
          >
            <span
              aria-hidden="true"
              className="h-8 w-8 shrink-0 rounded-full border-2 border-white bg-[#16A34A] ring-1 ring-[#16A34A]/40 dark:border-[#121413] dark:bg-[#4ADE80] dark:ring-[#4ADE80]/40"
            />
            <span
              className={`text-base font-semibold ${
                modoReporte === 'verde'
                  ? 'text-[#15803D] dark:text-[#4ADE80]'
                  : 'text-[#1D2124] dark:text-[#F4F6F5]'
              }`}
            >
              Todo OK
            </span>
          </button>

          <div
            className={`rounded-2xl transition-colors ${
              modoReporte === 'amarillo'
                ? 'bg-[#FEF3C7] ring-2 ring-[#B45309]/30 dark:border dark:border-[#FBBF24] dark:bg-[#FBBF24]/15 dark:ring-[#FBBF24]/25'
                : 'bg-[#F7F8F7] hover:bg-[#ECEFED] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:hover:bg-[#252A27]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setModoReporte('amarillo');
                setResultado(null);
              }}
              aria-pressed={modoReporte === 'amarillo'}
              className="flex min-h-[60px] w-full items-center gap-4 px-4 py-3 text-left cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="h-8 w-8 shrink-0 rounded-full border-2 border-white bg-[#D97706] ring-1 ring-[#D97706]/40 dark:border-[#121413] dark:bg-[#FBBF24] dark:ring-[#FBBF24]/40"
              />
              <span
                className={`text-base font-semibold ${
                  modoReporte === 'amarillo'
                    ? 'text-[#B45309] dark:text-[#FBBF24]'
                    : 'text-[#1D2124] dark:text-[#F4F6F5]'
                }`}
              >
                Falta papel / jabón / sucio
              </span>
            </button>

            {modoReporte === 'amarillo' && (
              <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#FDE68A] px-4 py-2.5 text-xs font-medium text-[#B45309] dark:border-[#FBBF24]/30 dark:text-[#F4F6F5]">
                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={faltaPapel}
                    onChange={(e) => {
                      const next = e.target.checked;
                      if (!next && !faltaJabon && !banoSucio) return;
                      setFaltaPapel(next);
                    }}
                    className="h-4 w-4 accent-[#D97706] dark:accent-[#FBBF24]"
                  />
                  <span>Falta papel higiénico</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={faltaJabon}
                    onChange={(e) => {
                      const next = e.target.checked;
                      if (!next && !faltaPapel && !banoSucio) return;
                      setFaltaJabon(next);
                    }}
                    className="h-4 w-4 accent-[#D97706] dark:accent-[#FBBF24]"
                  />
                  <span>Falta jabón</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={banoSucio}
                    onChange={(e) => {
                      const next = e.target.checked;
                      if (!next && !faltaPapel && !faltaJabon) return;
                      setBanoSucio(next);
                    }}
                    className="h-4 w-4 accent-[#D97706] dark:accent-[#FBBF24]"
                  />
                  <span>Baño sucio</span>
                </label>
              </div>
            )}
          </div>

          <div
            className={`rounded-2xl transition-colors ${
              modoReporte === 'rojo'
                ? 'bg-[#FEE2E2] ring-2 ring-[#B91C1C]/30 dark:border dark:border-[#F87171] dark:bg-[#F87171]/15 dark:ring-[#F87171]/25'
                : 'bg-[#F7F8F7] hover:bg-[#ECEFED] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:hover:bg-[#252A27]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setModoReporte('rojo');
                setResultado(null);
              }}
              aria-pressed={modoReporte === 'rojo'}
              className="flex min-h-[60px] w-full items-center gap-4 px-4 py-3 text-left cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="h-8 w-8 shrink-0 rounded-full border-2 border-white bg-[#DC2626] ring-1 ring-[#DC2626]/40 dark:border-[#121413] dark:bg-[#F87171] dark:ring-[#F87171]/40"
              />
              <span
                className={`text-base font-semibold ${
                  modoReporte === 'rojo'
                    ? 'text-[#B91C1C] dark:text-[#F87171]'
                    : 'text-[#1D2124] dark:text-[#F4F6F5]'
                }`}
              >
                Baño en mantención / cerrado
              </span>
            </button>

            {modoReporte === 'rojo' && (
              <div className="flex flex-wrap gap-4 border-t border-[#FECACA] px-4 py-2.5 text-sm font-medium text-[#B91C1C] dark:border-[#F87171]/30 dark:text-[#F4F6F5]">
                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="estado-rojo-detalle"
                    checked={estadoRojoDetalle === 'mantencion'}
                    onChange={() => {
                      setEstadoRojoDetalle('mantencion');
                      setResultado(null);
                    }}
                    className="h-4 w-4 accent-[#DC2626] dark:accent-[#F87171]"
                  />
                  <span>Baño en mantención</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="estado-rojo-detalle"
                    checked={estadoRojoDetalle === 'cerrado'}
                    onChange={() => {
                      setEstadoRojoDetalle('cerrado');
                      setResultado(null);
                    }}
                    className="h-4 w-4 accent-[#DC2626] dark:accent-[#F87171]"
                  />
                  <span>Baño cerrado</span>
                </label>
              </div>
            )}
          </div>

          <div
            className={`rounded-2xl transition-colors ${
              modoReporte === 'averia'
                ? 'bg-[#FEF3C7] ring-2 ring-[#F36824]/35 dark:border dark:border-[#FF7A38] dark:bg-[#FF7A38]/15 dark:ring-[#FF7A38]/25'
                : 'bg-[#F7F8F7] hover:bg-[#ECEFED] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:hover:bg-[#252A27]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setModoReporte('averia');
                setResultado(null);
              }}
              aria-pressed={modoReporte === 'averia'}
              className="flex min-h-[60px] w-full items-center gap-4 px-4 py-3 text-left cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#DC2626] text-white ring-1 ring-[#DC2626]/40 dark:border-[#121413] dark:bg-[#F87171] dark:text-[#121413] dark:ring-[#F87171]/40"
              >
                <Wrench className="h-4 w-4" />
              </span>
              <span
                className={`text-base font-semibold ${
                  modoReporte === 'averia'
                    ? 'text-[#B45309] dark:text-[#FF7A38]'
                    : 'text-[#1D2124] dark:text-[#F4F6F5]'
                }`}
              >
                Avería en el baño
              </span>
            </button>

            {modoReporte === 'averia' && (
              <div className="border-t border-[#FDE68A] px-4 py-3 dark:border-[#FF7A38]/30">
                <p className="mb-2 text-xs font-semibold text-[#78350F] dark:text-[#F4F6F5]">
                  Marca lo que está fallando:
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {TIPOS_AVERIA.map((averia) => (
                    <label
                      key={averia}
                      className="inline-flex min-h-[38px] items-center gap-2.5 text-sm font-medium text-[#78350F] dark:text-[#F4F6F5] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={averiasSeleccionadas.includes(averia)}
                        onChange={() => toggleAveria(averia)}
                        className="h-4 w-4 accent-[#F36824] dark:accent-[#FF7A38]"
                      />
                      <span>{averia}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </fieldset>

        {/* Mensaje de confirmación o error */}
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
                {resultado.tipo === 'ok' && resultado.codigoReportado && (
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
                      onClick={() => onVerDetalle(resultado.codigoReportado!)}
                      className="min-h-[40px] rounded-xl border border-[#E2E5E3] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold text-[#1D2124] hover:border-[#F36824] hover:text-[#F36824] dark:border-[#2F3431] dark:bg-[#1E211F] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] cursor-pointer"
                    >
                      Ver detalle {resultado.codigoReportado}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {enCooldown && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2 rounded-2xl bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-medium text-[#B45309] dark:border dark:border-[#FBBF24]/30 dark:bg-[#FBBF24]/15 dark:text-[#FBBF24]"
          >
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ya enviaste un reporte para este baño hace unos minutos.</span>
          </div>
        )}

        {/* Botón Enviar reporte en escritorio */}
        <div className="mt-6 hidden md:block">
          <button
            type="submit"
            disabled={enCooldown}
            className="flex h-12 w-full items-center justify-center rounded-full bg-[#F36824] text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D95617] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] cursor-pointer"
          >
            Enviar reporte
          </button>
        </div>
      </form>

      {/* Botón inferior fijo en móvil */}
      <div className="funnel-item funnel-delay-0 fixed bottom-0 left-0 right-0 z-20 border-t border-[#E2E5E3]/70 bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur-md dark:border-[#2F3431] dark:bg-[#1E211F]/95 md:hidden">
        <button
          type="button"
          disabled={enCooldown}
          onClick={() => handleSubmit()}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[#F36824] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D95617] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] active:scale-[0.98]"
        >
          Enviar reporte
        </button>
      </div>
    </div>
  );
}
