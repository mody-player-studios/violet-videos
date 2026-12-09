# Violet — armazenamento de vídeos

Este repositório guarda os vídeos públicos exibidos no site **Violet**.

## Estrutura

- `videos/` — arquivos de vídeo enviados pelo site.
- O site lista os vídeos através de um Cloudflare Worker.
- O Worker usa a API do GitHub para consultar e enviar arquivos.

## Configuração do Cloudflare Worker

Configure estas variáveis no Worker:

- `GH_OWNER`: `mody-player-studios`
- `GH_REPO`: `violet-videos`
- `GH_BRANCH`: `main` (opcional)

Configure `GH_TOKEN` como **Secret**, com um token que tenha acesso de escrita a este repositório. Nunca coloque esse token no HTML ou em arquivos públicos.

Depois, no `index.html` do site Violet, configure `API_BASE` com a URL do Worker.

## Observações

Este repositório é público: os vídeos e seus nomes ficam acessíveis publicamente. O GitHub não é um serviço de streaming; mantenha os arquivos pequenos e considere um serviço próprio de armazenamento/CDN se o projeto crescer. Proteja o endpoint de envio contra abuso antes de divulgar o site.
