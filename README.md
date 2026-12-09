# Violet — biblioteca de vídeos

Este repositório guarda os vídeos públicos exibidos no site Violet.

## Site e API

- Site: https://mody-player-studios.github.io/violet-videos/
- API: https://violet-videos.joaomigueljulio3.workers.dev
- `videos/`: arquivos publicados. Os nomes e os próprios vídeos ficam públicos.

## Configuração do Worker

Variáveis de produção:

- `GH_OWNER`: `mody-player-studios`
- `GH_REPO`: `violet-videos`
- `GH_BRANCH`: `main` (opcional)

Secrets de produção:

- `GH_TOKEN`: token GitHub restrito a este repositório, com permissão Contents de leitura e escrita.
O envio não usa senha. `GH_TOKEN` continua guardado como Secret no Cloudflare e nunca deve ser colocado no HTML, no repositório ou no chat.

## Rotas

- `GET /videos`: lista vídeos públicos da pasta `videos/`.
- `POST /upload`: recebe `video` e `title` como `multipart/form-data`, sem senha. Só aceita MP4, WebM, OGG, MOV e M4V até 20 MB.

O envio é público: qualquer pessoa pode publicar vídeos no repositório por este formulário. A origem do navegador é limitada ao domínio do site Violet, mas isso não substitui autenticação contra chamadas automatizadas. O repositório tem limite de 20 MB por arquivo e os vídeos publicados ficam públicos. Use esta opção apenas se aceitar uploads públicos.

## Observações

O GitHub não é um serviço de streaming. Mantenha os arquivos pequenos; se a biblioteca crescer, migre os vídeos para armazenamento/CDN apropriado.
