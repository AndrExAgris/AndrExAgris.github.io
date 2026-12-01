# AndrExAgris.github.io

Versão pública do meu painel do servidor (repositório [`dashboard`](https://github.com/AndrExAgris/dashboard)), publicada em https://andrexagris.github.io/ para eu acessar algumas coisas de fora de casa.

- **Início:** apresentação e contatos.
- **Meus projetos:** os apps Android, os projetos na web e o que roda só no servidor de casa.
- **Favoritos:** os mesmos do painel do servidor.

## Como funciona

Só arquivos estáticos, sem build: o GitHub Pages publica a `main` como está.

| Arquivo | O que é |
| --- | --- |
| `index.html` | as três abas (a apresentação e os projetos estão escritos direto aqui) |
| `app.js` | abas pela âncora da URL, favoritos, fundo e configurações |
| `painel.css` | estilos do site, a partir do `painel.css` do dashboard |
| `brasa/` | cópia do design system Brasa do dashboard (no `base.css`, só a lista de ícones do Material Symbols foi aumentada) |
| `dados/bookmarks.yaml` | cópia exata do `dados/bookmarks.yaml` do dashboard |
| `imagens/fundos/` | as cenas em pixel art do fundo, as mesmas do dashboard |

## Manter os favoritos iguais aos do servidor

Depois de mudar os favoritos no dashboard:

```sh
cp ~/code/dashboard/dados/bookmarks.yaml ~/code/AndrExAgris.github.io/dados/bookmarks.yaml
```

e faça commit e push aqui.

## Testar localmente

```sh
python3 -m http.server 8000
```

e abra http://localhost:8000 (abrir o `index.html` direto do disco não carrega os favoritos).

## Créditos

- [Material Symbols](https://fonts.google.com/icons) (Apache 2.0) e fontes IBM Plex e Vollkorn (OFL), pelo Google Fonts.
- [js-yaml](https://github.com/nodeca/js-yaml) (MIT), para ler os favoritos.
- Ícone da baleia: [Iconduck](https://iconduck.com/).

## Licença

[GPL-3.0](LICENSE).
