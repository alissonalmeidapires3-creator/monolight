// Avisa a loja por e-mail (Resend) quando um pedido Pix e gerado ou quando o cliente diz que pagou.
// A chave fica so nas variaveis de ambiente do servidor (RESEND_API_KEY). Nada de senha no site.
const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const fail = (status, error) => reply(status, { ok: false, error });
const brl = (n) => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',');
const s = (v, n = 200) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').trim().slice(0, n) : '');

export default async (req) => {
  if (req.method !== 'POST') return fail(405, 'Metodo nao permitido.');
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return fail(403, 'Origem nao permitida.');
  let d;
  try { const raw = await req.text(); if (raw.length > 20000) return fail(413, 'Muito grande.'); d = JSON.parse(raw); } catch { return fail(400, 'Dados invalidos.'); }
  const ev = d?.evento, p = d?.pedido;
  if (!['novo', 'pago'].includes(ev) || !p || typeof p !== 'object') return fail(400, 'Dados invalidos.');
  const num = s(p.num, 30);
  if (!/^MONO-[A-Z0-9]{4,10}$/.test(num)) return fail(422, 'Pedido invalido.');
  const itens = Array.isArray(p.itens) ? p.itens.slice(0, 40) : [];
  const linhas = itens.map((i) => `- ${s(i.nome, 80)} | Tam. ${s(i.tam, 10)} | ${Number(i.q) || 1} un. | ${brl(i.v)}`).join('\n');
  const key = process.env.RESEND_API_KEY;
  if (!key) return fail(503, 'Aviso ainda nao configurado.');
  const titulo = ev === 'pago' ? `🔔 PAGOU? Pedido ${num} - ${brl(p.total)}` : `Novo pedido ${num} (Pix gerado) - ${brl(p.total)}`;
  const aviso = ev === 'pago'
    ? 'O cliente tocou em "Ja fiz o pagamento". CONFIRA NO APP DO SEU BANCO se o Pix de ' + brl(p.total) + ' caiu antes de enviar.'
    : 'Pedido criado. O cliente ainda precisa pagar o Pix.';
  const texto = `${aviso}\n\nPedido: ${num}\nCliente: ${s(p.nome, 100)}\nE-mail: ${s(p.email, 160)}\n\nITENS\n${linhas}\n\nEnvio: ${s(p.envio, 40)} (${brl(p.frete)})\nCupom: ${s(p.cupom, 30) || '-'} (desconto ${brl(p.desc)})\nTOTAL: ${brl(p.total)}\n\nENTREGA\n${s(p.end, 160)}\n${s(p.cidade, 80)} - ${s(p.uf, 2)} | CEP ${s(p.cep, 12)}`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || 'Monolith Pedidos <onboarding@resend.dev>',
        to: [process.env.NOTIFY_TO || 'alissonalmeidapires3@gmail.com'],
        subject: titulo, text: texto,
      }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.id) { console.error('Resend', r.status, j?.name, j?.message); return fail(502, 'O servico de e-mail recusou o envio.'); }
    return reply(200, { ok: true });
  } catch (e) { console.error('Resend', e.name, e.message); return fail(502, 'O servico de e-mail nao respondeu.'); }
};

export const config = { path: '/api/pedido', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
