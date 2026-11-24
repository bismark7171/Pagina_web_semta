import { useEffect, useRef, useState } from "react";

export interface HumanActivity {
  mouseMovements: number;
  keystrokes: number;
  timeOnPage: number;
}

/**
 * Hook personalizado para detectar actividad humana real
 *
 * Utilizado por la capa heurística de protección del backend.
 *
 * Métricas:
 * - mouseMovements: Cantidad de movimientos de mouse detectados
 * - keystrokes: Cantidad de teclas presionadas
 * - timeOnPage: Tiempo en segundos desde que se montó el componente
 *
 * Un usuario humano típico tendrá valores > 0 en estos campos.
 * Un bot sin headless browser tendrá todos en 0.
 */
export function useHumanActivity(): HumanActivity {
  const [activity, setActivity] = useState<HumanActivity>({
    mouseMovements: 0,
    keystrokes: 0,
    timeOnPage: 0,
  });

  const mountTimeRef = useRef<number>(Date.now());
  const mouseMovementsRef = useRef<number>(0);
  const keystrokesRef = useRef<number>(0);

  useEffect(() => {
    // Handler de movimiento de mouse
    const handleMouseMove = () => {
      mouseMovementsRef.current += 1;
      updateActivity();
    };

    // Handler de teclas
    const handleKeyDown = () => {
      keystrokesRef.current += 1;
      updateActivity();
    };

    // Actualizar estado reactivo
    const updateActivity = () => {
      const timeOnPage = Math.floor((Date.now() - mountTimeRef.current) / 1000);
      setActivity({
        mouseMovements: mouseMovementsRef.current,
        keystrokes: keystrokesRef.current,
        timeOnPage,
      });
    };

    // Timer para actualizar timeOnPage cada segundo
    const timerId = setInterval(() => {
      updateActivity();
    }, 1000);

    // Registrar listeners
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      clearInterval(timerId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return activity;
}
