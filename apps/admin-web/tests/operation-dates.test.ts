import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  beijingDay,
  localTime,
  monthDays,
  parseDateText,
  shiftMonth,
  validSearchDates,
} from '../src/operation-dates.ts';

test('pasted and compact local time retain wall-clock seconds including leap day', () => {
  for (const text of [
    '2028/2/29 8:30:07',
    '2028年2月29日8：30：07',
    '20280229083007',
    '2028-02-29T08:30:07',
    ' 2028.02.29 08:30:07 ',
  ])
    assert.equal(parseDateText(text, true), '2028-02-29 08:30:07');
  assert.equal(parseDateText('20281224', true), '2028-12-24 00:00:00');
  assert.equal(parseDateText('20281224 0830', true), '2028-12-24 08:30:00');
  assert.equal(localTime(new Date(2028, 1, 29, 8, 30, 7).getTime()), '2028-02-29 08:30:07');
  for (const text of [
    '2027-02-29',
    '2026-11-31',
    '2026-12-12 24:00',
    '2026-07-01 12:60',
    '2026-11-30 10:30:60',
    '2026-01-01T10:30:00Z',
    '2026-01',
    '202610',
    '',
  ])
    assert.equal(parseDateText(text, true), undefined);
  assert.equal(parseDateText('2026/12/24 14:30'), undefined);
  assert.equal(parseDateText('2026年12月24日'), '2026-12-24');
});

test('Monday-first calendar includes adjacent days across year boundaries', () => {
  const days = monthDays('2027-01');
  assert.equal(days[0], '2026-12-28');
  assert.equal(days.at(-1), '2027-02-07');
  assert.equal(days.length, 42);
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
  assert.equal(shiftMonth('2027-12', 1), '2028-01');
  assert(monthDays('2028-02').includes('2028-02-29'));
});

test('player search uses Beijing midnight, ordered inclusive dates and the 120-day window', () => {
  const when = Date.UTC(2026, 11, 23, 16);
  assert.equal(beijingDay(when - 1), '2026-12-23');
  assert.equal(beijingDay(when), '2026-12-24');
  const day = (back: number) => beijingDay(when - back * 86400000);
  assert(validSearchDates(day(120), day(0), when));
  assert(validSearchDates(day(0), day(0), when));
  assert(validSearchDates('', '', when));
  for (const [from, to] of [
    [day(121), day(0)],
    [day(0), day(-1)],
    [day(0), day(1)],
    ['', day(0)],
    [day(1), ''],
    ['2026-11-31', day(0)],
  ])
    assert.equal(validSearchDates(from, to, when), false);
});
