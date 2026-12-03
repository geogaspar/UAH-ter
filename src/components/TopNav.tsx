import { ChevronLeft, Moon, Sun } from 'lucide-react';
import { VistaActiva } from '../types/bathroom';

interface TopNavProps {
  vista: VistaActiva;
  codigoDetalle?: string;
  tema: 'light' | 'dark';
  onToggleTema: () => void;
  onLogoTap: () => void;
  onIrLista: () => void;
  onIrReportar: () => void;
  onIrAseo: () => void;
}

function LogoUAHter() {
  return (
    <span className="inline-flex h-7 items-center gap-2 whitespace-nowrap shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-7 w-7 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M14 1.5C8.48 1.5 4 5.98 4 11.5C4 17.3 11.2 24.1 13.4 26.25C13.73 26.58 14.27 26.58 14.6 26.25C16.8 24.1 24 17.3 24 11.5C24 5.98 19.52 1.5 14 1.5Z"
          className="fill-[#0F9D58] dark:fill-[#2EF282]"
        />
        <rect x="8.2" y="5.6" width="4.4" height="1.3" rx="0.65" fill="#121413" />
        <rect x="8.7" y="6.6" width="3.4" height="5.2" rx="0.9" fill="#121413" />
        <rect x="11.6" y="10.4" width="7.8" height="1.4" rx="0.7" fill="#121413" />
        <path
          d="M10.2 11.6H19.0C19.0 13.9 17.5 15.2 15.6 15.4L16.3 17.5C16.45 17.95 16.12 18.4 15.65 18.4H11.0C10.52 18.4 10.2 17.95 10.35 17.5L10.8 15.5C10.35 14.4 10.2 13.1 10.2 11.6Z"
          fill="#121413"
        />
      </svg>
      <span className="inline-flex items-baseline text-[22px] leading-7 font-extrabold tracking-[-0.03em]">
        <span className="text-[#1D2124] dark:text-[#F4F6F5]">uah</span>
        <span
          className="mx-1 text-[#F36824] dark:text-[#FF7A38]"
          aria-hidden="true"
        >
          •
        </span>
        <span className="text-[#1D2124] dark:text-[#F4F6F5]">ter</span>
      </span>
    </span>
  );
}

function ThemeToggleButton({
  tema,
  onToggleTema,
}: {
  tema: 'light' | 'dark';
  onToggleTema: () => void;
}) {
  const esOscuro = tema === 'dark';
  return (
    <button
      type="button"
      onClick={onToggleTema}
      aria-label={esOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={esOscuro ? 'Modo claro' : 'Modo oscuro'}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F8F7] text-[#1D2124] shadow-xs transition-colors hover:text-[#F36824] dark:border dark:border-[#2F3431] dark:bg-[#121413] dark:text-[#F4F6F5] dark:hover:border-[#FF7A38] dark:hover:text-[#FF7A38] shrink-0 cursor-pointer"
    >
      {esOscuro ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

export function TopNav({
  vista,
  codigoDetalle,
  tema,
  onToggleTema,
  onLogoTap,
  onIrLista,
  onIrReportar,
  onIrAseo,
}: TopNavProps) {
  const tituloMovil =
    vista === 'detalle'
      ? `Detalle: ${codigoDetalle ?? ''}`
      : vista === 'reportar'
        ? 'Reportar Estado'
        : vista === 'aseo'
          ? 'Validación Aseo'
          : 'uah • ter';

  return (
    <header className="sticky top-0 z-30 bg-[#FFFFFF]/95 text-[#1D2124] shadow-xs backdrop-blur-md transition-colors dark:border-b dark:border-[#2F3431] dark:bg-[#1E211F]/95 dark:text-[#F4F6F5]">
      {/* Móvil: cabecera compacta */}
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 md:hidden">
        {vista === 'lista' ? (
          <>
            <button
              type="button"
              onClick={onLogoTap}
              aria-label="uah • ter, volver al inicio y limpiar filtros"
              className="inline-flex min-h-[44px] items-center rounded-lg whitespace-nowrap shrink-0 cursor-pointer touch-manipulation select-none transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F36824] dark:focus-visible:ring-[#FF7A38]"
            >
              <LogoUAHter />
            </button>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onIrAseo}
                className="min-h-[40px] px-2 text-sm font-semibold text-[#F36824] transition-colors hover:text-[#D95617] dark:text-[#FF7A38] dark:hover:text-[#FF9662] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Validación Aseo
              </button>
              <ThemeToggleButton tema={tema} onToggleTema={onToggleTema} />
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onIrLista}
              className="inline-flex min-h-[44px] items-center gap-1 pr-3 text-sm font-medium text-[#5C6360] hover:text-[#F36824] dark:text-[#9CA3AF] dark:hover:text-[#FF7A38] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              <span>Volver</span>
            </button>
            <h1 className="text-base font-bold text-[#1D2124] dark:text-[#F4F6F5] truncate">
              {tituloMovil}
            </h1>
            <ThemeToggleButton tema={tema} onToggleTema={onToggleTema} />
          </>
        )}
      </div>

      {/* Escritorio: 3 zonas limpias */}
      <div className="mx-auto hidden h-16 max-w-6xl items-center justify-between gap-8 px-6 md:flex">
        <button
          type="button"
          onClick={onLogoTap}
          aria-label="uah • ter, volver al inicio y limpiar filtros"
          className="inline-flex items-center rounded-lg whitespace-nowrap shrink-0 cursor-pointer touch-manipulation select-none transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F36824] dark:focus-visible:ring-[#FF7A38]"
        >
          <LogoUAHter />
        </button>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-6 text-sm font-medium text-[#5C6360] dark:text-[#9CA3AF]"
        >
          <button
            type="button"
            onClick={onIrLista}
            className={`min-h-[40px] border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              vista === 'lista' || vista === 'detalle'
                ? 'border-[#F36824] font-semibold text-[#1D2124] dark:border-[#FF7A38] dark:text-[#F4F6F5]'
                : 'border-transparent hover:text-[#1D2124] dark:hover:text-[#F4F6F5]'
            }`}
          >
            Tablero general
          </button>
          <button
            type="button"
            onClick={onIrAseo}
            className={`min-h-[40px] border-b-2 font-semibold text-[#F36824] transition-colors hover:text-[#D95617] dark:text-[#FF7A38] dark:hover:text-[#FF9662] whitespace-nowrap shrink-0 cursor-pointer ${
              vista === 'aseo'
                ? 'border-[#F36824] dark:border-[#FF7A38]'
                : 'border-transparent'
            }`}
          >
            Validación Aseo
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggleButton tema={tema} onToggleTema={onToggleTema} />
          <button
            type="button"
            onClick={onIrReportar}
            className="min-h-[40px] rounded-full bg-[#F36824] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#D95617] dark:bg-[#FF7A38] dark:text-[#121413] dark:hover:bg-[#FF8C52] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reportar estado
          </button>
        </div>
      </div>
    </header>
  );
}
