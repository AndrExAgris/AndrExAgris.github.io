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
| `app.js` | abas pela âncora da URL, favoritos e fundo animado |
| `painel.css` | classes próprias do site (prefixo `st-`), só com variáveis do Open Design |
| `open-design/` | cópia do Open Design 2.0 (veja abaixo) |
| `icones.js` | ícones Tabler embutidos, gerados por `ferramentas/gerar_icones.py` |
| `dados/bookmarks.yaml` | cópia exata do `dados/bookmarks.yaml` do dashboard |
| `imagens/fundos/` | as cenas em pixel art do fundo, as mesmas do dashboard |

## Visual: Open Design 2.0

O visual vem do **Open Design 2.0**, do repositório [AndrExAgris/OpenDesign](https://github.com/AndrExAgris/OpenDesign) (GPL-3.0), o mesmo do dashboard. `open-design/` é uma cópia feita pelo instalador de lá; o `OPEN-DESIGN.md` dentro dela registra a versão, a tag, o commit e o hash de cada arquivo. Não edite a cópia: mude no OpenDesign, faça uma tag nova e atualize, com o OpenDesign clonado ao lado deste repositório:

```sh
cd ../OpenDesign && python3 ferramentas/instalar.py web ../AndrExAgris.github.io/open-design
```

A engrenagem abre a Aparência do Open Design (cor de destaque, OLED, toque, animações e densidade) e o fundo animado. Para usar um ícone novo, acrescente o nome em `ferramentas/gerar_icones.py` e rode `python3 ferramentas/gerar_icones.py`.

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

- [Open Design](https://github.com/AndrExAgris/OpenDesign) (GPL-3.0), com as fontes Inter e Source Serif 4 (OFL) e os ícones [Tabler](https://tabler.io/icons) (MIT).
- [js-yaml](https://github.com/nodeca/js-yaml) (MIT), para ler os favoritos.
- Ícone da baleia: [Iconduck](https://iconduck.com/).

## Licença

[GPL-3.0](LICENSE).
