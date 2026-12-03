import { Check, Clock, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  COOLDOWN_DISPOSITIVO_MS,
  formatPiso,
} from '../data/initialBathrooms';
import {
  Bano,
  CooldownBano,
  MAX_TAGS_POR_RESENA,
  TAGS_NEGATIVAS,
  TAGS_POSITIVAS,
  TagConfort,
} from '../types/bathroom';
import { ToiletPaperIcon } from './ToiletPaperIcon';

interface EvaluarConfortModalProps {
  abierto: boolean;
  banos: Bano[];
  codigoInicial?: string;
  cooldownsPorBano: Record<string, CooldownBano>;
  now: number;
  onCerrar: () => void;
  onEnviarResena: (
    codigoBano: string,
    nota: number,
    tags: TagConfort[],
  ) => { ok: boolean; mensaje?: string };
}

const NIVELES_CONFORT: Array<{ valor: number; etiqueta: string }> = [
  { valor: 1, etiqueta: 'Pésimo' },
  { valor: 2, etiqueta: 'Malo' },
  { valor: 3, etiqueta: 'Regular' },
  { valor: 4, etiqueta: 'Bueno' },
  { valor: 5, etiqueta: 'Impecable' },
];

export function EvaluarConfortModal({
  abierto,
  banos,
  codigoInicial,
  cooldownsPorBano,
  now,
  onCerrar,
  onEnviarResena,
}: EvaluarConfortModalProps) {
  const banoInicial = useMemo(
    () =>
      (codigoInicial && banos.find((b) => b.codigo === codigoInicial)) ||
      banos[0],
    [banos, codigoInicial],
  );

  const [edificioSel, setEdificioSel] = useState<string>(
    banoInicial?.edificio ?? '',
  );
  const [pisoSel, setPisoSel] = useState<string>('todos');
  const [codigoSel, setCodigoSel] = useState<string>(banoInicial?.codigo ?? '');
  const [nota, setNota] = useState<number>(5);
  const [tagsSel, setTagsSel] = useState<TagConfort[]>([]);
  const [avisoBloqueo, setAvisoBloqueo] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    const base =
      (codigoInicial && banos.find((b) => b.codigo === codigoInicial)) ||
      banos[0];
    if (base) {
      setEdificioSel(base.edificio);
      setPisoSel(
        base.piso === null ? 'sin-especificar' : String(base.piso),
      );
      setCodigoSel(base.codigo);
    }
    setNota(5);
    setTagsSel([]);
    setAvisoBloqueo(null);
  }, [abierto, codigoInicial, banos]);

  useEffect(() => {
    if (!abierto) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCerrar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [abierto, onCerrar]);

  const edificios = useMemo(
    () => Array.from(new Set(banos.map((b) => b.edificio))),
    [banos],
  );

  const banosPorEdificio = useMemo(() => {
    if (!edificioSel) return banos;
    return banos.filter((b) => b.edificio === edificioSel);
  }, [banos, edificioSel]);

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

  const banosDisponibles = useMemo(() => {
    return banosPorEdificio.filter((b) => {
      if (pisoSel === 'sin-especificar') return b.piso === null;
      if (pisoSel !== 'todos') return String(b.piso) === pisoSel;
      return true;
    });
  }, [banosPorEdificio, pisoSel]);

  const handleEdificioChange = (nuevoEdificio: string) => {
    setEdificioSel(nuevoEdificio);
    const enEdificio = banos.filter((b) => b.edificio === nuevoEdificio);
    const pisoValido =
      pisoSel === 'todos' ||
      (pisoSel === 'sin-especificar'
        ? enEdificio.some((b) => b.piso === null)
        : enEdificio.some((b) => String(b.piso) === pisoSel));
    const nextPiso = pisoValido ? pisoSel : 'todos';
    if (!pisoValido) {
      setPisoSel('todos');
    }

    const candidatos = enEdificio.filter((b) => {
      if (nextPiso === 'sin-especificar') return b.piso === null;
      if (nextPiso !== 'todos') return String(b.piso) === nextPiso;
      return true;
    });
    if (!candidatos.some((b) => b.codigo === codigoSel)) {
      setCodigoSel(candidatos[0]?.codigo ?? '');
    }
  };

  const handlePisoChange = (nuevoPiso: string) => {
    setPisoSel(nuevoPiso);
    const candidatos = banosPorEdificio.filter((b) => {
      if (nuevoPiso === 'sin-especificar') return b.piso === null;
      if (nuevoPiso !== 'todos') return String(b.piso) === nuevoPiso;
      return true;
    });
    if (!candidatos.some((b) => b.codigo === codigoSel)) {
      setCodigoSel(candidatos[0]?.codigo ?? '');
    }
  };

  const toggleTag = (tag: TagConfort) => {
    setTagsSel((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((item) => item !== tag);
      }
      if (prev.length >= MAX_TAGS_POR_RESENA) {
        return prev;
      }
      return [...prev, tag];
    });
  };

  const ultimoEnvioResena = codigoSel
    ? cooldownsPorBano[codigoSel]?.resenaAt
    : undefined;
  const enCooldown =
    typeof ultimoEnvioResena === 'number' &&
    now - ultimoEnvioResena < COOLDOWN_DISPOSITIVO_MS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigoSel) return;
    if (enCooldown) {
      setAvisoBloqueo('Ya enviaste un reporte para este baño hace unos minutos.');
      return;
    }
    const res = onEnviarResena(codigoSel, nota, tagsSel);
    if (!res.ok) {
      setAvisoBloqueo(
        res.mensaje ?? 'Ya enviaste un reporte para este baño hace unos minutos.',
      );
      return;
    }
    onCerrar();
  };

  if (!abierto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-confort"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#121413]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onCerrar}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#FFFFFF] p-5 shadow-xl dark:border dark:border-[#2F3431] dark:bg-[#1E211F] sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E2E5E3]/70 pb-4 dark:border-[#2F3431]">
          <div>
            <h2
              id="titulo-modal-confort"
              className="text-lg font-extrabold text-[#1D2124] dark:text-[#F4F6F5] sm:text-xl"
            >
              ¿Qué tal estuvo el trámite?
            </h2>
            <p className="mt-0.5 text-[13px] font-normal text-[#5C6360] dark:text-[#9CA3AF]">
              Deja tu review pa&apos; guiar a la comunidad en momentos críticos.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar evaluación"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7F8F7] text-[#5C6360] transition-colors hover:text-[#1D2124] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#9CA3AF] dark:hover:text-[#F4F6F5] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Paso 1: Selección de recinto */}
          <section aria-labelledby="paso-1-recinto">
            <p
              id="paso-1-recinto"
              className="text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]"
            >
              1. Selecciona el recinto
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-confort-edificio"
                  className="mb-1 block text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]"
                >
                  Edificio
                </label>
                <select
                  id="modal-confort-edificio"
                  value={edificioSel}
                  onChange={(e) => handleEdificioChange(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-3 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
                >
                  {edificios.map((ed) => (
                    <option key={ed} value={ed}>
                      {ed}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-confort-piso"
                  className="mb-1 block text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]"
                >
                  Piso
                </label>
                <select
                  id="modal-confort-piso"
                  value={pisoSel}
                  onChange={(e) => handlePisoChange(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-3 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
                >
                  <option value="todos">Todos los pisos</option>
                  {pisosNumericos.map((p) => (
                    <option key={p} value={String(p)}>
                      Piso {p}
                    </option>
                  ))}
                  {haySinEspecificar && (
                    <option value="sin-especificar">Sin especificar</option>
                  )}
                </select>
              </div>
            </div>

            <div className="mt-2">
              <label
                htmlFor="modal-confort-bano"
                className="mb-1 block text-xs font-medium text-[#5C6360] dark:text-[#9CA3AF]"
              >
                Baño específico
              </label>
              <select
                id="modal-confort-bano"
                value={codigoSel}
                onChange={(e) => setCodigoSel(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E2E5E3] bg-[#F7F8F7] px-3 text-sm font-medium text-[#1D2124] focus:border-[#F36824] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:focus:border-[#FF7A38]"
              >
                {banosDisponibles.map((b) => (
                  <option key={b.codigo} value={b.codigo}>
                    {b.etiquetaLista} · {formatPiso(b.piso)} · {b.categoria} (
                    {b.tipologia})
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Paso 2: Nota general (1 a 5) */}
          <section aria-labelledby="paso-2-escala">
            <p
              id="paso-2-escala"
              className="text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]"
            >
              2. Nota general (1 a 5)
            </p>
            <div
              role="radiogroup"
              aria-label="Nota general del 1 al 5"
              className="mt-2.5 grid grid-cols-5 gap-1.5 sm:gap-2"
            >
              {NIVELES_CONFORT.map((nivel) => {
                const activo = nota === nivel.valor;
                return (
                  <button
                    key={nivel.valor}
                    type="button"
                    role="radio"
                    aria-checked={activo}
                    onClick={() => setNota(nivel.valor)}
                    className={`flex min-h-[60px] flex-col items-center justify-center rounded-2xl px-1 py-2 text-center transition-all cursor-pointer ${
                      activo
                        ? 'bg-[#F36824] text-white shadow-sm ring-2 ring-[#F36824]/30 dark:bg-[#FF7A38] dark:text-[#121413] dark:ring-[#FF7A38]/40'
                        : 'bg-[#F7F8F7] text-[#1D2124] hover:bg-[#ECEFED] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:bg-[#252A27]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-0.5 text-base font-extrabold leading-none tabular-nums">
                      <span>{nivel.valor}</span>
                      <ToiletPaperIcon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          activo
                            ? 'text-[#141615]'
                            : 'text-[#F36824] dark:text-[#FF7A38]'
                        }`}
                      />
                    </span>
                    <span
                      className={`mt-1 text-[11px] font-medium leading-tight ${
                        activo
                          ? 'text-white dark:text-[#121413]'
                          : 'text-[#5C6360] dark:text-[#9CA3AF]'
                      }`}
                    >
                      {nivel.etiqueta}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Paso 3: Etiquetas rápidas (hasta 3) */}
          <section aria-labelledby="paso-3-tags">
            <div className="flex items-center justify-between gap-2">
              <p
                id="paso-3-tags"
                className="text-sm font-bold text-[#1D2124] dark:text-[#F4F6F5]"
              >
                3. Etiquetas rápidas (máximo {MAX_TAGS_POR_RESENA})
              </p>
              <span className="text-xs font-semibold text-[#F36824] dark:text-[#FF7A38] tabular-nums">
                {tagsSel.length}/{MAX_TAGS_POR_RESENA} seleccionadas
              </span>
            </div>

            <div className="mt-2.5 space-y-3">
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                  Lo positivo
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TAGS_POSITIVAS.map((tag) => {
                    const seleccionada = tagsSel.includes(tag);
                    const bloqueada =
                      !seleccionada && tagsSel.length >= MAX_TAGS_POR_RESENA;
                    return (
                      <button
                        key={tag}
                        type="button"
                        disabled={bloqueada}
                        onClick={() => toggleTag(tag)}
                        aria-pressed={seleccionada}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                          seleccionada
                            ? 'bg-[#DCFCE7] text-[#15803D] ring-2 ring-[#F36824]/55 dark:bg-[#4ADE80]/20 dark:text-[#4ADE80] dark:ring-[#FF7A38]/65 cursor-pointer'
                            : bloqueada
                              ? 'bg-[#F7F8F7] text-[#5C6360]/50 dark:bg-[#121413] dark:text-[#9CA3AF]/40 cursor-not-allowed'
                              : 'bg-[#F7F8F7] text-[#1D2124] hover:bg-[#DCFCE7]/70 hover:text-[#15803D] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:bg-[#4ADE80]/15 dark:hover:text-[#4ADE80] cursor-pointer'
                        }`}
                      >
                        {seleccionada && (
                          <Check
                            className="h-3 w-3 shrink-0 text-[#F36824] dark:text-[#FF7A38]"
                            aria-hidden="true"
                          />
                        )}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  Puntos a mejorar
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TAGS_NEGATIVAS.map((tag) => {
                    const seleccionada = tagsSel.includes(tag);
                    const bloqueada =
                      !seleccionada && tagsSel.length >= MAX_TAGS_POR_RESENA;
                    return (
                      <button
                        key={tag}
                        type="button"
                        disabled={bloqueada}
                        onClick={() => toggleTag(tag)}
                        aria-pressed={seleccionada}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                          seleccionada
                            ? 'bg-[#FEE2E2] text-[#B91C1C] ring-2 ring-[#B45309]/45 dark:bg-[#F87171]/20 dark:text-[#F87171] dark:ring-[#FBBF24]/55 cursor-pointer'
                            : bloqueada
                              ? 'bg-[#F7F8F7] text-[#5C6360]/50 dark:bg-[#121413] dark:text-[#9CA3AF]/40 cursor-not-allowed'
                              : 'bg-[#F7F8F7] text-[#1D2124] hover:bg-[#FEF3C7]/80 hover:text-[#B45309] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:bg-[#FBBF24]/15 dark:hover:text-[#FBBF24] cursor-pointer'
                        }`}
                      >
                        {seleccionada && (
                          <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {(enCooldown || avisoBloqueo) && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-2xl bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-medium text-[#B45309] dark:border dark:border-[#FBBF24]/30 dark:bg-[#FBBF24]/15 dark:text-[#FBBF24]"
            >
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {avisoBloqueo ??
                  'Ya enviaste un reporte para este baño hace unos minutos.'}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCerrar}
              className="flex h-12 flex-1 items-center justify-center rounded-full bg-[#F7F8F7] px-4 text-sm font-semibold text-[#5C6360] transition-colors hover:text-[#1D2124] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#9CA3AF] dark:hover:text-[#F4F6F5] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!codigoSel || enCooldown}
              className="flex h-12 flex-[2] items-center justify-center rounded-full bg-[#F36824] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D95617] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] cursor-pointer"
            >
              Enviar evaluación
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
