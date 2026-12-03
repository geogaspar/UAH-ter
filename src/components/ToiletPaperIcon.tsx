interface ToiletPaperIconProps {
  className?: string;
}

export function ToiletPaperIcon({ className = 'w-4 h-4' }: ToiletPaperIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Parte superior y cierre inferior del cilindro derecho (sin caída extra) */}
      <path
        d="M8 4H16M12.5 13H16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Óvalo derecho del rollo */}
      <ellipse
        cx="16"
        cy="8.5"
        rx="3.5"
        ry="4.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      {/* Agujero interior del tubo de cartón */}
      <ellipse cx="16" cy="8.5" rx="1.1" ry="1.6" fill="currentColor" />
      {/* Hoja frontal colgando a la izquierda */}
      <path
        d="M12.5 8.5V20.5C12.5 21.0523 12.0523 21.5 11.5 21.5H5C4.44772 21.5 4 21.0523 4 20.5V8.5C4 6.01472 5.79086 4 8 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Línea prepicada de corte */}
      <line
        x1="4.5"
        y1="16.5"
        x2="12"
        y2="16.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="2 2.5"
      />
    </svg>
  );
}
