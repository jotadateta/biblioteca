// Gera o conhecimento.md a partir do array books do index.html.
// Uso: node scripts/gerar-conhecimento.mjs   (não precisa de instalar nada)
import { readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const SITE = 'https://jotadateta.github.io/biblioteca/';

// Corre só a parte do script do site que define os dados, até ao fim do array books.
function lerSite(html) {
  const inicio = html.indexOf('<script>') + '<script>'.length;
  const books = html.indexOf('const books=[');
  const fim = html.indexOf('\n];', books);
  if (inicio < 8 || books < 0 || fim < 0) throw new Error('Não encontrei o array books no index.html.');
  // o script do site abre um bloco «{» que tem de ser fechado aqui
  return new Function(html.slice(inicio, fim + 3) + '\nreturn {books,laws}}')();
}

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const limpa = s => s.replace(/<[^>]+>/g, ' ').replace(/&(#39|\w+);/g, (m, e) => ENTIDADES[e] ?? m)
  .replace(/\s+/g, ' ').trim();
const lista = itens => itens.map(x => `- ${x}`).join('\n');
const rotulo = (a, b) => `**${a}**${/[.!?:]$/.test(a) ? '' : ':'} ${b}`;

// Converte o HTML do campo extra (títulos, parágrafos, listas, passos e barras) em Markdown.
function paraMarkdown(html) {
  return html
    .replace(/<li>\s*<b>(.*?)<\/b>\s*<span>(.*?)<\/span>\s*<\/li>/gs, (_, a, b) => `\n- ${rotulo(limpa(a), limpa(b))}\n`)
    .replace(/<div class="bar">\s*<span>(.*?)<\/span>\s*<div[^>]*>(.*?)<\/div>\s*<\/div>/gs, (_, a, b) => `\n- ${limpa(a)}: ${limpa(b)}\n`)
    .replace(/<li>(.*?)<\/li>/gs, (_, x) => `\n- ${limpa(x)}\n`)
    .replace(/<h2>(.*?)<\/h2>/gs, (_, x) => `\n### ${limpa(x)}\n`)
    .replace(/<h3>(.*?)<\/h3>/gs, (_, x) => `\n#### ${limpa(x)}\n`)
    .split('\n').map(limpa).filter(Boolean)
    .reduce((md, l) => md + (l.startsWith('- ') && /(^|\n)- [^\n]*$/.test(md) ? '\n' : '\n\n') + l, '').trim();
}

const TIPO_DE_LEI = { u: 'útil', n: 'neutra', m: 'manipulação, a evitar' };
const leis = laws => '### As 48 leis\n\n' + laws.map(([nome, texto, tipo, pratica], i) =>
  `${i + 1}. **${nome}** (${TIPO_DE_LEI[tipo]})${texto ? `: ${limpa(texto)}` : ''}${pratica ? ` Na prática: ${limpa(pratica)}` : ''}`).join('\n');

function livro(b, i, laws) {
  const [autor, ano] = b.a.split(' · ');
  const diagrama = b.fig?.match(/aria-label="([^"]*)"/)?.[1];
  const extra = !b.extra ? '' : b.extra.includes('id="laws"') ? leis(laws) : paraMarkdown(b.extra);
  return [
    `## ${i + 1}. ${b.t}`,
    lista([`**Autor:** ${autor}`, `**Ano:** ${ano}`, `**Tema:** ${b.f}`, `**Página:** ${SITE}#${b.id}`]),
    '### Resumo', limpa(b.lead), ...b.sum.map(limpa),
    '### Ideias-chave',
    b.pts.map(([ideia, porque, exemplo]) => `- ${rotulo(limpa(ideia), limpa(porque))}${exemplo ? `\n  - Exemplo: ${limpa(exemplo)}` : ''}`).join('\n'),
    diagrama && '### Diagrama', diagrama && `${limpa(diagrama)}. ${limpa(b.cap ?? '')}`.trim(),
    extra,
    '### Como aplicar', lista(b.notes.map(limpa)),
    b.plan && '### Plano de treino', b.plan && lista(b.plan.map(([s, d]) => rotulo(limpa(s), limpa(d)))),
    b.warn && '### Limites e cuidados', b.warn && limpa(b.warn),
  ].filter(Boolean).join('\n\n');
}

const { books, laws } = lerSite(readFileSync(new URL('index.html', raiz), 'utf8'));

const md = `<!-- Ficheiro gerado por scripts/gerar-conhecimento.mjs a partir do index.html. Não editar à mão. -->

# Conhecimento da biblioteca: ${books.length} livros

Este ficheiro junta os resumos, as ideias-chave e os conselhos práticos dos ${books.length} livros da biblioteca (${SITE}). Serve para fazer perguntas ao Claude e receber respostas fundamentadas nestes livros.

## Instruções para o Claude

Quando alguém fizer uma pergunta com este ficheiro anexado:

1. Responde em português de Portugal e com base no conteúdo destes livros. Procura em todos, e não só no mais óbvio.
2. Cruza os livros: junta as ideias que se completam numa só análise, em vez de resumir livro a livro.
3. Diz de que livro vem cada ideia, com o título e o autor entre parênteses. Exemplo: (SPIN Selling, Neil Rackham).
4. Quando os livros discordarem, mostra a divergência, explica em que situação cada posição faz mais sentido e só depois recomenda uma.
5. Se os livros não cobrirem a pergunta, ou só cobrirem uma parte, di-lo claramente. Se acrescentares conhecimento geral, separa-o e identifica-o como não vindo destes livros.
6. Tem em conta os «Limites e cuidados» de cada livro. Não recomendes as leis marcadas como manipulação; usa-as só para as reconhecer.
7. Este ficheiro é feito a partir de resumos, e não dos livros completos. Avisa disso quando a resposta depender de pormenores que aqui não estão. Não inventes citações, números de página nem capítulos. As frases entre «» são exemplos ou traduções livres, e não citações literais.
8. Se faltar contexto importante para uma boa resposta, faz uma ou duas perguntas antes de recomendar.
9. Termina com passos concretos, por ordem de prioridade, e com a lista dos livros usados.

## Lista de livros

${books.map((b, i) => `${i + 1}. ${b.t}, ${b.a.replace(' · ', ', ')} (${b.f})`).join('\n')}

${books.map((b, i) => livro(b, i, laws)).join('\n\n')}
`;

writeFileSync(new URL('conhecimento.md', raiz), md);
console.log(`conhecimento.md gerado com ${books.length} livros.`);
