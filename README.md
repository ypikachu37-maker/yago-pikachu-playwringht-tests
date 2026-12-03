# Yago Pikachu Barber — auditoria visual somente leitura

Este repositório independente contém uma auditoria Playwright das páginas públicas do cliente no Vercel Preview. Ele não é o repositório da aplicação.

## Repositório e branch

- Repositório: `ypikachu37-maker/yago-pikachu-playwringht-tests` (grafia exata cadastrada no GitHub).
- Branch autorizada para execução manual: `security/oidc-preview-visual-audit`.
- O workflow falha por condição de branch se for iniciado em outra branch.

## Segurança e escopo

- Não altera o repositório da aplicação, o Supabase, migrations, dados, configurações Vercel ou SSO.
- Não clica em botões, não preenche nem envia formulários e não executa fluxos de agendamento, check-in, fila ou pagamento.
- Intercepta e bloqueia no navegador requisições HTTP `POST`, `PUT`, `PATCH` e `DELETE), para qualquer origem; cada tentativa bloqueada reprova a auditoria.
- O token OIDC é temporário, solicitado durante o workflow com a audiência `https://github.com/ypikachu37-maker`, e só é encaminhado à origem exata do Preview.
- Não grava tokens nos relatórios, screenshots ou logs deliberadamente.
- A URL do Preview é fixa no workflow e validada antes dos testes.
- O workflow usa permissões mínimas: `contents: read` e `id-token: write` somente no job.

## O que será verificado

As quatro páginas (`/`, `/agendar`, `/fila` e `/agendamentos`) serão abertas em larguras de 320, 360, 390, 430 e 768 px. Para cada página e viewport, o teste captura screenshot e verifica:

- resposta HTTP 2xx da página;
- ausência de rolagem horizontal;
- respostas 4xx/5xx de recursos;
- falhas de rede;
- erros de console e exceções JavaScript;
- ausência de tentativas de escrita observáveis no navegador.

Os diagnósticos e screenshots são publicados como artefatos do GitHub Actions, com retenção de 14 dias.

## Como executar (somente após as aprovações externas)

1. Configurar Vercel Trusted Sources para a identidade exata do GitHub Actions: conta `ypikachu37-maker`, repositório `yago-pikachu-playwringht-tests`, workflow `Visual audit (read-only)`, branch `security/oidc-preview-visual-audit` e ambiente Preview.
2. Confirmar que a política Trusted Sources usa a audiência `https://github.com/ypikachu37-maker`.
3. Revisar a aplicação para identificar possíveis gravações disparadas no servidor durante o carregamento das páginas.
4. Somente após comprovar que os caminhos de carregamento são seguros e obter autorização específica para executar, abrir GitHub → Actions → Visual audit (read-only) → Run workflow e selecionar a branch autorizada.

## Limitações importantes

O bloqueio de métodos HTTP no Playwright cobre requisições iniciadas pelo navegador. Ele **não bloqueia nem comprova a ausência de chamadas feitas pelo servidor da Vercel ao Supabase**, nem efeitos colaterais de funções server-side, middleware, SSR ou APIs acionadas durante o carregamento. A inspeção dessas rotas exige revisão separada do código da aplicação e de seus caminhos server-side. Enquanto essa revisão não comprovar a segurança, **não executar o workflow**.

Login, autenticação real, criação/cancelamento de agendamentos e atualização da fila não são testados. Esses fluxos exigem ambiente Supabase isolado e autorização específica.
