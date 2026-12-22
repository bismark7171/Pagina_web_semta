"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/** Lee la URL sin convertir la consulta pública del catálogo en renderizado dinámico. */
export default function ProjectQueryFilter({
  initialTipo = "",
  onChange,
  onMunicipio,
}: {
  initialTipo?: string;
  onChange: (tipo: string) => void;
  onMunicipio: (municipio: string) => void;
}) {
  const params = useSearchParams();
  const tipo = params?.get("tipo") ?? initialTipo;
  const municipio = params?.get("municipio") ?? "";
  useEffect(() => {
    onChange(tipo);
  }, [tipo, onChange]);
  useEffect(() => {
    onMunicipio(municipio);
  }, [municipio, onMunicipio]);
  return null;
}
