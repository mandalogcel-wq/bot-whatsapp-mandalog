require('dotenv').config();
const express = require('express');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ========= FUNÇÕES AUXILIARES =========

// Enviar mensagem texto
async function sendText(phone, message) {
  const url = `https://api.z-api.io/instances/${process.env.ZAPI_INSTANCE_ID}/token/${process.env.ZAPI_TOKEN}/send-text`;

  await axios.post(
    url,
    { phone, message },
    {
      headers: {
        'Content-Type': 'application/json',
        'Client-Token': process.env.ZAPI_CLIENT_TOKEN
      }
    }
  );
}

// Enviar arquivo PDF
async function sendFile(phone, filePath, fileName) {
  const url = `https://api.z-api.io/instances/${process.env.ZAPI_INSTANCE_ID}/token/${process.env.ZAPI_TOKEN}/send-document`;

  const fileBase64 = fs.readFileSync(filePath, { encoding: 'base64' });

  await axios.post(
    url,
    {
      phone,
      document: fileBase64,
      fileName
    },
    {
      headers: {
        'Content-Type': 'application/json',
        'Client-Token': process.env.ZAPI_CLIENT_TOKEN
      }
    }
  );
}

// ========= WEBHOOK =========
app.post('/webhook', async (req, res) => {
  try {
    const data = req.body;

    // Ignorar grupos
    if (data.isGroup) {
      return res.sendStatus(200);
    }

    const phone = data.phone;
    const message = (data.text?.message || '').toUpperCase();

    if (!phone || !message) {
      return res.sendStatus(200);
    }

    // MENU INICIAL
    if (message === 'OI' || message === 'OLÁ' || message === 'OLA') {
      await sendText(
        phone,
        `Olá 👋 Bem-vindo à Mandalog 🚛\n\nInforme o tipo do seu veículo:\n\n1️⃣ VUC\n2️⃣ VAN ou HR`
      );
      return res.sendStatus(200);
    }

    // ===== VUC =====
    if (message === '1' || message.includes('VUC')) {
      await sendText(phone, 'Perfeito! Segue a proposta para VUC 📄');
      await sendFile(
        phone,
        path.join(__dirname, 'files', 'VUC.pdf'),
        'Proposta_VUC.pdf'
      );
      return res.sendStatus(200);
    }

    // ===== VAN / HR =====
    if (
      message === '2' ||
      message.includes('VAN') ||
      message.includes('HR')
    ) {
      await sendText(phone, 'Perfeito! Segue a proposta para VAN / HR 📄');
      await sendFile(
        phone,
        path.join(__dirname, 'files', 'HR.pdf'),
        'Proposta_VAN_HR.pdf'
      );
      return res.sendStatus(200);
    }

    // Qualquer outra mensagem
    await sendText(
      phone,
      'Não entendi sua resposta 😅\n\nDigite:\n1️⃣ VUC\n2️⃣ VAN ou HR'
    );

    res.sendStatus(200);
  } catch (err) {
    console.error(err);
    res.sendStatus(500);
  }
});

// ========= START =========
app.listen(PORT, () => {
  console.log(`🚀 Bot rodando na porta ${PORT}`);
});
