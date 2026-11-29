# TODO — Prêmio Fanem

## [ ] Reproduzir o template visual fornecido

- A home deve usar o fundo azul-marinho, o logo dourado, a mensagem de votação, o CTA dourado e o grafismo pontilhado inferior.
- O fluxo deve manter a combinação de azul `#092852`, azul `#124080`, dourado `#ae8625`, tipografia e hierarquia visuais fornecidas nas artes.
- Os assets fornecidos nas pastas `fonts` e `visual` devem ser reutilizados com caminhos estáveis no site.
- O layout deve adaptar-se a celular, tablet e desktop sem perder a hierarquia do template.

## [ ] Implementar identificação por departamento e nome

- O colaborador deve selecionar primeiro um departamento.
- O campo de nome deve listar apenas colaboradores do departamento escolhido e em ordem alfabética.
- O fluxo deve exibir uma mensagem de validação quando departamento ou nome não estiver selecionado.
- O protótipo deve incluir colaboradores de exemplo e fotos públicas de demonstração.

## [ ] Implementar votação obrigatória nas cinco categorias

- O usuário deve avançar por cinco categorias configuráveis.
- Em cada categoria deve selecionar exatamente um nomeado.
- Não deve existir opção de abstenção ou avanço sem seleção.
- O próprio colaborador deve aparecer bloqueado e não pode ser selecionado.
- Os nomeados devem ser filtrados pelo departamento selecionado, ordenados alfabeticamente e exibidos com foto.
- A interface deve mostrar progresso, categoria atual e feedback da seleção.

## [ ] Implementar revisão e confirmação

- Deve existir confirmação intermediária do voto da categoria, com foto, nome, departamento e ações “CONFIRMAR” e “VOLTAR”.
- Após as cinco categorias, deve existir tela de revisão com as escolhas e opção de reiniciar.
- A confirmação final deve levar à tela de encerramento e informar que os resultados serão anunciados posteriormente.

## [ ] Isolar a visualização administrativa no protótipo

- Colaboradores comuns não devem ver resultados no fluxo de votação.
- O protótipo pode exibir uma área administrativa demonstrativa separada, identificada como modo local.
- A área deve mostrar apenas participação e resultados agregados fictícios, sem uma relação entre identidade e voto.
- A implementação de autenticação real e Supabase deve permanecer para a próxima etapa.

## [ ] Preparar entrega para GitHub Pages

- O projeto deve funcionar como site estático, sem dependência de servidor para a primeira demonstração.
- O manifesto `public/manus-routes.json` deve declarar as rotas usadas.
- O build deve gerar arquivos estáticos com `index.html` na raiz de publicação.
- Deve existir documentação de execução local e da publicação no GitHub Pages.
