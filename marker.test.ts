import assert from "node:assert/strict";
import { test } from "node:test";
import { markerPlacement, markerSignature, type TokenShape } from "../src/death/geometry";
import { planMarkers } from "../src/death/plan";

const marker = { width: 512, height: 512, url: "x" };
const token: TokenShape = {
  position: { x: 1000, y: 500 },
  rotation: 0,
  scale: { x: 1, y: 1 },
  image: { width: 300, height: 300, url: "t" },
  grid: { dpi: 300, offset: { x: 150, y: 150 } },
};
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
const worldSide = (p: ReturnType<typeof markerPlacement>) => (512 / p.grid.dpi) * 150 * p.scale.x;

test("centralizado e com 80% do token", () => {
  const p = markerPlacement(token, marker, 150, 0.8);
  assert.deepEqual(p.position, { x: 1000, y: 500 });
  close(worldSide(p), 120);
});

test("token maior gera marcador maior, na mesma proporção", () => {
  close(worldSide(markerPlacement({ ...token, scale: { x: 3, y: 3 } }, marker, 150, 0.8)), 360);
});

test("offset fora do centro e rotação são compensados", () => {
  const shifted = { ...token, rotation: 90, grid: { dpi: 300, offset: { x: 150, y: 250 } } };
  // O centro fica 50 unidades "acima" da âncora; girado 90°, vai para a direita.
  const p = markerPlacement(shifted, marker, 150, 0.8);
  close(p.position.x, 1050);
  close(p.position.y, 500);
  assert.equal(p.rotation, 90);
});

test("mover não recria o marcador; trocar a imagem recria", () => {
  const base = markerSignature(token, marker, 0.8);
  assert.equal(markerSignature({ ...token, position: { x: 0, y: 0 }, rotation: 45, scale: { x: 2, y: 2 } }, marker, 0.8), base);
  assert.notEqual(markerSignature({ ...token, image: { ...token.image, url: "outra" } }, marker, 0.8), base);
});

test("remove órfãos e duplicados, cria os que faltam", () => {
  const plan = planMarkers(
    [{ id: "1", signature: "s" }, { id: "2", signature: "s" }],
    [
      { id: "m1", parentId: "1", signature: "s" },
      { id: "dup", parentId: "1", signature: "s" },
      { id: "orphan", parentId: "9", signature: "s" },
    ],
  );
  assert.deepEqual(plan, { remove: ["dup", "orphan"], create: ["2"] });
});
