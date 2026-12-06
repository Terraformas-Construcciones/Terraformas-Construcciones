import { HouseLine, Lightning, PaintRoller, Stamp, Wall, Wrench } from "@phosphor-icons/react/ssr";
import type { Servicio } from "@/data/servicios";

const MAPA = { estructura: Wall, acabados: PaintRoller, cubiertas: HouseLine, redes: Lightning, mantenimiento: Wrench, tramites: Stamp };

export function IconoServicio({ tipo, size = 24 }: { tipo: Servicio["icono"]; size?: number }) {
  const I = MAPA[tipo];
  return <I size={size} weight="duotone" aria-hidden="true" />;
}
