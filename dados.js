/* Monolith — dados da loja (marca e produtos fictícios).
   Fotos: arquivos .webp na mesma pasta (nome-f = frente, nome-b = costas).
   Para trocar uma foto, suba a nova com o mesmo nome. Preços/nomes: edite aqui. */
window.LOJA = (function () {
  var TR = ['P', 'M', 'G', 'GG'], TF = ['PP', 'P', 'M', 'G'], TN = ['38', '40', '42', '44', '46'], TNF = ['36', '38', '40', '42', '44'], TU = ['Único'];
  var L = {
    nome: 'MONOLITH',
    slogan: 'BUILT QUIET. WORN LOUD.',
    capa: 'capa.webp',
    instagram: 'https://www.instagram.com/monolith.modas',
    insta_user: '@monolith.modas',
    /* PIX: preencha com a SUA chave (CPF, CNPJ, e-mail, telefone com +55 ou chave aleatoria),
       o nome que aparece no seu banco e a cidade. Sem chave, o site fica em modo previa. */
    pix: { chave: 'alissonalmeidapires3@gmail.com', nome: 'Alisson Almeida Pires', cidade: 'Teresina' },
    freteGratis: 199,
    parcelas: 3,
    categorias: [
      { id: 'camisetas', nome: 'Camisetas oversized', curto: 'Camisetas', tipo: 'tee' },
      { id: 'moletons', nome: 'Moletons', curto: 'Moletons', tipo: 'hoodie' },
      { id: 'calcas', nome: 'Calças cargo', curto: 'Calças', tipo: 'cargo' },
      { id: 'bermudas', nome: 'Bermudas e saias', curto: 'Bermudas', tipo: 'shorts' },
      { id: 'bones', nome: 'Bonés', curto: 'Bonés', tipo: 'cap' },
      { id: 'acessorios', nome: 'Acessórios', curto: 'Acessórios', tipo: 'bolsa' }
    ],
    colecoes: [
      { id: 'slab', nome: 'SLAB', frase: 'O básico, levado a sério.', desc: 'Pretos profundos, estampas mínimas e modelagem solta. A base de qualquer look.' },
      { id: 'afterhours', nome: 'AFTERHOURS', frase: 'Feita para depois das dez.', desc: 'Grafite, oliva e peças pensadas para a noite e para o dia seguinte.' },
      { id: 'static', nome: 'STATIC', frase: 'Cinza de cidade grande.', desc: 'Cinza mescla, lavagem suave e cortes utilitários.' },
      { id: 'daylight', nome: 'DAYLIGHT', frase: 'Claro, leve, direto.', desc: 'Off white e areia para o calor, com o mesmo caimento da marca.' }
    ],
    /* CUPONS: codigo, tipo ('pct' = % de desconto | 'frete' = frete gratis), v = valor do %, min = compra minima. Para desligar, apague a linha. */
    cupons: [
      { codigo: 'BEMVINDO10', tipo: 'pct', v: 10, min: 0, desc: '10% de desconto na primeira compra' },
      { codigo: 'MONO15', tipo: 'pct', v: 15, min: 299, desc: '15% de desconto em compras acima de R$ 299' },
      { codigo: 'FRETEGRATIS', tipo: 'frete', v: 0, min: 149, desc: 'Frete grátis em compras acima de R$ 149' }
    ],
    /* FRETE: origem = estado de onde voce envia. Valores por regiao (Padrao). Expresso = padrao + 45%. */
    frete: { origem: 'PI', mesmaUF: 12.9, nordeste: 19.9, demais: 29.9, norte: 36.9, retirada: true },
    /* GUIA DE MEDIDAS (cm, aproximadas da peca). Ajuste com as medidas reais. */
    medidas: {
      topo: { cols: ['Tam.', 'Largura', 'Comprimento'], linhas: [['PP', 48, 60], ['P', 52, 66], ['M', 55, 69], ['G', 58, 72], ['GG', 61, 75]] },
      baixo: { cols: ['Tam.', 'Cintura', 'Comprimento'], linhas: [['36', 68, 98], ['38', 72, 100], ['40', 76, 102], ['42', 80, 104], ['44', 84, 106], ['46', 88, 108]] }
    },
    kits: [
      { id: 'core-slab', nome: 'Kit Core Slab', tag: 'Drop Core', g: 'm', desc: 'O kit assinatura da Monolith em preto total: camiseta oversized, calça cargo e trio de acessórios.', itens: ['tee-slab', 'cargo-slab', 'cap-slab', 'bag-slab', 'belt-slab'] },
      { id: 'afterhours-inverno', nome: 'Kit Afterhours Inverno', tag: 'Drop Inverno', g: 'm', desc: 'Foco em peso, conforto térmico e paleta escura monocromática para dias frios.', itens: ['hoodie-afterhours', 'cargo-slab', 'beanie', 'bag-slab'] },
      { id: 'daylight-verao', nome: 'Kit Daylight Verão', tag: 'Drop Verão', g: 'm', desc: 'Tons claros e terrosos para o dia a dia, unindo leveza e estrutura utilitária.', itens: ['tee-daylight', 'short-daylight', 'cap-afterhours', 'belt-slab'] },
      { id: 'static-mono', nome: 'Kit Static Monocromático', tag: 'Essentials', g: 'm', desc: 'Visual limpo em tons de cinza mescla e grafite, equilibrando moletom sem capuz, bermuda e boné.', itens: ['crew-static', 'tee-static', 'short-static', 'cap-static', 'beanie'] },
      { id: 'olive-utility', nome: 'Kit Olive Utility', tag: 'Utility', g: 'm', desc: 'Inspiração militar urbana combinando moletom areia, calça cargo verde oliva e acessórios.', itens: ['hoodie-daylight', 'cargo-olive', 'cap-afterhours', 'bag-slab'] },
      { id: 'fem-boxy', nome: 'Kit Feminino Boxy & Parachute', tag: 'Feminino Core', g: 'f', desc: 'Silhueta ampla com proporção cropped na parte superior e calça parachute cargo estruturada.', itens: ['top-boxy', 'parachute', 'cap-slab', 'shoulder-bag', 'belt-slab'] },
      { id: 'fem-cozy', nome: 'Kit Feminino Cozy Fleece', tag: 'Feminino Winter', g: 'f', desc: 'Conjunto de moletom oversized areia e calça wide-leg cinza com gorro canelado.', itens: ['crew-areia', 'wide-leg', 'beanie', 'shoulder-bag'] },
      { id: 'fem-summer', nome: 'Kit Feminino Summer Utility', tag: 'Feminino Summer', g: 'f', desc: 'Combinação leve com regata canelada off-white, minissaia cargo areia e acessórios em oliva.', itens: ['regata', 'minissaia', 'cap-afterhours', 'belt-slab'] }
    ],
    produtos: []
  };
  var T = {
    camisetas: 'Camiseta de caimento solto, gola reforçada e acabamento limpo. Algodão encorpado e estampa de alta definição.',
    moletons: 'Moletom pesado com interior macio e punhos e barra em ribana firme. Modelagem ampla, feito para durar.',
    calcas: 'Calça de corte estruturado, bolsos funcionais e cós firme. Barra reforçada.',
    bermudas: 'Peça leve para o calor, com cós firme e acabamento reforçado.',
    bones: 'Boné de aba curva com seis gomos, regulagem traseira e logo bordado.',
    acessorios: 'Acessório para completar o look, com acabamento reforçado e a assinatura da marca.'
  };
  var DET = {
    camisetas: ['Caimento solto', 'Gola reforçada', 'Algodão encorpado', 'Lavar do avesso'],
    moletons: ['Interior macio', 'Punhos e barra em ribana', 'Modelagem ampla', 'Lavar do avesso'],
    calcas: ['Corte estruturado', 'Bolsos funcionais', 'Cós firme', 'Barra reforçada'],
    bermudas: ['Cós firme', 'Acabamento reforçado', 'Tecido leve', 'Lavar do avesso'],
    bones: ['Seis gomos', 'Aba curva', 'Regulagem traseira', 'Logo bordado'],
    acessorios: ['Acabamento reforçado', 'Assinatura da marca', 'Tamanho único', 'Fácil de combinar']
  };
  var TIPO = { camisetas: 'tee', moletons: 'hoodie', calcas: 'cargo', bermudas: 'shorts', bones: 'cap', acessorios: 'bolsa' };
  /* id, nome, cat, gen(m/f/u), cor, corNome, preco, promo, tamanhos, indisp, selo, colecao, destaque, vendas, fotos(2=frente+costas), descrição(opcional) */
  var X = [
    ['tee-slab', 'Camiseta Slab Preta', 'camisetas', 'u', '#141414', 'Preto', 79, 0, TR, ['P'], 'Mais vendido', 'slab', 1, 98, 2, 'Camiseta oversized preta com logo discreto na frente e a arte Slab Division grande nas costas.'],
    ['tee-afterhours', 'Camiseta Afterhours Grafite', 'camisetas', 'm', '#3a3d40', 'Grafite', 69, 59, TR, ['GG'], '', 'afterhours', 0, 60, 2, 'Camiseta oversized lavada em grafite, com arte geométrica nas costas.'],
    ['tee-daylight', 'Camiseta Daylight Branca', 'camisetas', 'u', '#ece6d6', 'Off White', 69, 0, TR, [], 'Novo', 'daylight', 0, 55, 2, 'Camiseta oversized off white com arte geométrica nas costas.'],
    ['tee-static', 'Camiseta Static Cinza', 'camisetas', 'm', '#a5a7a9', 'Cinza Mescla', 89, 0, TR, ['M'], '', 'static', 0, 40, 2, 'Camiseta oversized em cinza mescla com arte geométrica nas costas.'],
    ['hoodie-slab', 'Moletom Slab Preto', 'moletons', 'u', '#141414', 'Preto', 179, 0, TR, ['GG'], 'Mais vendido', 'slab', 1, 99, 2],
    ['crew-static', 'Moletom Crewneck Static Cinza', 'moletons', 'u', '#a5a7a9', 'Cinza Mescla', 149, 129, TR, [], '', 'static', 0, 50, 1, 'Moletom sem capuz em cinza mescla, caimento amplo e interior macio.'],
    ['hoodie-afterhours', 'Moletom Afterhours Grafite Escuro', 'moletons', 'm', '#3a3d40', 'Grafite Escuro', 199, 0, TR, [], 'Novo', 'afterhours', 0, 45, 1],
    ['hoodie-daylight', 'Moletom Daylight Areia/Bege', 'moletons', 'u', '#d9cfba', 'Areia', 169, 0, TR, ['P'], '', 'daylight', 0, 52, 1],
    ['cargo-slab', 'Calça Cargo Slab Preta', 'calcas', 'u', '#1a1a1a', 'Preto', 159, 0, TN, ['38'], 'Mais vendido', 'slab', 1, 95, 1, 'Calça cargo preta com bolsos laterais, tiras utilitárias e barra com ajuste.'],
    ['cargo-static', 'Calça Cargo Static Cinza', 'calcas', 'm', '#6f7377', 'Cinza Chumbo', 149, 129, TN, ['46'], '', 'static', 0, 48, 1],
    ['cargo-olive', 'Calça Cargo Olive Verde Oliva', 'calcas', 'u', '#4a4f40', 'Verde Oliva', 159, 0, TN, [], 'Novo', 'afterhours', 0, 42, 1],
    ['short-slab', 'Bermuda Cargo Preta', 'bermudas', 'm', '#1a1a1a', 'Preto', 109, 0, TN, [], '', 'slab', 0, 44, 1, 'Bermuda cargo preta na altura do joelho, com bolsos laterais e cós firme.'],
    ['short-static', 'Bermuda Moletom Cinza', 'bermudas', 'u', '#a5a7a9', 'Cinza Mescla', 99, 79, TR, ['GG'], '', 'static', 0, 46, 1, 'Bermuda de moletom em cinza mescla, com cordão ajustável.'],
    ['short-daylight', 'Bermuda Cargo Areia', 'bermudas', 'm', '#d8ccb0', 'Areia', 99, 0, TN, [], 'Novo', 'daylight', 0, 33, 1, 'Bermuda cargo areia com bolsos laterais e cós firme.'],
    ['cap-slab', 'Boné Preto', 'bones', 'u', '#171717', 'Preto', 59, 0, TU, [], 'Mais vendido', 'slab', 0, 85, 1],
    ['cap-static', 'Boné Cinza', 'bones', 'u', '#6b6e72', 'Cinza Lavado', 69, 49, TU, [], '', 'static', 0, 41, 1],
    ['cap-afterhours', 'Boné Verde Oliva', 'bones', 'u', '#5b6248', 'Verde Oliva', 49, 0, TU, [], '', 'afterhours', 0, 36, 1],
    ['bag-slab', 'Bolsa Transversal Preta', 'acessorios', 'u', '#1a1a1a', 'Preto', 99, 0, TU, [], 'Novo', 'slab', 0, 58, 1, 'Bolsa transversal compacta, com bolso frontal e alça ajustável.'],
    ['beanie', 'Gorro Canelado Grafite', 'acessorios', 'u', '#3a3d40', 'Grafite', 49, 0, TU, [], '', 'afterhours', 0, 31, 1, 'Gorro canelado com barra dobrada e etiqueta da marca.'],
    ['belt-slab', 'Cinto Tático Preto', 'acessorios', 'u', '#1b1c1e', 'Preto', 59, 49, ['M', 'G'], [], '', 'slab', 0, 26, 1, 'Cinto tático com fivela de engate rápido.'],
    ['top-boxy', 'Top Boxy Cropped Preto', 'camisetas', 'f', '#141414', 'Preto', 69, 0, TF, [], 'Novo', 'slab', 0, 70, 2, 'Top boxy cropped preto com logo na frente e o monograma grande nas costas.'],
    ['baby-tee', 'Baby Tee Afterhours Grafite', 'camisetas', 'f', '#3a3d40', 'Grafite', 59, 0, TF, [], '', 'afterhours', 0, 47, 2, 'Baby tee em grafite, caimento justo e acabamento limpo.'],
    ['regata', 'Regata Canelada Off-White', 'camisetas', 'f', '#ece6d6', 'Off White', 49, 0, TF, [], '', 'daylight', 0, 62, 2, 'Regata canelada off white, justa e leve.'],
    ['hoodie-crop', 'Moletom Cropped Preto', 'moletons', 'f', '#141414', 'Preto', 149, 0, TF, [], 'Mais vendido', 'slab', 1, 94, 2, 'Moletom cropped preto com capuz, bolso canguru e caimento amplo.'],
    ['crew-areia', 'Moletom Crewneck Areia', 'moletons', 'f', '#d9cfba', 'Areia/Bege', 149, 0, TF, [], '', 'daylight', 0, 51, 1, 'Moletom crewneck oversized em areia.'],
    ['zip-grafite', 'Moletom Cropped Zíper Grafite', 'moletons', 'f', '#3a3d40', 'Grafite', 159, 0, TF, [], 'Novo', 'afterhours', 0, 43, 1, 'Moletom cropped com zíper e capuz em grafite.'],
    ['zip-cinza', 'Moletom Zíper Cinza Mescla', 'moletons', 'f', '#a5a7a9', 'Cinza Mescla', 159, 139, TF, [], '', 'static', 0, 39, 1, 'Moletom com zíper e capuz em cinza mescla.'],
    ['parachute', 'Calça Parachute Preta', 'calcas', 'f', '#1a1a1a', 'Preto', 169, 0, TNF, [], 'Mais vendido', 'slab', 1, 97, 1, 'Calça parachute cargo preta, estruturada, com cordão e ajuste na barra.'],
    ['wide-leg', 'Calça Wide-Leg Cinza', 'calcas', 'f', '#a5a7a9', 'Cinza Mescla', 129, 0, TNF, [], '', 'static', 0, 37, 1, 'Calça wide-leg de moletom em cinza mescla, cintura com cordão.'],
    ['biker', 'Bermuda Biker Preta', 'bermudas', 'f', '#141414', 'Preto', 69, 0, TF, [], '', 'slab', 0, 34, 1, 'Bermuda biker de cintura alta, justa e confortável.'],
    ['short-moletom', 'Short Moletom Cinza', 'bermudas', 'f', '#a5a7a9', 'Cinza Mescla', 69, 49, TF, [], '', 'static', 0, 29, 1, 'Short de moletom em cinza mescla, com cordão ajustável.'],
    ['minissaia', 'Minissaia Cargo Areia', 'bermudas', 'f', '#d8ccb0', 'Areia', 89, 0, ['36', '38', '40', '42'], [], 'Novo', 'daylight', 0, 32, 1, 'Minissaia cargo areia com bolsos laterais e cós firme.'],
    ['shoulder-bag', 'Mini Shoulder Bag Preta', 'acessorios', 'f', '#1a1a1a', 'Preto', 89, 0, TU, [], '', 'slab', 0, 53, 1, 'Mini bolsa de ombro em nylon preto, com zíper.']
  ];
  X.forEach(function (r, i) {
    var f = [r[0] + '-f.webp']; if (r[14] === 2) f.push(r[0] + '-b.webp');
    L.produtos.push({
      id: r[0], nome: r[1], cat: r[2], gen: r[3], tipo: TIPO[r[2]], cor: r[4], corNome: r[5], estampa: 'logo',
      preco: r[6], promo: r[7] || 0, tam: r[8], indisp: r[9], selo: r[10], col: r[11], destaque: !!r[12], vendas: r[13], pc: '',
      novo: i + 1 + (r[10] === 'Novo' ? 100 : 0),
      desc: r[15] || T[r[2]], detalhes: DET[r[2]], fotos: f
    });
  });
  return L;
})();
