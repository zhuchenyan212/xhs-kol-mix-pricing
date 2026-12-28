#!/usr/bin/env node
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs, fail, printJson } from './lib/cli.mjs';
const HELP_TEXT = '用法: node kol-mix-pricing --input <csv> [--json] [--out <md>]';
function gradeCn(g) { return g === 'green' ? '绿' : g === 'yellow' ? '黄' : g === 'unknown' ? '未知' : '红'; }
function parseCsvText(text) {
  const lines = String(text == null ? '' : text).replace(/^\uFEFF/, '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const header = lines[0].split(',').map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(',').map((c) => c.trim());
    const row = {};
    header.forEach((h, i) => { row[h] = cells[i] === undefined ? '' : cells[i]; });
    return row;
  });
}
function pick(row, names) {
  for (const name of names) {
    if (row[name] !== undefined && String(row[name]).trim() !== '') return String(row[name]).trim();
  }
  return '';
}
function toNum(v, field) {
  const n = Number(String(v == null ? '' : v).trim());
  if (!Number.isFinite(n)) throw new Error('字段「' + field + '」不是数字：' + v);
  return n;
}
function pct(x) { return Math.round(x * 1000) / 10; }
function rateOf(num, den) { return den > 0 ? num / den : null; }
function levelOf(x, hi, lo) { if (x === null) return 'unknown'; return x >= hi ? 'green' : x >= lo ? 'yellow' : 'red'; }
function worst(levels) {
  if (levels.indexOf('red') >= 0) return 'red';
  if (levels.indexOf('yellow') >= 0) return 'yellow';
  if (levels.indexOf('unknown') >= 0) return 'unknown';
  return 'green';
}
function parseRows(raw) {
  if (!Array.isArray(raw)) throw new Error('输入必须是行数组');
  const rows = raw.map(normalizeRow);
  if (!rows.length) throw new Error('清单为空，请提供至少一行数据');
  return rows;
}
function parseCsv(text) { return parseRows(parseCsvText(text)); }const NAME_ALIASES = ["kol","达人","合作对象"];
const QTY_ALIASES = ["qty","数量","篇数"];
const PRICE_ALIASES = ["price","单价","报价"];
const RATE_ALIASES = ["rate","费率","返点"];
const MAX_RATE = 30;
function normalizeRow(row) {
  const name = pick(row, NAME_ALIASES);
  const qRaw = pick(row, QTY_ALIASES);
  const pRaw = pick(row, PRICE_ALIASES);
  const rRaw = pick(row, RATE_ALIASES);
  if (name === '') throw new Error('缺少名称列（kol）');
  if (qRaw === '' || pRaw === '') throw new Error('缺少数值列（qty / price）');
  const qty = toNum(qRaw, 'qty');
  const price = toNum(pRaw, 'price');
  const rate = rRaw === '' ? 0 : toNum(rRaw, 'rate');
  if (qty < 0) throw new Error('数量不能为负');
  if (price <= 0) throw new Error('单价必须大于 0');
  if (rate < 0 || rate > 100) throw new Error('费率需在 0-100 之间');
  return { name, qty, price, rate };
}
function parseKolMixPricingJson(text) { return parseRows(JSON.parse(text)); }
function analyze(rows) {
  const details = rows.map((row) => {
    const amount = Math.round(row.qty * row.price * 100) / 100;
    const commission = Math.round(((row.qty * row.price * row.rate) / 100) * 100) / 100;
    const anomaly = row.rate > MAX_RATE ? '费率 ' + row.rate + '% 超过上限 ' + MAX_RATE + '%' : null;
    return { item: row.name, qty: row.qty, price: row.price, rate: row.rate, amount, commission, anomaly };
  });
  const amountTotal = Math.round(details.reduce((a, d) => a + d.amount, 0) * 100) / 100;
  const commTotal = Math.round(details.reduce((a, d) => a + d.commission, 0) * 100) / 100;
  const anomalies = details.filter((d) => d.anomaly);
  const grade = anomalies.length === 0 ? 'green' : anomalies.length <= 1 ? 'yellow' : 'red';
  const top = details.slice().sort((a, b) => b.commission - a.commission)[0];
  const actions = [];
  anomalies.forEach((d) => actions.push('【' + d.item + '】' + d.anomaly + '：核对合同结算口径，确认是否有阶梯返点或封顶条款'));
  if (top && top.commission > 0) actions.push('佣金主要来自「' + top.item + '」（' + top.commission + ' 元）：优先保障其履约与结算时效');
  if (!actions.length) actions.push('费率与金额均正常：按合同约定节奏对账结算');
  return { total_rows: rows.length, amount_total: amountTotal, commission_total: commTotal,
    anomaly_count: anomalies.length, max_rate: MAX_RATE, grade, actions, details };
}
function toMarkdown(r) {
  const lines = [];
  lines.push('# 小红书达人组合与报价谈判顾问结算测算报告');
  lines.push('');
  lines.push('- 共 ' + r.total_rows + ' 项；金额合计 ' + r.amount_total + ' 元，佣金合计 ' + r.commission_total + ' 元（分级：' + gradeCn(r.grade) + '）');
  lines.push('- 费率上限 ' + r.max_rate + '%，异常 ' + r.anomaly_count + ' 项');
  lines.push('');
  lines.push('## 明细');
  r.details.forEach((d) => lines.push('- 「' + d.item + '」' + d.qty + ' × ' + d.price + ' = ' + d.amount + ' 元，费率 ' + d.rate + '% → 佣金 ' + d.commission + ' 元' + (d.anomaly ? '（异常：' + d.anomaly + '）' : '')));
  lines.push('');
  lines.push('## 动作');
  r.actions.forEach((a) => lines.push('- ' + a));
  lines.push('');
  lines.push('> 阈值为启发式自查口径，不是小红书官方标准；费率阈值为类目启发式口径。');
  return lines.join('\n');
}

function main() {
  const { flags } = parseArgs(process.argv.slice(2), { booleans: ['json', 'help'] });
  if (flags.help) { process.stdout.write(HELP_TEXT); return; }
  if (!flags.input) fail('缺少 --input 参数（CSV 文件路径）');
  let rows;
  try { rows = parseCsv(fs.readFileSync(flags.input, 'utf8')); } catch (error) { fail('读取或解析输入失败：' + error.message); }
  const result = analyze(rows);
  if (flags.json) { printJson(Object.assign({ ok: true, input: flags.input }, result)); return; }
  const md = toMarkdown(result);
  if (flags.out) { fs.writeFileSync(flags.out, md, 'utf8'); printJson({ ok: true, out: flags.out, grade: result.grade }); return; }
  process.stdout.write(md + '\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

export { parseKolMixPricingJson, analyze as analyzeKolMixPricing };
