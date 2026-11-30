# Integração Supabase

O cliente público já está configurado em `src/supabase.js` e usa somente a URL do projeto e a chave publicável. A chave `service_role` não deve ser colocada no frontend, no GitHub ou na Vercel como variável pública.

## Primeiro passo no Supabase

Abra o projeto `jqjbmbxdmrwysnlyhtkz` e execute `supabase/schema.sql` no **SQL Editor**. O esquema cria departamentos, colaboradores, categorias, controle de participação e votos anônimos.

As tabelas `voter_participation` e `anonymous_votes` não recebem gravações diretamente do navegador. A etapa seguinte deverá criar uma Edge Function do Supabase ou uma API server-side na Vercel para validar a votação em uma transação, impedir auto voto e registrar a participação separada das escolhas.

## Vercel

Na Vercel, importe o repositório GitHub `flavioazvc/premiofanem`. Como o projeto atual é estático, não precisa de comando de build nem de pasta de saída. Depois da integração server-side, configure no projeto as variáveis privadas da API e mantenha a chave publicável apenas como valor público do frontend.
