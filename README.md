# Yago Pikachu Barber — auditoria visual

Testes Playwright exclusivamente visuais contra o Vercel Preview.

## Segurança e escopo
- Não altera o repositório da aplicação.
- Não escreve no Supabase nem envia formulários.
- Não cria agendamentos, check-ins ou alterações na fila.
- Não contém chaves, tokens ou credenciais.
- Workflow manual: exige a URL exata do Preview, nunca a URL de produção.

## O que será verificado
Capturas das páginas públicas do cliente em 320, 360, 390, 430 e 768 px; rolagem horizontal; erros de console e falhas de JavaScript. As imagens e o relatório serão publicados como artefatos da execução do GitHub Actions.

## Como executar
GitHub → Actions → Visual audit (read-only) → Run workflow. Informe a URL exata do Vercel Preview.

## Limitações
Login, autenticação, criação/cancelamento de agendamento e atualização real da fila não são testados. Essas operações exigem ambiente Supabase isolado comprovado e autorização específica.
