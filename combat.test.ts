import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INITIAL_COMBAT, nextTurn, parseInitiative, previousTurn, type Entry,
} from "../src/initiative/combat";

const a: Entry = { id: "a", value: 20, addedAt: 1 };
const b: Entry = { id: "b", value: 15, addedAt: 2 };
const c: Entry = { id: "c", value: 15, addedAt: 3 };
const d: Entry = { id: "d", value: 3, addedAt: 4 };
const all = [d, c, a, b];

test("segue do maior para o menor e avança a rodada no fim", () => {
  let combat = INITIAL_COMBAT;
  const seen: string[] = [];
  for (let i = 0; i < 5; i++) {
    combat = nextTurn(all, combat);
    seen.push(`${combat.round}${combat.activeId}`);
  }
  assert.deepEqual(seen, ["1a", "1b", "1c", "1d", "2a"]);
});

test("remover quem está agindo passa para o seguinte", () => {
  const onB = nextTurn(all, nextTurn(all, INITIAL_COMBAT));
  assert.equal(nextTurn([a, c, d], onB).activeId, "c");
});

test("remover o último durante o turno dele abre nova rodada", () => {
  let combat = INITIAL_COMBAT;
  for (let i = 0; i < 4; i++) combat = nextTurn(all, combat);
  const next = nextTurn([a, b, c], combat);
  assert.deepEqual([next.round, next.activeId], [2, "a"]);
});

test("voltar desfaz a virada de rodada e nunca vai abaixo da 1", () => {
  const first = nextTurn(all, INITIAL_COMBAT);
  assert.deepEqual(previousTurn(all, first), first);
  const secondRound = { ...first, round: 2 };
  const back = previousTurn(all, secondRound);
  assert.deepEqual([back.round, back.activeId], [1, "d"]);
});

test("lista vazia não altera o combate", () => {
  assert.equal(nextTurn([], INITIAL_COMBAT), INITIAL_COMBAT);
});

test("leitura do valor digitado", () => {
  assert.equal(parseInitiative(" 12,5 "), 12.5);
  assert.equal(parseInitiative("-2"), -2);
  assert.equal(parseInitiative(""), null);
  assert.equal(parseInitiative("abc"), null);
});
