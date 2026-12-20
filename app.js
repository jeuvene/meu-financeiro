const CATEGORIAS = {
  'Alimentação': ['#F97316', 'M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 21V3c-2 1-3 4-3 8h3'],
  'Moradia': ['#3B82F6', 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6'],
  'Transporte': ['#6366F1', 'M5 17H3v-5l2-5h14l2 5v5h-2M3 12h18M7 17a2 2 0 1 0 0 .01M17 17a2 2 0 1 0 0 .01M9 17h6'],
  'Saúde': ['#EF4444', 'M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1zM7 12h3l1.5-3 2 5 1.5-2H17'],
  'Lazer': ['#8B5CF6', 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.6 7.5A2.5 2.5 0 0 0 5.6 18l2-2.5h8.8l2 2.5a2.5 2.5 0 0 0 4.4-2.3l-1.6-7.5A4 4 0 0 0 17.3 5z'],
  'Contas': ['#64748B', 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6'],
  'Crochê': ['#EC4899', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M5 9c4 2 10 2 14 0M4.5 14c5 2 11 2 15 0M9 4.5c-1 5 0 10 3 15M15 9l6-6'],
  'Aviamento': ['#14B8A6', 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12'],
  'Salário': ['#10B981', 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l1-2h13v2M16 13.5h2'],
  'Outros': ['#6B7280', 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01'],
  'Freelance': ['#F59E0B', 'M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18'],
};
const CATEGORIAS_POR_TIPO = {
  despesa: ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Lazer', 'Contas', 'Crochê', 'Aviamento', 'Outros'],
  receita: ['Salário', 'Crochê', 'Aviamento', 'Freelance', 'Outros'],
};
const FORMAS = {
  receita: ['Pix', 'Dinheiro', 'Transferência', 'Cartão'],
  despesa: ['Pix', 'Débito', 'Crédito', 'Dinheiro'],
};
const iconeCategoria = (nome) => {
  const [cor, caminho] = Array.isArray(CATEGORIAS[nome]) ? CATEGORIAS[nome] : CATEGORIAS.Outros;
  return `<span class="ico" style="background:${cor}26;color:${cor}"><svg viewBox="0 0 24 24"><path d="${caminho}"/></svg></span>`;
};
const CHAVE = 'meu_financeiro_v1';
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (id) => document.getElementById(id);
const hoje = () => new Date().toLocaleDateString('sv');
const reais = (centavos) => moeda.format(centavos / 100).replace(/\u00a0/g, ' ');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const CLIPE = '<svg class="clipe" viewBox="0 0 24 24"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';

const abrirBanco = () => (abrirBanco.promessa ||= new Promise((ok, erro) => {
  const pedido = indexedDB.open('comprovantes_db', 1);
  pedido.onupgradeneeded = () => pedido.result.createObjectStore('fotos');
  pedido.onsuccess = () => ok(pedido.result);
  pedido.onerror = () => erro(pedido.error);
}));
const operarFotos = async (modo, acao) => {
  const banco = await abrirBanco();
  return new Promise((ok, erro) => {
    const pedido = acao(banco.transaction('fotos', modo).objectStore('fotos'));
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => erro(pedido.error);
  });
};
const salvarFoto = (id, dados) => operarFotos('readwrite', (s) => s.put(dados, id));
const lerFoto = (id) => operarFotos('readonly', (s) => s.get(id));
const apagarFoto = (id) => operarFotos('readwrite', (s) => s.delete(id));

function comprimir(arquivo) {
  return new Promise((ok, erro) => {
    const imagem = new Image();
    const url = URL.createObjectURL(arquivo);
    imagem.onload = () => {
      const escala = Math.min(1, 900 / imagem.width);
      const tela = document.createElement('canvas');
      tela.width = Math.round(imagem.width * escala);
      tela.height = Math.round(imagem.height * escala);
      tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height);
      URL.revokeObjectURL(url);
      ok(tela.toDataURL('image/jpeg', 0.72));
    };
    imagem.onerror = () => erro(new Error('imagem invalida'));
    imagem.src = url;
  });
}

let transacoes = JSON.parse(localStorage.getItem(CHAVE) || '[]');
let mes = hoje().slice(0, 7);
let busca = '';

const salvar = () => localStorage.setItem(CHAVE, JSON.stringify(transacoes));

function mudarMes(delta) {
  const [ano, m] = mes.split('-').map(Number);
  mes = new Date(ano, m - 1 + delta, 1).toLocaleDateString('sv').slice(0, 7);
  render();
}

function rotuloDia(iso) {
  const ontem = new Date(Date.now() - 864e5).toLocaleDateString('sv');
  if (iso === hoje()) return 'Hoje';
  if (iso === ontem) return 'Ontem';
  const [ano, m, d] = iso.split('-').map(Number);
  const nomeMes = new Date(ano, m - 1, d).toLocaleDateString('pt-BR', { month: 'short' });
  return `${d} ${nomeMes}`;
}

function contar(el, destino) {
  const origem = el._valor ?? destino;
  el._valor = destino;
  const inicio = performance.now();
  const passo = (agora) => {
    const p = Math.min((agora - inicio) / 700, 1);
    el.textContent = reais(Math.round(origem + (destino - origem) * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

function diasSeguidos() {
  const dias = new Set(transacoes.map((t) => t.data));
  const dia = new Date();
  if (!dias.has(dia.toLocaleDateString('sv'))) dia.setDate(dia.getDate() - 1);
  let total = 0;
  while (dias.has(dia.toLocaleDateString('sv'))) {
    total++;
    dia.setDate(dia.getDate() - 1);
  }
  return total;
}

function celebrar(tipo, edicao = false) {
  const toast = $('toast');
  toast.className = `${tipo} mostra`;
  $('toastTxt').textContent = edicao ? 'Lançamento atualizado' : tipo === 'receita' ? 'Receita adicionada' : 'Despesa registrada';
  setTimeout(() => toast.classList.remove('mostra'), 2200);
  if (edicao || tipo !== 'receita') return;
  const cores = ['#6D28D9', '#8B5CF6', '#10B981', '#F59E0B', '#F43F5E'];
  const area = $('confetes');
  for (let i = 0; i < 28; i++) {
    const c = document.createElement('i');
    c.className = 'confete';
    c.style.cssText = `left:${Math.random() * 100}%;background:${cores[i % cores.length]};animation-delay:${Math.random() * 0.3}s;--dx:${Math.random() * 120 - 60}px;--giro:${Math.random() * 720}deg`;
    area.append(c);
  }
  setTimeout(() => (area.innerHTML = ''), 1800);
}

const emAberto = (t) => t.tipo === 'despesa' && t.pago === false;
const numeroParcela = (t) => t.totalParcelas ? `Parcela ${t.parcelaAtual}/${t.totalParcelas}` : '';

function selo(t) {
  if (!emAberto(t)) return '';
  const atraso = t.vencimento && t.vencimento < hoje();
  return `<span class="situacao ${atraso ? 'atrasado' : ''}">${atraso ? 'Atrasado' : 'Em aberto'}</span>`;
}

function htmlItem(t) {
  const receita = t.tipo === 'receita';
  return `<button class="item" data-id="${t.id}">
    ${iconeCategoria(t.categoria)}
    <span class="meio"><b>${esc(t.descricao || t.categoria)}${t.foto ? CLIPE : ''}</b><small>${esc(t.categoria)}${t.forma ? ` | ${esc(t.forma)}` : ''} | ${numeroParcela(t) || (receita ? 'Receita' : 'Despesa')}</small>${selo(t)}</span>
    <b class="${receita ? 'pos' : 'neg'}">${reais(receita ? t.centavos : -t.centavos)}</b></button>`;
}

function render() {
  const [ano, m] = mes.split('-').map(Number);
  const nomeMes = new Date(ano, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
  $('mesTitulo').textContent = `${nomeMes[0].toUpperCase()}${nomeMes.slice(1)} ${ano}`;

  const doMes = transacoes.filter((t) => t.data.startsWith(mes));
  const soma = (tipo) => doMes.filter((t) => t.tipo === tipo).reduce((s, t) => s + t.centavos, 0);
  const receitas = soma('receita');
  const despesas = soma('despesa');
  const aberto = doMes.filter(emAberto).reduce((s, t) => s + t.centavos, 0);
  $('pendente').hidden = !aberto;
  $('aberto').textContent = reais(aberto);
  contar($('receitas'), receitas);
  contar($('despesas'), despesas);
  contar($('saldo'), receitas - despesas);
  $('saldo').className = receitas >= despesas ? '' : 'neg';
  const mantido = receitas ? Math.max(0, Math.round(((receitas - despesas) / receitas) * 100)) : 0;
  $('progresso').parentElement.classList.toggle('neutra', !receitas && !despesas);
  $('progresso').style.width = `${receitas ? mantido : 0}%`;
  $('status').textContent = !receitas && !despesas ? 'Nenhum lançamento neste mês.'
    : !receitas ? 'Você ainda não registrou ganhos neste mês.'
    : despesas > receitas ? `Você gastou ${reais(despesas - receitas)} além dos ganhos.`
    : `Você manteve ${mantido}% dos ganhos deste mês.`;
  const dias = diasSeguidos();
  $('sequencia').textContent = dias ? `${dias} ${dias === 1 ? 'dia seguido' : 'dias seguidos'}` : 'Comece hoje';

  const termo = busca.trim().toLowerCase();
  const visiveis = doMes
    .filter((t) => !termo || `${t.descricao} ${t.categoria}`.toLowerCase().includes(termo))
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
  const grupos = {};
  visiveis.forEach((t) => (grupos[t.data] ||= []).push(t));
  $('lista').innerHTML = Object.entries(grupos)
    .map(([dia, itens]) => `<section class="grupo"><h2>${rotuloDia(dia)}</h2><div class="itens">${itens.map(htmlItem).join('')}</div></section>`)
    .join('') || '<p class="vazio">Nenhum lançamento</p>';
}

const dataBr = (iso) => iso.split('-').reverse().join('/');
let detalheId = null;

async function abrirDetalhe(id) {
  const t = transacoes.find((x) => String(x.id) === String(id));
  if (!t) return;
  detalheId = t.id;
  const receita = t.tipo === 'receita';
  $('detalheCorpo').innerHTML = `
    <div class="det-topo">${iconeCategoria(t.categoria)}<div><b>${esc(t.descricao || t.categoria)}</b><small>${esc(t.categoria)}</small></div></div>
    <strong class="det-valor ${receita ? 'pos' : 'neg'}">${reais(receita ? t.centavos : -t.centavos)}</strong>
    <dl class="det">
      <div><dt>Tipo</dt><dd>${receita ? 'Receita' : 'Despesa'}</dd></div>
      <div><dt>Forma</dt><dd>${esc(t.forma || '-')}</dd></div>
      <div><dt>Data</dt><dd>${dataBr(t.data)}</dd></div>
      ${t.totalParcelas ? `<div><dt>Parcelamento</dt><dd>${numeroParcela(t)}</dd></div>` : ''}
      ${!receita ? `<div><dt>Situação</dt><dd>${selo(t) || 'Paga'}</dd></div>` : ''}
      ${t.vencimento ? `<div><dt>Vencimento</dt><dd>${dataBr(t.vencimento)}</dd></div>` : ''}
    </dl>
    <div id="detFoto"></div>
    ${emAberto(t) ? '<button class="pri cheio" data-acao="pagar">Marcar como paga</button>' : ''}
    <div class="acoes"><button class="sec" data-acao="editar">Editar</button><button class="sec perigo" data-acao="excluir">Excluir</button></div>
    <button class="sec cheio" data-acao="fechar">Fechar</button>`;
  if (!$('detalhe').open) $('detalhe').showModal();
  const dados = t.foto ? await lerFoto(t.id).catch(() => null) : null;
  if (detalheId !== t.id || !$('detFoto')) return;
  $('detFoto').innerHTML = (dados ? `<button class="foto" data-acao="ampliar"><img alt="Comprovante" src="${dados}"></button>` : '')
    + `<label class="anexo">${CLIPE}${dados ? 'Substituir comprovante' : 'Anexar comprovante'}<input type="file" accept="image/*" hidden></label>`;
}

async function excluir(t) {
  if (!confirm('Excluir este lançamento?')) return;
  transacoes = transacoes.filter((x) => x.id !== t.id);
  salvar();
  $('detalhe').close();
  render();
  apagarFoto(t.id).catch(() => {});
}

$('lista').addEventListener('click', (e) => {
  const id = e.target.closest('.item')?.dataset.id;
  if (id) abrirDetalhe(id);
});

$('detalhe').addEventListener('click', (e) => {
  const acao = e.target.closest('[data-acao]')?.dataset.acao;
  const t = transacoes.find((x) => x.id === detalheId);
  if (!t || !acao) return;
  if (acao === 'fechar') $('detalhe').close();
  if (acao === 'editar') editar(t);
  if (acao === 'pagar' && emAberto(t)) {
    t.pago = true;
    salvar();
    render();
    abrirDetalhe(t.id);
  }
  if (acao === 'excluir') excluir(t);
  if (acao === 'ampliar') {
    $('telaImg').src = $('detFoto').querySelector('img').src;
    $('tela').showModal();
  }
});

$('detalhe').addEventListener('change', async (e) => {
  const arquivo = e.target.files?.[0];
  const t = transacoes.find((x) => x.id === detalheId);
  if (!arquivo || !t) return;
  try {
    await salvarFoto(t.id, await comprimir(arquivo));
    t.foto = true;
    salvar();
    render();
    abrirDetalhe(t.id);
  } catch {
    alert('Não foi possível guardar o comprovante.');
  }
});
$('tela').onclick = () => $('tela').close();

function abrirResumo(tipo) {
  const itens = transacoes.filter((t) => t.data.startsWith(mes) && (tipo === 'aberto' ? emAberto(t) : t.tipo === tipo));
  const total = itens.reduce((s, t) => s + t.centavos, 0);
  const porCategoria = Object.create(null);
  itens.forEach((t) => (porCategoria[t.categoria] = (porCategoria[t.categoria] || 0) + t.centavos));
  const linhas = Object.entries(porCategoria)
    .sort((a, b) => b[1] - a[1])
    .map(([nome, valor]) => {
      const pct = Math.round((valor / total) * 100);
      const cor = (CATEGORIAS[nome] || CATEGORIAS.Outros)[0];
      return `<div class="cat-linha">${iconeCategoria(nome)}<div class="meio">
        <div class="linha-topo"><b>${esc(nome)}</b><span>${reais(valor)} • ${pct}%</span></div>
        <div class="trilho"><i style="width:${pct}%;background:${cor}"></i></div></div></div>`;
    })
    .join('');
  const titulo = { receita: 'Ganhos', despesa: 'Gastos', aberto: 'Em aberto' }[tipo];
  $('resumoCorpo').innerHTML = `<h3>${titulo} por categoria</h3>
    <p class="resumo-total">${reais(total)} em ${$('mesTitulo').textContent}</p>
    ${linhas || '<p class="vazio">Nenhum lançamento neste mês.</p>'}
    <button class="sec cheio" data-fechar>Fechar</button>`;
  $('resumoCat').showModal();
}
$('cardGanhos').onclick = () => abrirResumo('receita');
$('cardGastos').onclick = () => abrirResumo('despesa');
$('pendente').onclick = () => abrirResumo('aberto');
$('resumoCat').addEventListener('click', (e) => {
  if (e.target.closest('[data-fechar]')) $('resumoCat').close();
});

const formulario = $('formTransacao');
const campoValor = $('valor');
const passo = { tipo: 'despesa', categoria: '' };
let editando = null;
let fotoNova = null;

function atualizarAnexo() {
  $('anexoTxt').textContent = fotoNova || editando?.foto ? 'Comprovante anexado (trocar)' : 'Anexar comprovante';
}

$('comprovante').onchange = async (e) => {
  const arquivo = e.target.files[0];
  if (!arquivo) return;
  try {
    fotoNova = await comprimir(arquivo);
    atualizarAnexo();
  } catch {
    alert('Não foi possível ler a imagem.');
  }
};

function editar(t) {
  editando = t;
  fotoNova = null;
  passo.tipo = t.tipo;
  passo.categoria = t.categoria;
  const nome = t.tipo === 'receita' ? 'Receita' : 'Despesa';
  formulario.reset();
  formulario.className = t.tipo;
  $('badge').textContent = `${nome} • ${t.categoria}`;
  $('tituloEtapa2').textContent = `Nova ${nome} • Escolha a categoria`;
  montarGrade();
  montarFormas();
  const f = formulario.elements;
  f.forma.value = t.forma || FORMAS[t.tipo][0];
  campoValor.value = reais(t.centavos);
  f.descricao.value = t.descricao || '';
  f.data.value = t.data;
  $('pago').checked = !emAberto(t);
  $('vencimento').value = t.vencimento || '';
  atualizarAnexo();
  $('detalhe').close();
  $('form').showModal();
  irParaEtapa(3);
}

const centavosDigitados = () => parseInt(campoValor.value.replace(/\D/g, '').slice(0, 11) || '0', 10);
campoValor.addEventListener('input', () => {
  campoValor.value = reais(centavosDigitados());
});

function atualizarPagamento() {
  const despesa = passo.tipo === 'despesa';
  $('pagamento').hidden = $('pagamento').disabled = !despesa;
  $('prazo').hidden = $('vencimento').disabled = $('pago').checked;
  const individual = Boolean(editando?.totalParcelas);
  $('parcelamento').hidden = $('parcelas').disabled = individual;
  $('avisoParcelas').textContent = individual
    ? `${numeroParcela(editando)}. A edição altera apenas esta parcela.`
    : 'Informe o valor total da compra. Só a primeira parcela usa o pagamento e o comprovante informados. As demais ficam em aberto.';
}
$('pago').onchange = atualizarPagamento;

function irParaEtapa(n) {
  if (n === 3) atualizarPagamento();
  document.querySelectorAll('.etapa').forEach((s) => (s.hidden = Number(s.dataset.etapa) !== n));
  if (n === 3) campoValor.focus();
}

function montarGrade() {
  $('grade').innerHTML = CATEGORIAS_POR_TIPO[passo.tipo]
    .map((c) => `<button type="button" class="cat" data-cat="${c}" style="--c:${CATEGORIAS[c][0]}">${iconeCategoria(c)}<small>${c}</small></button>`)
    .join('');
}

function montarFormas() {
  $('formas').innerHTML = FORMAS[passo.tipo]
    .map((f, i) => `<label><input type="radio" name="forma" value="${f}"${i ? '' : ' checked'}><span>${f}</span></label>`)
    .join('');
}

document.querySelectorAll('.tipos button').forEach((b) => {
  b.onclick = () => {
    passo.tipo = b.dataset.tipo;
    const nome = passo.tipo === 'receita' ? 'Receita' : 'Despesa';
    $('tituloEtapa2').textContent = `Nova ${nome} • Escolha a categoria`;
    montarGrade();
    irParaEtapa(2);
  };
});

$('grade').addEventListener('click', (e) => {
  const botao = e.target.closest('.cat');
  if (!botao) return;
  passo.categoria = botao.dataset.cat;
  const receita = passo.tipo === 'receita';
  $('badge').textContent = `${receita ? 'Receita' : 'Despesa'} • ${passo.categoria}`;
  formulario.className = passo.tipo;
  montarFormas();
  irParaEtapa(3);
});

document.querySelectorAll('.voltar').forEach((b) => (b.onclick = () => irParaEtapa(Number(b.dataset.para))));

$('novo').onclick = () => {
  formulario.reset();
  editando = null;
  fotoNova = null;
  atualizarAnexo();
  campoValor.value = reais(0);
  formulario.elements.data.value = hoje();
  irParaEtapa(1);
  $('form').showModal();
};
$('cancelar').onclick = () => $('form').close();
// Calcula sempre a partir da data original: 31/01 → 28/02 → 31/03.
function somarMeses(iso, meses) {
  const data = new Date(iso + 'T00:00:00Z');
  const dia = data.getUTCDate();
  data.setUTCMonth(data.getUTCMonth() + meses + 1, 0);
  data.setUTCDate(Math.min(dia, data.getUTCDate()));
  return data.toISOString().slice(0, 10);
}

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  const centavos = centavosDigitados();
  if (!centavos) {
    campoValor.focus();
    return;
  }
  const f = formulario.elements;
  const despesa = passo.tipo === 'despesa';
  const quantidade = despesa && !editando?.totalParcelas ? Number($('parcelas').value || 1) : 1;
  if (!inteiroPositivo(quantidade) || quantidade > centavos) {
    alert('Cada parcela precisa ter pelo menos R$ 0,01.');
    return;
  }
  const datas = [f.data.value];
  if (despesa && $('vencimento').value) datas.push($('vencimento').value);
  if (datas.some((iso) => !dataValida(iso) || quantidade > (9999 - Number(iso.slice(0, 4))) * 12 + 13 - Number(iso.slice(5, 7)))) {
    alert('Confira as datas. A última parcela deve ficar dentro do ano 9999.');
    return;
  }
  const registro = {
    ...editando,
    tipo: passo.tipo,
    centavos,
    categoria: passo.categoria,
    forma: f.forma.value,
    descricao: f.descricao.value.trim(),
    data: f.data.value,
    foto: Boolean(fotoNova || editando?.foto),
    pago: !despesa || $('pago').checked,
  };
  if (despesa && $('vencimento').value) registro.vencimento = $('vencimento').value;
  else delete registro.vencimento;
  if (!despesa) {
    delete registro.parcelaAtual;
    delete registro.totalParcelas;
  }
  gravar(registro, fotoNova, editando, quantidade);
});

async function gravar(registro, foto, anterior, quantidade) {
  const usados = new Set(transacoes.map((t) => t.id));
  let proximo = Date.now();
  const registros = Array.from({ length: quantidade }, (_, i) => {
    while (usados.has(proximo)) proximo++;
    const id = !i && anterior ? anterior.id : proximo++;
    if (quantidade === 1) return { ...registro, id };
    const item = {
      ...registro, id, parcelaAtual: i + 1, totalParcelas: quantidade,
      centavos: Math.floor(registro.centavos / quantidade) + (i < registro.centavos % quantidade ? 1 : 0),
      data: somarMeses(registro.data, i),
      pago: i === 0 && registro.pago,
      foto: i === 0 && registro.foto,
    };
    if (registro.vencimento) item.vencimento = somarMeses(registro.vencimento, i);
    return item;
  });
  registro = registros[0];
  const resultado = transacoes.slice();
  const indice = resultado.findIndex((t) => t.id === registro.id);
  if (indice >= 0) resultado.splice(indice, 1);
  for (const item of registros) resultado.push(item);
  try {
    localStorage.setItem(CHAVE, JSON.stringify(resultado));
  } catch {
    alert('Não foi possível salvar. Verifique o espaço disponível no navegador.');
    return;
  }
  transacoes = resultado;
  $('form').close();
  if (foto) {
    try {
      await salvarFoto(registro.id, foto);
    } catch {
      registro.foto = Boolean(anterior?.foto);
      salvar();
      alert('Não foi possível guardar o comprovante.');
    }
  }
  mes = registro.data.slice(0, 7);
  render();
  celebrar(registro.tipo, Boolean(anterior));
}

$('mesAnterior').onclick = () => mudarMes(-1);
$('mesProximo').onclick = () => mudarMes(1);
$('busca').oninput = (e) => {
  busca = e.target.value;
  render();
};

$('abrirBackup').onclick = () => $('backup').showModal();
$('fecharBackup').onclick = () => $('backup').close();
function baixarBackup(dados, completo = false) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(dados)], { type: 'application/json' }));
  link.download = `financeiro-${completo ? 'completo-' : ''}${hoje()}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
$('exportar').onclick = () => {
  baixarBackup(transacoes);
  $('infoBackup').textContent = 'Arquivo gerado apenas com lançamentos, sem fotos.';
};
$('exportarCompleto').onclick = async () => {
  const botao = $('exportarCompleto');
  botao.disabled = true;
  $('infoBackup').textContent = 'Preparando comprovantes…';
  try {
    const dados = transacoes.map((t) => ({ ...t }));
    const fotos = {};
    let faltantes = 0;
    for (const t of dados) {
      if (!t.foto) continue;
      // comprimir() já armazena a imagem como data URL JPEG em Base64.
      const imagem = await lerFoto(t.id);
      if (imagem) fotos[t.id] = imagem;
      else {
        t.foto = false;
        faltantes++;
      }
    }
    if (faltantes && !confirm(`${faltantes} comprovante(s) não encontrado(s) neste aparelho. Exportar apenas os disponíveis?`)) {
      $('infoBackup').textContent = 'Exportação cancelada. Nenhum dado foi alterado.';
      return;
    }
    baixarBackup({ versao: 2, transacoes: dados, fotos }, true);
    $('infoBackup').textContent = `Arquivo gerado com ${dados.length} lançamento(s) e ${Object.keys(fotos).length} comprovante(s).`;
  } catch {
    $('infoBackup').textContent = 'Não foi possível gerar o backup completo. Tente novamente.';
  } finally {
    botao.disabled = false;
  }
};
function dataValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor.startsWith('0000')) return false;
  const data = new Date(valor + 'T00:00:00Z');
  return Number.isFinite(data.getTime()) && data.toISOString().startsWith(valor);
}

const inteiroPositivo = (n) => Number.isSafeInteger(n) && n > 0;
function transacaoValida(t) {
  return t && inteiroPositivo(t.id) && ['receita', 'despesa'].includes(t.tipo)
    && inteiroPositivo(t.centavos) && dataValida(t.data)
    && typeof t.categoria === 'string' && t.categoria.trim()
    && ['descricao', 'forma'].every((k) => t[k] === undefined || typeof t[k] === 'string')
    && ['foto', 'pago'].every((k) => t[k] === undefined || typeof t[k] === 'boolean')
    && (t.vencimento === undefined || t.vencimento === '' || dataValida(t.vencimento))
    && ((t.parcelaAtual === undefined && t.totalParcelas === undefined)
      || (inteiroPositivo(t.parcelaAtual) && inteiroPositivo(t.totalParcelas) && t.parcelaAtual <= t.totalParcelas));
}

let importacao = null;
$('importar').onchange = async (e) => {
  const arquivo = e.target.files[0];
  e.target.value = '';
  if (!arquivo) return;
  try {
    const conteudo = JSON.parse(await arquivo.text());
    const simples = Array.isArray(conteudo);
    const dados = simples ? conteudo : conteudo.transacoes;
    const fotos = simples ? {} : conteudo.fotos;
    if (!simples && (conteudo.versao !== 2 || !fotos || typeof fotos !== 'object' || Array.isArray(fotos))) {
      throw new Error('Formato inválido');
    }
    if (!Array.isArray(dados) || !dados.every(transacaoValida)
        || new Set(dados.map((t) => t.id)).size !== dados.length) {
      throw new Error('Dados inválidos');
    }
    const ids = new Set(transacoes.map((t) => t.id));
    const anexos = Object.keys(fotos);
    if (!simples) {
      const comFoto = dados.filter((t) => t.foto);
      if (comFoto.length !== anexos.length) throw new Error('Anexos inconsistentes');
      for (const t of comFoto) {
        const src = fotos[t.id];
        if (typeof src !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(src)) {
          throw new Error('Comprovante inválido');
        }
        const imagem = new Image();
        imagem.src = src;
        await imagem.decode();
      }
    }
    for (const t of dados) {
      if (t.tipo === 'receita' || t.pago === undefined) t.pago = true;
    }
    const novos = dados.filter((t) => !ids.has(t.id));
    importacao = { dados, novos, fotos, simples };
    $('contagemBackup').textContent = `Mesclar adiciona ${novos.length} lançamento(s) sem alterar os existentes. Substituir troca os ${transacoes.length} atuais pelos ${dados.length} do backup.`;
    $('contagemBackup').textContent += simples ? ' Arquivo sem fotos. Comprovantes locais serão preservados.'
      : ` Fotos: ${anexos.length} no arquivo, ${novos.filter((t) => t.foto).length} novas ao mesclar.`;
    $('modoBackup').showModal();
  } catch {
    alert('Backup inválido ou com IDs repetidos. Nenhum lançamento foi alterado.');
  }
};
$('modoBackup').onclose = () => {
  if (!$('modoBackup').open) importacao = null;
};
$('cancelarImportacao').onclick = () => $('modoBackup').close();
$('mesclar').onclick = () => importarBackup(false);
$('substituir').onclick = () => importarBackup(true);

// A última escrita do IndexedDB ainda pode ser abortada se o LocalStorage estiver cheio.
async function restaurarDados(resultado, itens, fotos) {
  const json = JSON.stringify(resultado);
  const anexos = itens.filter((t) => fotos[t.id]);
  if (!anexos.length) {
    localStorage.setItem(CHAVE, json);
    return;
  }
  const banco = await abrirBanco();
  const anterior = localStorage.getItem(CHAVE);
  await new Promise((resolve, reject) => {
    const tx = banco.transaction('fotos', 'readwrite');
    const store = tx.objectStore('fotos');
    let gravado = false;
    tx.oncomplete = () => resolve();
    tx.onabort = () => {
      try {
        if (gravado) {
          if (anterior === null) localStorage.removeItem(CHAVE);
          else localStorage.setItem(CHAVE, anterior);
        }
      } finally {
        reject(tx.error);
      }
    };
    try {
      let ultimo;
      for (const t of anexos) ultimo = store.put(fotos[t.id], t.id);
      ultimo.onsuccess = () => {
        try {
          localStorage.setItem(CHAVE, json);
          gravado = true;
        } catch {
          tx.abort();
        }
      };
    } catch {
      tx.abort();
    }
  });
}

$('modoBackup').oncancel = (e) => { if ($('mesclar').disabled) e.preventDefault(); };
async function importarBackup(substituir) {
  if (substituir && !confirm('Substituir todos os lançamentos atuais pelos do backup?')) return;
  const { dados, novos, fotos, simples } = importacao;
  const itens = substituir ? dados : novos;
  const resultado = substituir ? dados : transacoes.concat(novos);
  const botoes = $('modoBackup').querySelectorAll('button');
  botoes.forEach((b) => { b.disabled = true; });
  try {
    if (simples) {
      const locais = new Set(transacoes.filter((t) => t.foto).map((t) => t.id));
      for (const t of itens) {
        if (t.foto || locais.has(t.id)) t.foto = Boolean(await lerFoto(t.id));
      }
    }
    await restaurarDados(resultado, itens, fotos);
  } catch {
    alert('Não foi possível salvar o backup. Os lançamentos atuais foram mantidos.');
    return;
  } finally {
    botoes.forEach((b) => { b.disabled = false; });
  }
  transacoes = resultado;
  $('modoBackup').close();
  $('backup').close();
  render();
}

$('compartilhar').onclick = async () => {
  const url = location.href.split('#')[0];
  try {
    if (navigator.share) return await navigator.share({ text: `Meu app de finanças: ${url}` });
    await navigator.clipboard.writeText(url);
    alert('Link copiado!');
  } catch {}
};

(function bannerInstalacao() {
  const chave = 'meu_financeiro_ocultar_instalacao';
  const modo = window.matchMedia('(display-mode: standalone)');
  function atualizar() {
    $('instalar').hidden = navigator.standalone === true || modo.matches || localStorage.getItem(chave) === '1';
  }
  $('fecharDica').onclick = () => {
    $('instalar').hidden = true;
    localStorage.setItem(chave, '1');
  };
  modo.addEventListener('change', atualizar);
  window.addEventListener('pageshow', atualizar);
  const emWhatsApp = /WhatsApp/i.test(navigator.userAgent) || !/Safari/i.test(navigator.userAgent);
  $('dicaInstalacao').textContent = emWhatsApp
    ? 'Toque no ícone do Safari (bússola, canto inferior direito) para abrir no navegador.'
    : 'Para instalar: toque em Compartilhar e depois em "Adicionar à Tela de Início".';
  atualizar();
})();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js');
render();
