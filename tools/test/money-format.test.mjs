import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCents } from '../money-format.mjs';

test('标准符号样式：千分位 + 两位小数 + ¥ 前缀', () => {
  assert.equal(formatCents(0), '¥0.00');
  assert.equal(formatCents(1), '¥0.01');
  assert.equal(formatCents(99), '¥0.99');
  assert.equal(formatCents(100), '¥1.00');
  assert.equal(formatCents(123456), '¥1,234.56');
  assert.equal(formatCents(123456789012), '¥1,234,567,890.12');
});

test('负数：减号前缀与括号两种样式', () => {
  assert.equal(formatCents(-123456), '-¥1,234.56');
  assert.equal(formatCents(-123456, { negative: 'paren' }), '(¥1,234.56)');
  assert.equal(formatCents(-1), '-¥0.01');
  assert.equal(formatCents(0, { negative: 'paren' }), '¥0.00');
});

test('后缀样式：数字后一个半角空格再接「元」', () => {
  assert.equal(formatCents(123456, { style: 'suffix' }), '1,234.56 元');
  assert.equal(formatCents(0, { style: 'suffix' }), '0.00 元');
  assert.equal(formatCents(-123456, { style: 'suffix' }), '-1,234.56 元');
  assert.equal(formatCents(123456, { style: 'suffix', negative: 'paren' }), '1,234.56 元');
});

test('紧凑样式：万元 / 亿元阈值与进位', () => {
  assert.equal(formatCents(999999, { style: 'compact' }), '9,999.99 元');
  assert.equal(formatCents(1000000, { style: 'compact' }), '1.00 万元');
  assert.equal(formatCents(123456789, { style: 'compact' }), '123.46 万元');
  assert.equal(formatCents(9999999999, { style: 'compact' }), '10000.00 万元');
  assert.equal(formatCents(10000000000, { style: 'compact' }), '1.00 亿元');
  assert.equal(formatCents(-123456789, { style: 'compact' }), '-123.46 万元');
});

test('非法输入必须抛错，不做静默兜底', () => {
  assert.throws(() => formatCents(100.5), TypeError);
  assert.throws(() => formatCents('100'), TypeError);
  assert.throws(() => formatCents(NaN), TypeError);
  assert.throws(() => formatCents(Infinity), TypeError);
  assert.throws(() => formatCents(Number.MAX_SAFE_INTEGER + 2), TypeError);
  assert.throws(() => formatCents(100, { style: 'fancy' }), RangeError);
  assert.throws(() => formatCents(100, { negative: 'bracket' }), RangeError);
});
