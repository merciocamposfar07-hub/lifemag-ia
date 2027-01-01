# ClinFormulas v0.8.9 — verificação técnica de prontuário
Data: 01/01/2027

## Controles verificados no código e testes
- Autenticação PIN com derivação PBKDF2, limitação de tentativas, cookie Secure/HttpOnly/SameSite e revogação de sessão. Sessão persistente, 30 dias renováveis, preservada conforme preferência do profissional.
- Rotas clínicas autenticadas no Worker, origem conferida em gravações. Durable Object SQLite separado por identidade autenticada. Revisão otimista e transação para impedir sobrescrita concorrente. Respostas sem cache; service worker não armazena prontuário.
- Arquivamento reversível (campo opcional archivedAt); cadastros legados permanecem ativos. Preserva prontuário, visitas, mapas, rascunhos; exclui paciente de seleção ativa e alertas. Auditoria de archive/reactivate/delete sem nomes no log de revisões.
- Exclusão individual confirmada, sem limpeza geral na produção. Não garante apagamento em cópias de recuperação, PDFs exportados ou conversas científicas independentes.
- IA: filtro conservador de identificadores comuns no texto e de dados conhecidos do cadastro no cliente, revisão explícita da questão completa antes de envio. Serviço externo recebe apenas pergunta clínica revisada, não cadastro estruturado. Fotos reencodadas sem EXIF e confirmação de que só mostram embalagem. Entrada manual independente de IA. Modelos fixos, sem fallback pago.
- Autoteste usa estado sintético isolado da base clínica; valida escrita, leitura, arquivamento, reativação e exclusão.

## Limites e próximos controles
Não constitui certificação de segurança, aprovação clínica, jurídico-sanitária ou autorização para uso de dados reais. A triagem de identificadores não garante anonimização; texto e imagem podem identificar pacientes. O profissional deve remover dados identificáveis; políticas de privacidade, tratamento de dados sensíveis, base legal, operadores, transferências, retenção e resposta a incidentes precisam de validação. Conferir configuração real da Cloudflare, permissões, autenticação no iPhone, armazenamento/recuperação e testes do fluxo completo antes de liberar dados reais. A persistência dos anexos de exame ainda não está pronta. Falha de sincronização/409 impede sobrescrita, não garante recuperação de alterações ainda não sincronizadas. A exclusão ativa não é apagamento imediato de backups.

## Referências oficiais
- LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
- Cloudflare Workers AI (tratamento de conteúdo e limites): https://developers.cloudflare.com/workers-ai/platform/data-usage/
- Cloudflare SQLite Durable Objects (PITR de 30 dias): https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/
