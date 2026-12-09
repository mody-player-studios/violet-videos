# Violet — biblioteca de vídeos

Este repositório guarda os vídeos públicos exibidos no site Violet.

## Site e API

- Site: https://mody-player-studios.github.io/violet-videos/
- API: https://violet-videos.joaomigueljulio3.workers.dev
- `videos/`: arquivos publicados. Os nomes e os próprios vídeos ficam públicos.
- Violet Player compartilhado: abre vídeos em uma janela de reprodução maior; o mesmo módulo abre fotos e vídeos no Violet Drive.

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

A publicação exige uma sessão válida do Supabase Auth, usando a mesma base de contas do Violet Drive. O Worker valida o token antes de aceitar cada envio. Qualquer visitante pode assistir à galeria, mas apenas usuários conectados podem publicar. Limite: 20 MB por vídeo; os vídeos publicados ficam públicos no repositório.

## Violet Player

O mesmo player abre os vídeos da biblioteca Violet e as fotos e vídeos do Violet Drive, com navegação entre mídias, zoom em fotos, controles de vídeo e download.

## Observações

O GitHub não é um serviço de streaming. Mantenha os arquivos pequenos; se a biblioteca crescer, migre os vídeos para armazenamento/CDN apropriado.
