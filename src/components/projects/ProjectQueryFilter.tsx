"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/** Lee la URL sin convertir la consulta pública del catálogo en renderizado dinámico. */
export default function ProjectQueryFilter({
  initialTipo = "",
  onChange,
}: {
  initialTipo?: string;
  onChange: (tipo: string) => void;
}) {
  const params = useSearchParams();
  const tipo = params?.get("tipo") ?? initialTipo;
  useEffect(() => {
    onChange(tipo);
  }, [tipo, onChange]);
  return null;
}
