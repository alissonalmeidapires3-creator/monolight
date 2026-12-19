/* Monolith — arte das peças (SVG gerado por código).
   Para usar foto real: em dados.js, preencha  fotos: ['frente.jpg','costas.jpg','detalhe.jpg']  no produto. */
(function () {
  'use strict';
  var uid = 0, AC = '#ff4a1c';
  function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function shade(h, p) {
    var c = rgb(h).map(function (v) { return p < 0 ? Math.round(v * (1 + p / 100)) : Math.round(v + (255 - v) * p / 100); });
    return '#' + c.map(function (v) { return Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'); }).join('');
  }
  function lum(h) { var c = rgb(h); return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var FF = 'font-family="Display,Inter,Arial,sans-serif" font-weight="800"';

  /* estampas minimalistas */
  function mkPrint(pc) {
    return function (k, x, y, w) {
      var s = w / 120, g = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
      if (k === 'wordmark') {
        g += '<text y="6" text-anchor="middle" ' + FF + ' font-size="21" letter-spacing="5" fill="' + pc + '">MONOLITH</text><rect x="-14" y="18" width="28" height="3" fill="' + AC + '"/>';
      } else if (k === 'slab') {
        g += '<rect x="-14" y="-40" width="28" height="64" fill="' + pc + '"/><rect x="-14" y="8" width="28" height="4" fill="' + AC + '"/><text y="48" text-anchor="middle" ' + FF + ' font-size="12" letter-spacing="4" fill="' + pc + '">MONOLITH</text>';
      } else if (k === 'grid') {
        g += '<circle r="40" fill="none" stroke="' + pc + '" stroke-width="2.4"/><path d="M-40 0H40M0-40V40" stroke="' + pc + '" stroke-width="1.4"/><circle r="6" fill="' + AC + '"/><text y="64" text-anchor="middle" ' + FF + ' font-size="12" letter-spacing="4" fill="' + pc + '">AFTERHOURS</text>';
      } else if (k === 'texto') {
        g += '<text y="-4" text-anchor="middle" ' + FF + ' font-size="30" letter-spacing="-1" fill="' + pc + '">BUILT QUIET.</text><text y="28" text-anchor="middle" ' + FF + ' font-size="30" letter-spacing="-1" fill="' + AC + '">WORN LOUD.</text>';
      } else if (k === 'logo') {
        g += '<rect x="-7" y="-26" width="14" height="34" fill="' + pc + '"/><rect x="-7" y="0" width="14" height="2.4" fill="' + AC + '"/><text y="30" text-anchor="middle" ' + FF + ' font-size="10" letter-spacing="3.5" fill="' + pc + '">MONOLITH</text>';
      }
      return g + '</g>';
    };
  }

  /* ---------- peças (viewBox 400x500) ---------- */
  function tee(C, back, pr, p) {
    var s = '<path d="M118 78L158 64Q200 ' + (back ? 80 : 98) + ' 242 64L282 78L352 140L318 188L292 164V428H108V164L82 188L48 140Z" fill="' + C.c + '"' + C.E + '/>';
    s += '<path d="M236 66L282 78L352 140L318 188L292 164V428H236Z" fill="#000" opacity=".12"/>';
    s += '<path d="M118 78Q104 130 108 164M282 78Q296 130 292 164" fill="none" stroke="' + C.c2 + '" stroke-width="2"/>';
    s += '<path d="M158 64Q200 ' + (back ? 80 : 98) + ' 242 64" fill="none" stroke="' + C.c3 + '" stroke-width="9" stroke-linecap="round"/>';
    if (!back) s += '<path d="M164 67Q200 93 236 67Q200 78 164 67Z" fill="#000" opacity=".5"/>';
    s += '<path d="M108 412H292M60 152L90 190M340 152L310 190" fill="none" stroke="' + C.c2 + '" stroke-width="2"/>';
    s += '<path d="M150 250Q170 300 150 360M250 260Q232 320 252 380M200 330Q190 380 205 420" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="6" stroke-linecap="round"/>';
    s += back ? (p.estampa === 'logo' ? pr('logo', 200, 118, 56) + pr('grid', 200, 255, 170) : pr(p.estampa, 200, 250, 190)) : pr(p.estampa, 200, 232, 118);
    return { svg: s, focus: [110, 120, 180, 225] };
  }
  function hoodie(C, back, pr, p, crew) {
    var s = '';
    s += '<path d="M120 118L74 140L36 330V392L86 396L112 250Z" fill="' + C.c2 + '"' + C.E + '/><path d="M280 118L326 140L364 330V392L314 396L288 250Z" fill="' + C.c2 + '"' + C.E + '/>';
    s += '<path d="M36 372L86 376V396L36 392ZM364 372L314 376V396L364 392Z" fill="' + C.c3 + '" opacity=".55"/>';
    s += '<path d="M120 112Q200 150 280 112L300 160L296 428H104L100 160Z" fill="' + C.c + '"' + C.E + '/>';
    s += '<path d="M236 126L280 112L300 160L296 428H236Z" fill="#000" opacity=".12"/>';
    s += '<path d="M104 404H296V428H104Z" fill="' + C.c3 + '" opacity=".5"/>';
    if (crew) {
      s += '<path d="M146 108Q200 160 254 108" fill="none" stroke="' + C.c3 + '" stroke-width="14" stroke-linecap="round"/>';
      if (!back) s += '<path d="M152 112Q200 150 248 112Q200 126 152 112Z" fill="#000" opacity=".4"/>';
    } else {
      s += '<path d="M140 102Q146 34 200 28Q254 34 260 102Q232 132 200 132Q168 132 140 102Z" fill="' + C.c3 + '"' + C.E + '/>';
      if (!back) {
        s += '<path d="M158 98Q164 56 200 50Q236 56 242 98Q220 114 200 114Q180 114 158 98Z" fill="#000" opacity=".65"/>';
        s += '<path d="M186 120L184 196M214 120L216 190" stroke="#e8e8e4" stroke-width="3" stroke-linecap="round"/><circle cx="184" cy="199" r="3.4" fill="#e8e8e4"/><circle cx="216" cy="193" r="3.4" fill="#e8e8e4"/>';
      } else s += '<path d="M200 36Q196 90 200 130" stroke="' + C.c2 + '" stroke-width="2" fill="none"/>';
    }
    if (!back) {
      s += '<path d="M138 318H262L286 396H114Z" fill="' + C.c2 + '" opacity=".55"/><path d="M138 318L114 396M262 318L286 396" stroke="' + C.c2 + '" stroke-width="2" fill="none"/>';
      s += pr(p.estampa, 200, 238, 112);
    } else s += (p.estampa === 'logo' ? pr('logo', 200, 150, 56) + pr('grid', 200, 275, 170) : pr(p.estampa, 200, 270, 190));
    s += '<path d="M150 250Q170 300 156 350M250 256Q234 310 248 360" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="6" stroke-linecap="round"/>';
    return { svg: s, focus: [100, 150, 200, 250] };
  }
  function cargo(C, back, pr, p, short) {
    var yb = short ? 330 : 470, py = short ? [186, 272] : [218, 330], g = short ? '<g transform="translate(0 70)">' : '<g>';
    var s = g + '<path d="M108 46H292L304 112L' + (short ? 312 : 318) + ' ' + yb + 'H212L204 162H196L188 ' + yb + 'H' + (short ? 88 : 82) + 'L96 112Z" fill="' + C.c + '"' + C.E + '/>';
    s += '<path d="M204 162L292 46L304 112L' + (short ? 312 : 318) + ' ' + yb + 'H212Z" fill="#000" opacity=".11"/>';
    s += '<path d="M108 46H292L294 74H106Z" fill="' + C.c2 + '"/>';
    [134, 168, 228, 260].forEach(function (x) { s += '<rect x="' + x + '" y="44" width="8" height="34" rx="2" fill="' + C.c3 + '" opacity=".8"/>'; });
    if (!back) {
      s += '<path d="M200 74V162M108 76Q142 98 134 142M292 76Q258 98 266 142" fill="none" stroke="' + C.c2 + '" stroke-width="2.4"/><circle cx="200" cy="86" r="5" fill="' + C.c3 + '"/>';
    } else {
      s += '<path d="M106 74L200 104L294 74M200 104V162" fill="none" stroke="' + C.c2 + '" stroke-width="2.4"/><path d="M122 130H178V176H122ZM222 130H278V176H222Z" fill="none" stroke="' + C.c2 + '" stroke-width="2.4"/>';
    }
    [[96, 152], [248, 304]].forEach(function (x) {
      s += '<path d="M' + x[0] + ' ' + py[0] + 'H' + x[1] + 'V' + py[1] + 'H' + x[0] + 'Z" fill="' + C.c2 + '" opacity=".55"/><path d="M' + x[0] + ' ' + py[0] + 'H' + x[1] + 'V' + (py[0] + 26) + 'H' + x[0] + 'Z" fill="' + C.c3 + '" opacity=".35"/><circle cx="' + ((x[0] + x[1]) / 2) + '" cy="' + (py[0] + 20) + '" r="3.6" fill="' + C.c3 + '"/>';
    });
    s += '<path d="M' + (short ? 88 : 82) + ' ' + (yb - 22) + 'H188M212 ' + (yb - 22) + 'H' + (short ? 312 : 318) + '" stroke="' + C.c2 + '" stroke-width="2.4"/>';
    s += '<path d="M130 ' + (short ? 250 : 330) + 'Q146 ' + (short ? 290 : 380) + ' 132 ' + (yb - 30) + 'M270 ' + (short ? 250 : 330) + 'Q256 ' + (short ? 290 : 380) + ' 270 ' + (yb - 30) + '" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="6" stroke-linecap="round"/>';
    s += back ? pr('logo', 200, 92, 30) : pr(p.estampa === 'nenhuma' ? 'nenhuma' : 'logo', 276, py[0] + 52, 46);
    s += '</g>';
    return { svg: s, focus: short ? [96, 130, 208, 260] : [88, 70, 224, 280] };
  }
  function cap(C, back, pr, p) {
    var s = '<g transform="translate(0 30)">';
    s += '<path d="M92 280Q88 110 200 100Q312 110 308 280Z" fill="' + C.c + '"' + C.E + '/><path d="M206 102Q312 110 308 280H214Z" fill="#000" opacity=".13"/>';
    s += '<path d="M200 104V270M200 108Q150 150 142 272M200 108Q250 150 258 272" fill="none" stroke="' + C.c2 + '" stroke-width="2"/>';
    s += '<circle cx="200" cy="102" r="9" fill="' + C.c3 + '"/>';
    if (!back) {
      s += '<path d="M64 282Q200 256 336 282Q352 346 200 362Q48 346 64 282Z" fill="' + C.c2 + '"' + C.E + '/><path d="M70 296Q200 276 330 296" fill="none" stroke="' + C.c3 + '" stroke-width="1.6" opacity=".6"/>';
      s += '<path d="M92 280Q200 258 308 280" fill="none" stroke="' + C.c3 + '" stroke-width="3"/>' + pr(p.estampa === 'nenhuma' ? 'logo' : p.estampa, 200, 190, 78);
    } else {
      s += '<path d="M92 280Q200 300 308 280V304Q200 326 92 304Z" fill="' + C.c2 + '"/><rect x="186" y="290" width="28" height="26" rx="3" fill="none" stroke="#c9c9c4" stroke-width="3"/><path d="M200 292V314" stroke="#c9c9c4" stroke-width="3"/>';
    }
    return { svg: s + '</g>', focus: [100, 140, 200, 250] };
  }
  function bolsa(C, back, pr, p) {
    var s = '<path d="M122 196Q130 70 200 62Q270 70 278 196" fill="none" stroke="' + C.c2 + '" stroke-width="16" stroke-linecap="round"/><path d="M122 196Q130 70 200 62Q270 70 278 196" fill="none" stroke="' + C.c3 + '" stroke-width="2" stroke-dasharray="6 6" opacity=".6"/>';
    s += '<path d="M112 190H288Q300 190 300 202V366Q300 378 288 378H112Q100 378 100 366V202Q100 190 112 190Z" fill="' + C.c + '"' + C.E + '/>';
    s += '<path d="M206 192H288Q300 192 300 204V366Q300 378 288 378H206Z" fill="#000" opacity=".13"/>';
    if (!back) {
      s += '<path d="M100 204H300V270Q200 304 100 270Z" fill="' + C.c3 + '" opacity=".4"/><rect x="188" y="262" width="24" height="26" rx="3" fill="none" stroke="#c9c9c4" stroke-width="3"/>';
      s += pr(p.estampa === 'nenhuma' ? 'logo' : p.estampa === 'teia' ? 'logo' : p.estampa, 200, 328, 56);
    } else s += '<path d="M110 232H290" stroke="' + C.c2 + '" stroke-width="3"/><rect x="190" y="226" width="20" height="12" rx="3" fill="#c9c9c4"/>';
    return { svg: s, focus: [100, 130, 200, 250] };
  }
  function gorro(C, back, pr, p) {
    var s = '<path d="M100 330Q96 130 200 100Q304 130 300 330Z" fill="' + C.c + '"' + C.E + '/><path d="M206 102Q304 130 300 330H214Z" fill="#000" opacity=".13"/>';
    for (var x = 120; x < 290; x += 20) s += '<path d="M' + x + ' 300Q' + (x + (x - 200) * 0.1) + ' 180 ' + (200 + (x - 200) * 0.55) + ' 108" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="3"/>';
    s += '<path d="M90 296H310V372Q200 390 90 372Z" fill="' + C.c2 + '"' + C.E + '/>';
    for (x = 106; x < 300; x += 16) s += '<path d="M' + x + ' 300V380" stroke="#000" stroke-opacity=".14" stroke-width="2.5"/>';
    s += '<rect x="168" y="318" width="64" height="38" rx="4" fill="' + C.c3 + '" opacity=".25"/>' + pr('logo', 200, 336, 38);
    return { svg: s, focus: [100, 190, 200, 250] };
  }
  function meia(C, back, pr, p) {
    function sock(dx, dy, col, c2, cuff) {
      return '<g transform="translate(' + dx + ' ' + dy + ')"><path d="M120 60H190V250H292Q326 250 326 290Q326 330 292 330H120Z" fill="' + col + '"' + C.E + '/>' +
        '<rect x="120" y="60" width="70" height="34" fill="' + cuff + '"/><path d="M120 108H190M120 118H190" stroke="' + AC + '" stroke-width="5"/><path d="M190 60V330" stroke="#000" stroke-opacity=".08" stroke-width="6"/>' +
        '<path d="M160 250Q200 270 292 262" fill="none" stroke="' + c2 + '" stroke-width="2"/></g>';
    }
    var s = sock(-18, 40, shade(C.c, -14), C.c2, C.c3) + sock(34, 76, C.c, C.c2, C.c3);
    s += pr('logo', 124, 196, 44);
    return { svg: s, focus: [90, 100, 240, 300] };
  }
  function cinto(C, back, pr, p) {
    var s = '<g transform="rotate(-14 200 260)"><path d="M30 244H372Q388 244 388 260Q388 276 372 276H30Z" fill="' + C.c + '"' + C.E + '/>';
    s += '<path d="M30 258H388" stroke="' + AC + '" stroke-width="5"/>';
    for (var x = 250; x < 360; x += 24) s += '<circle cx="' + x + '" cy="260" r="3.6" fill="#000" opacity=".55"/>';
    s += '<rect x="22" y="228" width="74" height="64" rx="6" fill="none" stroke="#c9c9c4" stroke-width="9"/><path d="M60 228V292" stroke="#c9c9c4" stroke-width="7"/><rect x="108" y="240" width="14" height="40" rx="3" fill="' + C.c2 + '"/></g>';
    return { svg: s, focus: [80, 140, 240, 300] };
  }

  var TIPOS = {
    tee: tee, hoodie: function (C, b, pr, p) { return hoodie(C, b, pr, p, false); }, crew: function (C, b, pr, p) { return hoodie(C, b, pr, p, true); },
    cargo: function (C, b, pr, p) { return cargo(C, b, pr, p, false); }, shorts: function (C, b, pr, p) { return cargo(C, b, pr, p, true); },
    cap: cap, bolsa: bolsa, gorro: gorro, meia: meia, cinto: cinto
  };

  function arte(p, view, o) {
    o = o || {}; view = view || 'frente';
    var id = 'sa' + (++uid), c = p.cor, dark = lum(c) < 0.45;
    var pc = p.pc || (dark ? '#f3f2ee' : '#0e0e0e');
    var C = { c: c, c2: shade(c, dark ? 20 : -16), c3: shade(c, dark ? 34 : -28), E: ' stroke="' + (dark ? '#fff' : '#000') + '" stroke-opacity=".14" stroke-width="1.4" stroke-linejoin="round"' };
    var g = TIPOS[p.tipo](C, view === 'costas', mkPrint(pc), p);
    var vb = view === 'detalhe' ? g.focus.join(' ') : '0 0 400 500';
    var inner = view === 'estilo' ? '<g transform="rotate(-4 200 250) translate(22 26) scale(.89)">' + g.svg + '</g>' : g.svg, bg = '';
    if (!o.bare) {
      var c0, c1;
      if (view === 'estilo') { c0 = '#2a2a2a'; c1 = '#0e0e0e'; }
      else if (view === 'costas') { c0 = '#e3e5e6'; c1 = '#cdd1d3'; }
      else if (dark) { c0 = '#ebe9e3'; c1 = '#d6d3cb'; }
      else { c0 = '#cfccc4'; c1 = '#b9b6ad'; }
      bg = '<defs><radialGradient id="' + id + '" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="' + c0 + '"/><stop offset="1" stop-color="' + c1 + '"/></radialGradient></defs><rect width="400" height="500" fill="url(#' + id + ')"/>';
      if (view === 'estilo') bg += '<circle cx="200" cy="246" r="160" fill="#f3f2ee"/>';
      if (view !== 'detalhe') bg += '<ellipse cx="200" cy="470" rx="125" ry="8" fill="#000" opacity="' + (view === 'estilo' ? 0.5 : 0.16) + '"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" preserveAspectRatio="' + (o.bare ? 'xMidYMid meet' : 'xMidYMid slice') + '" role="img" aria-label="' + esc(p.nome) + ' — ' + view + '">' + bg + inner + '</svg>';
  }
  function marca() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6.5" y="2" width="11" height="20" fill="currentColor"/><rect x="6.5" y="14" width="11" height="2.2" fill="#ff4a1c"/></svg>';
  }
  window.LOJA_ARTE = { arte: arte, shade: shade, heroWeb: function () { return ''; }, marca: marca };
})();
