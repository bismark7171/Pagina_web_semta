"use client";

import { FilterToolbar } from "@/components/ui/FilterToolbar";
import { SelectField } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import DocumentoCard from "@/components/biblioteca/DocumentoCard";
import { urlLibro } from "@/lib/contenidoUrl";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Carousel } from "@/components/ui/Carousel";
import type { ILibro } from "@/types";

// Máximo visible por sección sin filtros activos
const INICIAL = 3;

export default function BibliotecaCatalog({ libros, email }: { libros: ILibro[]; email?: string }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [verTodosDestacados, setVerTodosDestacados] = useState(false);
  const [verTodosCatalogo, setVerTodosCatalogo] = useState(false);

  const term = searchTerm.toLowerCase().trim();

  const categorias = Array.from(new Set(libros.map((l) => l.categoria).filter(Boolean))).sort();
  const anios = Array.from(new Set(libros.map((l) => l.gestion).filter(Boolean))).sort(
    (a, b) => Number(b) - Number(a),
  );

  const isSearching = term !== "" || selectedCategory !== "" || selectedYear !== "";

  const filteredLibros = libros.filter((l) => {
    const matchText =
      !term ||
      `${l.titulo} ${l.autor} ${l.descripcion} ${l.categoria} ${l.etiquetas?.join(" ") ?? ""}`
        .toLowerCase()
        .includes(term);
    const matchCategory = !selectedCategory || l.categoria === selectedCategory;
    const matchYear = !selectedYear || l.gestion === selectedYear;
    return matchText && matchCategory && matchYear;
  });

  const destacados = libros.filter((l) => l.esDestacado);
  const catalogo = libros.filter((l) => !l.esDestacado);

  // Slices con límite
  const destacadosVisibles = verTodosDestacados ? destacados : destacados.slice(0, INICIAL);
  const catalogoVisible = verTodosCatalogo ? catalogo : catalogo.slice(0, INICIAL);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedYear("");
  };

  return (
    <>
      {/* Buscador y Filtros (barra global compartida con Proyectos) */}
      <section className="bg-background py-8 border-b border-outline-variant/30">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <FilterToolbar
            searchLabel="Buscar libros"
            searchPlaceholder="Buscar por título, autor, o palabra clave..."
            clearLabel="Borrar búsqueda"
            query={searchTerm}
            onQueryChange={setSearchTerm}
            count={`${isSearching ? filteredLibros.length : libros.length} documento${(isSearching ? filteredLibros.length : libros.length) !== 1 ? "s" : ""}`}
            filters={
              <>
                <div className="w-full sm:w-auto">
                  <SelectField
                    aria-label="Filtrar por categoría"
                    value={selectedCategory}
                    onChange={(event) => setSelectedCategory(event.target.value)}
                  >
                    <option value="">Todas las categorías</option>
                    {categorias.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <div className="w-full sm:w-auto">
                  <SelectField
                    aria-label="Filtrar por año"
                    value={selectedYear}
                    onChange={(event) => setSelectedYear(event.target.value)}
                  >
                    <option value="">Todos los años</option>
                    {anios.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </SelectField>
                </div>
              </>
            }
            footer={
              isSearching ? (
                <Button size="sm" onClick={clearFilters} variant="outline" icono="filter_alt_off">
                  Limpiar
                </Button>
              ) : undefined
            }
          />
        </div>
      </section>

      {/* Resultados de Búsqueda Activa */}
      {isSearching ? (
        <section className="bg-surface-container-lowest py-16 min-h-[50vh]">
          <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
            <div className="flex items-end justify-between gap-4">
              <SectionLabel icono="search">Resultados de búsqueda</SectionLabel>
              <p className="text-label-md text-on-surface-variant">
                {filteredLibros.length} documento{filteredLibros.length !== 1 ? "s" : ""}
              </p>
            </div>

            {filteredLibros.length > 0 ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredLibros.map((libro) => (
                  <DocumentoCard
                    key={libro.id}
                    href={urlLibro(libro)}
                    email={email}
                    libro={libro}
                    destacado={libro.esDestacado}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-16 text-center">
                <MaterialIcon
                  name="search_off"
                  className="text-6xl text-on-surface-variant opacity-50 mb-4"
                />
                <h3 className="text-title-lg text-on-surface">No se encontraron resultados</h3>
                <p className="text-body-md text-on-surface-variant mt-2">
                  Intenta con otra palabra clave o término de búsqueda.
                </p>
              </div>
            )}
          </div>
        </section>
      ) : (
        /* Vista por defecto cuando no hay búsqueda */
        <>
          {destacados.length > 0 && (
            <section className="bg-background py-16">
              <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
                <SectionLabel icono="star">Destacados</SectionLabel>

                {/* Móvil: carrusel */}
                <div className="mt-8 md:hidden">
                  <Carousel
                    label="Documentos destacados"
                    autoPlay
                    intervalMs={5000}
                    showDots
                    showArrows={destacados.length > 1}
                    slideClassName="w-[82vw] max-w-xs flex-shrink-0 snap-start px-2"
                  >
                    {destacados.map((libro) => (
                      <DocumentoCard
                        key={libro.id}
                        href={urlLibro(libro)}
                        email={email}
                        libro={libro}
                        destacado
                      />
                    ))}
                  </Carousel>
                </div>

                {/* Tablet / Desktop: grid */}
                <div className="hidden md:grid gap-6 md:grid-cols-2">
                  {destacadosVisibles.map((libro) => (
                    <DocumentoCard
                      key={libro.id}
                      href={urlLibro(libro)}
                      email={email}
                      libro={libro}
                      destacado
                    />
                  ))}
                </div>
                {/* Ver más destacados (solo desktop) */}
                {!verTodosDestacados && destacados.length > INICIAL && (
                  <div className="hidden md:flex justify-center pt-6">
                    <Button
                      variant="outline"
                      size="md"
                      icono="expand_more"
                      onClick={() => setVerTodosDestacados(true)}
                    >
                      Ver todos los destacados ({destacados.length})
                    </Button>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Catálogo completo */}
          <section
            className={
              destacados.length > 0 ? "bg-surface-container-lowest py-16" : "bg-background py-16"
            }
          >
            <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
              <div className="flex items-end justify-between gap-4">
                <SectionLabel icono="inventory_2">
                  {catalogo.length > 0 ? "Catálogo" : "Publicaciones"}
                </SectionLabel>
                {libros.length > 0 && (
                  <p className="text-label-md text-on-surface-variant">
                    {libros.length} documento{libros.length !== 1 ? "s" : ""} disponibles
                  </p>
                )}
              </div>

              {catalogo.length > 0 ? (
                <>
                  <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {catalogoVisible.map((libro) => (
                      <DocumentoCard
                        key={libro.id}
                        href={urlLibro(libro)}
                        email={email}
                        libro={libro}
                      />
                    ))}
                  </div>
                  {!verTodosCatalogo && catalogo.length > INICIAL && (
                    <div className="flex justify-center pt-6">
                      <Button
                        variant="outline"
                        size="md"
                        icono="expand_more"
                        onClick={() => setVerTodosCatalogo(true)}
                      >
                        Ver todos los documentos ({catalogo.length})
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                // Si todos son destacados, mostrar todos igual en grilla
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {libros.map((libro) => (
                    <DocumentoCard
                      key={libro.id}
                      href={urlLibro(libro)}
                      email={email}
                      libro={libro}
                      destacado={libro.esDestacado}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}
