'use strict';

/* =====================================================================
   Site · app.js
   Versão pública do painel do servidor (repositório dashboard): abas pela
   âncora da URL (#inicio, #projetos, #favoritos), favoritos lidos de
   dados/bookmarks.yaml (cópia do bookmarks.yaml do painel) e o mesmo
   fundo em pixel art. Sem servidor: tudo é arquivo estático.
   ===================================================================== */

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));

/* Cria elementos sem innerHTML, então nada do YAML vira HTML */
function h(tag, props, ...filhos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'style') el.style.cssText = v;
        else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
    }
    for (const f of filhos.flat(Infinity)) {
        if (f == null || f === false) continue;
        el.append(f instanceof Node ? f : String(f));
    }
    return el;
}
const icone = (nome) => h('span', { class: 'icone', 'aria-hidden': 'true' }, nome);

const normalizar = (t) => String(t || '').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[̀-ͯ]/g, '');

function mostrarAviso(painel, texto) {
    const alvo = $(`[data-aviso="${painel}"]`);
    alvo.replaceChildren();
    if (!texto) return;
    alvo.append(h('div', { class: 'alerta', 'data-tipo': 'erro', role: 'status' },
        icone('error'), h('div', null, h('p', null, texto))));
}

function vazio(nomeIcone, titulo, texto) {
    return h('div', { class: 'vazio' }, icone(nomeIcone), h('strong', null, titulo), texto ? h('p', { class: 'pequeno' }, texto) : null);
}

/* ---------- Abas ---------- */

const ABAS = { inicio: 'Início', projetos: 'Meus projetos', favoritos: 'Favoritos' };
const TITULO = 'André de Campos';

function abaAtual() {
    const pedida = location.hash.slice(1);
    return pedida in ABAS ? pedida : 'inicio';
}

function mostrarAba() {
    const aba = abaAtual();
    $$('[data-painel]').forEach((p) => { p.hidden = p.dataset.painel !== aba; });
    $$('[data-aba]').forEach((a) => {
        if (a.dataset.aba === aba) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    document.title = aba === 'inicio' ? TITULO : `${ABAS[aba]} | ${TITULO}`;
    window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', mostrarAba);

/* "/" foca a busca da aba aberta */
document.addEventListener('keydown', (ev) => {
    if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
    const campo = $(`[data-painel="${abaAtual()}"] [data-busca]`);
    if (campo) { ev.preventDefault(); campo.focus(); }
});

/* ---------- Favoritos ---------- */

const favicon = (url) => `https://www.google.com/s2/favicons?sz=32&domain_url=${encodeURIComponent(url)}`;

function abrirTodos(itens, nomeLista) {
    if (itens.length > 10 && !confirm(`Abrir ${itens.length} links de ${nomeLista}?`)) return;
    // Pequeno intervalo entre abas para o navegador não bloquear
    itens.forEach((item, i) => setTimeout(() => window.open(item.url, '_blank', 'noopener,noreferrer'), i * 100));
}

function itemFavorito(item) {
    const img = h('img', { src: favicon(item.url), alt: '', loading: 'lazy' });
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; }, { once: true });
    return h('a', { class: 'fav', href: item.url, target: '_blank', rel: 'noopener noreferrer' },
        img,
        h('span', null,
            h('span', { class: 'fav-titulo' }, item.title),
            item.tags && item.tags.length ? h('span', { class: 'fav-tags' }, item.tags.join(', ')) : null));
}

let categorias = [];

function desenharFavoritos() {
    const caixa = $('[data-lista-favoritos]');
    const termo = normalizar($('[data-busca="favoritos"]').value.trim());

    const filtradas = categorias.map((cat) => {
        const catCasa = termo && normalizar(cat.name).includes(termo);
        const listas = (cat.lists || []).map((l) => {
            const listaCasa = catCasa || (termo && normalizar(l.name).includes(termo));
            const itens = (l.items || []).filter((i) => i && i.url && i.title &&
                (!termo || listaCasa || normalizar([i.title, ...(i.tags || [])].join(' ')).includes(termo)));
            return { ...l, items: itens };
        }).filter((l) => l.name && l.items.length);
        return { ...cat, lists: listas };
    }).filter((c) => c.name && c.lists.length);

    if (!filtradas.length) {
        caixa.replaceChildren(termo
            ? vazio('search', 'Nenhum favorito encontrado', 'Tente outro título, tag ou categoria.')
            : vazio('bookmarks', 'Nenhum favorito cadastrado'));
        return;
    }

    caixa.replaceChildren(...filtradas.map((cat) => h('section', { class: 'cartao categoria' },
        h('h2', null, cat.name),
        cat.lists.map((l) => h('div', { class: 'lista-fav' },
            h('div', { class: 'lista-fav-topo' },
                h('h3', null, l.name),
                h('button', {
                    class: 'botao botao-fantasma botao-icone',
                    type: 'button',
                    title: `Abrir todos os links de ${l.name}`,
                    'aria-label': `Abrir todos os links de ${l.name}`,
                    onclick: () => abrirTodos(l.items, l.name)
                }, icone('open_in_new'))),
            l.items.map(itemFavorito))))));
}

async function carregarFavoritos() {
    const caixa = $('[data-lista-favoritos]');
    try {
        const r = await fetch('dados/bookmarks.yaml', { cache: 'no-cache' });
        if (!r.ok) throw new Error(`dados/bookmarks.yaml respondeu ${r.status}`);
        const dados = window.jsyaml.load(await r.text());
        categorias = (dados && dados.categories) || [];
        mostrarAviso('favoritos', null);
        desenharFavoritos();
    } catch (e) {
        caixa.replaceChildren(vazio('cloud_off', 'Não consegui carregar os favoritos', e.message));
    }
    caixa.removeAttribute('aria-busy');
}

let esperaBusca;
$('[data-busca="favoritos"]').addEventListener('input', () => {
    clearTimeout(esperaBusca);
    esperaBusca = setTimeout(desenharFavoritos, 150);
});

/* ---------- Fundo, tema e configurações ---------- */

const FUNDOS = ['arvore_cachoeira', 'arvore_cidade', 'cachoeira', 'casinhas', 'castelo', 'cidade', 'pasto']
    .map((nome) => `imagens/fundos/${nome}.gif`);
const CHAVE_FUNDO = 'site:fundo';

function fundoLigado() {
    try { return localStorage.getItem(CHAVE_FUNDO) !== 'nao'; } catch { return true; }
}

function aplicarFundo() {
    const ligado = fundoLigado();
    document.documentElement.dataset.fundo = ligado ? 'sim' : 'nao';
    $('[data-pref-fundo]').checked = ligado;
    const fundo = $('.fundo');
    if (!ligado || fundo.style.backgroundImage) return;
    fundo.style.backgroundImage = `url("${FUNDOS[Math.floor(Math.random() * FUNDOS.length)]}")`;
}

$('[data-pref-fundo]').addEventListener('change', (ev) => {
    try { localStorage.setItem(CHAVE_FUNDO, ev.target.checked ? 'sim' : 'nao'); } catch { /* ignora */ }
    aplicarFundo();
});

const dialogo = $('[data-config]');
$('[data-abrir-config]').addEventListener('click', () => dialogo.showModal());
$('[data-fechar-config]').addEventListener('click', () => dialogo.close());
dialogo.addEventListener('click', (ev) => { if (ev.target === dialogo) dialogo.close(); });

/* ---------- Início ---------- */

mostrarAba();
aplicarFundo();
carregarFavoritos();
