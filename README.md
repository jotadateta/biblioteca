# A minha biblioteca

Notas dos livros que estou a ler: resumo, pontos-chave e como aplico as ideias ao trabalho e ao negócio, com diagramas.

Site: https://jotadateta.github.io/biblioteca/

Para acrescentar um livro, edita `index.html` e junta um objeto ao array `books`. A lombada na estante, a linha no catálogo e o link na barra de navegação aparecem sozinhos, e a estante ganha uma nova prateleira a cada 9 livros.

Além dos textos, cada livro tem:

- `n`: nome curto, para a barra de navegação
- `h`: altura da lombada, em percentagem (80 a 100)
- `c`: quatro cores: fundo, texto sobre o fundo, destaque no tema claro, destaque no tema escuro
- `m`: marca da lombada, em SVG de 28 × 28

## Perguntar aos livros

O ficheiro [`conhecimento.md`](conhecimento.md) junta o conteúdo de todos os livros num só documento, com instruções para o Claude responder com base neles e dizer de que livro vem cada ideia. É feito a partir dos resumos do site, e não dos livros completos.

Para o usar no Claude:

- **Num projeto:** cria um projeto, escolhe «Add from GitHub» no conhecimento do projeto e seleciona `conhecimento.md`. Quando houver livros novos, carrega em «Sync now» para trazer a versão atual.
- **Numa conversa:** descarrega o ficheiro no GitHub («Download raw file») e anexa-o. Cada cópia descarregada fica como estava nesse dia.

O ficheiro não se edita à mão. Quando o `index.html` muda em `main`, a GitHub Action `Atualizar conhecimento.md` volta a gerá-lo. Para o gerar no computador, com o Node.js instalado:

```
node scripts/gerar-conhecimento.mjs
```

O texto das instruções para o Claude está em `scripts/gerar-conhecimento.mjs`.
