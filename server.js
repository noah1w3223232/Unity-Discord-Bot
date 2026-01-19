const express = require('express');
const { Client, GatewayIntentBits } = require('discord.js');
const https = require('https');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const PLAYFAB_TITLE_ID = process.env.PLAYFAB_TITLE_ID;
const PLAYFAB_SECRET_KEY = process.env.PLAYFAB_SECRET_KEY;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once('ready', () => {
    console.log(`✅ Discord Bot is ready! Logged in as ${client.user.tag}`);
    console.log(`📡 Commands will sync to PlayFab for all players worldwide`);
});

client.on('messageCreate', async message => {
    if (message.author.bot) return;
    
    if (message.content.startsWith('/')) {
        console.log(`📨 Command received: ${message.content} from ${message.author.username}`);
        
        const commandData = {
            id: message.id,
            command: message.content,
            username: message.author.username,
            timestamp: new Date().toISOString()
        };
        
        updatePlayFabTitleData(commandData);
        
        await message.react('✅');
        await message.reply(`Command sent to all players: \`${message.content}\``);
    }
});

function updatePlayFabTitleData(commandData) {
    const data = JSON.stringify({
        Key: "LatestDiscordCommand",
        Value: JSON.stringify(commandData)
    });
    
    const options = {
        hostname: `${PLAYFAB_TITLE_ID}.playfabapi.com`,
        port: 443,
        path: '/Admin/SetTitleData',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-SecretKey': PLAYFAB_SECRET_KEY
        }
    };
    
    const req = https.request(options, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
            if (res.statusCode === 200) {
                console.log('✅ Command saved to PlayFab!');
            } else {
                console.log('❌ PlayFab error:', res.statusCode, body);
            }
        });
    });
    
    req.on('error', (error) => {
        console.error('❌ PlayFab request failed:', error);
    });
    
    req.write(data);
    req.end();
}

app.get('/health', (req, res) => {
    res.json({ status: 'ok', playfab: 'connected' });
});

app.listen(PORT, () => {
    console.log(`🚀 Discord bot running on port ${PORT}`);
});

client.login(process.env.DISCORD_BOT_TOKEN);
