# Prêmio Fanem

Primeira versão navegável do site de votação interna do Prêmio Fanem — “Gente que faz”. O protótipo reproduz o template fornecido em `elements/design`, reutiliza as fontes e logos em `elements/fonts` e `elements/visual`, e usa dados locais de demonstração com fotos públicas.

## Executar localmente

Como a entrega é estática, qualquer servidor HTTP pode ser usado:

```bash
python3 -m http.server 4173
```

Depois, abra `http://localhost:4173`.

## Fluxo demonstrado

A home abre a identificação do colaborador por departamento e nome. Em seguida, o usuário vota em cinco categorias. Os nomeados são apresentados por departamento, em ordem alfabética, com foto. O próprio colaborador fica bloqueado, e a conclusão exige uma escolha por categoria. A sessão termina na tela de confirmação.

Para abrir o “Painel administrativo (demo)”, clique três vezes seguidas no logo da home e use a senha administrativa definida internamente. Esse painel é apenas visual e usa agregados fictícios; não é autenticação real e não deve ser usado em produção.

## Publicação

O site não depende de build e pode ser publicado pela opção **Settings → Pages → Deploy from a branch → main / root** do repositório `premiofanem`. A integração com Supabase, autenticação real, anonimização técnica dos votos e Vercel ainda não fazem parte desta etapa.

## Design System

O plano detalhado está em `plan.md` e os critérios de aceite estão em `TODO.md`. Os arquivos originais do Canva permanecem em `elements/design`.
