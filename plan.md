# Plano de implementação — Prêmio Fanem

## Objetivo

Construir uma primeira versão estática, navegável e responsiva do site de votação interna do Prêmio Fanem, reproduzindo o template fornecido no GitHub. A versão inicial usa dados locais de demonstração e prepara o código para a futura integração com Supabase e Vercel.

## Escopo da primeira versão

- Home com identidade visual do template e CTA “VOTE AGORA”.
- Modal de identificação por departamento e nome.
- Dados de teste com colaboradores de exemplo e fotos públicas de demonstração.
- Fluxo sequencial de cinco categorias.
- Seleção de nomeados por departamento, em ordem alfabética, com foto.
- Bloqueio visual e lógico do próprio nome do colaborador.
- Obrigatoriedade de selecionar exatamente um nomeado em cada categoria.
- Modal de confirmação por categoria.
- Tela de revisão final.
- Tela de confirmação e encerramento.
- Modo administrativo de demonstração isolado do fluxo de votação, com participação e resultados agregados fictícios; não representa autenticação ou persistência de produção.
- Layout responsivo para desktop, tablet e celular.

## Arquitetura

A implementação será uma SPA estática em HTML, CSS e JavaScript modular, sem backend nesta etapa. O estado da votação fica em memória durante a sessão para permitir testes sem criar qualquer vínculo persistente entre identidade e escolhas. Os dados futuros deverão ser substituídos por uma camada de serviços Supabase sem expor a relação entre votante e voto.

Estrutura principal:

- `index.html`: shell da aplicação, metadados e ponto de montagem.
- `src/main.js`: estado da navegação, dados de demonstração, componentes de tela e regras do fluxo.
- `src/styles.css`: tokens visuais, componentes, efeitos, responsividade e tipografia.
- `assets/fonts`: fontes fornecidas pelo usuário, renomeadas para paths estáveis.
- `assets/visual`: logo, marca e favicon fornecidos.
- `public/manus-routes.json`: manifesto de rotas do site estático.

## Direção visual

### Movimento de design

Premiação corporativa editorial: uma composição de cerimônia com azul-marinho profundo, dourado metálico, tipografia geométrica e grafismos pontilhados que sugerem celebração e movimento.

### Princípios

1. O dourado é reservado para destaque, conquista, seleção e chamadas de ação.
2. O azul-marinho cria contraste e sensação de cerimônia, sem competir com os conteúdos.
3. Grandes títulos e blocos assimétricos reproduzem o ritmo visual do template do Canva.
4. A interação é direta e sem ruído: um passo, uma decisão, uma confirmação.

### Paleta

- `#092852`: fundo principal e superfícies profundas.
- `#124080`: superfície azul elevada e modais.
- `#ae8625`: dourado de marca, títulos e CTA.
- `#f7f4ee`: branco quente para cartões e textos.
- `#000000`: ações secundárias e contraste de confirmação.

### Tipografia

- `Ace Sans Demo`: títulos grandes e marca editorial.
- `Aliment Light`: texto de apoio e instruções.
- `Antipasto`: títulos auxiliares, labels e microcopy.
- `Aovel Cool`: alternativa geométrica para elementos de interface.

### Elementos de assinatura

- Moldura orgânica pontilhada dourada na base das telas.
- Indicador de progresso com cinco círculos no canto superior direito.
- Cards de pessoas em foto vertical com faixa branca inferior.

### Interação e animação

Transições curtas de opacidade e deslocamento, sem efeitos que dificultem a leitura. Modais entram com leve escala e sombra azul; cards selecionados recebem contorno dourado e mudança de faixa inferior. Em telas menores, a grade vira lista ou duas colunas, mantendo a foto e o alvo de toque.

### Voz

Clara, calorosa e celebratória. CTAs usam frases curtas como “VOTE AGORA” e confirmações usam linguagem direta como “Seu voto foi registrado”.

## Limitações conhecidas

Esta entrega não contém autenticação real, banco, segurança de produção, anonimização criptográfica nem publicação automática de resultados. O modo administrativo é apenas uma simulação visual para validar o layout; a conexão com Supabase deverá implementar a separação técnica entre participação e votos antes do uso real.
