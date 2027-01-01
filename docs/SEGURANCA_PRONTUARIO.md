# ClinFormulas v0.8.10 — verificação técnica de prontuário
Data: 01/01/2027

## Controles verificados no código e testes
- Autenticação PIN com derivação PBKDF2, limitação de tentativas, cookie Secure/HttpOnly/SameSite e revogação de sessão. Sessão persistente, 30 dias renováveis, preservada conforme preferência do profissional.
- Rotas clínicas autenticadas no Worker, origem conferida em gravações. Durable Object SQLite separado por identidade autenticada. Revisão otimista e transação para impedir sobrescrita concorrente. Respostas sem cache; service worker não armazena prontuário.
- Arquivamento reversível (campo opcional archivedAt); cadastros legados permanecem ativos. Preserva prontuário, visitas, mapas, rascunhos; exclui paciente de seleção ativa e alertas. Auditoria de archive/reactivate/delete sem nomes no log de revisões.
- Exclusão individual confirmada, sem limpeza geral na produção. Não garante apagamento em cópias de recuperação, PDFs exportados ou conversas científicas independentes.
- IA: filtro conservador de identificadores comuns no texto e de dados conhecidos do cadastro no cliente, revisão explícita da questão completa antes de envio. Serviço externo recebe apenas pergunta clínica revisada, não cadastro estruturado. Fotos reencodadas sem EXIF e confirmação de que só mostram embalagem. Entrada manual independente de IA. Modelos fixos, sem fallback pago.
- Autoteste usa estado sintético isolado da base clínica; valida escrita, leitura, arquivamento, reativação e exclusão.

## Limites e próximos controles
Não constitui certificação de segurança, aprovação clínica, jurídico-sanitária ou autorização para uso de dados reais. A triagem de identificadores não garante anonimização; texto e imagem podem identificar pacientes. O profissional deve remover dados identificáveis; políticas de privacidade, tratamento de dados sensíveis, base legal, operadores, transferências, retenção e resposta a incidentes precisam de validação. Conferir configuração real da Cloudflare, permissões, autenticação no iPhone, armazenamento/recuperação e testes do fluxo completo antes de liberar dados reais. A persistência dos anexos foi implementada e testada em SQLite local; ainda exige teste no ambiente de produção, revisão de proteção e validação no iPhone. Falha de sincronização/409 impede sobrescrita, não garante recuperação de alterações ainda não sincronizadas. A exclusão ativa não é apagamento imediato de backups.

## Referências oficiais
- LGPD: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm
- Cloudflare Workers AI (tratamento de conteúdo e limites): https://developers.cloudflare.com/workers-ai/platform/data-usage/
- Cloudflare SQLite Durable Objects (PITR de 30 dias): https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/

## Alterações adicionais v0.8.10 (01/01/2027)
- Anexos: PDF/JPEG/PNG/HEIC, validação de assinatura do arquivo, 5 MB por arquivo, 50 MB por perfil; blocos SQLite separados da ficha JSON. Métodos autenticados; arquivo baixado como anexo sem execução no domínio da aplicação. A exclusão do paciente remove os blocos da base ativa na mesma transação; arquivamento preserva a leitura. Nenhum encaminhamento para IA. A verificação de assinatura não é antivírus; arquivos devem ser abertos com cautela.
- Mapas: encerramento explícito, período de até 366 dias, sem bloquear demais serviços. Documento final exibe três períodos por dia, unidade em cada medida, ausências como "Sem registro", gráfico com lacunas, conduta e espaço de assinatura. Registros encerrados não podem ser modificados pelo servidor; novo mapa independente.
- A versão exibida na interface passa a corresponder ao Worker. Layout final e emissão no iPhone necessitam conferência visual, com dados fictícios.
- Limites do Durable Objects: https://developers.cloudflare.com/durable-objects/platform/limits/

## v0.8.11 — nova verificação
- Autoteste de produção utiliza o mesmo prontuário sintético isolado e registra um PNG de um pixel, verificando conteúdo byte a byte, preservação no arquivamento/reativação e remoção dos metadados e blocos na exclusão. O resultado dos anexos é independente do resultado do cadastro.
- Novo teste em navegador Chromium e WebKit, com 14 telas em seis larguras e geração do PDF de nove tipos de documento a partir da própria aplicação, sem dados reais. A simulação WebKit não substitui um iPhone físico. A homologação depende da execução e dos resultados, não apenas da existência do teste.

## v0.8.12 — correções reveladas pela homologação
- Chromium gerou os nove modelos no teste v0.8.11. WebKit identificou extravasamento em Configurações e sobreposição do mapa com assinatura. Ajuste de paginação somente após decodificar imagens, reserva de proporção do gráfico e redução de espaços vazios; teste repetido em ambos os motores.
- Respostas JSON de triagem sem tratamento não exigem campos de prescrição preenchidos. A validação de propostas terapêuticas permanece estrita; respostas incompletas, texto livre e truncamentos permanecem recusados. O autoteste dos anexos exibe o resultado na página de identidade profissional.

## v0.8.13 — refinamento após teste real da IA
- Em produção, a v0.8.12 retornou triagem com cinco referências, mas rotulou sinais a investigar como sinais relatados; a v0.8.13 corrige prompt e redação para tornar explícita a necessidade de confirmar sinais, sem reduzir o bloqueio de propostas inseguras.
- O teste anterior confirmou os nove PDFs nos dois motores, sem sobreposição com a assinatura; WebKit ainda detectou extravasamento de poucos pixels em Configurações. Ajustado o posicionamento do campo de foto nativo e mantido o teste de largura. A confirmação depende do novo resultado.
