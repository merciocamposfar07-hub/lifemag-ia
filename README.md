# ClinFormulas — Inteligência Clínica e Magistral

**Status:** v0.7.3 • GPT-OSS-120B configurado via Cloudflare Workers AI (raciocínio alto). Versão em validação; não constitui liberação para pacientes reais. As propostas continuam sendo rascunhos sob revisão farmacêutica obrigatória.

Este repositório contém o código-fonte do ClinFormulas (anteriormente FormClin e LifeMag IA), **isolado dos sistemas CSC**. O desenvolvimento segue o visual aprovado A (Clínico Premium), B (Conversa Inteligente) e C (Studio Magistral), usando o ícone oficial escuro.

## Estrutura
- `index.html`: entrada do aplicativo.
- `src/style.css`: layout responsivo.
- `src/store.js`: protótipo de dados locais e datas.
- `src/app.js`: cadastro, acompanhamento, editor, simulador, consultas e documentos.
- `assets/icone-oficial-escuro.png`: símbolo oficial.
- `docs/DECISOES.md`: requisitos e decisões aprovados.
- `docs/FLUXOGRAMA.md`: fluxograma funcional.
- `docs/MATRIZ_NAVEGACAO.md`: destinos sem redundância.
- `docs/ESTADO_E_TESTES.md`: funcionalidades, testes, falhas e pendências.
- `testes/testar_logica.js`: 17 testes de lógica, datas e armazenamento fictício.
- `testes/testar_clinica.js`: 12 testes do cadastro manual, da ficha clínica e do histórico.
- `testes/testar_ia.js`: 16 testes do serviço de IA com autenticação contextual e fontes.
- `database/schema-inicial.sql`: proposta de modelo PostgreSQL independente com isolamento por farmacêutico; NÃO implantado.
- `testes/testar_interface.js`: 39 verificações estáticas de interface, legibilidade e navegação.
- `.github/workflows/validacao.yml`: verificação automatizada de sintaxe e testes.
- `.github/workflows/publicar-pages.yml`: publicação automática do protótipo após alterações na branch `main`, com opção de execução manual.

## Ajustes de interface v0.1.3
- Home inspirada no visual clínico premium aprovado, com cartão de boas-vindas, identidade profissional, maior contraste e textos ampliados.
- Foto profissional opcional em **Configurações**; ao carregar, ela é redimensionada e fica apenas no armazenamento do navegador atual.
- Ícone oficial do app preservado; a nova formulação exibe o ícone oficial na Home.
- Barra inferior com **Início** + Acompanhar, Simulador, Ciência e Documentos; botão de Início também no cabeçalho e suporte ao histórico do navegador.
- Nome **LifeMag IA** e os demais fluxos A/B/C preservados.

## Navegação v0.1.5
- No iPhone, a Home utiliza diretamente o cabeçalho azul com foto/nome/CRF e elimina a barra clara redundante.
- Barra inferior com cinco destinos: **Início, Acompanhar, IA (central, destacado), Ciência e Documentos**.
- O botão central **IA** abre a tela Conversa Inteligente. Trata-se de navegação funcional, **não** de geração inteligente: não há backend, modelo de linguagem nem conexão segura com provedor de IA.
- Para ativar IA real, será necessário hospedar um backend autenticado, guardar credenciais somente no servidor, aplicar controles de segurança/LGPD, validação de evidências e revisão humana antes de gerar receitas.
- O Simulador permanece acessível dentro do Editor Studio Magistral e na navegação lateral de desktop.

## Módulo de atendimento clínico v0.2.0
- **Cadastro manual:** o aplicativo nasce sem pacientes pré-carregados, e não acessa o Portal CSC.
- Busca por nome ou telefone, prevenção conservadora de possíveis cadastros repetidos, e ação visível para **Iniciar avaliação clínica** depois de salvar um cadastro.
- **Ficha clínica individual em cada atendimento**: motivo/objetivo, sintomas, antecedentes, medicamentos, alergias, exames, riscos e plano de reavaliação. Os campos são preenchidos exclusivamente pelo farmacêutico.
- Avaliações anteriores são preservadas por atendimento; novas consultas começam com nova ficha vazia.
- Lista de atendimentos permite **reabrir avaliação** ou **abrir a formulação**; o editor mostra o resumo clínico sem inventar dados quando não forem registrados.
- Modelo de ficha clínica imprimível inclui os campos do atendimento, com marca explícita de **rascunho de teste**.
- Tipografia da ficha ajustada para leitura no iPhone, mantendo o layout Home aprovado v0.1.8.
- Modelo de banco isolado em `database/schema-inicial.sql`, **ainda não executado e sem backend/autenticação/armazenamento seguro**.
- Não cadastrar pacientes reais nesta versão. O `localStorage` não é prontuário protegido.


## Nova etapa v0.3.0 — Motor de consulta científica preparado (SEM implantação)
- Código de backend Cloudflare Worker em worker/index.js; requer Cloudflare Access, JWT RS256 válido, domínio da equipe, audiência e e-mails autorizados.
- Serviço Worker AI preparado para modelo Llama 3.3 70B fp8 fast, com resumos científicos recuperados do PubMed por meio da API Europe PMC.
- A interface Conversa Inteligente identifica o Worker autenticado no MESMO domínio. Quando ativo, envia somente a pergunta anônima e apresenta resposta + referências PubMed; o texto jamais passa automaticamente ao receituário.
- A Central Científica agora contém links separados para Farmacopeia Brasileira (8ª), Formulário Nacional (3ª), Fitoterápicos (3ª) e página oficial dos compêndios Anvisa de 2026. Essas monografias não foram indexadas nem lidas automaticamente.
- Workers static assets com builder scripts/build-worker.mjs e configuração wrangler.json. A URL GitHub Pages continua sem conexão IA.
- Teste novo testes/testar_ia.js para autenticação, ausência de evidência, dados pessoais e consulta.
- **Sem conta Cloudflare vinculada/configurada, NÃO há IA operante no endereço publicado.** Uso com pacientes reais segue vedado até autenticação, banco clínico protegido, controle LGPD e validação clínica. Ver docs/INTEGRACAO_IA_CLOUDFLARE.md.

## Status funcional
Cadastro e histórico **fictícios**, registro de conversa sem IA, editor e revisão de fórmulas, comparação de versões, cálculo do lembrete de três dias, documentos demonstrativos e links a fontes científicas. **Não** inclui IA clínica real, checagem automatizada de interações, monitoramento científico em tempo real, banco seguro, assinatura ou notificações push.

## Uso e segurança
**Não inserir dados reais de pacientes.** O protótipo usa `localStorage`, sem autenticação nem infraestrutura para dados clínicos. As receitas geradas são rascunhos, não documentos assinados.

Para executar localmente: `python -m http.server 8000` na pasta do repositório e abrir `http://localhost:8000`.

**Publicação web:** GitHub Pages foi habilitado pelo proprietário do repositório e a primeira publicação foi confirmada com sucesso na gravação fornecida. O repositório foi tornado público pelo proprietário para habilitar Pages gratuitamente. O fluxo de Pages passa a publicar automaticamente ao enviar alterações para `main`, com execução manual opcional. O fluxo envia somente `index.html`, arquivos do aplicativo em `src/` e o ícone oficial (sem publicar documentação e testes como parte do artefato do site). O código do repositório público continua visível a terceiros.

## Testes
17 testes de lógica, 39 verificações de interface, 12 testes clínicos e 16 verificações do Worker de IA estão versionados em GitHub Actions (total previsto: 84). A execução local de verificação passou; a publicação e a execução remota pelo GitHub Actions ainda precisam ser conferidas. A abertura da versão anterior no iPhone foi confirmada pelo proprietário, mas as mudanças visuais da v0.1.3 ainda exigem validação no aparelho.

O histórico do planejamento original permanece nos documentos anteriores desta conversa; esta versão do repositório é a base inicial versionada no GitHub.

## Autenticação simplificada na Cloudflare (03/11/2026)
- O proprietário ativou a política Zero Trust Free **LifeMag IA - Acesso Farmacêutico** para o Worker exclusivamente.
- Em 03/11, login One-time PIN funcionou mas servidor retornou 401 por falta dos três segredos exigidos na implementação anterior.
- Corrigido: Worker utiliza `ctx.access.getIdentity()` do runtime Cloudflare depois de autenticação. Nenhum campo `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD` ou `ALLOWED_EMAILS` é obrigatório.
- O modelo antigo de `assets` no Wrangler não repassava a identidade ao Worker; por isso a interface passa a ser empacotada pelo script `scripts/build-worker.mjs` e servida diretamente pelo Worker autenticado.
- Código no GitHub foi alterado; a publicação automática na Cloudflare e o funcionamento em navegador devem ser confirmados. **Não usar prontuários reais**.
- Consulte `docs/INTEGRACAO_IA_CLOUDFLARE.md`.

## Pesquisa científica anônima — 03/11/2026
- Na Conversa Inteligente, quando não há atendimento selecionado, o LifeMag IA agora oferece **pesquisa científica anônima**, sem exigir cadastro de paciente.
- A pesquisa utiliza a API autenticada no mesmo domínio, com referências PubMed por Europe PMC e revisão farmacêutica obrigatória.
- Mensagens dessa área são transitórias na memória da página e **não são gravadas** como pacientes, consultas ou prontuários.
- Após registrar pacientes reais de maneira segura em fase futura, o módulo poderá ser conectado ao fluxo clínico formal. Não usar dados reais até implantar controles LGPD e banco seguro.
- Validação das três suítes pré-existentes adaptadas: 17 testes de lógica, 42 de interface e 12 clínicos (71 no total), além de 16 testes dedicados do Worker versionados no CI.
- Revisão do cache `v0.3.2` para que a interface atualizada apareça no Worker quando o build automático da Cloudflare concluir.

## Revisão da Conversa Inteligente e fontes científicas — v0.3.3 (03/11/2026)
- **Interface somente IA:** removidos o espaço vazio causado pelo min-height do chat e o alinhamento inferior do campo de pergunta. A entrada foi movida para perto do cabeçalho, com tipografia maior, indicador de conexão e mensagens logo abaixo. Também foi compactado o chat de atendimentos. Home v0.1.8 inalterada.
- **Europe PMC/PubMed real:** corrigido parâmetro inválido `sort=RELEVANCE` (padrão da API já é relevância), `resultType=core` para resumos, filtro `SRC:MED`, consultas mais amplas quando necessário e identificação adequada de HTTP/ausência de resumos. A IA não inventa resposta quando a pesquisa externa falha.
- **RAG híbrido preparado:** mecanismo ativo de pesquisa online PubMed/Europe PMC e módulo opcional Cloudflare D1 FTS5 para compêndios oficiais versionados e revisados. Schema `database/base-cientifica-d1.sql`, consulta `worker/science-index.js` e detalhes `docs/FONTES_CIENTIFICAS_RAG.md`.
- **Situação explícita:** a base D1 de monografias ainda NÃO está implantada, preenchida ou revisada. As referências da Anvisa existentes na Central Científica continuam apenas links até ingestão e verificação de suas monografias. Consensus não integrado.
- **Validação:** 17 testes de lógica + 45 de interface + 12 de fluxos clínicos (74 verificações locais); 19 testes do Worker e 6 da futura base indexada também versionados nos workflows. Execução remota e resposta científica de ponta a ponta devem ser verificadas após a publicação Cloudflare.
- **Pacientes reais:** continuam proibidos até banco clínico seguro, LGPD e validação técnica das propostas magistrais.

## v0.4.0 — proposta de formulação e ampliação de fontes
- Servidor usa Cloudflare Workers AI com resposta JSON estruturada para **composição, doses e formas químicas, MOTOR/COADJUVANTE/OPCIONAL, via, posologia, horários, refeições, duração, revisão e monitoramento**. A IA apresenta primeiro o quadro com campos de formulação quando os dados/evidências permitem.
- A validação automática verifica referências e presença da dose no conteúdo recuperado, mas NÃO substitui verificação clínica, farmacotécnica ou aprovação profissional.
- Em caso de informações insuficientes, não libera uma posologia personalizada.
- Consensus API preparado como opção explícita. O recurso fica indisponível até haver chave própria em Cloudflare Secrets; não consome chamadas automaticamente.
- A indexação oficial D1 permanece **não implantada e não preenchida**. Os sites Anvisa, Conitec, OMS, atividade física e nutrição continuam catálogo até ingestão de textos revisados.
- Documentação e procedimento: `docs/ATIVACAO_FONTES_E_FORMULACOES.md`.
- A quantidade manipulada e o preenchimento automático do editor a partir do rascunho ainda exigem etapa complementar.

### Verificação de implantação — 04/11/2026
- Implementação versionada no GitHub: primeiro resultado do assistente em JSON estruturado, incluindo quantidade para manipular. O Worker rejeita saídas livres sem estrutura (HTTP 502) para evitar apresentar prosa imprecisa como receituário.
- Regra de conferência de dose: concentração/unidade citada E substância presente no estudo indicado. É conferência textual conservadora, NÃO prova de dose ideal, eficácia individual, segurança nem ausência de interações.
- No catálogo: Farmacopeia Brasileira 8ª edição, Formulário Nacional 3ª edição, Fitoterápicos 3ª edição e diretrizes. A existência de links no app NÃO representa leitura das monografias.
- O armazenamento das monografias em D1 ainda não está provisionado; o script de importação exige cópia oficial, integridade, licenciamento e revisão identificada. É necessário vincular \`SCIENCE_DB\` no Worker após criar banco próprio.
- A chave \`CONSENSUS_API_KEY\` precisa estar nos Secrets do Cloudflare Worker para ligar a API oficial. O conector Consensus do ChatGPT não é credencial exportável para este aplicativo.
- Bloqueio técnico não resolvido: sem acesso delegado à conta Cloudflare, não foi possível confirmar que o último build foi publicado ou ativar D1/API Secret pelo ChatGPT. O login Zero Trust permanece configurado; Portal CSC não foi alterado.
- Dados clínicos reais continuam proibidos no protótipo que usa localStorage e não dispõe de backend seguro.

## v0.4.1 — verificação científica sem paciente real
- `GET /api/source-status` executa pesquisa real em Europe PMC, verifica bindings, quantidade de documentos e trechos aprovados do D1 e sinaliza Consensus como `key_configured`, sem alegar que a chave foi testada.
- A Central Científica dispara automaticamente a verificação de fontes ao abrir pela primeira vez na sessão e oferece botão para atualizar; **não consome inferência nem chamadas Consensus nessa verificação**.
- `POST /api/selftest` usa apenas informações clínicas fictícias para buscar PubMed e chamar o modelo JSON da Cloudflare. É uma ação explícita e consome apenas franquia Workers AI; nenhum paciente é enviado.
- Na Conversa Inteligente de um atendimento demonstrativo, proposta estruturada com doses apontadas nos trechos pode ser importada mediante clique para o Studio Magistral. A impressão da receita é bloqueada até confirmação de revisão farmacêutica, e alterações posteriores reabrem essa exigência. Não é assinatura digital.
- Novos fluxos de GitHub Actions: `ativar-ciencia-d1.yml` cria/vincula D1 científico **isolado de CSC** depois de autorizados Secrets Cloudflare; `importar-documento-cientifico.yml` importa exclusivamente manifestos validados e aprovados; nenhuma publicação é aprovada automaticamente.
- Corrigido gerador SQL: D1 não aceita `BEGIN TRANSACTION`/`COMMIT` explícitos. Testes de regressão incluídos.
- Sem acesso administrativo autorizado à Cloudflare nesta conversa, **não foi possível executar o provisionamento remoto nem comprovar teste real de IA**. O modelo do Worker está pronto para o teste de ponta a ponta, mas sua execução real ainda precisa ser comprovada.
- A base científica ainda não contém monografias indexadas nem revisão das fontes oficiais. Consensus exige chave API própria, guardada em Secret, e não é ativado pelo plugin Consensus do ChatGPT.
- Cadastro clínico permanece demonstrativo em `localStorage`: não utilizar pacientes reais até autenticação do backend, persistência segura, LGPD e validação farmacêutica.

## v0.4.2 — biblioteca SQLite sem provisionamento manual de D1
- O Worker LifeMag IA agora exporta `LifeMagScientificStore` (Durable Object com SQLite + índice FTS5), com binding `SCIENCE_LIBRARY` declarado em `wrangler.json`. A Cloudflare provisiona a classe no deploy normal do repositório, sem chave de API D1 e sem modificar o Portal CSC.
- Ao abrir a Central Científica, o aplicativo consulta **PubMed/Europe PMC pela internet de verdade** e verifica o estado da biblioteca persistente. O diagnóstico expõe a versão real do servidor.
- A IA pesquisa o PubMed online e os **trechos efetivamente aprovados e encontrados** no SQLite; a ausência de monografias não é ocultada. O D1 anterior permanece como mecanismo opcional e separado, sem necessidade de ativá-lo para a nova biblioteca.
- O profissional pode importar manifestos JSON revisados pelo app, com **Cloudflare Access, checagem de origem, identificação de edição, licença, data e hashes SHA-256 reais de todos os trechos**. O conteúdo somente se torna pesquisável após aprovação e inserção transacional.
- O GitHub Actions passou a executar uma **chamada externa real ao PubMed via Europe PMC** em cada push e testar FTS5 em SQLite real, além dos testes locais de interface, lógica e fluxos clínicos.
- **Limitações:** as monografias completas da Farmacopeia, Formulários, PCDT e diretrizes ainda não foram importadas. O Consensus depende de chave de API própria em Cloudflare Secrets. A versão de produção precisa ser confirmada por diagnóstico autenticado.
- **Dados reais de pacientes:** o app ainda não dispõe de banco clínico seguro, auditoria e integração LGPD completos; não inserir dados pessoais reais.
- Leia `docs/SQLITE_CIENTIFICO_AUTOMATICO.md` para arquitetura, fonte e processo de atualização.

## v0.4.3 — conversa, rascunhos anônimos, cadastros e exames opcionais
- **Layout corrigido:** textarea da Conversa Inteligente em grade horizontal responsiva e botão de envio separado. O checkbox Consensus ocupa linha própria, não comprime o campo no Safari do iPhone.
- **Cadastro demonstrativo:** edição explícita, exclusão confirmada com remoção dos atendimentos locais relacionados; rascunhos independentes preservados.
- **Formulações sem cadastro:** uma proposta estruturada da IA pode ser salva como rascunho com código não identificável (Caso 01), sem dados pessoais ou transcrição da conversa. Pode ser reaberta para continuar uma análise farmacêutica e vinculada mais tarde a um paciente **fictício** já cadastrado. Ao vincular, entra no Studio Magistral com revisão obrigatória e preservação das referências.
- **Exames opcionais:** a interface oferece escolha de arquivo e câmera do iPhone, porém **somente pré-seleção temporária de metadados**. Nenhum exame clínico é armazenado, enviado ou permanentemente vinculado enquanto não existir backend protegido. A ausência de exame não bloqueia consulta.
- A tela Home e o Portal CSC não sofreram alterações. A versão final precisa ser confirmada no Worker protegido após o build automático.
- Revisão de fluxo e armazenamento: `docs/FLUXO_CADASTROS_RASCUNHOS_EXAMES.md`.

## v0.4.4 — integração verificável das fontes oficiais
- Criado `worker/official-overviews.js` com 13 sínteses originais de conteúdo verificado em páginas oficiais da Anvisa, Conitec, OMS e Ministério da Saúde. Bibliografia com edições e URLs explícitas.
- O Durable Object SQLite semeia esse conteúdo automaticamente e o torna pesquisável por FTS5, sem precisar de importação manual para as **sínteses institucionais**.
- **Dois níveis distintos:** sinopses institucionais (`official_overview_available`) servem ao contexto; monografias/PCDT completos (`content_retrievable`) só após revisão e importação. Sinopse nunca serve para validação automática de dose.
- `GET /api/science/search?q=tema` e campo **Pesquisar conteúdo científico** na Central Científica permitem verificar diretamente o que foi recuperado, separando resultados por nível de evidência, sem gastar inferência.
- PubMed online continua operacional em código. Consensus ainda depende da chave API pessoal; não declarar conexão ativa sem autenticação.
- A Biblioteca Digital Anvisa bloqueou consulta automatizada de alguns PDFs (HTTP 403); a integração integral dos documentos depende de acesso permitido e ingestão validada.
- Consulte `docs/SQLITE_CIENTIFICO_AUTOMATICO.md`. Publicação no Worker protegido deve ser conferida após o deploy GitHub.

## v0.4.5 — iniciar importação das três obras da Anvisa
- **Dez documentos oficiais identificados:** os oito volumes da Farmacopeia Brasileira (8ª edição), o Formulário Nacional (3ª edição) e o Formulário de Fitoterápicos (3ª edição).
- Quatro PDFs públicos foram localizados em cópias catalogadas por Fitoterapia Brasil e estão no catálogo com URLs fixas: FB8 Volume I, FB8 Volume II Plantas, FN3 e FFFB3. O acesso automático ao PDF pode falhar; isso é notificado sem simular sucesso.
- O Worker oferece **Obter cópia pública**, **Preparar os 4 PDFs públicos disponíveis** (uma única ação) e **Selecionar PDF oficial** para todos os dez documentos. Os dados são processados no servidor protegido, nunca enviados ao repositório público.
- Usa `env.AI.toMarkdown` da Cloudflare para converter PDF em texto. Cada arquivo tem assinatura, tamanho, SHA-256 e identificador verificados; fragmentos são gravados no **Durable Object SQLite FTS5 privado** com status `pending_review`.
- O texto dos PDFs preparados fica pesquisável com aviso `PDF extraído — ainda não revisado`. **A IA não pode utilizá-lo para validar doses ou receitas até revisão farmacêutica**, para evitar erros silenciosos em tabelas, números e unidades.
- Limite inicial de segurança de 46 MiB por PDF em Workers Free; volumes maiores requerem separação em partes ou infraestrutura de maior capacidade.
- **Ainda não equivale à importação integral concluída:** até que a Cloudflare confirme a conversão, o estado continua sendo apenas código implantável. A aprovação das monografias revisadas é uma etapa distinta.
- Testes: `testes/testar_importacao_anvisa.js` e extensão de `testes/testar_sqlite_real.mjs`; documentação com URLs completas `docs/IMPORTACAO_ANVISA_2026.md`.

## Importação de PDFs grandes da Anvisa — v0.4.6
A Central Científica admite arquivos divididos em partes, com `manifesto-anvisa.json`. Para gerar as partes localmente use `scripts/dividir_compendio_anvisa.py` (requer `pypdf`) e selecione o manifesto e todos os PDFs no aplicativo. O endpoint `/api/science/anvisa-coverage` mostra cobertura de páginas; a integridade por SHA-256 é conferida antes da conversão e os conteúdos ficam em `pending_review`. Instruções completas em `docs/IMPORTACAO_ANVISA_2026.md`. **Não confundir cobertura de páginas declarada com conteúdo revisado, validado ou integralmente importado na produção.**

## Consulta automática e sincronização científica (v0.4.8, 04/11/2026)
- Na conversa e na busca da Central Científica, o Worker consulta automaticamente **PubMed/Europe PMC**, **SQLite científico** e as **três páginas oficiais da Anvisa**. O usuário não seleciona PDFs para pesquisar.
- Trechos das páginas HTML oficiais entram como `official_web_context` (referências `W#`), **sem acesso à monografia do PDF**. Esses trechos **não validam doses**.
- As ferramentas técnicas para upload de PDFs foram recolhidas num painel opcional, sem remover a possibilidade de importação supervisionada.
- `worker/anvisa-auto-sync.js` e `wrangler.json` agora preparam uma rotina **Cloudflare Cron diária**: uma tentativa por execução entre PDF do volume I da FB8, Formulário Nacional 3ª ed. e Formulário de Fitoterápicos 3ª ed., sempre de links públicos fixos, sem guardar PDF em GitHub. O Worker verifica o limite de 46 MiB, faz conversão e grava em SQLite com `pending_review`.
- Tentativas e erros ficam em `auto_compendium_sync`, recuperados pelo `GET /api/source-status` em `officialIndex.autoSync`. Sem registro, a tela declara **nenhuma tentativa registrada**, não diz que sincronizou.
- Ainda faltam: confirmar a publicação do Worker protegido com Cron e binding AI, verificar as extrações com PDFs reais, cobrir arquivos sem cópia pública compatível (incluindo plantas acima do limite) e revisar monografias.
- A conclusão do GitHub Pages **não equivale à implantação do Cloudflare Worker**. O Cron não funcionará até a configuração Cloudflare correspondente estar publicada.


## v0.5.2 — plantas medicinais e importação com alarme Durable Object

- O PDF de **Plantas Medicinais** da Farmacopeia 8ª edição, conhecido com aproximadamente 55 MB, voltou à lista de importação automática e tem **prioridade**. Só esse identificador usa teto de tentativa de **62 MiB**; os demais continuam com 46 MiB.
- A leitura de PDFs acontece num **coordenador Durable Object** com alarme persistente, reduzindo a exposição ao limite de CPU de 10 ms do Worker Free. O armazenamento das monografias continua no SQLite científico protegido e aguarda revisão profissional.
- O Cron do Worker apenas solicita ao coordenador a próxima operação. O botão **Atualizar compêndios agora** na Central Científica chama, sem upload de arquivos, `POST /api/science/sync-anvisa`, protegido pelo login Cloudflare Access e por verificação de mesma origem.
- O banco registra `scheduler.status`, `scheduler.lastRunAt`, `scheduler.detail` e `autoSync`. Ausência de registro indica **execução não comprovada**, não base concluída.
- **Validação registrada em vídeo pelo proprietário em 05/11/2026 03:07 UTC, versão 0.4.9:** PubMed retornou 5 estudos; índice SQLite conectado; 0 documentos aprovados, 0 pendentes, `autoSync=[]`; páginas oficiais online 0 de 3, Workers AI vinculado mas não testado. Esta é a **linha de base anterior à mudança 0.5.2**.
- A etapa de captura integral ainda exige aferir resultados reais do alarme. PDF com falha de memória, tempo ou conversão permanece como erro explícito, sem prescrição. A preparação segmentada externa existe como alternativa, mas não é ativada automaticamente pelo Worker.

## v0.6.1 — fluxo clínico priorizado

- Acesso profissional protegido via Cloudflare Access no Worker de produção.
- O banco `CLINICAL_RECORDS` é um Durable Object SQLite **separado** da biblioteca de compêndios. Seu nome é derivado de SHA-256 do e-mail validado na sessão Access; um profissional não obtém os dados de outro pela API.
- Na origem protegida, o navegador **não carrega nem grava fichas em localStorage**. `GET /api/clinical/state` lê a ficha e `PUT /api/clinical/state` salva atualizações com verificação de mesma origem e versão de concorrência; falhas bloqueiam o uso da ficha até reconexão. O GitHub Pages continua demonstrativo.
- A conversa pesquisa PubMed. Com chave `CONSENSUS_API_KEY` válida, a API Consensus pode complementar automaticamente perguntas com poucos artigos, limitada a **20 chamadas reservadas/mês por padrão** no SQLite científico, podendo ser alterada pelo Secret `CONSENSUS_AUTO_MONTHLY_BUDGET`. Envia **termos bibliográficos reduzidos**, nunca a ficha inteira ao Consensus.
- O modelo retorna estrutura revisável, com medicamentos/substâncias, dose, referências, segurança e classificação MOTOR/COADJUVANTE/OPCIONAL. Doses não sustentadas por trechos identificáveis são sinalizadas como não confirmadas; `canIssuePrescription=false` no retorno da IA.
- Testes: `testar_prontuario_seguro.mjs` usa SQLite real; `testar_ia.js` cobre login, origem e isolamento de contas; `testar_sqlite_real.mjs` confere limite de pesquisas.

### Bloqueios restantes antes da operação clínica real

1. **Teste autenticado de produção:** salvar e reabrir um paciente inteiramente fictício, conferir persistência e exclusão em outro navegador/dispositivo, e verificar se nenhum dado está em armazenamento do navegador.
2. **Privacidade/LGPD:** revisar política de acesso, prazo de guarda, incidentes, backup/recuperação, direitos do titular, e tratamento de dados sensíveis por serviços terceiros. O mecanismo de banco é uma etapa técnica, **não comprova conformidade integral**.
3. **Validação farmacêutica:** testar as propostas de dose/forma/posologia/interações em casos fictícios representativos, comparar com fontes íntegras e garantir que a revisão humana precede a emissão.
4. **Consensus real:** verificar o Secret/conta, autenticação, cota e resposta da API com consulta sem dados identificáveis.
5. **Edição documental e produção:** finalizar assinaturas/identificação, impressão e acompanhamento segundo o fluxo aprovado.

O recurso de importação Anvisa permanece técnico, fora do fluxo obrigatório da consulta. Nenhuma receita é emitida automaticamente.

### v0.6.2 — verificação não invasiva do banco clínico

O Worker oferece `POST /api/clinical/selftest` com Cloudflare Access e validação de origem. A rota grava e lê **apenas um registro sintético vazio**, num Durable Object cujo identificador difere do prontuário do farmacêutico. O app protegido testa automaticamente essa gravação juntamente com a leitura de `GET /api/clinical/state`, antes de liberar o cadastro. O autoteste não verifica o atendimento clínico nem aprova a conformidade LGPD; permite distinguir backend indisponível de banco gravável. Nenhuma informação de pacientes é usada nesse autoteste.

## v0.6.8 — substituição do motor generativo por GPT-OSS-120B

- Modelo único: `@cf/openai/gpt-oss-120b` (Cloudflare Workers AI); não há fallback para o modelo anterior nem API externa da OpenAI. Nenhum plano pago ou faturamento foi ativado. O serviço gratuito compartilha a franquia da conta; se exceder a cota, não gera proposta.
- Usa o formato Responses API do binding existente, raciocínio alto, limite de 6.000 tokens de saída e uma única chamada por consulta. A resposta final deve ser JSON completo e satisfazer o schema local; conteúdo de raciocínio, recusas, saídas truncadas e respostas inválidas são descartados.
- Mantidos PubMed/Europe PMC, evidências, filtros clínicos, revisão farmacêutica e bloqueio de receituário autônomo. Sem mudanças no banco, cadastros, demais aplicativos ou infraestrutura de cobrança.
- Central Científica inclui o identificador do modelo configurado e o do autoteste com caso fictício. Diagnóstico por GET não aciona inferência.
- Testes automatizados usam respostas simuladas no novo formato; não provam capacidade clínica nem execução na Cloudflare. Publicação autenticada, teste real com caso fictício, conferência da franquia gratuita e validação clínica continuam obrigatórios.
- Documentação da Cloudflare: https://developers.cloudflare.com/workers-ai/models/gpt-oss-120b/ e https://developers.cloudflare.com/workers-ai/platform/pricing/.

## v0.6.9 — nova identidade FormClin

- FormClin une **formulação** e **clínica**: inteligência farmacêutica aplicada à avaliação clínica, pesquisa científica, formulações magistrais e acompanhamento.
- Nome público atualizado no aplicativo, manifesto PWA, documentos e assistente; preservado o ícone oficial do gral e pistilo.
- O endereço de produção, nome técnico do Worker, repositório, chaves locais, bindings, classes Durable Object e identificadores persistentes continuam iguais para não romper acesso nem perder dados.
- A configuração GPT-OSS-120B permanece inalterada. A publicação em produção e a validação real continuam etapas separadas dos testes automatizados.

### Publicação e conferência da identidade

O nome público é **FormClin**. O Worker `lifemag-ia-clinico`, o repositório `lifemag-ia` e o endereço protegido existente permanecem como identificadores técnicos. A alteração desses identificadores requer verificar as rotas, o Cloudflare Access e a continuidade dos dados antes da migração.

A integração direta Cloudflare Workers Builds deve ter acesso ao repositório `lifemag-ia` e observar a branch `main`. Após uma atualização da branch, conferir o build e a implantação em **Deployments** no painel do Worker. A publicação do GitHub Pages não comprova a implantação do backend. Após confirmação da versão ativa, realizar o autoteste autenticado da IA com dados fictícios na Central Científica. Não considerar a publicação nem os testes simulados como homologação clínica.

Documentação: https://developers.cloudflare.com/workers/ci-cd/builds/.

## v0.7.2 — ativação do PIN diretamente no FormClin

- Acesso exclusivamente por PIN, sem e-mail, inclusive na configuração inicial. Substitui o procedimento manual inicialmente proposto na v0.7.1.
- O proprietário recebe um convite privado de uso único com 256 bits aleatórios, compromisso SHA-256 e validade de 72 horas. Apenas o hash e expiração são configurados no repositório; o convite integral fica fora do GitHub. O fragmento do link é removido do histórico visível pelo script de ativação e não é enviado como caminho ou query HTTP. Não publicar nem compartilhar o convite.
- A página `/ativar` solicita apenas a criação e confirmação do PIN (6–12 dígitos, preferir 8 ou mais). O convite é verificado no servidor e a criação da conta é atômica; não é possível reutilizá-lo, substituir PIN existente nem abrir APIs sem sessão. Preserva a chave de prontuário baseada na identidade interna previamente informada. Sem convite válido ou credencial cadastrada, o sistema permanece bloqueado.
- Após confirmar a versão 0.7.2 ativa no Cloudflare, desativar apenas Cloudflare Access do endereço de produção workers.dev deste Worker em Domains (sem desabilitar o endereço nem a proteção de previews). Abrir convite privado, criar PIN no próprio aplicativo, confirmar sessão ao fechar/reabrir, verificar prontuário fictício, logout e resposta 401 das APIs sem sessão.
- Sessão de 30 dias renovada com uso regular; cookie Secure/HttpOnly/SameSite=Lax, revogação ao sair, tokens armazenados como hash e limitação de tentativas. Reutiliza autenticação em instância SQLite segregada; não altera bindings, nome/URL do Worker ou IA.
- Recuperação administrativa continua possível via Secret temporário `FORMCLIN_PIN_CONFIG` no formato `{"owner":"IDENTIFICADOR_INTERNO_ANTERIOR","pin":"NOVO_PIN","revision":2}`, com revisão crescente. Não é necessário criar este Secret para a ativação normal por convite.
- Testes locais: 18 conjuntos aprovados (incluindo nove verificações de PIN e quatro novas de convite com SQLite/Web Crypto reais). Validação real do Worker, da IA e validação clínica permanecem por confirmar. Nenhum serviço pago contratado.
- Referências: https://developers.cloudflare.com/workers/configuration/cloudflare-access/ e https://developers.cloudflare.com/workers/runtime-apis/web-crypto/.

## v0.7.3 — identidade oficial ClinFormulas

- Nome público escolhido pelo proprietário em 28/12/2026: **ClinFormulas — Inteligência Clínica e Magistral**, com atualização de título, manifesto PWA, cabeçalho, assistente científico, login/ativação por PIN e documentos.
- Mantidos ícone oficial do almofariz e pistilo, propósito funcional, identidade clínica e layout; adaptação de largura da marca para telas menores. Não se aplica novo desenho do logotipo.
- **Nenhuma alteração** no Worker `lifemag-ia-clinico`, URL pública, repositório, configurações Cloudflare, bindings, chaves de prontuário, modelos de IA, convite de ativação, nome do objeto de autenticação ou cookie de sessão. Preservar a migração de acesso já planejada; o mesmo convite continua válido até o seu prazo ou até ser usado.
- Testes locais: 18 conjuntos aprovados, incluindo identidade visual, lógica, autenticação e convite. GitHub Pages e implantação Cloudflare são verificações separadas. O teste real da IA e homologação clínica permanecem pendentes.
- O nome foi pesquisado por radical na base do INPI (28/12/2026, dados atualizados até 22/12/2026); nenhum resultado para ClinFormulas, ClinFormula e Clin Formula. Isso não equivale a registro formal ou garantia de exclusividade.


## v0.7.4 — Instalador oficial ClinFormulas

- Instalação permanente disponível em `/instalar`, também na tela de PIN e na área de identidade profissional. Perfil Web Clip iOS em `/instalar-ios` e `/ClinFormulas.mobileconfig`, com nome ClinFormulas, ícone oficial original (180 px) incorporado e endereço existente de produção. Perfil removível, sem assinatura digital, contendo somente Web Clip; a instalação exige confirmação nos Ajustes do aparelho. Alternativa sem perfil: Safari → Compartilhar → Adicionar à Tela de Início.
- Manifesto PWA com ícones locais oficiais 180/192/512 px e abertura standalone. Android Chrome usa solicitação de instalação quando disponível ou a opção nativa do menu. Service worker de rede, sem armazenamento/cache de registros clínicos. Nenhum novo serviço pago.
- Somente recursos estáticos de instalação são públicos. APIs clínicas, código clínico e prontuários continuam protegidos por PIN. Não altera convite, sessões, URL, nome técnico do Worker, bancos, bindings, IA nem configuração do Cloudflare Access. O instalador depende da publicação desta versão e do acesso público à rota no Cloudflare.
- 18 conjuntos de testes locais aprovados, incluindo quatro verificações novas de instalação e isolamento clínico. Perfil também analisado com parser plist; execução em iPhone/Android e teste real da IA em produção ainda requerem confirmação.
- Referências: https://support.apple.com/guide/deployment/web-clip-payload-settings-depbc7c7808/web ; https://support.apple.com/102400 ; https://support.google.com/chrome/answer/9658361 ; https://web.dev/articles/customize-install .

## v0.7.5 — acabamento do ícone oficial

- Variante de instalação fiel à arte oficial: removidos os cantos brancos e a linha branca externa, mantidas a composição, cores e identidade do gral e pistilo. A fonte original `assets/icone-oficial-escuro.png` permanece inalterada.
- Atualizados os PNGs 180/192/512, o perfil Web Clip iOS (mesmos identificadores) e a apresentação visual no aplicativo. O Android recebe também uma variante maskable 512×512, com área de segurança e fundo expandido para os recortes do launcher. O manifesto mantém a identidade e o endereço do PWA.
- Não altera autenticação, PIN, sessões, armazenamento, endereço, IA, cobrança ou políticas Cloudflare. Reinstalação do ícone pode ser necessária se o iOS já tiver instalado a arte anterior. Testes locais: 18 conjuntos aprovados.
- Guia Apple: https://developer.apple.com/design/human-interface-guidelines/app-icons/ .

## v0.7.6 — instalação iOS e atalho nativo

- A gravação do iPhone confirmou que o perfil Web Clip foi baixado. A instalação do perfil precisa ser confirmada em Ajustes → Perfil Baixado → Instalar em até oito minutos; o iOS não instala automaticamente. Mantido sem alteração o arquivo `ClinFormulas.mobileconfig` com os bytes corretos do ícone v0.7.5 e a URL oficial.
- Para evitar o ícone genérico do atalho nativo do Safari, aplicado o padrão FarmaStock: PNG 180×180 versionado, metadados apple-touch-icon e apple-touch-icon-precomposed, manifesto versionado e favicon PNG. O asset público versionado tem cache específico, sem cache de conteúdo clínico. Mantidos o ID e a URL inicial do PWA e o perfil anterior. A tela informativa pública de PIN inicial agora entrega status 200 quando há convite válido, sem disponibilizar informações ou código clínico; APIs continuam 401.
- 18 conjuntos de testes locais aprovados, incluindo igualdade byte a byte da imagem nova, imagem anterior e perfil. Instalação efetiva no iPhone deve ser confirmada no aparelho.
- Referências: https://support.apple.com/pt-br/102400 e https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html .

## v0.7.7 — entrada direta e instalação nativa solicitada pelo proprietário

- Removida a tela de instalação separada e descontinuada a distribuição do perfil Web Clip. Os endereços anteriores `/instalar`, `/install.html`, `/instalar-ios` e `/ClinFormulas.mobileconfig` respondem com redirecionamento à raiz do aplicativo; não baixam arquivos. O proprietário prefere exclusivamente Safari → Compartilhar → Adicionar à Tela de Início (no Android, instalação nativa pelo Chrome).
- Raiz com identidade ClinFormulas, manifesto PWA, PNG oficial 180×180 e vínculo precomposed, PNGs Android 192/512 e maskable, sem tela ou prompt de instalação próprio. O acesso inicial permanece bloqueado até provisionamento por convite privado e PIN. Apenas a página informativa recebe status 200/HEAD para descoberta do atalho; dados e código clínico permanecem inacessíveis sem sessão. Configuração inválida ou banco indisponível continuam falhando fechados.
- Não altera ícone, URL de produção, modelos, dados, convites, sessão, cobrança ou políticas Cloudflare. 18 conjuntos de testes locais aprovados. A seleção do ícone no menu nativo do Safari requer conferência no iPhone.


## ClinFormulas v0.7.8 — acesso e recuperação pelo PIN

- A página inicial apresenta criação e confirmação do PIN antes da primeira ativação. O convite privado de uso único autoriza a vinculação ao titular existente, sem solicitar e-mail na interface.
- Após o cadastro, sessão segura persistente de 30 dias, renovada durante o uso; PIN é exigido novamente apenas sem sessão válida.
- Esqueci meu PIN: recuperação com chave aleatória de 160 bits, armazenada apenas como hash, e criação/confirmação de novo PIN. A chave é rotacionada e as sessões anteriores são revogadas.
- Reemissão da chave nas configurações após confirmar o PIN atual. Nenhuma alteração no banco clínico, no modelo de IA, nos ícones ou na instalação nativa pelo Safari.
- Testes automatizados incluem ativação concorrente, confirmação, recuperação concorrente, revogação, proteção das APIs e preservação dos prontuários em SQLite real.


## ClinFormulas v0.7.9 — cadastro direto com PIN e ícone nativo

- Cadastro direto, sem convite, código de ativação ou e-mail. Cada cadastro gera um identificador aleatório e prontuário isolado, sem atribuir a conta profissional legada a visitantes. PIN e confirmação; sessão renovável de 30 dias e identificador de perfil em cookie HttpOnly seguro. Recuperação por chave aleatória, válida inclusive em outro aparelho; revoga sessões anteriores e gira a chave.
- O prontuário legado permanece intacto e não é automaticamente associado a novos perfis. Operações que alteram a biblioteca científica compartilhada são reservadas à autorização administrativa legada; pesquisa e uso clínico permanecem disponíveis por perfil. Limite de cadastro de quatro por origem e 24 por dia no total.
- Recursos públicos de ícone oficial preservados; aliases convencionais Apple (180/152/120), favicon ICO, manifesto atualizado e caminhos absolutos; instalação por Safari nativo, não pelo visualizador embutido. Nenhuma alteração à imagem original.
- 18 suites automatizadas aprovadas, incluindo isolamento entre perfis, recuperação, sessão, limites e rotas públicas de ícones. Validação do atalho em iPhone físico depende do Safari no aparelho.


## ClinFormulas v0.7.10 — correção de envio do PIN no Safari

- Páginas HTML usam Referrer-Policy: same-origin; a política anterior no-referrer podia converter Origin em null em formulários POST. O servidor valida origem exata e, se ausente/nula, aceita apenas Sec-Fetch-Site: same-origin ou Referer da mesma origem. Origem externa, metadados cross-site/same-site e ausência de prova permanecem recusados. Mesma validação nas operações autenticadas; mensagens de erro no formulário passam a ser legíveis.
- Regressões testadas com Origin null e metadados de origem própria, Referer válido, origem arbitrária, cross-site, cadastro, login, redefinição do PIN, logout, sessão persistente, isolamento dos prontuários. Sem alterações nos ícones, armazenamento ou chave de recuperação.
