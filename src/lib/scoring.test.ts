import { describe, expect, it } from "vitest";
import { calcularPuntaje, rangoReferencia, segmento, type EntradaPuntaje } from "./scoring";

const base: EntradaPuntaje = {
  tipo: "remodelacion",
  presupuesto: 1,
  ciudad: "Chía",
  area: 85,
  plazo: "1m",
  inmueble: "propio",
  pidioVisita: true,
  usoVisualizador: false,
  proyectosVistos: 0,
  volvioOtroDia: false,
  respondioContacto: false,
};

describe("calcularPuntaje", () => {
  it("suma los factores de un prospecto caliente", () => {
    const r = calcularPuntaje(base);
    expect(r.puntaje).toBe(16 + 20 + 10 + 10 + 15 + 10 + 10);
    expect(r.segmento).toBe("A");
  });

  it("la suma de máximos es exactamente 100", () => {
    expect(calcularPuntaje(base).desglose.reduce((s, f) => s + f.maximo, 0)).toBe(100);
  });

  it("nunca supera 100 ni el máximo de cada factor", () => {
    const r = calcularPuntaje({ ...base, tipo: "obra", usoVisualizador: true, proyectosVistos: 9, volvioOtroDia: true, respondioContacto: true });
    expect(r.puntaje).toBe(100);
    for (const f of r.desglose) expect(f.puntos).toBeLessThanOrEqual(f.maximo);
  });

  it("reconoce ciudades sin tilde y con espacios", () => {
    expect(calcularPuntaje({ ...base, ciudad: " bogota " }).desglose[2].puntos).toBe(10);
    expect(calcularPuntaje({ ...base, ciudad: "Medellin" }).desglose[2].puntos).toBe(5);
    expect(calcularPuntaje({ ...base, ciudad: "Cali" }).desglose[2].puntos).toBe(0);
  });

  it("da puntaje parcial a quien no conoce su presupuesto", () => {
    expect(calcularPuntaje({ ...base, presupuesto: "nose" }).desglose[1].puntos).toBe(6);
    expect(calcularPuntaje({ ...base, presupuesto: 0 }).desglose[1].puntos).toBe(10);
  });

  it("un explorador sin datos útiles queda en segmento D o C", () => {
    const r = calcularPuntaje({ ...base, tipo: "asesoria", presupuesto: 0, ciudad: "Cali", area: 10, plazo: "sin", inmueble: "arriendo", pidioVisita: false });
    expect(["C", "D"]).toContain(r.segmento);
  });
});

describe("segmento", () => {
  it("respeta los cortes 70, 45 y 25", () => {
    expect([segmento(70), segmento(69), segmento(45), segmento(44), segmento(25), segmento(24)]).toEqual(["A", "B", "B", "C", "C", "D"]);
  });
});

describe("rangoReferencia", () => {
  it("aplica ±15 % sobre área por tarifa", () => {
    expect(rangoReferencia("espacio", 10, 1)).toEqual([22, 30]);
  });
  it("no estima trámites ni reparaciones por m²", () => {
    expect(rangoReferencia("tramites", 100, 1)).toBeNull();
    expect(rangoReferencia("reparacion", 100, 1)).toBeNull();
  });
});
