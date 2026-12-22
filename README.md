# Barraca Gregório Delivery

## Importante sobre o webhook
O link de webhook que foi colado na conversa funciona como uma senha. Como ele foi compartilhado, apague/revogue esse webhook no Discord e crie outro. Não reutilize o link antigo.

## Como iniciar
1. Instale Node.js.
2. Coloque `index.html` dentro da pasta `public/`.
3. No terminal, rode `npm install`.
4. Configure a variável de ambiente `DISCORD_WEBHOOK_URL` com o NOVO webhook, somente no servidor/host.
5. Rode `npm start`.

O site envia o pedido para `/api/order`. O backend encaminha os dados para o canal Discord. Não coloque o webhook no HTML, JavaScript do navegador ou GitHub público.

## Hospedagem
GitHub Pages hospeda somente arquivos estáticos e não executa `server.js`. Para pedidos reais, publique o backend em um serviço que execute Node.js e configure a variável secreta nas configurações desse serviço. Configure o domínio/URL da API no `fetch` do `index.html` se frontend e backend estiverem em domínios separados.

## Privacidade
O nome e o endereço de entrega são dados pessoais. Use um canal privado, limite o acesso à equipe que precisa dos dados, não publique prints dos pedidos e apague os dados quando não forem mais necessários.
