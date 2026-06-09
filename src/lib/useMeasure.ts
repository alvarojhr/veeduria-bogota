import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** Mide el ancho de un contenedor de forma reactiva (para SVG responsivo). */
export function useMeasure<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);

  const observe = useCallback(() => {
    if (!ref.current) return;
    setWidth(ref.current.clientWidth);
  }, []);

  useLayoutEffect(() => {
    observe();
    if (!ref.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(observe);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [observe]);

  return { ref, width };
}
