// Backend seguro: o webhook fica no servidor, nunca no HTML público.
const express = require("express");
const path = require("path");
const app = express();
app.use(express.json({limit:"20kb"}));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/order", async (req, res) => {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return res.status(503).json({error:"O recebimento de pedidos ainda não foi configurado."});

  const {customer, address, reference="", items, total} = req.body || {};
  if (typeof customer !== "string" || !customer.trim() ||
      typeof address !== "string" || !address.trim() ||
      !Array.isArray(items) || items.length < 1 || items.length > 30 ||
      !Number.isFinite(total)) {
    return res.status(400).json({error:"Confira os dados do pedido."});
  }
  const safe = s => String(s).replace(/[\u0000-\u001f]/g, " ").slice(0, 300);
  const itemLines = items.map((item, i) => {
    const extras = Array.isArray(item.extras) ? item.extras.map(safe).join(", ") : "Nenhum";
    return `${i+1}. ${safe(item.name)} — R$ ${Number(item.price).toFixed(2)} | Adicionais: ${extras}`;
  }).join("\n");
  const content = [
    "🛵 **NOVO PEDIDO — BARRACA GREGÓRIO DELIVERY**",
    `**Recebedor:** ${safe(customer)}`,
    `**Endereço:** ${safe(address)}`,
    `**Referência:** ${safe(reference || "Não informada")}`,
    "**Itens:**",
    itemLines,
    `**Total:** R$ ${Number(total).toFixed(2)}`,
    "_Dados enviados para organizar esta entrega. Acesso restrito à equipe._"
  ].join("\n");

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({content, allowed_mentions:{parse:[]}})
    });
    if (!response.ok) return res.status(502).json({error:"O Discord não aceitou o pedido. Tente novamente."});
    return res.json({ok:true});
  } catch {
    return res.status(502).json({error:"Falha ao conectar ao sistema de pedidos."});
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Barraca Gregório ativa na porta ${port}`));
