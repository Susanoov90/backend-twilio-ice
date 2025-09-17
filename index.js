// Charger les variables d'environnement depuis .env
require('dotenv').config();

// Importer express et node-fetch
const express = require('express');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

// Récupérer les infos Twilio depuis .env
const ACCOUNT_SID = process.env.TW_ACCOUNT_SID;
const AUTH_TOKEN  = process.env.TW_AUTH_TOKEN;

if (!ACCOUNT_SID || !AUTH_TOKEN) {
  console.error("⚠️ TW_ACCOUNT_SID ou TW_AUTH_TOKEN manquants dans le fichier .env");
  process.exit(1);
}

// Endpoint principal : /ice
app.get('/ice', async (req, res) => {
  try {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${ACCOUNT_SID}/Tokens.json`;
    const basic = Buffer.from(`${ACCOUNT_SID}:${AUTH_TOKEN}`).toString('base64');

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Basic ${basic}` }
    });

    if (!resp.ok) {
      const body = await resp.text();
      console.error("Erreur Twilio", resp.status, body);
      return res.status(502).json({ error: 'Impossible de récupérer ICE servers', detail: body });
    }

    const json = await resp.json();
    const iceServers = json.ice_servers || [];
    return res.json({ iceServers });
  } catch (err) {
    console.error("Erreur backend /ice", err);
    return res.status(500).json({ error: 'Erreur serveur', detail: String(err) });
  }
});

// Lancer le serveur
app.listen(PORT, () => {
  console.log(`Backend ICE démarré sur le serveur via le port ${PORT}`);
});
