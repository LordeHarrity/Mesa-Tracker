# Combate para Owlbear Rodeo

Marcador de morte nos tokens e rastreador de iniciativa com rodadas.

## 1. Antes de começar: troque o X

`public/death-marker.png` é um **X provisório**. Substitua pelo seu PNG mantendo o mesmo nome.
Ele é usado sem nenhuma alteração; as dimensões são lidas automaticamente.
O X ocupa 80% do menor lado do token (ajuste `MARKER_COVERAGE` em `src/constants.ts`).
Se o seu PNG tiver muita margem transparente, o X vai parecer menor: aumente esse valor.

## 2. Rodar localmente

Requer Node.js 20 ou mais recente.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # testes das regras de turno e do marcador
npm run build    # checa os tipos e gera a pasta dist/
```

## 3. Adicionar ao Owlbear Rodeo

1. Deixe o `npm run dev` aberto.
2. No Owlbear Rodeo, abra seu perfil, escolha adicionar extensão e cole `http://localhost:5173/manifest.json`.
3. Crie uma sala com a extensão **Combate** ativada.
4. O botão da extensão aparece no canto superior esquerdo.

Se o navegador pedir permissão para acessar a rede local, permita.

**O endereço localhost só funciona no seu computador.** Para os jogadores verem a extensão e o X, publique-a.

## 4. Publicar para a mesa

O PNG fica dentro da própria extensão, mas a extensão precisa estar em um endereço HTTPS público.

1. `npm run build`
2. Envie a pasta `dist/` para a **raiz** de um domínio estático (Netlify ou Cloudflare Pages: o arquivo
   `_headers`, já incluído, libera o CORS). Na Vercel, importe o projeto inteiro; `vercel.json` faz o mesmo.
3. Instale no Owlbear usando `https://SEU-ENDERECO/manifest.json`.

Não funciona em subpasta (como `usuario.github.io/projeto/`), porque os caminhos partem da raiz.
**Remova a versão localhost antes de usar a publicada**: as duas juntas disputariam os mesmos marcadores.
Ao trocar de endereço, os X antigos são recriados quando o Mestre abre a cena.

## 5. Como usar

| Ação | Onde | Quem |
|---|---|---|
| Marcar / desmarcar como morto | botão direito no token | quem pode editar o token e criar/apagar anexos |
| Adicionar / remover da iniciativa | botão direito no token | Mestre |
| Editar iniciativa (Enter ou clicar fora) | painel | Mestre |
| Iniciar, avançar, voltar, reiniciar | painel | Mestre |
| Ver ordem, turno e rodada | painel | todos (tokens ocultos não aparecem para jogadores) |

Empates: age primeiro quem entrou antes na lista. Marcar como morto não mexe na iniciativa.

## 6. Como funciona

- O X é um item de imagem na camada `ATTACHMENT`, preso ao token com `attachedTo`. O Owlbear move,
  gira, redimensiona, oculta, copia e apaga o anexo junto com o token. Ele fica travado e não recebe cliques.
- O estado fica nos metadados do token; a iniciativa, nos metadados do token e a rodada/turno, nos da cena.
  Tudo é salvo e sincronizado pelo Owlbear. Cada cena tem seu próprio combate.
- No cliente do Mestre, um script em segundo plano recria o X se ele sumir (por exemplo, após desfazer),
  se a imagem do token for trocada ou se o token for distorcido ou espelhado, e apaga sobras.
  Sem o Mestre na sala, essas correções esperam ele voltar.

```
src/background/   menus de contexto e correção automática
src/death/        marcador (geometria, planejamento, SDK)
src/initiative/   regras de turno, armazenamento, menu
src/ui/           painel em React
public/           manifest, ícones e death-marker.png
tests/            testes das regras puras
```

## 7. Roteiro de teste numa sala real

1. Marque um token; mova, gire e redimensione.
2. Atualize a página (F5): o X e a iniciativa continuam.
3. Entre como jogador em uma janela anônima (use a versão publicada) e confira a sincronia.
4. Duplique, oculte e apague um token marcado.
5. Desfaça (Ctrl+Z) uma marcação e aguarde um instante.
6. Passe por duas rodadas e remova quem está agindo.

## Créditos e licenças

O Pretty Sordid (Seamus Finlayson) e o Initiative Tracker (Owlbear Rodeo), ambos GNU GPLv3, serviram
como referência de funcionamento. Nenhum código ou recurso deles foi copiado. Caso você venha a reutilizar
código desses projetos, o seu precisará ser distribuído sob a GPLv3, com atribuição e código-fonte.
O SDK `@owlbear-rodeo/sdk` é MIT.
