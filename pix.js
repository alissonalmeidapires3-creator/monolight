/* Pix (BR Code) + QR Code. Sem dependências. Gera o codigo "copia e cola" e o QR com o valor exato. */
window.PIX = (function () {
  function tlv(id, v) { v = String(v); return id + ('0' + v.length).slice(-2) + v; }
  function limpa(s, n) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().trim().slice(0, n); }
  function crc16(s) {
    var c = 0xFFFF;
    for (var i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (var k = 0; k < 8; k++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; }
    return ('000' + c.toString(16).toUpperCase()).slice(-4);
  }
  function payload(o) {
    var p = tlv('00', '01') + tlv('01', '11') +
      tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', o.chave)) +
      tlv('52', '0000') + tlv('53', '986') + tlv('54', o.valor.toFixed(2)) + tlv('58', 'BR') +
      tlv('59', limpa(o.nome, 25) || 'LOJA') + tlv('60', limpa(o.cidade, 15) || 'BRASIL') +
      tlv('62', tlv('05', (o.txid || '***').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
    return p + crc16(p);
  }

  /* ---- QR (byte, ECC M, versoes 1-10) ---- */
  var EPB = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], NB = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  var EXP = [], LOG = [];
  (function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  var gmul = function (a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; };
  function rs(data, n) {
    var g = [1];
    for (var i = 0; i < n; i++) { var ng = new Array(g.length + 1).fill(0); for (var j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); } g = ng; }
    var r = new Array(n).fill(0);
    data.forEach(function (b) { var f = b ^ r[0]; r.shift(); r.push(0); for (var k = 0; k < n; k++) r[k] ^= gmul(g[k + 1], f); });
    return r;
  }
  function rawModules(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; }
  function qr(text) {
    var bytes = unescape(encodeURIComponent(text)).split('').map(function (c) { return c.charCodeAt(0); });
    var v, cap;
    for (v = 1; v <= 10; v++) { cap = Math.floor(rawModules(v) / 8) - EPB[v - 1] * NB[v - 1]; if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= cap * 8) break; }
    if (v > 10) throw new Error('texto grande');
    var bits = [];
    var put = function (val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
    var data = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; data.push(b); }
    for (var pd = 0xEC; data.length < cap; pd ^= 0xEC ^ 0x11) data.push(pd);
    var nb = NB[v - 1], el = EPB[v - 1], raw = Math.floor(rawModules(v) / 8), ns = nb - raw % nb, sl = Math.floor(raw / nb), blocks = [], k2 = 0;
    for (i = 0; i < nb; i++) { var d = data.slice(k2, k2 + sl - el + (i < ns ? 0 : 1)); k2 += d.length; var e = rs(d, el); if (i < ns) d.push(0); blocks.push(d.concat(e)); }
    var all = [];
    for (i = 0; i < blocks[0].length; i++) for (var j = 0; j < nb; j++) if (i !== sl - el || j >= ns) all.push(blocks[j][i]);
    var size = v * 4 + 17, M = [], F = [];
    for (i = 0; i < size; i++) { M.push(new Array(size).fill(false)); F.push(new Array(size).fill(false)); }
    var set = function (x, y, d) { if (x >= 0 && y >= 0 && x < size && y < size) { M[y][x] = d; F[y][x] = true; } };
    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var di = Math.max(Math.abs(dx), Math.abs(dy)); set(c[0] + dx, c[1] + dy, di !== 2 && di !== 4); } });
    var pos = []; if (v > 1) { var na = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2; pos = [6]; for (var ps = size - 7; pos.length < na; ps -= st) pos.splice(1, 0, ps); }
    pos.forEach(function (px, a) { pos.forEach(function (py, b) { if ((a === 0 && b === 0) || (a === 0 && b === pos.length - 1) || (a === pos.length - 1 && b === 0)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(px + dx, py + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }); });
    var fmt = function (mask) {
      var d = (0 << 3) | mask, r = d; for (var q = 0; q < 10; q++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bt = ((d << 10) | r) ^ 0x5412, g = function (n) { return ((bt >>> n) & 1) === 1; };
      for (var q2 = 0; q2 <= 5; q2++) set(8, q2, g(q2)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (q2 = 9; q2 < 15; q2++) set(14 - q2, 8, g(q2));
      for (q2 = 0; q2 < 8; q2++) set(size - 1 - q2, 8, g(q2)); for (q2 = 8; q2 < 15; q2++) set(8, size - 15 + q2, g(q2)); set(8, size - 8, true);
    };
    fmt(0);
    if (v >= 7) { var r2 = v; for (i = 0; i < 12; i++) r2 = (r2 << 1) ^ ((r2 >>> 11) * 0x1F25); var vb = (v << 12) | r2; for (i = 0; i < 18; i++) { var bt2 = ((vb >>> i) & 1) === 1, a2 = size - 11 + i % 3, b2 = Math.floor(i / 3); set(a2, b2, bt2); set(b2, a2, bt2); } }
    var idx = 0;
    for (var right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) { var x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert; if (!F[y][x] && idx < all.length * 8) { M[y][x] = ((all[idx >>> 3] >>> (7 - (idx & 7))) & 1) === 1; idx++; } } }
    var MK = [function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function (x, y) { return x * y % 2 + x * y % 3 === 0; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }];
    function pen(G) { var p = 0, dark = 0; for (var a = 0; a < size; a++) for (var t = 0; t < 2; t++) { var run = 1; for (var b = 1; b < size; b++) { var c1 = t ? G[b][a] : G[a][b], c0 = t ? G[b - 1][a] : G[a][b - 1]; if (c1 === c0) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } } G.forEach(function (r) { r.forEach(function (c) { if (c) dark++; }); }); return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10; }
    var best = null, bm = 0;
    for (var m = 0; m < 8; m++) { var G = M.map(function (r, y) { return r.map(function (c, x) { return F[y][x] ? c : c !== MK[m](x, y); }); }), s = pen(G); if (best === null || s < best.s) { best = { s: s, G: G }; bm = m; } }
    M = best.G; fmt(bm);
    return M;
  }
  function svg(text) {
    var M = qr(text), n = M.length, q = 4, d = '';
    M.forEach(function (r, y) { r.forEach(function (c, x) { if (c) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z'; }); });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + q * 2) + ' ' + (n + q * 2) + '" shape-rendering="crispEdges" role="img" aria-label="QR Code Pix"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  return { payload: payload, svg: svg, crc16: crc16 };
})();
