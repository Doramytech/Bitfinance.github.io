const express = require('express');
const cors = require('cors');
const path = require('path')
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.FIREBASE_API_KEY) {
    console.error('');
    console.error(' ERROR: FIREBASE_API_KEY not found!');
    console.error('');
    console.error('Make sure you have a .env file in the SAME folder as server.js');
    console.error('And it contains your Firebase config values.');
    console.error('');
    process.exit(1);
}

//Middleware

app.use(cors({
    origin: ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true
}));

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')))

// Serve your frontend files

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString()
    });
});

// ROUTE 1: Serve Firebase Config (NO secrets exposed!)

app.get('/api/firebase-config', (req, res)=>{
    res.json({
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        databaseURL: process.env.FIREBASE_DATABASE_URL,
        projectId: process.env.FIREBASE_PROJECT_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.FIREBASE_APP_ID
    });
});


app.listen(PORT, () => {
    console.log(`\n🚀 BitFinance Server running on http://localhost:${PORT}`);
    console.log('📡 API Endpoints:');
    console.log('   GET  /api/firebase-config  → Firebase config (safe)');
    console.log('   GET  /api/crypto-prices    → Crypto prices proxy');
    console.log('   GET  /api/health           → Health check');
    console.log('\n🔒 Secrets loaded from .env file');
    console.log('\n⚠️  Make sure .env is in .gitignore!\n');
});
// ROUTE 2: Proxy for CoinGecko API (Hides API keys!)

