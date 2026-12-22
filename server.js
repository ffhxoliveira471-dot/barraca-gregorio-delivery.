
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "20kb" }));

// Abrir o site pela página inicial
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Receber pedidos
app.post("/api/order", async (req, res) => {
  const webhook = process.env.DISCORD_WEBHOOK_URL;

  if (!webhook) {
    return res.status(503).json({
      error: "Sistema de pedidos não configurado."
    });
  }

  const {
    customer,
    address,
    reference = "",
    items,
    total
  } = req.body || {};

  if (
    typeof customer !== "string" ||
    !customer.trim() ||
    typeof address !== "string" ||
    !address.trim() ||
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 30 ||
    !Number.isFinite(total)
  ) {
    return res.status(400).json({
      error: "Dados do pedido inválidos."
    });
  }

  const safe = value =>
    String(value).replace(/[\u0000-\u001f]/g, " ").slice(0, 300);

  const produtos = items.map((item, index) => {
    return `${index + 1}. ${safe(item.name)}
Preço: R$ ${Number(item.price).toFixed(2)}
Adicionais: ${
      Array.isArray(item.extras)
        ? item.extras.map(safe).join(", ") || "Nenhum"
        : "Nenhum"
    }`;
  }).join("\n\n");

  const mensagem = {
    content: [
      "🛵 **NOVO PEDIDO - BARRACA GREGÓRIO DELIVERY**",
      "",
      `**Cliente:** ${safe(customer)}`,
      `**Endereço:** ${safe(address)}`,
      `**Referência:** ${safe(reference || "Não informada")}`,
      "",
      "**PEDIDO:**",
      produtos,
      "",
      `**TOTAL: R$ ${Number(total).toFixed(2)}**`
    ].join("\n"),
    allowed_mentions: {
      parse: []
    }
  };

  try {
    const resposta = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(mensagem)
    });

    if (!resposta.ok) {
      throw new Error("Discord recusou o pedido.");
    }

    return res.json({
      success: true,
      message: "Pedido enviado!"
    });

  } catch (error) {
    console.error("Erro ao enviar pedido:", error.message);

    return res.status(502).json({
      error: "Não foi possível enviar o pedido."
    });
  }
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(
    `Barraca Gregório Delivery funcionando na porta ${PORT}`
  );
});
