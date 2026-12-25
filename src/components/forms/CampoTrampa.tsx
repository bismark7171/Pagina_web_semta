/**
 * Campo trampa: fuera de la pantalla, sin foco con Tab y oculto a los lectores
 * de pantalla. Una persona nunca lo llena; un programa que rellena todo, sí.
 */
export function CampoTrampa({
  value,
  onChange,
}: {
  value: string;
  onChange: (valor: string) => void;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-[10000px] top-auto size-px overflow-hidden"
    >
      <label>
        No llenar este campo
        <input
          type="text"
          name="sitio_referencia"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

export default CampoTrampa;
