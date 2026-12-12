import assert from "node:assert/strict";
import { initial, enter, redeem, pay, trend, valid } from "../src/data.ts";
const state = initial(),
  m = state.members[0];
const start = trend(state);
assert.equal(start.active.length, 1248);
assert.equal(start.due.length, 56);
assert.equal(start.risk.length, 92);
assert.equal(start.today, 286);
assert.equal(enter(state, 0, 0), "Ingreso autorizado");
assert.match(enter(state, 0, 0), /ya registrado/);
assert.equal(trend(state).today, 287);
assert.equal(valid(state.members[1], 1, state.sites), "Sede sin cobertura");
assert.equal(enter(state, 1319, 0), "Abono vencido");
assert.equal(redeem(state, 2), "Canje no disponible");
assert.equal(m.coins, 2480);
state.rewards[0].stock = 1;
assert.equal(redeem(state, 0), "Cupón generado");
assert.equal(redeem(state, 0), "Canje no disponible");
assert.equal(m.coins, 1830);
assert.equal(
  pay(state, 0, m.plan, 24980, 20000, "Tarjeta", true),
  "Abono renovado",
);
assert.equal(m.debt, 4980);
assert.equal(m.days, 37);
assert.equal(
  pay(state, 0, m.plan, 24980, 20000, "Tarjeta", true),
  "Revisá el importe pendiente",
);
assert.equal(
  pay(state, 0, m.plan, 4980, 4980, "Tarjeta", false),
  "Pago registrado",
);
assert.equal(m.debt, 0);
assert.equal(m.days, 37);
assert.equal(trend(state).revenue, start.revenue + 24980);
console.log(
  "OK · indicadores, duplicados, cobertura, saldo, stock y cobros parciales",
);
