/**
 * 金额显示格式化（仅显示，不做计算）。
 * 系统内部一律以「分」为单位保存整数，本模块只负责把整数分渲染成规范文本。
 * 规范来源：docs/brand-typography.md 第 4 节「数字与金额」。
 */

export const MONEY_STYLES = ['symbol', 'suffix', 'compact'];
export const NEGATIVE_STYLES = ['minus', 'paren'];

/** 千分位分组，只处理非负整数字符串。 */
function groupThousands(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 四舍五入到 2 位小数，返回字符串（不产生浮点尾差展示）。 */
function fixed2(value) {
  return (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2);
}

export function formatCents(cents, options = {}) {
  const style = options.style || 'symbol';
  const negative = options.negative || 'minus';
  if (!MONEY_STYLES.includes(style)) {
    throw new RangeError('unknown style: ' + style);
  }
  if (!NEGATIVE_STYLES.includes(negative)) {
    throw new RangeError('unknown negative style: ' + negative);
  }
  if (typeof cents !== 'number' || !Number.isSafeInteger(cents)) {
    throw new TypeError('cents must be a safe integer number of fen, got: ' + String(cents));
  }
  const abs = Math.abs(cents);
  const yuan = abs / 100;
  const suffix = () => {
    const [int, frac] = fixed2(yuan).split('.');
    return groupThousands(int) + '.' + frac + ' 元';
  };
  let body;
  if (style === 'compact' && abs >= 10000000000) {
    body = fixed2(yuan / 100000000) + ' 亿元';
  } else if (style === 'compact' && abs >= 1000000) {
    body = fixed2(yuan / 10000) + ' 万元';
  } else if (style === 'suffix' || style === 'compact') {
    body = suffix();
  } else {
    const [int, frac] = fixed2(yuan).split('.');
    body = '¥' + groupThousands(int) + '.' + frac;
  }
  if (cents < 0) {
    return negative === 'paren' ? '(' + body + ')' : '-' + body;
  }
  return body;
}

export default { formatCents, MONEY_STYLES, NEGATIVE_STYLES };
