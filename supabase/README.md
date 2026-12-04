# Integração Supabase

O cliente público já está configurado em `src/supabase.js` e usa somente a URL do projeto e a chave publicável. A chave `service_role` não deve ser colocada no frontend, no GitHub ou na Vercel como variável pública.

## Primeiro passo no Supabase

Abra o projeto `jqjbmbxdmrwysnlyhtkz` e execute `supabase/schema.sql` no **SQL Editor**. O esquema cria departamentos, colaboradores, categorias, controle de participação e votos anônimos.

Se o esquema já tiver sido executado anteriormente, execute também este ajuste no SQL Editor. As policies RLS controlam as linhas, mas o papel público ainda precisa do privilégio de leitura:

```sql
grant usage on schema public to anon, authenticated;
grant select on public.departments, public.employees, public.award_categories to anon, authenticated;
```

As tabelas `voter_participation` e `anonymous_votes` não recebem gravações diretamente do navegador. Para ativar o envio seguro, execute também `supabase/voting.sql` no **SQL Editor**. Esse arquivo abre as cinco categorias atuais e cria a função RPC `submit_anonymous_ballot`, que valida os cinco votos, impede votação duplicada, auto voto e voto no próprio departamento, registra a participação separadamente e grava os votos sem o identificador do votante.

Depois de executar o SQL, teste uma submissão com um colaborador de teste. Até essa etapa ser concluída, o frontend exibirá uma mensagem de erro ao confirmar a votação e não mostrará a tela final.

Para ativar o painel administrativo real, execute também `supabase/admin.sql`. A função `get_admin_dashboard` verifica a senha no servidor e retorna somente participação, totais e apuração agregada. O frontend atualiza o painel a cada 15 segundos; ele não recebe a relação entre votante e voto.

## Vercel

Na Vercel, importe o repositório GitHub `flavioazvc/premiofanem`. Como o projeto atual é estático, não precisa de comando de build nem de pasta de saída. O frontend carrega departamentos, colaboradores ativos e URLs de fotos diretamente das tabelas públicas após o grant acima. Depois da integração server-side, configure no projeto as variáveis privadas da API e mantenha a chave publicável apenas como valor público do frontend.
