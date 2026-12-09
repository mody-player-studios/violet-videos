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
- `UPLOAD_PASSWORD`: senha forte e exclusiva, com pelo menos 20 caracteres. Configure-a em Cloudflare Workers → violet-videos → Settings → Variables and Secrets. Nunca coloque nenhum desses valores no HTML, no repositório ou no chat.

## Rotas

- `GET /videos`: lista vídeos públicos da pasta `videos/`.
- `POST /session`: recebe JSON como {"password":"…"} e retorna uma sessão de envio válida por 15 minutos.
- `POST /upload`: envia `video` e `title` como `multipart/form-data`, com `Authorization: Bearer <sessão>`. Só aceita MP4, WebM, OGG, MOV e M4V até 20 MB.

O envio exige a senha de administrador e só aceita requisições do domínio do site Violet. O site guarda a sessão apenas na memória da página; ela some ao fechar o formulário ou atualizar o site.

## Observações

O GitHub não é um serviço de streaming. Mantenha os arquivos pequenos; se a biblioteca crescer, migre os vídeos para armazenamento/CDN apropriado.
