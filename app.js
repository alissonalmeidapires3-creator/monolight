/* Monolith — aplicação (SPA com rotas por #/). */
(function () {
  'use strict';
  var L = window.LOJA, A = window.LOJA_ARTE, D = document, H = D.documentElement;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var brl = function (n) { return 'R$ ' + n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var motion = H.classList.contains('motion');
  var introT = H.classList.contains('intro-on') ? '1.5s' : '0s';
  if (H.classList.contains('intro-on')) setTimeout(function () { H.classList.remove('intro-on'); introT = '0s'; }, 2600);

  /* ---------- ícones ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/>',
    bag: '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    menu: '<path d="M3 7h18M3 12h18M3 17h18"/>', close: '<path d="M5 5l14 14M19 5L5 19"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', arrow: '<path d="M3 12h17M14 6l6 6-6 6"/>', chat: '<path d="M4 5h16v11H9l-5 4V5z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', check: '<path d="M5 12l5 5 9-10"/>', ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    tt: '<path d="M14 3v11a4 4 0 11-4-4M14 3c.5 3 2.5 4.5 5 4.5"/>', yt: '<rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z"/>', x: '<path d="M4 4l16 16M20 4L4 20"/>'
  };
  function ic(n, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + IC[n] + '</svg>'; }
  function hydrate(r) {
    $$('[data-ic]', r).forEach(function (e) { e.outerHTML = ic(e.getAttribute('data-ic')); });
    $$('[data-logo]', r).forEach(function (e) { e.outerHTML = A.marca(); });
  }

  /* ---------- armazenamento (com fallback em memória) ---------- */
  var mem = {};
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('mono.' + k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem('mono.' + k, JSON.stringify(v)); } catch (e) { } }
  };

  /* ---------- produtos ---------- */
  var P = L.produtos, byId = function (id) { for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; };
  var catBy = function (id) { return L.categorias.filter(function (c) { return c.id === id; })[0]; };
  var colBy = function (id) { return L.colecoes.filter(function (c) { return c.id === id; })[0]; };
  var pe = function (p) { return p.promo || p.preco; };
  var pct = function (p) { return Math.round((1 - p.promo / p.preco) * 100); };
  var VIEWS = ['frente', 'costas', 'detalhe', 'estilo'], VN = ['Frente', 'Costas', 'Detalhe', 'Estilo'];
  function nViews(p) { return p.fotos ? p.fotos.length : 4; }
  var AC = {}, AN = 0;
  function pic(p, v, cls, o) {
    var i = VIEWS.indexOf(v);
    if (p.fotos && p.fotos.length) return '<img class="' + (cls || '') + '" src="' + esc(src(p.fotos[Math.min(i, p.fotos.length - 1)])) + '" alt="' + esc(p.nome) + '" loading="lazy" decoding="async">';
    var k = p.id + v + (o && o.bare ? 'b' : ''), s = AC[k] || (AC[k] = A.arte(p, v, o));
    s = s.replace(/sa\d+/g, function () { return 'u' + (++AN) + 'x'; });
    return cls ? s.replace('<svg ', '<svg class="' + cls + '" ') : s;
  }
  function src(f) { return (window.IMG && window.IMG[f]) || f; }
  function medKey(p) { return ['camisetas', 'moletons'].indexOf(p.cat) > -1 ? 'topo' : ['calcas', 'bermudas'].indexOf(p.cat) > -1 ? 'baixo' : ''; }
  function hasB(p) { return !p.fotos || p.fotos.length > 1; }
  function prHTML(p) {
    return p.promo ? '<span>' + brl(p.promo) + '</span><s>' + brl(p.preco) + '</s><span class="off">-' + pct(p) + '%</span>' : '<span>' + brl(p.preco) + '</span>';
  }
  function parcela(p) { return 'ou ' + L.parcelas + 'x de ' + brl(pe(p) / L.parcelas) + ' sem juros'; }

  /* ---------- carrinho e favoritos ---------- */
  var cart = (store.get('cart', []) || []).filter(function (i) { var p = byId(i.id); return p && p.tam.indexOf(i.tam) > -1 && i.q > 0; });
  var favs = (store.get('fav', []) || []).filter(byId);
  var subtotal = function () { return cart.reduce(function (a, i) { return a + pe(byId(i.id)) * i.q; }, 0); };
  var cartN = function () { return cart.reduce(function (a, i) { return a + i.q; }, 0); };
  function saveCart() { store.set('cart', cart); badges(); renderCart(); }
  function badges() {
    var c = $('#cc'), f = $('#fc');
    c.textContent = cartN() || ''; c.setAttribute('data-n', cartN());
    f.textContent = favs.length || ''; f.setAttribute('data-n', favs.length);
  }
  function addCart(id, tam, q) {
    var it = cart.filter(function (i) { return i.id === id && i.tam === tam; })[0];
    if (it) it.q = Math.min(10, it.q + q); else cart.push({ id: id, tam: tam, q: Math.min(10, q) });
    saveCart();
  }
  function toggleFav(id) {
    var i = favs.indexOf(id), on = i < 0;
    if (on) favs.push(id); else favs.splice(i, 1);
    store.set('fav', favs); badges();
    $$('[data-act="fav"][data-id="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', on); });
    toast(on ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
    if (cur.route === 'favoritos') route();
  }

  /* ---------- toast e diálogos ---------- */
  var tt;
  function toast(m, err) {
    var t = $('#toast'); t.textContent = m; t.className = 'on' + (err ? ' err' : '');
    clearTimeout(tt); tt = setTimeout(function () { t.className = ''; }, 2800);
  }
  function openDlg(d) {
    if (!d.open) d.showModal();
    D.body.classList.add('lock');
    requestAnimationFrame(function () { requestAnimationFrame(function () { d.classList.add('open'); }); });
  }
  function closeDlg(d) {
    d.classList.remove('open');
    setTimeout(function () { if (d.open) d.close(); }, 300);
  }
  $$('dialog').forEach(function (d) {
    d.addEventListener('close', function () { d.classList.remove('open'); if (!$('dialog[open]')) D.body.classList.remove('lock'); });
    d.addEventListener('click', function (e) { if (e.target === d) closeDlg(d); });
  });
  function closeAll() {
    $$('dialog[open]').forEach(function (d) { d.close(); });
    D.body.classList.remove('lock', 'mopen', 'fopen'); $('#mnav').classList.remove('open');
    var m = $('[data-act="menu"]'); m.setAttribute('aria-expanded', 'false'); m.innerHTML = ic('menu');
  }

  /* ---------- componentes ---------- */
  function tit(n, text, right) {
    return '<div class="tit"><h2 class="tl"><span>' + text + '</span></h2><i class="arr" aria-hidden="true"></i>' + (right || '') + '</div>';
  }
  function card(p, o) {
    o = o || {};
    var selo = p.selo ? '<span class="selo">' + p.selo + '</span>' : '';
    return '<article class="card"><div class="im"><a href="#/produto/' + p.id + '" aria-label="' + esc(p.nome) + '">' + pic(p, 'frente', 'a') + (hasB(p) ? pic(p, 'costas', 'b') : '') + '</a>' + selo +
      '<button class="fav" data-act="fav" data-id="' + p.id + '" aria-pressed="' + (favs.indexOf(p.id) > -1) + '" aria-label="Favoritar ' + esc(p.nome) + '">' + ic('heart') + '</button>' +
      '<button class="qa" data-act="add" data-id="' + p.id + '" aria-label="Adicionar ' + esc(p.nome) + ' ao carrinho">' + ic('plus') + '</button>' +
      (o.rank ? '<span class="rn" aria-hidden="true">0' + o.rank + '</span>' : '') + '</div>' +
      '<div class="inf"><a class="nm" href="#/produto/' + p.id + '">' + esc(p.nome) + '</a><span class="cn">' + esc(p.corNome) + '</span><div class="pr">' + prHTML(p) + '</div></div></article>';
  }
  function marq(items, rev) {
    var s = items.map(function (t, i) { return '<span><b class="' + (i % 2 ? 'o' : '') + '" style="font-weight:400">' + t + '</b><i>' + '<svg viewBox="0 0 24 24"><path d="M2 12h19M14 5l7 7-7 7"/></svg></i></span>'; }).join('');
    return '<div class="mq' + (rev ? ' rev' : '') + '" aria-hidden="true"><div class="mqt">' + s + s + '</div></div>';
  }
  function fld(label, name, o) {
    o = o || {};
    var inp = o.area ? '<textarea class="inp" id="f-' + name + '" name="' + name + '" rows="4"></textarea>' :
      o.select ? '<select class="inp sel" id="f-' + name + '" name="' + name + '">' + o.select + '</select>' :
        '<input class="inp" id="f-' + name + '" name="' + name + '" type="' + (o.type || 'text') + '"' + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.ph ? ' placeholder="' + o.ph + '"' : '') + (o.val ? ' value="' + esc(o.val) + '"' : '') + '>';
    return '<div class="fd"><label for="f-' + name + '">' + label + '</label>' + inp + '<span class="fe" role="alert"></span></div>';
  }
  function validate(form, rules) {
    var first = null;
    Object.keys(rules).forEach(function (k) {
      var el = form.elements[k], msg = rules[k](el.value.trim()), fe = el.parentNode.querySelector('.fe');
      if (fe) fe.textContent = msg; el.classList.toggle('bad', !!msg); el.setAttribute('aria-invalid', !!msg);
      if (msg && !first) first = el;
    });
    if (first) { first.focus(); toast('Confira os campos destacados.', true); }
    return !first;
  }
  var rq = function (m) { return function (v) { return v ? '' : m; }; };
  var rMail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Informe um e-mail válido.'; };
  var rNome = function (v) { return v.length >= 3 ? '' : 'Informe seu nome.'; };
  function msgForm() {
    return '<form class="fm" data-form="msg" novalidate>' + fld('Nome', 'nome', { ac: 'name' }) + fld('E-mail', 'email', { type: 'email', ac: 'email', mode: 'email' }) + fld('Mensagem', 'msg', { area: 1 }) +
      '<button class="btn fw" type="submit">Enviar mensagem</button><div class="mres" role="status"></div></form>';
  }
  var UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');

  /* frete por regiao (valores em dados.js) */
  function ufDoCep(c) {
    var n = parseInt((c || '').slice(0, 5), 10); if (!n) return '';
    var R = [[1000, 19999, 'SP'], [20000, 28999, 'RJ'], [29000, 29999, 'ES'], [30000, 39999, 'MG'], [40000, 48999, 'BA'], [49000, 49999, 'SE'], [50000, 56999, 'PE'], [57000, 57999, 'AL'], [58000, 58999, 'PB'], [59000, 59999, 'RN'], [60000, 63999, 'CE'], [64000, 64999, 'PI'], [65000, 65999, 'MA'], [66000, 68899, 'PA'], [68900, 68999, 'AP'], [69000, 69299, 'AM'], [69300, 69399, 'RR'], [69400, 69899, 'AM'], [69900, 69999, 'AC'], [70000, 72799, 'DF'], [72800, 72999, 'GO'], [73000, 73699, 'DF'], [73700, 76799, 'GO'], [76800, 76999, 'RO'], [77000, 77999, 'TO'], [78000, 78899, 'MT'], [78900, 78999, 'RO'], [79000, 79999, 'MS'], [80000, 87999, 'PR'], [88000, 89999, 'SC'], [90000, 99999, 'RS']];
    for (var k = 0; k < R.length; k++) if (n >= R[k][0] && n <= R[k][1]) return R[k][2];
    return '';
  }
  var NE = 'BA SE PE AL PB RN CE PI MA'.split(' '), NO = 'PA AP AM RR AC RO TO'.split(' ');
  function fretes(cep, sub, gratis) {
    var C = L.frete, uf = ufDoCep(cep), o = C.origem, base, prazo;
    if (uf === o) { base = C.mesmaUF; prazo = [2, 4]; }
    else if (NE.indexOf(uf) > -1) { base = C.nordeste; prazo = [4, 8]; }
    else if (NO.indexOf(uf) > -1) { base = C.norte; prazo = [7, 14]; }
    else { base = C.demais; prazo = [5, 10]; }
    var out = [{ id: 'padrao', nome: 'Padrão', prazo: prazo[0] + ' a ' + prazo[1] + ' dias úteis', v: (gratis || sub >= L.freteGratis) ? 0 : base }];
    out.push({ id: 'expresso', nome: 'Expresso', prazo: Math.max(1, prazo[0] - 2) + ' a ' + Math.max(2, prazo[1] - 3) + ' dias úteis', v: Math.round(base * 1.45 * 10) / 10 + 0.0 });
    if (C.retirada && uf === o) out.push({ id: 'retirada', nome: 'Retirada / entrega local', prazo: 'Combine pelo Instagram', v: 0 });
    return out;
  }
  /* cupons */
  function cupomAtual() {
    var cod = store.get('cupom', ''); if (!cod) return null;
    var c = (L.cupons || []).filter(function (x) { return x.codigo === cod; })[0]; if (!c) return null;
    var s = subtotal();
    if (s < (c.min || 0)) return { c: c, off: 0, frete: false, aviso: 'Cupom ' + c.codigo + ' vale para compras acima de ' + brl(c.min) + '.' };
    return { c: c, off: c.tipo === 'pct' ? Math.round(s * c.v) / 100 : 0, frete: c.tipo === 'frete' };
  }
  function descAtual() { var k = cupomAtual(); return k ? k.off : 0; }
  function cupomHTML() {
    var k = cupomAtual();
    return '<form class="cup" data-form="cup" novalidate><label class="sr" for="cupi">Cupom de desconto</label><input class="inp" id="cupi" placeholder="Cupom de desconto" autocomplete="off" autocapitalize="characters" value="' + esc(store.get('cupom', '') || '') + '"><button class="btn sm gh" type="submit">Aplicar</button></form>' +
      '<p class="fine" id="cupm" role="status" style="margin-top:6px;min-height:1.2em">' + (k ? (k.aviso ? k.aviso : 'Cupom ' + k.c.codigo + ' aplicado: ' + esc(k.c.desc) + '.') : '') + '</p>';
  }

  /* ---------- páginas ---------- */
  var introDelay = function () { return 'style="--intro:' + introT + '"'; };
  function home() {
    var dest = P.filter(function (p) { return p.destaque; }).slice(0, 4);
    var lanc = P.slice().sort(function (a, b) { return b.novo - a.novo; }).slice(0, 8);
    var mais = P.slice().sort(function (a, b) { return b.vendas - a.vendas; }).slice(0, 4);
    var ah = colBy('afterhours');
    var hero = '<section class="hero" ' + introDelay() + '>' +
      '<div class="w"><div data-seq style="--d:calc(var(--intro) + .1s)"><div class="eyb">Nova coleção · ' + ah.nome + '</div></div>' +
      '<h1 class="hl" aria-label="Built quiet. Worn loud."><span class="ln" aria-hidden="true"><span class="w2" style="--i:0">Built quiet<i class="dot">.</i></span></span><span class="ln" aria-hidden="true"><span class="w2 r" style="--i:1">Worn loud<i class="dot">.</i></span></span></h1>' +
      '<div class="runner" aria-hidden="true"></div>' +
      '<div data-seq style="--d:calc(var(--intro) + .95s)"><p class="hero-p"><strong>Streetwear de modelagem solta</strong> e acabamento limpo. Peças que não precisam gritar para serem notadas.</p>' +
      '<div class="hero-cta"><a class="btn" href="#/loja">Explorar coleção ' + ic('arrow') + '</a><a class="btn gh" href="#/promocoes">Ver promoções</a></div></div>' +
      '<figure class="hero-photo"><img src="' + esc(src(L.capa)) + '" alt="Modelos vestindo a linha Core Masculino e Feminino da Monolith" data-par=".05" fetchpriority="high"><figcaption>Core Masculino &amp; Feminino</figcaption></figure></div></section>';
    var tiles = '<div class="tiles" data-stag>' + L.categorias.map(function (c) {
      var n = P.filter(function (p) { return p.cat === c.id; }), pv = n[0];
      return '<a class="tile" href="#/loja?cat=' + c.id + '"><span class="tim">' + pic(pv, 'frente') + '</span><span class="tlb"><b>' + c.nome + '</b><i>' + n.length + '</i>' + ic('arrow') + '</span></a>';
    }).join('') + '</div>';
    var cp = (L.cupons || [])[0];
    var perks = '<section class="w perks" data-stag><div><b>Pix com valor exato</b><span>QR Code e copia e cola</span></div><div><b>Frete grátis</b><span>acima de ' + brl(L.freteGratis) + '</span></div><div><b>Troca em 7 dias</b><span>veja as regras</span></div>' + (cp ? '<div class="cpn"><b>Cupom ' + cp.codigo + '</b><span>' + esc(cp.desc) + '</span></div>' : '<div><b>Atendimento</b><span>pelo Instagram</span></div>') + '</section>';
    return hero + perks +
      '<section class="sec w">' + tit('', 'Em destaque', '<a class="link go" href="#/loja">Ver tudo ' + ic('arrow') + '</a>') + '<div class="grid g4" data-stag>' + dest.map(function (p) { return card(p); }).join('') + '</div></section>' +
      '<section class="sec tight w">' + tit('', 'Categorias') + tiles + '</section>' +
      '<section class="sec w">' + tit('', 'Lançamentos', '<div class="rctl go"><button class="rb l" data-act="rail" data-d="-1" aria-label="Anterior">' + ic('arrow') + '</button><button class="rb" data-act="rail" data-d="1" aria-label="Próximo">' + ic('arrow') + '</button></div>') +
      '<div class="rail" id="rail" data-stag tabindex="0" aria-label="Lançamentos">' + lanc.map(function (p) { return card(p); }).join('') + '</div></section>' +
      '<section class="sec dk bnr"><div class="w"><div><span class="tag">Coleção exclusiva</span><h2 aria-label="Afterhours"><span class="ln" aria-hidden="true"><span class="w2" style="--i:0">After</span></span><span class="ln" aria-hidden="true"><span class="w2 r" style="--i:1">Hours</span></span></h2><p>' + esc(ah.frase + ' ' + ah.desc) + '</p><a class="btn" href="#/colecao/afterhours">Ver coleção ' + ic('arrow') + '</a></div>' +
      '<div class="vi" aria-hidden="true"><div class="hw"></div><div class="p1" data-par="-.04">' + pic(byId('hoodie-afterhours'), 'frente') + '</div><div class="p2" data-par=".05">' + pic(byId('tee-afterhours'), 'frente') + '</div></div></div></section>' +
      '<section class="sec w">' + tit('', 'Mais vendidos', '<a class="link go" href="#/loja?ord=rel">Ver tudo ' + ic('arrow') + '</a>') + '<div class="grid g4" data-stag>' + mais.map(function (p, i) { return card(p, { rank: i + 1 }); }).join('') + '</div></section>' +
      '<section class="sec w">' + tit('', 'Kits prontos', '<a class="link go" href="#/kits">Ver todos os kits ' + ic('arrow') + '</a>') + '<div class="grid g3" data-stag>' + L.kits.slice(0, 3).map(kitCard).join('') + '</div></section>' +
      '<section class="sec idn"><div class="drift" data-drift aria-hidden="true">Monolith Monolith</div><div class="w"><div class="col"><div data-r><h2>Menos ruído.<br><em>Mais presença.</em></h2></div><div data-r><p>A Monolith nasceu de uma ideia simples: roupa boa não precisa gritar. Modelagem solta, tecidos encorpados e detalhes que só aparecem de perto.</p><p style="margin-top:22px"><a class="link" href="#/sobre">Conheça a marca ' + ic('arrow') + '</a></p></div></div>' +
      '<ul class="pil" data-stag><li><h3>Modelagem</h3><p>Caimento oversized pensado para o dia a dia.</p></li><li><h3>Material</h3><p>Tecidos pesados e acabamento reforçado.</p></li><li><h3>Detalhe</h3><p>Um traço em laranja como assinatura.</p></li></ul></div></section>';
  }

  /* catálogo */
  var BASES = { loja: 'Loja', masculino: 'Masculino', feminino: 'Feminino', promocoes: 'Promoções' };
  function parseQ(q) {
    return { cat: q.get('cat') || '', col: q.get('col') || '', tam: (q.get('tam') || '').split(',').filter(Boolean), min: parseFloat(q.get('min')) || 0, max: parseFloat(q.get('max')) || 1e9, ord: q.get('ord') || 'rel', q: q.get('q') || '' };
  }
  function hashOf(base, S) {
    var a = [];
    if (S.q) a.push('q=' + encodeURIComponent(S.q)); if (S.cat) a.push('cat=' + S.cat); if (S.col) a.push('col=' + S.col);
    if (S.tam.length) a.push('tam=' + S.tam.map(encodeURIComponent).join(',')); if (S.min > 0) a.push('min=' + S.min); if (S.max < 1e9) a.push('max=' + S.max); if (S.ord !== 'rel') a.push('ord=' + S.ord);
    return '#/' + base + (a.length ? '?' + a.join('&') : '');
  }
  var hay = function (p) {
    return norm([p.nome, catBy(p.cat).nome, p.corNome, colBy(p.col).nome, p.gen === 'm' ? 'masculino' : p.gen === 'f' ? 'feminino' : 'unissex masculino feminino', p.promo ? 'promocao promocoes' : ''].join(' '));
  };
  var matchQ = function (p, q) { var h = hay(p); return norm(q).split(/\s+/).filter(Boolean).every(function (t) { return h.indexOf(t) > -1 || (t.length > 3 && h.indexOf(t.replace(/s$/, '')) > -1); }); };
  function baseList(base, S) {
    return P.filter(function (p) {
      return (base === 'masculino' ? p.gen !== 'f' : base === 'feminino' ? p.gen !== 'm' : true) && (base !== 'promocoes' || p.promo) && (!S.q || matchQ(p, S.q));
    });
  }
  function filtrar(base, S, skipCat) {
    return baseList(base, S).filter(function (p) {
      return (skipCat || !S.cat || p.cat === S.cat) && (!S.col || p.col === S.col) && pe(p) >= S.min && pe(p) <= S.max &&
        (!S.tam.length || p.tam.some(function (t) { return S.tam.indexOf(t) > -1 && p.indisp.indexOf(t) < 0; }));
    });
  }
  function ordenar(l, o) {
    var f = { rel: function (a, b) { return (b.destaque - a.destaque) || (b.vendas - a.vendas); }, menor: function (a, b) { return pe(a) - pe(b); }, maior: function (a, b) { return pe(b) - pe(a); }, novo: function (a, b) { return b.novo - a.novo; } }[o] || null;
    return l.slice().sort(f);
  }
  var CS = null;
  function catalogo(base, q, forceCol) {
    var S = parseQ(q); if (forceCol) S.col = forceCol;
    CS = { base: base, S: S, fixedCol: forceCol };
    var cat = S.cat ? catBy(S.cat) : null, col = S.col ? colBy(S.col) : null;
    var title = col ? col.nome : cat ? cat.nome : S.q ? 'Busca' : BASES[base].toUpperCase() === 'LOJA' ? 'Todas as peças' : BASES[base];
    var sub = base === 'promocoes' ? 'Peças selecionadas com preço especial.' : col ? col.desc : S.q ? 'Resultados para “' + esc(S.q) + '”.' : 'Modelagem solta, acabamento limpo.';
    return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>' + (col ? '<a href="#/colecoes">Coleções</a>' : BASES[base]) + '</span></div><h1><span>' + title + '</span></h1><p class="sub">' + sub + '</p></div></section>' +
      '<div class="w cat"><aside class="fl" id="fl" aria-label="Filtros"></aside><div><div class="tb"><button class="btn gh sm filt" data-act="fopen">' + ic('filter') + 'Filtros</button><span class="rs" id="rs" role="status"></span>' +
      '<label class="sr" for="ord">Ordenar por</label><select class="sel" id="ord"><option value="rel">Relevância</option><option value="novo">Novidades</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option></select></div>' +
      '<div class="fcl" id="fcl"></div><div id="gr"></div></div></div><div class="fov" data-act="fclose"></div>';
  }
  function bindCatalogo() {
    var base = CS.base, S = CS.S;
    function render() {
      var l = ordenar(filtrar(base, S), S.ord), n = l.length;
      $('#rs').textContent = n + (n === 1 ? ' peça' : ' peças');
      $('#ord').value = S.ord;
      // filtros
      var cats = L.categorias.map(function (c) {
        var k = filtrar(base, S, true).filter(function (p) { return p.cat === c.id; }).length;
        return '<li><button data-f="cat:' + c.id + '" aria-pressed="' + (S.cat === c.id) + '">' + c.nome + '<em>' + k + '</em></button></li>';
      }).join('');
      var tams = [];
      P.forEach(function (p) { p.tam.forEach(function (t) { if (tams.indexOf(t) < 0) tams.push(t); }); });
      var tamH = tams.map(function (t) { return '<button class="ch" data-f="tam:' + t + '" aria-pressed="' + (S.tam.indexOf(t) > -1) + '">' + t + '</button>'; }).join('');
      var pres = [['Até R$ 150', 0, 150], ['R$ 150 – 300', 150, 300], ['Acima de R$ 300', 300, 1e9]].map(function (r) {
        return '<button class="ch" data-f="preco:' + r[1] + '-' + r[2] + '" aria-pressed="' + (S.min === r[1] && S.max === r[2]) + '">' + r[0] + '</button>';
      }).join('');
      $('#fl').innerHTML = '<div class="fh"><h3 style="font:400 28px var(--hd);text-transform:uppercase">Filtros</h3><button class="ib" data-act="fclose" aria-label="Fechar filtros">' + ic('close') + '</button></div>' +
        '<div class="fg"><h3>Categoria</h3><ul class="fo"><li><button data-f="cat:" aria-pressed="' + (!S.cat) + '">Todas<em>' + filtrar(base, S, true).length + '</em></button></li>' + cats + '</ul></div>' +
        '<div class="fg"><h3>Tamanho</h3><div class="chs">' + tamH + '</div></div>' +
        '<div class="fg"><h3>Preço</h3><div class="pri"><input class="inp" type="number" inputmode="numeric" min="0" placeholder="Mín." aria-label="Preço mínimo" data-fp="min" value="' + (S.min > 0 ? S.min : '') + '"><span>–</span><input class="inp" type="number" inputmode="numeric" min="0" placeholder="Máx." aria-label="Preço máximo" data-fp="max" value="' + (S.max < 1e9 ? S.max : '') + '"></div><div class="chs" style="margin-top:12px">' + pres + '</div></div>' +
        '<div class="fdone"><button class="btn fw" data-act="fclose">Ver ' + n + (n === 1 ? ' peça' : ' peças') + '</button></div>';
      // chips ativos
      var ch = [];
      if (S.q) ch.push(['q', 'Busca: ' + S.q]); if (S.cat) ch.push(['cat', catBy(S.cat).nome]); if (S.col && !CS.fixedCol) ch.push(['col', colBy(S.col).nome]);
      S.tam.forEach(function (t) { ch.push(['tam:' + t, 'Tam. ' + t]); });
      if (S.min > 0 || S.max < 1e9) ch.push(['preco', (S.min > 0 ? brl(S.min) : 'R$ 0') + ' – ' + (S.max < 1e9 ? brl(S.max) : 'sem limite')]);
      $('#fcl').innerHTML = ch.map(function (c) { return '<button class="fc" data-f="rm:' + c[0] + '">' + esc(c[1]) + ic('close') + '<span class="sr"> remover filtro</span></button>'; }).join('') + (ch.length > 1 ? '<button class="fc cl" data-f="clear">Limpar tudo</button>' : '');
      // grade
      var g = $('#gr');
      g.innerHTML = n ? '<div class="grid" data-stag>' + l.map(function (p) { return card(p); }).join('') + '</div>' :
        '<div class="vz"><h3>Nada encontrado</h3><p>Nenhuma peça combina com esses filtros. Tente remover algum deles.</p><button class="btn" data-f="clear">Limpar filtros</button></div>';
      observe(g);
      history.replaceState(null, '', hashOf(base, S) + (CS.fixedCol ? '' : ''));
    }
    CS.render = render;
    CS.act = function (v) {
      var k = v.split(':'), a = k[0], b = k.slice(1).join(':');
      if (a === 'cat') S.cat = b;
      else if (a === 'tam') { var i = S.tam.indexOf(b); if (i > -1) S.tam.splice(i, 1); else S.tam.push(b); }
      else if (a === 'preco') { var r = b.split('-'); var same = S.min === +r[0] && S.max === +r[1]; S.min = same ? 0 : +r[0]; S.max = same ? 1e9 : +r[1]; }
      else if (a === 'rm') { if (b === 'q') S.q = ''; else if (b === 'cat') S.cat = ''; else if (b === 'col') S.col = ''; else if (b === 'preco') { S.min = 0; S.max = 1e9; } else if (b.indexOf('tam:') === 0) { var j = S.tam.indexOf(b.slice(4)); if (j > -1) S.tam.splice(j, 1); } }
      else if (a === 'clear') { S.q = ''; S.cat = ''; S.tam = []; S.min = 0; S.max = 1e9; if (!CS.fixedCol) S.col = ''; }
      render();
    };
    $('#ord').addEventListener('change', function (e) { S.ord = e.target.value; render(); });
    render();
  }

  /* kits */
  function kitItems(k) { return k.itens.map(byId).filter(Boolean); }
  function kitTotal(k) { return kitItems(k).reduce(function (a, p) { return a + pe(p); }, 0); }
  function kitCard(k) {
    var it = kitItems(k), w = (100 / (1 + (it.length - 1) * 0.6)).toFixed(2);
    return '<article class="kit"><a class="kv" href="#/kits" aria-label="' + esc(k.nome) + '" style="--w:' + w + '%">' + it.map(function (p) { return pic(p, 'frente'); }).join('') + '</a>' +
      '<div class="inf"><span class="tag">' + esc(k.tag) + ' · ' + it.length + ' peças</span><h3>' + esc(k.nome) + '</h3><p>' + esc(k.desc) + '</p><div class="pr"><span>' + brl(kitTotal(k)) + '</span></div>' +
      '<button class="btn sm" data-act="kit" data-id="' + k.id + '">Escolher tamanhos ' + ic('arrow') + '</button></div></article>';
  }
  function kits() {
    var sec = function (g, t) { var l = L.kits.filter(function (k) { return k.g === g; }); return '<section class="sec tight">' + tit('', t) + '<div class="grid g3" data-stag>' + l.map(kitCard).join('') + '</div></section>'; };
    return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>Kits</span></div><h1><span>Kits</span></h1><p class="sub">Looks completos, prontos para vestir. Escolha os tamanhos e leve tudo de uma vez.</p></div></section><div class="w" style="padding-bottom:clamp(64px,9vw,120px)">' + sec('m', 'Masculino') + sec('f', 'Feminino') + '</div>';
  }
  var KS = null;
  function kitSheet(id) {
    var k = L.kits.filter(function (x) { return x.id === id; })[0]; if (!k) return;
    KS = { k: k, sel: {} };
    kitItems(k).forEach(function (p) { var ok = p.tam.filter(function (t) { return p.indisp.indexOf(t) < 0; }); if (ok.length === 1) KS.sel[p.id] = ok[0]; });
    renderKit();
    openDlg($('#dQuick'));
  }
  function renderKit() {
    var k = KS.k;
    $('#quickBody').innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h3>' + esc(k.nome) + '</h3><div class="pr" style="margin-top:6px"><span>' + brl(kitTotal(k)) + '</span></div></div><button class="ib" data-act="close" aria-label="Fechar">' + ic('close') + '</button></div>' +
      '<div class="kls">' + kitItems(k).map(function (p) {
        return '<div class="kli"><span class="kth">' + pic(p, 'frente') + '</span><div><b>' + esc(p.nome) + '</b><div class="chs">' + p.tam.map(function (t) { var off = p.indisp.indexOf(t) > -1; return '<button class="ch' + (off ? ' off' : '') + '" ' + (off ? 'disabled title="Indisponível"' : 'data-act="kz" data-id="' + p.id + '" data-t="' + esc(t) + '" aria-pressed="' + (KS.sel[p.id] === t) + '"') + '>' + t + '</button>'; }).join('') + '</div></div></div>';
      }).join('') + '</div><p class="err" id="kerr" role="alert"></p><button class="btn" data-act="kadd" style="width:100%;margin-top:14px">Adicionar kit ao carrinho ' + ic('arrow') + '</button>';
  }

  /* coleções */
  function colecoes() {
    return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>Coleções</span></div><h1><span>Coleções</span></h1><p class="sub">Quatro universos, uma assinatura.</p></div></section>' +
      '<div class="w" style="padding-block:clamp(16px,3vw,40px) clamp(64px,9vw,120px)"><div style="display:grid;gap:clamp(14px,2vw,24px)" data-stag>' + L.colecoes.map(function (c, i) {
        var all = P.filter(function (p) { return p.col === c.id; }), ps = all.slice(0, 2);
        return '<a class="col-card" href="#/colecao/' + c.id + '"><div><span class="tag">0' + (i + 1) + ' · ' + all.length + ' peças</span><h2>' + c.nome + '</h2><p>' + esc(c.frase) + ' ' + esc(c.desc) + '</p><span class="link">Ver coleção ' + ic('arrow') + '</span></div>' +
          '<div class="vi" aria-hidden="true"><div class="p1">' + pic(ps[0], 'frente') + '</div><div class="p2">' + pic(ps[1], 'frente') + '</div></div></a>';
      }).join('') + '</div></div>';
  }

  /* produto */
  function produto(id) {
    var p = byId(id); if (!p) return null;
    var c = catBy(p.cat), col = colBy(p.col), one = p.tam.length === 1;
    var rel = P.filter(function (x) { return x.id !== p.id && (x.cat === p.cat || x.col === p.col); }).sort(function (a, b) { return (b.cat === p.cat) - (a.cat === p.cat) || b.vendas - a.vendas; }).slice(0, 4);
    var nv = nViews(p), thumbs = nv < 2 ? '' : VIEWS.slice(0, nv).map(function (v, i) { return '<button data-act="gv" data-i="' + i + '" aria-label="Ver ' + VN[i].toLowerCase() + '" aria-current="' + (i === 0) + '">' + pic(p, v) + '</button>'; }).join('');
    var tamH = p.tam.map(function (t) {
      var off = p.indisp.indexOf(t) > -1;
      return '<button class="ch' + (off ? ' off' : '') + '" data-act="sz" data-t="' + esc(t) + '"' + (off ? ' disabled title="Indisponível"' : '') + ' aria-pressed="' + (one && !off) + '">' + t + '</button>';
    }).join('');
    return '<div class="w"><div class="crumb" style="padding-top:22px"><a href="#/">Início</a><i>/</i><a href="#/loja?cat=' + c.id + '">' + c.nome + '</a><i>/</i><span>' + esc(p.nome) + '</span></div>' +
      '<div class="pd" data-id="' + p.id + '"><div class="gl' + (nv < 2 ? ' one' : '') + '"><div class="gt">' + thumbs + '</div><div class="gm" id="gm"><div class="sw" id="gmv">' + pic(p, 'frente') + '</div><span class="gmeta" id="gmeta">' + VN[0] + '</span></div></div>' +
      '<div class="pi"><div><a class="tag" href="#/colecao/' + col.id + '">' + col.nome + '</a></div><h1>' + esc(p.nome) + '</h1><div class="pr">' + prHTML(p) + '</div><p class="par">' + parcela(p) + '</p>' +
      '<p style="color:var(--mu)">' + esc(p.desc) + '</p>' +
      '<div><div class="lbl">Tamanho <span>' + esc(p.corNome) + '</span>' + (medKey(p) ? '<button class="link gd" type="button" data-act="guia" data-id="' + p.id + '">Guia de medidas</button>' : '') + '</div><div class="chs" id="tams" role="group" aria-label="Tamanho">' + tamH + '</div><p class="err" id="terr" role="alert"></p></div>' +
      '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div class="qty"><button data-act="pq" data-d="-1" aria-label="Diminuir">' + ic('minus') + '</button><output id="pqv" aria-live="polite">1</output><button data-act="pq" data-d="1" aria-label="Aumentar">' + ic('plus') + '</button></div></div>' +
      '<div class="buy"><button class="btn" data-act="padd">Adicionar ao carrinho ' + ic('arrow') + '</button><button class="fbtn" data-act="fav" data-id="' + p.id + '" aria-pressed="' + (favs.indexOf(p.id) > -1) + '" aria-label="Favoritar">' + ic('heart') + '</button></div>' +
      '<div class="acc"><details open><summary>Descrição e detalhes ' + ic('plus') + '</summary><div class="bd"><p>' + esc(p.desc) + '</p><ul>' + p.detalhes.map(function (d) { return '<li>' + d + '</li>'; }).join('') + '</ul></div></details>' +
      '<details><summary>Entrega ' + ic('plus') + '</summary><div class="bd"><p>Calcule prazo e frete pelo CEP. Frete grátis no Padrão acima de ' + brl(L.freteGratis) + '.</p><form class="cep" data-form="cep" novalidate><label class="sr" for="cepi">CEP</label><input class="inp" id="cepi" inputmode="numeric" maxlength="9" placeholder="00000-000" autocomplete="postal-code"><button class="btn sm" type="submit">Calcular</button></form><p class="err" id="cerr" role="alert"></p><div class="frs" id="frs"></div><p class="fine" style="margin-top:10px">Prazos e valores estimados.</p></div></details>' +
      '<details><summary>Trocas e cuidados ' + ic('plus') + '</summary><div class="bd"><p>Veja as regras em <a href="#/trocas" style="text-decoration:underline">Trocas e devoluções</a>. Lave do avesso, em água fria, e não use alvejante.</p></div></details></div>' +
      '</div></div>' +
      '<section class="sec tight">' + tit('', 'Você também vai gostar') + '<div class="grid g4" data-stag>' + rel.map(function (x) { return card(x); }).join('') + '</div></section></div>';
  }
  function bindProduto() {
    var id = $('.pd').getAttribute('data-id'), p = byId(id), sel = p.tam.length === 1 && p.indisp.indexOf(p.tam[0]) < 0 ? p.tam[0] : '', q = 1;
    var gm = $('#gm');
    gm.dataset.sel = sel;
    PD = { p: p, get sel() { return gm.dataset.sel; }, set sel(v) { gm.dataset.sel = v; }, q: 1 };
  }
  var PD = null;

  /* favoritos */
  function favoritos() {
    var l = favs.map(byId);
    return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>Favoritos</span></div><h1><span>Favoritos</span></h1><p class="sub">Salvos neste aparelho.</p></div></section><div class="w" style="padding-block:clamp(24px,4vw,56px) clamp(56px,8vw,110px)">' +
      (l.length ? '<div class="grid g4" data-stag>' + l.map(function (p) { return card(p); }).join('') + '</div>' : '<div class="vz"><h3>Nenhum favorito ainda</h3><p>Toque no coração de uma peça para salvar aqui.</p><a class="btn" href="#/loja">Explorar a loja</a></div>') + '</div>';
  }

  /* checkout */
  function checkout() {
    if (!cart.length) return '<section class="ph"><div class="w"><h1><span>Checkout</span></h1></div></section><div class="w" style="padding-block:40px 100px"><div class="vz"><h3>Seu carrinho está vazio</h3><p>Adicione peças para simular um pedido.</p><a class="btn" href="#/loja">Ir para a loja</a></div></div>';
    var conta = store.get('conta', null) || {};
    var itens = cart.map(function (i) { var p = byId(i.id); return '<div class="si"><div class="ph2">' + pic(p, 'frente') + '</div><div>' + esc(p.nome) + '<small>Tam. ' + esc(i.tam) + ' · ' + i.q + ' un.</small></div><b>' + brl(pe(p) * i.q) + '</b></div>'; }).join('');
    var ufs = '<option value="">UF</option>' + UFS.map(function (u) { return '<option>' + u + '</option>'; }).join('');
    return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>Checkout</span></div><h1><span>Checkout</span></h1></div></section>' +
      '<div class="w ck"><form id="fck" data-form="ck" novalidate>' + (PIXON ? '' : '<div class="note" style="margin-bottom:30px"><strong>Ambiente de prévia.</strong> O Pix ainda não foi configurado: nenhum pagamento é processado.</div>') +
      '<section><h2><i>1</i>Contato</h2><div class="fm">' + fld('Nome completo', 'nome', { ac: 'name', val: conta.nome }) + fld('E-mail', 'email', { type: 'email', ac: 'email', mode: 'email', val: conta.email }) + '</div></section>' +
      '<section><h2><i>2</i>Entrega</h2><div class="fm"><div class="two">' + fld('CEP', 'cep', { mode: 'numeric', max: 9, ph: '00000-000', ac: 'postal-code' }) + fld('Cidade', 'cidade', { ac: 'address-level2' }) + '</div>' +
      fld('Endereço', 'end', { ac: 'street-address' }) + '<div class="two keep">' + fld('Número', 'num', { mode: 'numeric' }) + fld('Estado', 'uf', { select: ufs }) + '</div></div></section>' +
      '<section><h2><i>3</i>Envio</h2><div class="fm" id="envios"></div></section>' +
      '<section><h2><i>4</i>Pagamento</h2><div class="fm"><label class="opt"><input type="radio" name="pag" value="Pix" checked><span><b>Pix</b><small>Você vê o QR Code e o código copia e cola com o valor exato do pedido.</small></span></label></div></section>' +
      '<button class="btn fw" type="submit">Gerar Pix ' + ic('arrow') + '</button></form>' +
      '<aside class="sum"><h2>Resumo</h2>' + itens + '<div class="hr"></div><div class="tot"><span>Subtotal</span><span id="ckSub">' + brl(subtotal()) + '</span></div><div class="tot" id="ckDr" hidden><span id="ckDl">Desconto</span><span id="ckDv"></span></div><div class="tot"><span>Frete</span><span id="ckFr">—</span></div><div class="hr"></div><div class="tot"><span>Total</span><b id="ckTot">' + brl(subtotal()) + '</b></div><div id="cupArea">' + cupomHTML() + '</div><a class="link" href="#/loja" style="align-self:flex-start">Continuar comprando</a></aside></div>';
  }
  function ckUpdate() {
    var f = $('#fck'); if (!f) return;
    var cep = f.cep.value.replace(/\D/g, ''), kk = cupomAtual(), dsc = kk ? kk.off : 0, fr = fretes(cep, subtotal() - dsc, kk && kk.frete), box = $('#envios'), cur = (f.envio && f.envio.value) || 'padrao';
    if (!box.children.length || box.getAttribute('data-cep') !== cep + (kk && kk.frete ? 'F' : '') + dsc) {
      box.setAttribute('data-cep', cep + (kk && kk.frete ? 'F' : '') + dsc);
      box.innerHTML = fr.map(function (o) { return '<label class="opt"><input type="radio" name="envio" value="' + o.id + '"' + (o.id === cur ? ' checked' : '') + '><span><b>' + o.nome + '</b><small>' + o.prazo + '</small></span><span class="pp">' + (o.v ? brl(o.v) : 'Grátis') + '</span></label>'; }).join('');
    }
    var sel = fr.filter(function (o) { return o.id === f.envio.value; })[0] || fr[0];
    $('#ckFr').textContent = sel.v ? brl(sel.v) : 'Grátis'; $('#ckTot').textContent = brl(subtotal() - dsc + sel.v); var dr = $('#ckDr'); dr.hidden = !dsc; if (dsc) { $('#ckDl').textContent = 'Desconto (' + kk.c.codigo + ')'; $('#ckDv').textContent = '− ' + brl(dsc); }
    return sel;
  }
  function avisa(ev, o) {
    var body = JSON.stringify({ evento: ev, pedido: { num: o.num, nome: o.nome, email: o.email, cep: o.cep, cidade: o.cidade, uf: o.uf, end: o.end, envio: o.envio, itens: o.itens, frete: o.frete, desc: o.desc, cupom: o.cupom, total: o.total } });
    return fetch('/api/pedido', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body }).then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (j) { return !!j.ok; }, function () { return false; });
  }
  var PIXON = !!(L.pix && L.pix.chave && window.PIX);
  function pedido(q) {
    var os = store.get('orders', []) || [], n = q.get('n'), o = os.filter(function (x) { return x.num === n; })[0] || os[0];
    if (!o) return '<div class="w pedido"><h1>Nenhum pedido</h1><p style="color:var(--mu);margin-bottom:22px">Você ainda não fez nenhum pedido.</p><a class="btn" href="#/loja">Ir para a loja</a></div>';
    var pg = o.st === 'informado' ? '<div class="note ok"><strong>Pagamento informado.</strong> Assim que o Pix cair na conta da loja, seu pedido é confirmado. Se quiser agilizar, envie o comprovante pelo Instagram.</div>' : '';
    var pix = '';
    if (PIXON) {
      var code = PIX.payload({ chave: L.pix.chave, valor: Math.round(o.total * 100) / 100, nome: L.pix.nome, cidade: L.pix.cidade, txid: o.num.replace(/\W/g, '') });
      pix = '<div class="pixbox"><div class="pixqr">' + PIX.svg(code) + '</div><div class="pixin"><h2>Pague com Pix</h2><p class="pv">' + brl(o.total) + '</p><p class="par">Abra o app do seu banco, escolha Pix e leia o QR Code, ou use o código copia e cola. O valor já vem preenchido.</p>' +
        '<label class="sr" for="pixc">Código Pix copia e cola</label><textarea id="pixc" class="inp" readonly rows="4">' + esc(code) + '</textarea>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn" data-act="pixcopy">Copiar código Pix</button>' + (o.st === 'informado' ? '' : '<button class="btn gh" data-act="pixpaid" data-n="' + esc(o.num) + '">Já fiz o pagamento</button>') + '</div>' +
        '<p class="fine" style="margin-top:12px">Favorecido: ' + esc(L.pix.nome) + '. Confira o nome e o valor antes de confirmar no app do banco.</p></div></div>';
    }
    return '<div class="w pedido"><span class="num">' + esc(o.num) + '</span><h1>' + (PIXON ? (o.st === 'informado' ? 'Aguardando confirmação' : 'Pedido recebido') : 'Pedido recebido') + '</h1>' +
      (PIXON ? '' : '<div class="note" style="margin-bottom:26px"><strong>Ambiente de prévia.</strong> O Pix ainda não foi configurado: nenhum pagamento foi cobrado e nenhuma mercadoria será enviada.</div>') + pg + pix +
      '<p style="color:var(--mu);margin:20px 0">Obrigado, ' + esc(o.nome.split(' ')[0]) + '. Resumo do pedido:</p>' +
      o.itens.map(function (i) { return '<div class="ord"><span>' + esc(i.nome) + '<small>Tam. ' + esc(i.tam) + ' · ' + i.q + ' un.</small></span><b>' + brl(i.v) + '</b></div>'; }).join('') +
      (o.desc ? '<div class="tot" style="margin-top:14px"><span>Desconto (' + esc(o.cupom) + ')</span><span>− ' + brl(o.desc) + '</span></div>' : '') + '<div class="tot" style="margin-top:14px"><span>Frete</span><span>' + (o.frete ? brl(o.frete) : 'Grátis') + '</span></div><div class="tot" style="margin-top:6px"><span>Total</span><b>' + brl(o.total) + '</b></div>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:30px"><a class="btn" href="#/loja">Continuar comprando ' + ic('arrow') + '</a><a class="btn gh" href="' + esc(L.instagram) + '" target="_blank" rel="noopener">Falar no Instagram</a></div></div>';
  }

  /* conta */
  function conta() {
    var c = store.get('conta', null), os = store.get('orders', []) || [];
    var head = '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>Conta</span></div><h1><span>Minha conta</span></h1></div></section>';
    if (!c) return head + '<div class="w two-c"><div><div class="note" style="margin-bottom:22px">Seu nome e e-mail ficam salvos apenas neste aparelho. Não há senha.</div><form class="fm" data-form="acc" novalidate>' + fld('Nome', 'nome', { ac: 'name' }) + fld('E-mail', 'email', { type: 'email', ac: 'email', mode: 'email' }) + '<button class="btn" type="submit">Entrar ' + ic('arrow') + '</button></form></div><div><h2 style="font:400 32px var(--hd);text-transform:uppercase;margin-bottom:12px">Com a conta você vê</h2><ul class="doc" style="padding:0"><li>Seus pedidos</li><li>Seus favoritos</li><li>Dados preenchidos automaticamente no checkout</li></ul></div></div>';
    return head + '<div class="w acv"><nav><a href="#/favoritos">Favoritos (' + favs.length + ')</a><a href="#/loja">Continuar comprando</a><button data-act="logout">Sair</button></nav><div><h2 style="font:400 clamp(32px,4vw,52px) var(--hd);text-transform:uppercase;margin-bottom:6px">Olá, ' + esc(c.nome.split(' ')[0]) + '</h2><p style="color:var(--mu);margin-bottom:28px">' + esc(c.email) + '</p><h3 class="lbl">Seus pedidos</h3>' +
      (os.length ? os.map(function (o) { return '<a class="ord" href="#/pedido?n=' + encodeURIComponent(o.num) + '"><span><b>' + esc(o.num) + '</b><small>' + esc(o.data) + '</small></span><b>' + brl(o.total) + '</b></a>'; }).join('') : '<p style="color:var(--mu)">Nenhum pedido ainda.</p>') + '</div></div>';
  }

  /* institucionais */
  function pagina(t, sub, body) {
    return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>' + t + '</span></div><h1><span>' + t + '</span></h1><p class="sub">' + sub + '</p></div></section><div class="w"><div class="doc" data-r>' + body + '</div></div>';
  }
  var PAGES = {
    sobre: function () {
      return pagina('Sobre a Monolith', 'Roupa boa não precisa gritar.',
        '<h2>Quem somos</h2><p>A Monolith é uma marca de streetwear de modelagem solta e acabamento limpo. Criamos peças para o dia a dia: básicos fortes, estampas mínimas e um traço em laranja como assinatura.</p><h2>O que defendemos</h2><ul><li><strong>Modelagem:</strong> caimento oversized e conforto de verdade.</li><li><strong>Material:</strong> tecidos encorpados e acabamento reforçado.</li><li><strong>Detalhe:</strong> menos ruído, mais presença.</li></ul><h2>Coleções</h2><p>Hoje a vitrine tem quatro coleções: Slab, Afterhours, Static e Daylight. <a href="#/colecoes">Veja todas</a>.</p>');
    },
    privacidade: function () {
      return pagina('Política de privacidade', 'Como tratamos suas informações.',
        '<h2>Resumo</h2><p>Coletamos apenas o necessário para você navegar, comprar e falar com a gente. Não vendemos seus dados.</p><h2>O que fica salvo no seu aparelho</h2><ul><li>Itens do carrinho e favoritos (armazenamento local do navegador).</li><li>Nome e e-mail da sua conta, se você os informar.</li><li>Histórico de pedidos feitos neste navegador.</li></ul><p>Você pode apagar tudo limpando os dados do site no navegador ou saindo da conta.</p><h2>Cookies</h2><p>Não usamos cookies de publicidade nem ferramentas de rastreamento.</p><h2>Seus direitos</h2><p>Conforme a LGPD, você pode solicitar acesso, correção ou exclusão dos seus dados pelo <a href="#/contato">formulário de contato</a>.</p>');
    },
    trocas: function () {
      return pagina('Trocas e devoluções', 'Sem complicação.',
        '<h2>Prazos</h2><ul><li><strong>Arrependimento:</strong> até 7 dias corridos após o recebimento, conforme o Código de Defesa do Consumidor.</li><li><strong>Troca de tamanho:</strong> peça sem uso, com etiqueta e na embalagem original.</li><li><strong>Defeito de fabricação:</strong> avise o quanto antes para análise.</li></ul><h2>Como solicitar</h2><p>Envie sua solicitação pelo <a href="#/contato">formulário de contato</a> com o número do pedido e o motivo.</p><h2>Reembolso</h2><p>O reembolso segue a forma de pagamento usada na compra.</p>');
    },
    contato: function () {
      return '<section class="ph"><div class="w"><div class="crumb"><a href="#/">Início</a><i>/</i><span>Contato</span></div><h1><span>Contato</span></h1><p class="sub">Fale com a gente pelo Instagram.</p></div></section><div class="w" style="padding-block:clamp(24px,4vw,56px) clamp(64px,9vw,120px)"><div data-r style="max-width:560px"><h2 style="font:800 28px var(--hd);letter-spacing:-.04em;margin-bottom:12px">Atendimento</h2><p style="color:var(--mu);margin-bottom:22px">Dúvidas sobre tamanho, pedido ou troca? Chame a Monolith no Instagram ' + esc(L.insta_user) + '. Para enviar comprovante de Pix, é só mandar por lá com o número do pedido.</p><p><a class="btn" href="' + esc(L.instagram) + '" target="_blank" rel="noopener">Abrir o Instagram ' + ic('arrow') + '</a></p><p style="margin-top:22px"><a class="link" href="#/trocas">Trocas e devoluções ' + ic('arrow') + '</a></p></div></div>';
    }
  };
  function nf() {
    return '<section class="ph"><div class="w"><h1><span>404</span></h1><p class="sub">Página não encontrada.</p><p style="margin-top:20px"><a class="btn" href="#/">Voltar ao início</a></p></div></section>';
  }

  /* carrinho (gaveta) */
  function renderCart() {
    var b = $('#cartBody'), f = $('#cartFoot');
    if (!cart.length) { b.innerHTML = '<div class="dv"><h3>Carrinho vazio</h3><p>Suas peças aparecem aqui.</p><button class="btn" data-act="goshop">Explorar a loja</button></div>'; f.innerHTML = ''; f.style.display = 'none'; return; }
    f.style.display = '';
    b.innerHTML = cart.map(function (i, k) {
      var p = byId(i.id);
      return '<div class="ci2"><a class="ph2" href="#/produto/' + p.id + '" data-act="close" aria-label="' + esc(p.nome) + '">' + pic(p, 'frente') + '</a><div><h3>' + esc(p.nome) + '</h3><p class="m">Tam. ' + esc(i.tam) + ' · ' + esc(p.corNome) + '</p><div class="r"><div class="qty"><button data-act="cq" data-i="' + k + '" data-d="-1" aria-label="Diminuir quantidade">' + ic('minus') + '</button><output>' + i.q + '</output><button data-act="cq" data-i="' + k + '" data-d="1" aria-label="Aumentar quantidade">' + ic('plus') + '</button></div><b>' + brl(pe(p) * i.q) + '</b><button class="rm" data-act="crm" data-i="' + k + '" aria-label="Remover ' + esc(p.nome) + '">' + ic('trash') + '</button></div></div></div>';
    }).join('');
    var s = subtotal(), falta = L.freteGratis - s;
    f.innerHTML = '<div class="fgb">' + (falta > 0 ? 'Faltam <b style="color:var(--tx)">' + brl(falta) + '</b> para frete grátis .' : 'Você ganhou frete grátis no envio Padrão .') + '<div class="bar"><i style="width:' + Math.min(100, s / L.freteGratis * 100) + '%"></i></div></div><div class="tot"><span>Subtotal</span><b id="subt">' + brl(s) + '</b></div><a class="btn fw" href="#/checkout" data-act="close">Finalizar compra ' + ic('arrow') + '</a><button class="btn gh fw" data-act="close">Continuar comprando</button>';
  }

  /* ajuda */
  function renderHelp() {
    $('#helpBody').innerHTML = '<p style="color:var(--mu);font-size:14px;margin-bottom:10px">Respostas rápidas:</p><div class="faq">' +
      '<details><summary>Qual o prazo de entrega?</summary><p>De 5 a 9 dias úteis, conforme o CEP. Calcule na página do produto.</p></details>' +
      '<details><summary>Como funciona a troca?</summary><p>Veja o modelo em <a href="#/trocas" data-act="close" style="text-decoration:underline">Trocas e devoluções</a>.</p></details>' +
      '<details><summary>Quais as formas de pagamento?</summary><p>Pix, com QR Code e código copia e cola no valor exato do pedido.</p></details>' +
      '<details><summary>Como escolho o tamanho?</summary><p>As peças são oversized: se prefere caimento justo, escolha um tamanho abaixo.</p></details></div>' +
      '<h3 class="lbl" style="margin:22px 0 12px">Falar com a gente</h3>' + msgForm();
  }

  /* ---------- animações ---------- */
  var io = null;
  if (motion && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  }
  function observe(root) {
    $$('[data-seq],[data-stag]', root).forEach(function (c) { Array.prototype.forEach.call(c.children, function (k, i) { k.style.setProperty('--i', i); }); });
    $$('[data-r],[data-stag],.tit,.bnr', root).forEach(function (e) { if (io) io.observe(e); else e.classList.add('in'); });
  }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY, h = H.scrollHeight - innerHeight;
      $('#bar').style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
      $('#hd').classList.toggle('sc', y > 30);
      if (motion && y < 2600) $$('[data-par]').forEach(function (e) { e.style.setProperty('--py', (y * parseFloat(e.getAttribute('data-par'))).toFixed(1) + 'px'); });
      if (motion) $$('[data-drift]').forEach(function (d) {
        var r = d.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        var p = (innerHeight - r.top) / (innerHeight + r.height);
        d.style.setProperty('--dx', Math.round((0.35 - p) * 700) + 'px');
      });
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

  /* ---------- roteador ---------- */
  var cur = { route: '' }, app = $('#app'), first = true;
  function mount(html, title) {
    app.classList.remove('pg'); app.innerHTML = html; void app.offsetWidth; app.classList.add('pg');
    D.title = title + ' — Monolith';
    hydrate(app); observe(app);
    window.scrollTo(0, 0); onScroll();
    if (!first) app.focus({ preventScroll: true });
    first = false;
  }
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), qs = h.split('?'), path = qs[0].replace(/\/$/, ''), q = new URLSearchParams(qs[1] || ''), seg = path.split('/');
    var r = seg[0] || '';
    cur = { route: r }; CS = null; PD = null;
    closeAll();
    $$('.nav a').forEach(function (a) {
      var n = a.getAttribute('data-nav'); a.classList.toggle('on', n === r || (n === 'colecoes' && r === 'colecao') || (n === '' && r === '' ) || (n === 'masculino' && false));
      if (a.classList.contains('on')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (r === '') return mount(home(), 'Início');
    if (BASES[r]) { mount(catalogo(r, q), BASES[r]); return bindCatalogo(); }
    if (r === 'colecoes') return mount(colecoes(), 'Coleções');
    if (r === 'kits') return mount(kits(), 'Kits');
    if (r === 'colecao') { var c = colBy(seg[1]); if (!c) return mount(nf(), 'Página não encontrada'); mount(catalogo('loja', q, c.id), c.nome); return bindCatalogo(); }
    if (r === 'produto') { var h1 = produto(seg[1]); if (!h1) return mount(nf(), 'Produto não encontrado'); mount(h1, byId(seg[1]).nome); return bindProduto(); }
    if (r === 'favoritos') return mount(favoritos(), 'Favoritos');
    if (r === 'checkout') { mount(checkout(), 'Checkout'); return ckUpdate(); }
    if (r === 'pedido') return mount(pedido(q), 'Pedido');
    if (r === 'conta') return mount(conta(), 'Minha conta');
    if (PAGES[r]) return mount(PAGES[r](), { sobre: 'Sobre', privacidade: 'Política de privacidade', trocas: 'Trocas e devoluções', contato: 'Contato' }[r]);
    mount(nf(), 'Página não encontrada');
  }
  addEventListener('hashchange', route);

  /* ---------- eventos ---------- */
  function quickAdd(id) {
    var p = byId(id), ok = p.tam.filter(function (t) { return p.indisp.indexOf(t) < 0; });
    if (p.tam.length === 1 && ok.length) { addCart(id, ok[0], 1); openDlg($('#dCart')); return; }
    $('#quickBody').innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h3>' + esc(p.nome) + '</h3><div class="pr" style="margin-top:6px">' + prHTML(p) + '</div></div><button class="ib" data-act="close" aria-label="Fechar">' + ic('close') + '</button></div>' +
      '<div class="lbl" style="margin-top:20px">Escolha o tamanho</div><div class="chs">' + p.tam.map(function (t) { var off = p.indisp.indexOf(t) > -1; return '<button class="ch' + (off ? ' off' : '') + '" ' + (off ? 'disabled title="Indisponível"' : 'data-act="qs" data-id="' + id + '" data-t="' + esc(t) + '"') + '>' + t + '</button>'; }).join('') + '</div>';
    openDlg($('#dQuick'));
  }
  function setGal(i) {
    var p = PD.p; $('#gmv').innerHTML = pic(p, VIEWS[i]); $('#gmeta').textContent = VN[i];
    var v = $('#gmv'); v.classList.remove('sw'); void v.offsetWidth; v.classList.add('sw');
    $$('.gt button').forEach(function (b, k) { b.setAttribute('aria-current', k === i); });
  }
  function doSearch(q) {
    var l = q.trim() ? P.filter(function (p) { return matchQ(p, q); }).slice(0, 6) : [], box = $('#sres');
    box.innerHTML = q.trim() ? (l.length ? l.map(function (p) { return '<a class="sr1" href="#/produto/' + p.id + '"><span class="ph2">' + pic(p, 'frente') + '</span><span><b>' + esc(p.nome) + '</b><span>' + esc(catBy(p.cat).nome) + '</span></span><b>' + brl(pe(p)) + '</b></a>'; }).join('') : '<p style="color:var(--mu);padding:10px 8px">Nada encontrado para “' + esc(q) + '”.</p>') : '';
  }
  D.addEventListener('click', function (e) {
    var f = e.target.closest('[data-f]');
    if (f && CS) { CS.act(f.getAttribute('data-f')); return; }
    var t = e.target.closest('[data-act]'); if (!t) { var a = e.target.closest('a[href^="#/"]'); if (a) { var m = $('#mnav'); if (m.classList.contains('open')) closeAll(); } return; }
    var act = t.getAttribute('data-act'), id = t.getAttribute('data-id');
    switch (act) {
      case 'skip': app.focus(); app.scrollIntoView(); break;
      case 'menu': var o = !$('#mnav').classList.contains('open'); $('#mnav').classList.toggle('open', o); D.body.classList.toggle('mopen', o); D.body.classList.toggle('lock', o); t.setAttribute('aria-expanded', o); t.innerHTML = ic(o ? 'close' : 'menu'); break;
      case 'cart': renderCart(); openDlg($('#dCart')); break;
      case 'search': openDlg($('#dSearch')); setTimeout(function () { $('#qin').focus(); }, 350); break;
      case 'help': renderHelp(); openDlg($('#dHelp')); break;
      case 'close': var d = t.closest('dialog'); if (d) { if (t.tagName === 'A') d.close(); else closeDlg(d); } break;
      case 'goshop': closeDlg($('#dCart')); location.hash = '#/loja'; break;
      case 'fav': toggleFav(id); break;
      case 'add': quickAdd(id); break;
      case 'kit': kitSheet(id); break;
      case 'guia': var gp = byId(id), gm2 = L.medidas[medKey(gp)];
        $('#quickBody').innerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><h3>Guia de medidas</h3><button class="ib" data-act="close" aria-label="Fechar">' + ic('close') + '</button></div><p class="fine" style="margin:8px 0 14px">Medidas aproximadas da peça, em centímetros. Em dúvida, chame a loja no Instagram.</p><table class="mt"><thead><tr>' + gm2.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + gm2.linhas.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
        openDlg($('#dQuick')); break;
      case 'kz': if (KS) { KS.sel[id] = t.getAttribute('data-t'); renderKit(); } break;
      case 'kadd': if (KS) {
        var miss = kitItems(KS.k).filter(function (p) { return !KS.sel[p.id]; });
        if (miss.length) { $('#kerr').textContent = 'Escolha o tamanho: ' + miss.map(function (p) { return p.nome; }).join(', ') + '.'; break; }
        kitItems(KS.k).forEach(function (p) { addCart(p.id, KS.sel[p.id], 1); });
        $('#dQuick').close(); toast('Kit adicionado ao carrinho.'); openDlg($('#dCart')); KS = null;
      } break;
      case 'qs': addCart(id, t.getAttribute('data-t'), 1); $('#dQuick').close(); toast('Adicionado ao carrinho.'); openDlg($('#dCart')); break;
      case 'cq': var it = cart[+t.getAttribute('data-i')], dd = +t.getAttribute('data-d'); if (it) { it.q = Math.max(1, Math.min(10, it.q + dd)); saveCart(); } break;
      case 'crm': cart.splice(+t.getAttribute('data-i'), 1); saveCart(); break;
      case 'rail': var r = $('#rail'); r.scrollBy({ left: r.clientWidth * 0.8 * +t.getAttribute('data-d'), behavior: motion ? 'smooth' : 'auto' }); break;
      case 'pixcopy': var ta = $('#pixc'); ta.select(); try { navigator.clipboard.writeText(ta.value).then(function () { toast('Código Pix copiado.'); }, function () { D.execCommand('copy'); toast('Código Pix copiado.'); }); } catch (x) { D.execCommand('copy'); toast('Código Pix copiado.'); } break;
      case 'pixpaid': var oo = store.get('orders', []) || []; var po; oo.forEach(function (x) { if (x.num === t.getAttribute('data-n')) { x.st = 'informado'; po = x; } }); store.set('orders', oo); route(); if (po) avisa('pago', po).then(function (ok) { toast(ok ? 'Aviso enviado para a loja. Aguarde a confirmação.' : 'Não consegui avisar a loja automaticamente. Envie o comprovante pelo Instagram.', !ok); }); break;
      case 'soc': toast('Nosso perfil no ' + t.getAttribute('data-n') + ' chega em breve.'); break;
      case 'fopen': D.body.classList.add('fopen'); break;
      case 'fclose': D.body.classList.remove('fopen'); break;
      case 'gv': if (PD) setGal(+t.getAttribute('data-i')); break;
      case 'sz': if (PD) { PD.sel = t.getAttribute('data-t'); $$('#tams .ch').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); $('#terr').textContent = ''; } break;
      case 'pq': if (PD) { PD.q = Math.max(1, Math.min(10, PD.q + +t.getAttribute('data-d'))); $('#pqv').textContent = PD.q; } break;
      case 'padd':
        if (!PD) break;
        if (!PD.sel) { var er = $('#terr'); er.textContent = 'Selecione um tamanho.'; var tm = $('#tams'); tm.classList.remove('shake'); void tm.offsetWidth; tm.classList.add('shake'); break; }
        addCart(PD.p.id, PD.sel, PD.q); toast('Adicionado ao carrinho.'); openDlg($('#dCart')); break;
      case 'pop': $('#qin').value = t.getAttribute('data-q'); doSearch(t.getAttribute('data-q')); $('#qin').focus(); break;
      case 'logout': store.set('conta', null); toast('Você saiu da conta.'); route(); break;
      case 'mt': try { localStorage.setItem('mono.motion', motion ? '0' : '1'); } catch (x) { } location.reload(); break;
    }
  });
  D.addEventListener('input', function (e) {
    if (e.target.id === 'qin') doSearch(e.target.value);
    if (e.target.name === 'cep' || e.target.id === 'cepi') { var v = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v; if (e.target.name === 'cep') ckUpdate(); }
  });
  D.addEventListener('change', function (e) {
    if (e.target.getAttribute && e.target.getAttribute('data-fp') && CS) {
      var S = CS.S, v = parseFloat(e.target.value);
      if (e.target.getAttribute('data-fp') === 'min') S.min = v > 0 ? v : 0; else S.max = v > 0 ? v : 1e9;
      if (S.min > S.max) { var tmp = S.min; S.min = S.max; S.max = tmp; }
      CS.render();
    }
    if (e.target.name === 'envio') ckUpdate();
  });
  D.addEventListener('submit', function (e) {
    var f = e.target, k = f.getAttribute('data-form'); if (!k) return;
    e.preventDefault();
    if (k === 'search') { var q = $('#qin').value.trim(); closeAll(); location.hash = '#/loja' + (q ? '?q=' + encodeURIComponent(q) : ''); }
    else if (k === 'nl') {
      var m = $('#nlm'), v = $('#nle').value.trim();
      if (rMail(v)) { m.textContent = 'Informe um e-mail válido.'; m.className = 'nfm e'; $('#nle').focus(); return; }
      m.textContent = 'Pronto! Você está na lista (prévia: nada foi enviado).'; m.className = 'nfm'; $('#nle').value = ''; toast('Inscrição registrada.');
    } else if (k === 'cup') {
      var cd = f.querySelector('input').value.trim().toUpperCase(), ok2 = (L.cupons || []).some(function (x) { return x.codigo === cd; });
      if (!cd) { store.set('cupom', ''); } else if (!ok2) { $('#cupm').textContent = 'Cupom inválido.'; return; } else store.set('cupom', cd);
      $('#cupArea').innerHTML = cupomHTML(); ckUpdate();
    } else if (k === 'msg') {
      if (!validate(f, { nome: rNome, email: rMail, msg: function (v) { return v.length >= 5 ? '' : 'Escreva sua mensagem.'; } })) return;
      f.querySelector('.mres').innerHTML = '<div class="okb">' + ic('check') + '<div><b>Mensagem registrada.</b><br><span style="color:var(--mu)">Prévia do site: nenhuma mensagem foi enviada de verdade.</span></div></div>';
      f.reset(); toast('Mensagem registrada.');
    } else if (k === 'cep') {
      var c = $('#cepi').value.replace(/\D/g, ''), er = $('#cerr');
      if (c.length !== 8) { er.textContent = 'Informe um CEP com 8 números.'; $('#frs').innerHTML = ''; return; }
      er.textContent = ''; var pr = byId($('.pd').getAttribute('data-id'));
      $('#frs').innerHTML = fretes(c, pe(pr)).map(function (o) { return '<div class="fr"><span><b>' + o.nome + '</b><small>' + o.prazo + '</small></span><b>' + (o.v ? brl(o.v) : 'Grátis') + '</b></div>'; }).join('');
    } else if (k === 'acc') {
      if (!validate(f, { nome: rNome, email: rMail })) return;
      store.set('conta', { nome: f.nome.value.trim(), email: f.email.value.trim() }); toast('Conta criada.'); route();
    } else if (k === 'ck') {
      var ok = validate(f, {
        nome: rNome, email: rMail, cep: function (v) { return v.replace(/\D/g, '').length === 8 ? '' : 'Informe um CEP válido.'; }, cidade: rq('Informe a cidade.'), end: rq('Informe o endereço.'), num: rq('Informe o número.'), uf: rq('Escolha o estado.')
      });
      if (!ok) return;
      var sel = ckUpdate(), itens = cart.map(function (i) { var p = byId(i.id); return { nome: p.nome, tam: i.tam, q: i.q, v: pe(p) * i.q }; });
      var num = (PIXON ? 'MONO-' : 'DEMO-') + Math.random().toString(36).slice(2, 8).toUpperCase(), os = store.get('orders', []) || [];
      var kk = cupomAtual(), dsc = kk ? kk.off : 0, ord = { num: num, data: new Date().toLocaleDateString('pt-BR'), nome: f.nome.value.trim(), email: f.email.value.trim(), cep: f.cep.value.trim(), cidade: f.cidade.value.trim(), uf: f.uf.value, end: f.end.value.trim() + ', ' + f.num.value.trim(), envio: sel.nome, itens: itens, frete: sel.v, desc: dsc, cupom: dsc || (kk && kk.frete) ? kk.c.codigo : '', total: Math.round((subtotal() - dsc + sel.v) * 100) / 100, pag: 'Pix', st: 'aguardando' };
      os.unshift(ord); if (PIXON) avisa('novo', ord);
      store.set('orders', os.slice(0, 10)); cart.length = 0; saveCart();
      location.hash = '#/pedido?n=' + num;
    }
  });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('#mnav').classList.contains('open')) closeAll(); });

  /* ---------- início ---------- */
  hydrate(D); badges(); renderCart(); onScroll();
  $('#mt').textContent = motion ? 'Animações: ligadas' : 'Animações: desligadas';
  route();
})();
