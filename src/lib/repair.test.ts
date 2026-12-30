import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRepairTicketRecord,
  DEFAULT_REPAIR_TICKETS,
  lookupRepairTicket,
  normalizeTicketId,
} from './repair';
import {
  addItemToCart,
  computeCartTotals,
  removeCartItem,
  updateCartItemQty,
} from './cart';
import { SEED_PRODUCTS } from './catalogSeed';
import { applyExchangeRate } from './pricing';

test('repair ticket lookup normalizes whitespace and casing', () => {
  assert.equal(normalizeTicketId(' tlx-1042 '), 'TLX-1042');
  const found = lookupRepairTicket(DEFAULT_REPAIR_TICKETS, ' tlx-1042 ');
  assert.ok(found);
  assert.equal(found.id, 'TLX-1042');
  assert.equal(found.step, 3);
  assert.equal(lookupRepairTicket(DEFAULT_REPAIR_TICKETS, 'TLX-9999'), null);
});

test('createRepairTicketRecord creates valid step-1 ticket with localized service names', () => {
  const ticket = createRepairTicketRecord(
    {
      customer: ' Azamat ',
      deviceType: 'Laptop',
      model: ' ASUS ROG ',
      serviceId: 'srv-thermal',
    },
    DEFAULT_REPAIR_TICKETS
  );
  assert.match(ticket.id, /^TLX-\d{4}$/);
  assert.equal(ticket.customer, 'Azamat');
  assert.equal(ticket.model, 'ASUS ROG');
  assert.equal(ticket.step, 1);
  assert.equal(ticket.serviceKaa, 'Tazalaw hám termopasta');
  assert.equal(ticket.serviceRu, 'Чистка и термопаста');
});

test('cart state transitions and totals compute accurately in USD and UZS', () => {
  const priced = applyExchangeRate(SEED_PRODUCTS, 12900);
  const first = priced[0];
  const second = priced[1];

  let cart = addItemToCart([], first.id);
  cart = addItemToCart(cart, first.id);
  cart = addItemToCart(cart, second.id);

  let totals = computeCartTotals(cart, priced);
  assert.equal(totals.count, 3);
  assert.equal(totals.totalUsd, first.base_price_usd * 2 + second.base_price_usd);
  assert.equal(totals.totalUzs, first.price_uzs * 2 + second.price_uzs);

  cart = updateCartItemQty(cart, first.id, -2);
  totals = computeCartTotals(cart, priced);
  assert.equal(totals.count, 1);
  assert.equal(totals.totalUsd, second.base_price_usd);

  cart = removeCartItem(cart, second.id);
  totals = computeCartTotals(cart, priced);
  assert.equal(totals.count, 0);
  assert.equal(totals.totalUzs, 0);
});
