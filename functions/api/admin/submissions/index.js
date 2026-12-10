// 신청 목록 조회 · CSV 내보내기
import { json, validDay, SUB_TYPES, SUB_STATUS } from '../../../../server/lib.js';

const TYPE_KO = { booking: '상담·방문 예약', waitlist: '웰니스 사전 신청', partnership: '제휴·협업 제안' };
const STATUS_KO = { new: '신규', contacted: '연락함', progress: '진행 중', done: '완료', hold: '보류', spam: '스팸' };

function where(url) {
  const q = [], args = [];
  const type = url.searchParams.get('type');
  const status = url.searchParams.get('status');
  const from = url.searchParams.get('from'), to = url.searchParams.get('to');
  const s = (url.searchParams.get('q') || '').trim().slice(0, 50);
  if (SUB_TYPES.includes(type)) { q.push('type = ?'); args.push(type); }
  if (SUB_STATUS.includes(status)) { q.push('status = ?'); args.push(status); }
  else if (status !== 'all') { q.push("status != 'spam'"); }
  if (validDay(from)) { q.push('day >= ?'); args.push(from); }
  if (validDay(to)) { q.push('day <= ?'); args.push(to); }
  if (s) { q.push('(name LIKE ? OR contact LIKE ? OR message LIKE ? OR details LIKE ? OR memo LIKE ?)'); const l = '%' + s + '%'; args.push(l, l, l, l, l); }
  return { sql: q.length ? ' WHERE ' + q.join(' AND ') : '', args };
}

const csvCell = (v) => {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // 스프레드시트 수식 실행 방지
  return '"' + s.replace(/"/g, '""') + '"';
};

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const { sql, args } = where(url);

  if (url.searchParams.get('format') === 'csv') {
    const { results } = await env.DB.prepare('SELECT * FROM submissions' + sql + ' ORDER BY ts DESC LIMIT 5000').bind(...args).all();
    const head = ['번호', '접수 일시(KST)', '유형', '상태', '이름', '연락처', '내용', '세부 항목', '유입 채널', '언어', '메모'];
    const rows = results.map((r) => {
      let det = '';
      try { det = Object.entries(JSON.parse(r.details || '{}')).map(([k, v]) => k + ': ' + (Array.isArray(v) ? v.join(', ') : v)).join(' / '); } catch {}
      const t = new Date(r.ts + 9 * 3600e3).toISOString().replace('T', ' ').slice(0, 16);
      return [r.id, t, TYPE_KO[r.type] || r.type, STATUS_KO[r.status] || r.status, r.name, r.contact, r.message, det, r.src, r.lang, r.memo].map(csvCell).join(',');
    });
    const body = '﻿' + [head.map(csvCell).join(','), ...rows].join('\r\n');
    return new Response(body, { headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="julieseo-submissions-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    } });
  }

  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10));
  const size = 30;
  const [list, total, counts] = await env.DB.batch([
    env.DB.prepare('SELECT * FROM submissions' + sql + ' ORDER BY ts DESC LIMIT ? OFFSET ?').bind(...args, size, (page - 1) * size),
    env.DB.prepare('SELECT COUNT(*) n FROM submissions' + sql).bind(...args),
    env.DB.prepare('SELECT status, COUNT(*) n FROM submissions GROUP BY status'),
  ]);
  return json({ items: list.results, total: total.results[0].n, page, size, counts: counts.results });
}
