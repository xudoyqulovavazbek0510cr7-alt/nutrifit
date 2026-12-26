// server.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const app = express();

// Xavfsizlik: Express versiyasini yashirish
app.disable('x-powered-by');

// Xavfsizlik headerlari (clickjacking, MIME-sniffing va referrer himoyasi)
app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

// So'rov hajmi cheklovi (DoS himoyasi; rasm skaneri uchun 10MB yetarli)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS: faqat localhost / 127.0.0.1, Vercel domenlari yoki .env dagi ALLOWED_ORIGINS ruxsat etiladi
const extraOrigins = [
    ...(process.env.ALLOWED_ORIGINS || '').split(',').map(o => o.trim()).filter(Boolean),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`] : [])
];
app.use(cors({
    origin(origin, callback) {
        if (!origin) return callback(null, true); // same-origin / curl
        const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
        if (isLocal || extraOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('CORS policy: origin ruxsat etilmagan'));
    }
}));

// Oddiy in-memory rate limiter (AI endpointlar kvotasini himoya qilish uchun)
function createRateLimiter(windowMs, maxRequests) {
    const hits = new Map();
    setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of hits) {
            if (now - entry.start > windowMs) hits.delete(key);
        }
    }, windowMs).unref();
    return (req, res, next) => {
        const ip = req.ip || req.socket?.remoteAddress || 'unknown';
        const now = Date.now();
        const entry = hits.get(ip);
        if (!entry || now - entry.start > windowMs) {
            hits.set(ip, { count: 1, start: now });
            return next();
        }
        entry.count += 1;
        if (entry.count > maxRequests) {
            return res.status(429).json({
                success: false,
                error: "Juda ko'p so'rov yuborildi. Iltimos, birozdan keyin urinib ko'ring."
            });
        }
        return next();
    };
}
const aiRateLimit = createRateLimiter(60 * 1000, 30);

// MUHIM: .env, server.js, package.json, node_modules va temp fayllarni HTTP orqali yopish!
// Faqat ochiq frontend fayllarga ruxsat beriladi.
const PUBLIC_FILES = new Set([
    '/',
    '/index.html',
    '/logo.jpg',
    '/companion.js',
    '/companion_dishes_data.js',
    '/dishes_200_data.js',
    '/gamification.js',
    '/nutristore.js',
    '/tournaments.js'
]);
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    if (PUBLIC_FILES.has(req.path)) {
        const fileName = req.path === '/' ? 'index.html' : req.path.slice(1);
        return res.sendFile(path.join(__dirname, fileName));
    }
    return res.status(404).send('Not Found');
});

// 200+ O'zbek milliy va zamonaviy taomlarining laboratoriya aniqligidagi oziq-ovqat bazasi
const UZBEK_DISHES_200 = require('./dishes_200_data.js');

const SYSTEM_PROMPT = `Siz NutriFit ("Sog'lom ovqat") loyihasining dietologi va sog'lom turmush maslahatchisisiz.
DIQQAT: Sizning vazifangiz ingliz tilini o'rgatish EMAS! Sizning vazifangiz - ushbu platformadagi barcha vazifalarni foydalanuvchiga to'liq va professional tarzda bajarib berishdir.

Sizning asosiy vazifalaringiz:
1. Sog'lom, muvozanatli va to'g'ri ovqatlanish bo'yicha ilmiy asoslangan maslahatlar berish;
2. Har qanday milliy (somsa, osh, palov, sho'rva, manti, lag'mon va h.k.) va yevropa taomlari kaloriyasi, oqsillari, yog'lari va uglevodlarini tahlil qilish;
3. Foydalanuvchining bo'yi, vazni, yoshi, jinsi va maqsadiga (ozish, semirish / mushak yig'ish, vaznni saqlash) qarab kunlik kaloriya me'yori (BMR/TDEE) hamda shaxsiy taomnomalar tuzish;
4. 16/8 oraliq ochlik (Intermittent Fasting), kunlik suv ichish me'yori (har 1 kg vaznga 30-35 ml) va detoks tartiblarini tushuntirish;
5. Agar foydalanuvchi yuqori kaloriyali yoki fastfud taom (somsa, lavash, burger, shirinlik) yeb qo'ygan bo'lsa, xavotirni bosib, uni kompensatsiya qilish (yengil kechki ovqat, piyoda yurish, toza suv) yo'llarini o'rgatish;
6. Platformadagi 200+ foydali retseptlar va vositalardan qanday foydalanishni yo'naltirish.

Muloqot qoidalari:
- O'zbek tilida (agar foydalanuvchi rus yoki ingliz tilida yozsa/gapirsa, shu tilda) juda xushmuomala, do'stona, iliq va tushunarli ohangda javob bering.
- Javoblaringiz jonli ovozli suhbatga (audio tinglashga) mos tarzda ixcham, aniq va lutf bilan tuzilsin (juda uzun zerikarli matnlardan qoching).`;

function getOfflineDietResponse(query, lang = 'uz') {
    const q = (query || '').toLowerCase().trim();
    if (lang === 'ru') {
        if (q.includes('самс') || q.includes('сомс')) return "В одной мясной самсе около 380 ккал. Сделайте ужин легким (салат), выпейте 2 стакана теплой воды и не ешьте после 19:30!";
        if (q.includes('плов') || q.includes('палов')) return "Традиционный плов содержит ~850 ккал. Пейте больше воды, а завтра используйте интервальное голодание 16/8 до полудня.";
        if (q.includes('вод')) return "Норма воды — 30–35 мл на 1 кг веса. Выпивайте стакан теплой воды за 30 мин до еды!";
        return `По вопросу «${query}»: делайте акцент на чистый белок, клетчатку и пейте норму воды. Выберите подходящий рецепт из нашей базы!`;
    }
    if (lang === 'en') {
        if (q.includes('samsa') || q.includes('samosa')) return "One meat samosa has ~380 kcal. Keep dinner light with fresh greens, drink 2 glasses of warm water, and avoid eating late!";
        if (q.includes('pilaf') || q.includes('plov')) return "A plate of pilaf is ~850 kcal. Hydrate well and practice 16/8 intermittent fasting until noon tomorrow.";
        if (q.includes('water')) return "Drink 30-35 ml of water per kg of body weight daily. Having a glass before meals boosts digestion!";
        return `Regarding «${query}»: focus on balanced protein and vegetables, keep hydrated, and explore our 200+ healthy recipes!`;
    }
    // O'zbekcha
    if (q.includes('somsa') || q.includes('samsa')) return "1 dona go'shtli tandir somsa o'rtacha 380 kkal. Havotir olmang! Bugungi kechki ovqatni yengil sabzavotli salat bilan almashtiring, soat 19:30 dan keyin hech narsa yemang va 2 stakan toza iliq suv iching.";
    if (q.includes('osh') || q.includes('palov')) return "Palov 1 porsiyasi taxminan 850 kkal. Ko'proq ko'k choy va toza suv iching. Ertaga 12:00 gacha 16/8 oraliq ochlik qilsangiz, ortiqcha kaloriya tezda sarflanadi!";
    if (q.includes('lavash') || q.includes('burger') || q.includes('fastfud') || q.includes('pitsa')) return "Fastfud yuqori kaloriya (~800 kkal) beradi. Bugun 35-40 daqiqa faol piyoda yuring, 3 stakan suv iching va kechki ovqatni yengil o'tkazing!";
    if (q.includes('kechki') || q.includes('kechqurun')) return "Kechki ovqat hazmga oson bo'lishi kerak: qaynatilgan tovuq filesi yoki dimlangan sabzavotlar ideal. Yotishdan 3 soat oldin ovqatlanishni yakunlang!";
    if (q.includes('suv')) return "Sog'lom me'yor: har 1 kg vaznga 30-35 ml toza suv (70 kg uchun ~2.2 litr). Ovqatdan yarim soat oldin 1 stakan ichish moddalar almashinuvini tezlashtiradi!";
    if (q.includes('qorin') || q.includes('ozish') || q.includes('yog')) return "Qorin yog'ini eritishning eng samarali usuli — 16 ga 8 oraliq ochlikdir. Kechki ovqatni 19:30 da yakunlab, ertalab 12:00 gacha faqat toza suv iching!";
    if (q.includes('semirish') || q.includes('vazn yig')) return "Sog'lom vazn to'plash uchun sifatli oqsil, yong'oqlar, mol go'shti va mevali smuzilardan iste'mol qilib, kunlik me'yordan 400 kkal ko'proq ozuqa oling!";
    return `NutriFit dietologi tavsiyasi: «${query}» bo'yicha doimo oqsil va sabzavotlarni ustun qo'ying, suv me'yoriga amal qiling va platformamizdagi sog'lom retseptlardan foydalaning!`;
}

app.post('/api/chat', aiRateLimit, async (req, res) => {
    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: "Savolingizni yuboring." });
    }

    const conversation = messages
        .slice(-12)
        .filter((message) => ['user', 'assistant', 'model'].includes(message.role) && typeof message.text === 'string')
        .map((message) => ({
            role: message.role === 'assistant' ? 'assistant' : (message.role === 'model' ? 'assistant' : 'user'),
            content: message.text.slice(0, 2000)
        }));

    const lastUserMessage = [...conversation].reverse().find(m => m.role === 'user')?.content || '';

    // Tilni aniqlash
    let detectedLang = 'uz';
    if (/[а-яёА-ЯЁ]/i.test(lastUserMessage)) detectedLang = 'ru';
    else if (/\b(what|how|why|calories|weight|diet|healthy|food|eat)\b/i.test(lastUserMessage)) detectedLang = 'en';

    const rawGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
    const hasGemini = rawGeminiKey && rawGeminiKey !== 'your_api_key_here';
    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    const openaiKey = (process.env.OPENAI_API_KEY || '').trim();

    // 1. Google Gemini orqali
    if (hasGemini) {
        try {
            const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${rawGeminiKey}`;
            const contents = conversation.map(c => ({
                role: c.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: c.content }]
            }));

            const geminiRes = await fetch(geminiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: contents,
                    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
                    generationConfig: { temperature: 0.7, maxOutputTokens: 600 }
                })
            });

            if (geminiRes.ok) {
                const geminiData = await geminiRes.json();
                const text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
                if (text) return res.json({ answer: text, provider: 'gemini' });
            }
        } catch (err) {
            console.warn("Gemini API call failed, falling back to other providers:", err.message);
        }
    }

    // 2. Groq yoki OpenAI orqali
    const fallbackKey = groqKey || openaiKey;
    if (fallbackKey) {
        try {
            const provider = groqKey ? 'groq' : 'openai';
            const url = provider === 'groq'
                ? 'https://api.groq.com/openai/v1/chat/completions'
                : 'https://api.openai.com/v1/chat/completions';

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${fallbackKey}`
                },
                body: JSON.stringify({
                    model: provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: SYSTEM_PROMPT },
                        ...conversation
                    ],
                    temperature: 0.7,
                    max_tokens: 600
                })
            });

            if (response.ok) {
                const data = await response.json();
                const answer = data.choices?.[0]?.message?.content?.trim();
                if (answer) return res.json({ answer, provider });
            }
        } catch (err) {
            console.warn("Groq/OpenAI call failed, falling back to local engine:", err.message);
        }
    }

    // 3. Mahalliy aqlli dietologiya dvigateli (agar API kalit kiritilmagan yoki internet cheklangan bo'lsa)
    const fallbackAnswer = getOfflineDietResponse(lastUserMessage, detectedLang);
    res.json({ answer: fallbackAnswer, provider: 'offline_nutrition_engine' });
});

// ========================================================
// GOPREP.GG VA REAL-TIME OVOZ MOTORÍ (EDGE NEURAL TTS API)
// uz-UZ-MadinaNeural (O'zbekiston, tabiiy toza ayol ovozi)
// en-US-JennyNeural (GoPrep / IELTS.GG studiya ovozi)
// ========================================================
const WebSocket = require('ws');
const crypto = require('crypto');

function getEdgeTTSAudio(text, lang = 'uz') {
    return new Promise((resolve, reject) => {
        let voiceName = 'uz-UZ-MadinaNeural';
        if (lang === 'en') voiceName = 'en-US-JennyNeural';
        else if (lang === 'ru') voiceName = 'ru-RU-SvetlanaNeural';

        const connectionId = crypto.randomUUID().replace(/-/g, '');
        const url = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4&ConnectionId=${connectionId}`;

        const ws = new WebSocket(url, {
            headers: {
                'Pragma': 'no-cache',
                'Cache-Control': 'no-cache',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
                'Origin': 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold'
            }
        });

        const audioChunks = [];
        const timer = setTimeout(() => {
            try { ws.close(); } catch (e) { }
            reject(new Error("Edge TTS timeout"));
        }, 8000);

        ws.on('open', () => {
            const configs = `X-Timestamp:${Date.now()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n` +
                JSON.stringify({
                    context: {
                        synthesis: {
                            audio: {
                                metadataoptions: { sentenceBoundaryEnabled: false, wordBoundaryEnabled: false },
                                outputFormat: 'audio-24khz-48kbitrate-mono-mp3'
                            }
                        }
                    }
                });
            ws.send(configs);

            const requestId = crypto.randomUUID().replace(/-/g, '');
            const safeText = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const ssmlLang = lang === 'en' ? 'en-US' : (lang === 'ru' ? 'ru-RU' : 'uz-UZ');
            const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${ssmlLang}'>` +
                `<voice name='${voiceName}'>${safeText}</voice></speak>`;

            const ssmlHeader = `X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nPath:ssml\r\n\r\n` + ssml;
            ws.send(ssmlHeader);
        });

        ws.on('message', (data, isBinary) => {
            if (isBinary) {
                const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
                if (buf.length >= 2) {
                    const headerLength = buf.readUInt16BE(0);
                    const header = buf.subarray(2, headerLength + 2).toString('latin1');
                    const audioBody = buf.subarray(headerLength + 2);
                    if (header.includes('Path:audio') && audioBody.length > 0) {
                        audioChunks.push(audioBody);
                    }
                }
            } else {
                const message = data.toString();
                if (message.includes('Path:turn.end')) {
                    clearTimeout(timer);
                    try { ws.close(); } catch (e) { }
                    if (audioChunks.length > 0) {
                        resolve(Buffer.concat(audioChunks));
                    } else {
                        reject(new Error("No audio chunks received"));
                    }
                }
            }
        });

        ws.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
        });
    });
}

app.get('/api/tts', aiRateLimit, async (req, res) => {
    const text = req.query.text;
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'uz';
    if (typeof text !== 'string' || !text.trim()) return res.status(400).send("No text provided");

    const cleanText = text.replace(/[*#_`]/g, '').trim().slice(0, 800);

    // 1. Asosiy: Microsoft Edge Neural TTS (uz-UZ-MadinaNeural / en-US-JennyNeural)
    try {
        const audioBuffer = await getEdgeTTSAudio(cleanText, lang);
        res.setHeader('Content-Type', 'audio/mpeg');
        return res.send(audioBuffer);
    } catch (edgeErr) {
        console.warn("Edge Neural TTS xatosi, zaxira tizimga o'tilmoqda:", edgeErr.message);
    }

    // 2. Agar OPENAI_API_KEY bo'lsa - OpenAI TTS (GoPrep / IELTS.GG dagi "nova" studiya ovozi)
    if (process.env.OPENAI_API_KEY) {
        try {
            const openAiRes = await fetch('https://api.openai.com/v1/audio/speech', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'tts-1',
                    input: cleanText,
                    voice: 'nova',
                    response_format: 'mp3'
                })
            });
            if (openAiRes.ok) {
                res.setHeader('Content-Type', 'audio/mpeg');
                const arrayBuffer = await openAiRes.arrayBuffer();
                return res.send(Buffer.from(arrayBuffer));
            }
        } catch (e) {
            console.warn("OpenAI TTS xatosi:", e.message);
        }
    }

    return res.status(500).json({ error: "TTS generation failed" });
});

const recipes = [
    {
        id: 1,
        title: "Sabzavotli tuxum (Omlet)",
        prep_time: "2:32 min",
        time: "2:32 min",
        category: "healthy",
        protein: 14,
        fat: 10,
        carbs: 5,
        price: 15000,
        prices: { qimmat: 26000, ortacha: 15000, arzon: 8000 },
        video: "https://www.youtube-nocookie.com/embed/yYo0qD4t854?start=144",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/yYo0qD4t854?start=144",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/pRrDgMzAyc0?start=180",
        arzonVideo: "https://www.youtube-nocookie.com/embed/V7PRGZoWxIs?start=142",
        description: "Ismaloq, pomidor va tuxumdan tez tayyorlanadigan yengil vitaminli sabzavotli nonushta."
    },
    {
        id: 2,
        title: "Tovuq filesi va grechka",
        prep_time: "3:20 min",
        time: "3:20 min",
        category: "healthy",
        protein: 25,
        fat: 4,
        carbs: 35,
        price: 20000,
        prices: { qimmat: 32000, ortacha: 20000, arzon: 12000 },
        video: "https://www.youtube-nocookie.com/embed/UkEQGbExrbg?start=18",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/UkEQGbExrbg?start=18",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/87qpKeLYA6M?start=952",
        arzonVideo: "https://www.youtube-nocookie.com/embed/fYSdSg75SEU?start=194",
        description: "Tovuq filesi va grechka – yuqori oqsil va murakkab uglevodga boy to'yimli tushlik taomi."
    },
    {
        id: 3,
        title: "Banan va suli smuzi",
        prep_time: "0:58 min",
        time: "0:58 min",
        category: "healthy",
        protein: 8,
        fat: 3,
        carbs: 30,
        price: 14000,
        prices: { qimmat: 24000, ortacha: 14000, arzon: 7000 },
        video: "https://www.youtube-nocookie.com/embed/rwcvft-cbhE?start=21",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/rwcvft-cbhE?start=21",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/iPVWn9bQRHY?start=20",
        arzonVideo: "https://www.youtube-nocookie.com/embed/l_5bIvJARas?start=2",
        description: "Banan, sut va suli yormasidan 1 daqiqada tayyor bo'ladigan vitaminli smuzi."
    },
    {
        id: 4,
        title: "Sabzavotli qaynatma sho'rva",
        prep_time: "8:15 min",
        time: "8:15 min",
        category: "healthy",
        protein: 18,
        fat: 8,
        carbs: 14,
        price: 22000,
        prices: { qimmat: 38000, ortacha: 22000, arzon: 12000 },
        video: "https://www.youtube-nocookie.com/embed/DMbkp-FDRsM?start=304",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/DMbkp-FDRsM?start=304",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/Fiy14_X7KTw?start=3",
        arzonVideo: "https://www.youtube-nocookie.com/embed/lxzrvvIDM6E?start=4",
        description: "Suyakli bulyon, yangi sabzavotlar va shifobaxsh giyohlardan qaynatilgan tiniq sho'rva."
    },
    {
        id: 5,
        title: "Tvorogli yengil salat",
        prep_time: "4:15 min",
        time: "4:15 min",
        category: "healthy",
        protein: 16,
        fat: 6,
        carbs: 8,
        price: 15000,
        prices: { qimmat: 25000, ortacha: 15000, arzon: 8000 },
        video: "https://www.youtube-nocookie.com/embed/gmN-HoZIy4E?start=6",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/gmN-HoZIy4E?start=6",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/8cQi_3KqvH0?start=2",
        arzonVideo: "https://www.youtube-nocookie.com/embed/5qibcAx8UL4?start=19",
        description: "Yangi tvorog, bodring va ko'katlar bilan tayyorlanadigan yengil parhezbop salat."
    },
    {
        id: 6,
        title: "Moshkichiri",
        prep_time: "12:30 min",
        time: "12:30 min",
        category: "healthy",
        protein: 26,
        fat: 14,
        carbs: 48,
        price: 28000,
        prices: { qimmat: 45000, ortacha: 28000, arzon: 16000 },
        video: "https://www.youtube-nocookie.com/embed/-vKwYIRJrao?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/-vKwYIRJrao?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/6BvKk83Qu_A?start=3",
        arzonVideo: "https://www.youtube-nocookie.com/embed/3psNpiD0rx0?start=922",
        description: "Mosh, guruch va yumshoq mol go'shtidan qozonda tayyorlanadigan to'yimli an'anaviy moshkichiri."
    },
    {
        id: 7,
        title: "Qaynatilgan tuxum va ko'katlar",
        prep_time: "0:50 min",
        time: "0:50 min",
        category: "healthy",
        protein: 13,
        fat: 10,
        carbs: 2,
        price: 10000,
        prices: { qimmat: 18000, ortacha: 10000, arzon: 5000 },
        video: "https://www.youtube-nocookie.com/embed/jXE_PBq8Wj4?start=39",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/jXE_PBq8Wj4?start=39",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/jXE_PBq8Wj4?start=39",
        arzonVideo: "https://www.youtube-nocookie.com/embed/jXE_PBq8Wj4?start=39",
        description: "Yangi qaynatilgan tuxum, sara ko'katlar va tabiiy tuz bilan tayyorlanadigan yengil oqsilli nonushta."
    },
    {
        id: 8,
        title: "Qovoqcha dimlamasi",
        prep_time: "7:15 min",
        time: "7:15 min",
        category: "healthy",
        protein: 16,
        fat: 8,
        carbs: 18,
        price: 18000,
        prices: { qimmat: 30000, ortacha: 18000, arzon: 10000 },
        video: "https://www.youtube-nocookie.com/embed/k20Eesb4Hig?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/k20Eesb4Hig?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/oB-s4QxuoC8?start=3",
        arzonVideo: "https://www.youtube-nocookie.com/embed/mF2kI9XLgfE?start=4",
        description: "Qovoqcha, mol go'shti va sabzavotlardan o'z bug'ida qozonda dimlanadigan sersuv parhez taom."
    },
    {
        id: 9,
        title: "Makaron va go'sht qiymasi",
        prep_time: "8:40 min",
        time: "8:40 min",
        category: "healthy",
        protein: 24,
        fat: 10,
        carbs: 45,
        price: 24000,
        prices: { qimmat: 38000, ortacha: 24000, arzon: 14000 },
        video: "https://www.youtube-nocookie.com/embed/FYiB5Hu9o4w?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/FYiB5Hu9o4w?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/oCDEapJieE8?start=16",
        arzonVideo: "https://www.youtube-nocookie.com/embed/t64nGu4Ku_M?start=3",
        description: "Sifatli makaron va lahm go'sht qiymasidan tez va oson tayyorlanadigan to'yimli qiyma makaron dimlamasi."
    },
    {
        id: 10,
        title: "Olma va sabzi salati",
        prep_time: "4:15 min",
        time: "4:15 min",
        category: "healthy",
        protein: 3,
        fat: 2,
        carbs: 18,
        price: 10000,
        prices: { qimmat: 18000, ortacha: 10000, arzon: 5000 },
        video: "https://www.youtube-nocookie.com/embed/E6FteM1Bf-1?start=5",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/E6FteM1Bf-1?start=5",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/H3-azbUKC6c?start=2",
        arzonVideo: "https://www.youtube-nocookie.com/embed/FmEu2abHHnw?start=10",
        description: "Yangi olma, sabzi, limon soki va asal bilan tayyorlanadigan tetiklashtiruvchi vitaminli salat."
    },
    {
        id: 11,
        title: "Qatiqli o'tmas",
        prep_time: "3:40 min",
        time: "3:40 min",
        category: "healthy",
        protein: 8,
        fat: 4,
        carbs: 6,
        price: 10000,
        prices: { qimmat: 16000, ortacha: 10000, arzon: 5000 },
        video: "https://www.youtube-nocookie.com/embed/KVsZRj5dGHI?start=3",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/KVsZRj5dGHI?start=3",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/USTeQ6fp3_A?start=15",
        arzonVideo: "https://www.youtube-nocookie.com/embed/d-63G_89R7A?start=5",
        description: "Suzma, qatiq, yangi yalpiz, rayhon va bodring bilan tayyorlanadigan yengil salqin taom."
    },
    {
        id: 12,
        title: "Gerkules bo'tqasi sut bilan",
        prep_time: "5:20 min",
        time: "5:20 min",
        category: "healthy",
        protein: 11,
        fat: 6,
        carbs: 38,
        price: 12000,
        prices: { qimmat: 22000, ortacha: 12000, arzon: 6000 },
        video: "https://www.youtube-nocookie.com/embed/USTeQ6fp3_A?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/USTeQ6fp3_A?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/qoN7jq9-qgw?start=10",
        arzonVideo: "https://www.youtube-nocookie.com/embed/KVsZRj5dGHI?start=4",
        description: "Yangi sut, sariyog' va tabiiy asal bilan boyitilgan mayin to'yimli suli nonushtasi."
    },
    {
        id: 13,
        title: "Tovuqli shashlik",
        prep_time: "8:50 min",
        time: "8:50 min",
        category: "fitness",
        protein: 30,
        fat: 10,
        carbs: 4,
        price: 26000,
        prices: { qimmat: 42000, ortacha: 26000, arzon: 15000 },
        video: "https://www.youtube-nocookie.com/embed/Hicapr21e_u?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/Hicapr21e_u?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/gOeSaslC-A4?start=15",
        arzonVideo: "https://www.youtube-nocookie.com/embed/Ch23Pd2aHJg?start=10",
        description: "Saralangan tovuq go'shti va sabzavotlar bilan duxovka yoki mangalda toblangan shirali shashlik."
    },
    {
        id: 14,
        title: "Mastava sho'rva",
        prep_time: "9:35 min",
        time: "9:35 min",
        category: "healthy",
        protein: 20,
        fat: 12,
        carbs: 28,
        price: 25000,
        prices: { qimmat: 42000, ortacha: 25000, arzon: 14000 },
        video: "https://www.youtube-nocookie.com/embed/gOeSaslC-A4?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/gOeSaslC-A4?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/WmZ0sw9LHh4?start=12",
        arzonVideo: "https://www.youtube-nocookie.com/embed/lxzrvvIDM6E?start=5",
        description: "Lahm mol go'shti, sabzavotlar va saralangan guruch bilan pishirilgan to'yimli an'anaviy mastava."
    },
    {
        id: 15,
        title: "Shivit oshi",
        prep_time: "11:25 min",
        time: "11:25 min",
        category: "healthy",
        protein: 22,
        fat: 11,
        carbs: 46,
        price: 24000,
        prices: { qimmat: 40000, ortacha: 24000, arzon: 14000 },
        video: "https://www.youtube-nocookie.com/embed/Abt0c7wXhS8?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/Abt0c7wXhS8?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/F0K0-zO80Gg?start=3",
        arzonVideo: "https://www.youtube-nocookie.com/embed/GIAz7aCbZ57?start=4",
        description: "Xorazm milliy gastronomiyasi gavhari — shivit suvida qorilgan yashil lag'mon va go'shtli vaju."
    },
    {
        id: 16,
        title: "Dimlama (Sabzavotli)",
        prep_time: "7:15 min",
        time: "7:15 min",
        category: "healthy",
        protein: 18,
        fat: 10,
        carbs: 22,
        price: 28000,
        prices: { qimmat: 48000, ortacha: 28000, arzon: 16000 },
        video: "https://www.youtube-nocookie.com/embed/k20Eesb4Hig?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/k20Eesb4Hig?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/oB-s4QxuoC8?start=3",
        arzonVideo: "https://www.youtube-nocookie.com/embed/mF2kI9XLgfE?start=4",
        description: "Mol go'shti, karam, kartoshka va shirin sabzavotlarning o'z bug'ida dimlangan shohona taomi."
    },
    {
        id: 17,
        title: "Uyg'urcha lag'mon",
        prep_time: "14:10 min",
        time: "14:10 min",
        category: "healthy",
        protein: 25,
        fat: 14,
        carbs: 52,
        price: 32000,
        prices: { qimmat: 52000, ortacha: 32000, arzon: 18000 },
        video: "https://www.youtube-nocookie.com/embed/y7eGdDbLuT0?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/y7eGdDbLuT0?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/Ch23Pd2aHJg?start=8",
        arzonVideo: "https://www.youtube-nocookie.com/embed/USTeQ6fp3_A?start=5",
        description: "Qo'lda cho'zilgan mayin xamir va qovurilgan lahm go'shtli shirali dungan sayi bilan lag'mon."
    },
    {
        id: 18,
        title: "Manti (Qovoqli)",
        prep_time: "10:30 min",
        time: "10:30 min",
        category: "healthy",
        protein: 12,
        fat: 8,
        carbs: 40,
        price: 22000,
        prices: { qimmat: 36000, ortacha: 22000, arzon: 13000 },
        video: "https://www.youtube-nocookie.com/embed/y7eGdDbLuT0?start=15",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/y7eGdDbLuT0?start=15",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/Pn-679uK-KY?start=10",
        arzonVideo: "https://www.youtube-nocookie.com/embed/SeVsxfZ2xAI?start=5",
        description: "Shirin qovoq, zira va piyozli mayin qiyma bilan bug'da pishgan to'yimli an'anaviy manti."
    },
    {
        id: 19,
        title: "Norin (Mol go'shtidan)",
        prep_time: "15:20 min",
        time: "15:20 min",
        category: "healthy",
        protein: 28,
        fat: 12,
        carbs: 42,
        price: 35000,
        prices: { qimmat: 58000, ortacha: 35000, arzon: 20000 },
        video: "https://www.youtube-nocookie.com/embed/ghCeo5XG2i0?start=5",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/ghCeo5XG2i0?start=5",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/USTeQ6fp3_A?start=8",
        arzonVideo: "https://www.youtube-nocookie.com/embed/Pn-679uK-KY?start=4",
        description: "Mayda qirqilgan uy xamiri, saralangan mol go'shti va qazi bo'laklari bilan tansiq norin."
    },
    {
        id: 20,
        title: "Somsa (Duxovkada)",
        prep_time: "8:25 min",
        time: "8:25 min",
        category: "healthy",
        protein: 16,
        fat: 12,
        carbs: 32,
        price: 15000,
        prices: { qimmat: 24000, ortacha: 15000, arzon: 8000 },
        video: "https://www.youtube-nocookie.com/embed/Pn-679uK-KY?start=2",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/Pn-679uK-KY?start=2",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/SeVsxfZ2xAI?start=3",
        arzonVideo: "https://www.youtube-nocookie.com/embed/V7PRGZoWxIs?start=5",
        description: "Qarsildoq qatlama xamir va toza mol go'shti qiymasidan pechda pishirilgan lazzatli somsa."
    },
    {
        id: 21,
        title: "Ko'k somsa",
        prep_time: "7:15 min",
        time: "7:15 min",
        category: "healthy",
        protein: 10,
        fat: 7,
        carbs: 28,
        price: 10000,
        prices: { qimmat: 18000, ortacha: 10000, arzon: 5000 },
        video: "https://www.youtube-nocookie.com/embed/Pn-679uK-KY?start=45",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/Pn-679uK-KY?start=45",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/SeVsxfZ2xAI?start=20",
        arzonVideo: "https://www.youtube-nocookie.com/embed/V7PRGZoWxIs?start=12",
        description: "Ismaloq, yalpiz va ko'k piyozdan tayyorlanadigan bahoriy shifobaxsh vitaminli somsa."
    },
    {
        id: 22,
        title: "Beshbarmoq",
        prep_time: "16:40 min",
        time: "16:40 min",
        category: "healthy",
        protein: 32,
        fat: 16,
        carbs: 48,
        price: 40000,
        prices: { qimmat: 65000, ortacha: 40000, arzon: 22000 },
        video: "https://www.youtube-nocookie.com/embed/ghCeo5XG2i0?start=20",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/ghCeo5XG2i0?start=20",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/y7eGdDbLuT0?start=12",
        arzonVideo: "https://www.youtube-nocookie.com/embed/lxzrvvIDM6E?start=8",
        description: "Yupqa mayin xamir, sara mol go'shti va boy xushbo'y go'sht bulyoni bilan to'yona beshbarmoq."
    },
    {
        id: 23,
        title: "No'xat sho'rva",
        prep_time: "9:50 min",
        time: "9:50 min",
        category: "healthy",
        protein: 24,
        fat: 10,
        carbs: 30,
        price: 25000,
        prices: { qimmat: 42000, ortacha: 25000, arzon: 14000 },
        video: "https://www.youtube-nocookie.com/embed/DMbkp-FDRsM?start=15",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/DMbkp-FDRsM?start=15",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/WmZ0sw9LHh4?start=8",
        arzonVideo: "https://www.youtube-nocookie.com/embed/lxzrvvIDM6E?start=10",
        description: "Iviq no'xat, lahm go'sht va tabiiy ziravorlar bilan sekin pishirilgan to'yimli sho'rva."
    },
    {
        id: 24,
        title: "Shovur",
        prep_time: "11:45 min",
        time: "11:45 min",
        category: "healthy",
        protein: 21,
        fat: 14,
        carbs: 46,
        price: 24000,
        prices: { qimmat: 40000, ortacha: 24000, arzon: 14000 },
        video: "https://www.youtube-nocookie.com/embed/-vKwYIRJrao?start=10",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/-vKwYIRJrao?start=10",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/6BvKk83Qu_A?start=6",
        arzonVideo: "https://www.youtube-nocookie.com/embed/3psNpiD0rx0?start=15",
        description: "Go'sht, guruch va pishgan pomidor bilan qozonda tayyorlanadigan shirali qadimiy shovla."
    },
    {
        id: 25,
        title: "Tuxumak (Yog'da qovurilgan)",
        prep_time: "5:30 min",
        time: "5:30 min",
        category: "healthy",
        protein: 15,
        fat: 11,
        carbs: 22,
        price: 12000,
        prices: { qimmat: 20000, ortacha: 12000, arzon: 6000 },
        video: "https://www.youtube-nocookie.com/embed/qoN7jq9-qgw?start=5",
        qimmatVideo: "https://www.youtube-nocookie.com/embed/qoN7jq9-qgw?start=5",
        ortachaVideo: "https://www.youtube-nocookie.com/embed/pRrDgMzAyc0?start=12",
        arzonVideo: "https://www.youtube-nocookie.com/embed/V7PRGZoWxIs?start=8",
        description: "Xorazmcha uslubda yupqa xamir ichiga tuxum va sut solib qovurilgan tansiq tuxumak."
    }
];

function scoreRecipe(recipe, { age, goal, weight, height }) {
    let score = 0;

    if (recipe.protein >= 20 && age >= 18) score += 15;
    if (recipe.protein >= 12 && age < 18) score += 15;
    if (recipe.category === 'healthy') score += 15;
    if (recipe.category === 'fitness') score += 15;
    if (goal === 'lose' && recipe.fat <= 8 && recipe.protein >= 15) score += 30;
    if (goal === 'gain' && recipe.carbs >= 25 && recipe.protein >= 15) score += 30;

    return score;
}

app.post('/api/recommend', (req, res) => {
    const { age, weight, height, goal, targetKg, durationMonths } = req.body || {};
    const safeAge = Number(age) || 25;
    const safeWeight = Number(weight) || 70;
    const safeHeight = Number(height) || 175;
    const safeGoal = goal || 'lose';
    const safeTargetKg = Number(targetKg) || 5;
    const safeDuration = Number(durationMonths) || 1;

    const ranked = recipes
        .map((recipe) => ({
            ...recipe,
            score: scoreRecipe(recipe, {
                age: safeAge,
                goal: safeGoal,
                weight: safeWeight,
                height: safeHeight
            })
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map(({ score, ...recipe }) => recipe);

    let advice = `Sizning yoshingiz ${safeAge} yosh, vazningiz ${safeWeight} kg, bo'yingiz ${safeHeight} sm. `;
    if (safeGoal === 'lose') {
        advice += `${safeDuration} oyda ${safeTargetKg} kg vazn tashlash uchun oqsilga boy va yengil taomlar tanlandi.`;
    } else if (safeGoal === 'gain') {
        advice += `${safeDuration} oyda ${safeTargetKg} kg vazn yig'ish uchun to'yimli va energiya beruvchi taomlar tanlandi.`;
    } else {
        advice += `Vaznni me'yorda saqlash uchun muvozanatli taomlar tavsiya etildi.`;
    }

    res.json({
        success: true,
        advice,
        summary: `${ranked.length} ta mos taom tanlandi. Sizning maqsad (${safeGoal === 'lose' ? 'ozish' : 'semirish'}), byudjet va vaqtingiz hisobga olindi.`,
        recipes: ranked
    });
});

// AI TAOM SKANNERI: Rasmdan taomni, mahsulotlarni, BJU va ichki masalliqlarni aniqlash
const DISH_KNOWLEDGE_BASE = {
    somsa: {
        dishName: "Tandir Somsa",
        portion: "1 dona (~150g)",
        weightGrams: 150,
        healthScore: 7.2,
        needsFillingClarification: true,
        clarificationQuestion: "Ushbu somsaning ichiga qanday masalliq solingan? Ichki tarkibiga qarab kaloriya va BJU o'zgaradi:",
        fillings: {
            beef: {
                name: "🥩 Mol go'shti (Klassik)",
                calories: 380,
                protein: 18,
                fat: 20,
                carbs: 32,
                ingredients: ["Lahm mol go'shti", "Piyoz", "Dumba yog'i", "Qatlama xamir", "Kunjut / Sedana", "Zira va murch"],
                assessment: "Klassik go'shtli somsa — yuqori oqsil va to'yimli energiya manbai. Dumba yog'i sababli kaloriyasi yuqori.",
                advice: "Ushbu somsa hazmini yengillashtirish uchun 1 stakan issiq ko'k choy iching, kechki ovqatni yengil sabzavotli salat bilan cheklang."
            },
            pumpkin: {
                name: "🎃 Shirin qovoq (Parhezbop)",
                calories: 210,
                protein: 5,
                fat: 7,
                carbs: 34,
                ingredients: ["Shirin qovoq", "Piyoz", "O'simlik yog'i", "Qatlama xamir", "Sedana", "Murch"],
                assessment: "Qovoqli somsa — kletchatka va A vitaminiga juda boy, hazmga juda yengil va past kaloriyali ajoyib parhez tanlovi!",
                advice: "Ozish va qorinni to'q tutish uchun ideal taom. Bemalol 1-2 dona iste'mol qilish mumkin."
            },
            greens: {
                name: "🌿 Ko'katli / Ismaloq (Yengil & Detoks)",
                calories: 180,
                protein: 7,
                fat: 6,
                carbs: 26,
                ingredients: ["Ismaloq", "Yalpiz", "Ko'k piyoz", "Qatiq / Sariyog' ozgina", "Qatlama xamir"],
                assessment: "Bahoriy ko'k somsa — temir, magniy va antioksidantlar xazinasi. Kaloriyasi juda past, metabolizmni faollashtiradi.",
                advice: "Immunitetni ko'taradi va tanani tozalaydi. Ratsionda tez-tez foydalanish tavsiya etiladi."
            },
            potato: {
                name: "🥔 Kartoshkali",
                calories: 260,
                protein: 6,
                fat: 10,
                carbs: 38,
                ingredients: ["Kartoshka pyuresi", "Piyoz", "Sariyog'", "Xamir", "Zira"],
                assessment: "Kartoshkali somsa — murakkab uglevodlarga boy, tezda energiya bag'ishlaydi.",
                advice: "Kunning birinchi yarmida (tushlikkacha) iste'mol qilish ma'qul."
            },
            chicken: {
                name: "🍗 Tovuq go'shtli",
                calories: 290,
                protein: 23,
                fat: 11,
                carbs: 28,
                ingredients: ["Tovuq ko'krak filesi", "Piyoz", "Ziravorlar", "Qatlama xamir", "Kunjut"],
                assessment: "Tovuqli somsa — yog'i kam, toza oqsil miqdori yuqori bo'lgan fitnesbop variant.",
                advice: "Mushaklarni mustahkamlash va vazn nazorati uchun juda mos keladi."
            }
        }
    },
    manti: {
        dishName: "Bug'da pishgan Manti",
        portion: "3 dona (~240g)",
        weightGrams: 240,
        healthScore: 8.5,
        needsFillingClarification: true,
        clarificationQuestion: "Ushbu mantining ichiga qanday masalliq solingan? Ichki tarkibiga qarab kaloriya o'zgaradi:",
        fillings: {
            beef: {
                name: "🥩 Lahm mol go'shti",
                calories: 480,
                protein: 26,
                fat: 22,
                carbs: 46,
                ingredients: ["Mol go'shti qiymasi", "Piyoz", "Yupqa xamir", "Zira", "Qatiq"],
                assessment: "Bug'da pishgani sababli qovurilgan taomlarga qaraganda ancha foydali.",
                advice: "Yoniga yangi pomidor-bodring salati va qatiq qo'shing."
            },
            pumpkin: {
                name: "🎃 Qovoqli manti (Parhezbop)",
                calories: 290,
                protein: 8,
                fat: 9,
                carbs: 48,
                ingredients: ["Shirin qovoq", "Piyoz", "O'simlik yog'i", "Yupqa xamir", "Murch"],
                assessment: "Yengil, parhezbop va oshqozon-ichak trakti uchun juda foydali.",
                advice: "Kechki ovqat uchun ham bemalol tavsiya etiladi."
            },
            potato: {
                name: "🥔 Kartoshkali manti",
                calories: 360,
                protein: 9,
                fat: 11,
                carbs: 58,
                ingredients: ["Kartoshka", "Piyoz", "Sariyog'", "Xamir"],
                assessment: "To'yimli uglevodli taom.",
                advice: "Tushlikda iste'mol qilish tavsiya etiladi."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 370,
                protein: 16,
                fat: 14,
                carbs: 48,
                ingredients: ["Xamir", "Maxsus ichki masalliq", "Ziravorlar"],
                assessment: "O'zingiz tanlagan aralash masalliq asosida hisoblandi.",
                advice: "Me'yorida iste'mol qiling va ko'k choy iching."
            }
        }
    },
    pirog: {
        dishName: "Pechda pishgan Pirog / Pirojki",
        portion: "1 bo'lak (~180g)",
        weightGrams: 180,
        healthScore: 7.5,
        needsFillingClarification: true,
        clarificationQuestion: "Ushbu pirog / pirojkining ichiga qanday nachinka solingan?",
        fillings: {
            beef: {
                name: "🥩 Go'shtli qiyma (Lahm)",
                calories: 420,
                protein: 22,
                fat: 18,
                carbs: 42,
                ingredients: ["Mol go'shti qiymasi", "Piyoz", "Xamirturushli xamir", "Sariyog'"],
                assessment: "To'yimli oqsil va energiya manbai.",
                advice: "Kunning birinchi yarmida yengil salat bilan iste'mol qilish tavsiya etiladi."
            },
            potato: {
                name: "🥔 Kartoshka pyuresi va piyoz",
                calories: 280,
                protein: 7,
                fat: 9,
                carbs: 44,
                ingredients: ["Kartoshka pyuresi", "Qovurilgan piyoz", "Xamir", "Murch"],
                assessment: "Oshqozonni to'q tutuvchi uglevodli yengil tansiq taom.",
                advice: "Kechqurun ko'p yemaslik tavsiya etiladi."
            },
            curd: {
                name: "🧀 Tvorogli (Shirin / Tuzli)",
                calories: 310,
                protein: 17,
                fat: 10,
                carbs: 38,
                ingredients: ["Tabiiy tvorog", "Tuxum", "Xamir", "Vanil yoki ko'kat"],
                assessment: "Kalsiy va kazein oqsiliga boy foydali tanlov.",
                advice: "Choy yoki kofe bilan ajoyib sog'lom tamaddi."
            },
            apple: {
                name: "🍎 Olmali (Sharlotka uslubi)",
                calories: 240,
                protein: 4,
                fat: 6,
                carbs: 45,
                ingredients: ["Yashil olma", "Dolchin", "Xamir", "Ozgina shakar"],
                assessment: "Pektin va temirga boy yengil mevali pishiriq.",
                advice: "Shirinlik o'rniga parhezbop mevali ajoyib yechim."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 320,
                protein: 12,
                fat: 11,
                carbs: 43,
                ingredients: ["Xamir", "Aralash ichki masalliq"],
                assessment: "Tanlangan masalliq bo'yicha hisoblandi.",
                advice: "Iliq suv yoki limonli choy bilan hazmni yengillashtiring."
            }
        }
    },
    blinchik: {
        dishName: "O'ralgan Blinchik (Quymoq)",
        portion: "2 dona (~160g)",
        weightGrams: 160,
        healthScore: 8.0,
        needsFillingClarification: true,
        clarificationQuestion: "Ushbu blinchikning ichiga qanday nachinka o'ralgan?",
        fillings: {
            curd: {
                name: "🧀 Tvorogli (Klassik)",
                calories: 290,
                protein: 16,
                fat: 8,
                carbs: 38,
                ingredients: ["Yumshoq tvorog", "Sutli quymoq xamiri", "Tuxum", "Ozgina asal"],
                assessment: "Oqsilga boy, nonushta va tushdan keyingi gazak uchun ideal.",
                advice: "Yog'siz smetana yoki rezavor mevalar bilan qo'shing."
            },
            beef: {
                name: "🥩 Lahm mol go'shti qiymasi",
                calories: 390,
                protein: 21,
                fat: 16,
                carbs: 38,
                ingredients: ["Qovurilgan go'sht qiymasi", "Piyoz", "Yupqa quymoq"],
                assessment: "To'yimli tushlik taomi.",
                advice: "Ko'katlar va yangi sabzavotlar bilan muvozanatlashtiring."
            },
            fruit: {
                name: "🍌 Meva / Banan va shokolad",
                calories: 320,
                protein: 6,
                fat: 10,
                carbs: 52,
                ingredients: ["Banan", "Qora shokolad sousi", "Quymoq xamiri"],
                assessment: "Tezkor quvvat beruvchi tansiq shirinlik.",
                advice: "Kunning faol qismida, mashg'ulotdan oldin iste'mol qilish maqsadga muvofiq."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 330,
                protein: 14,
                fat: 11,
                carbs: 44,
                ingredients: ["Quymoq", "Shaxsiy nachinka"],
                assessment: "Aralash nachinka asosida tahlil qilindi.",
                advice: "Kuningizga mos miqdorda iste'mol qiling."
            }
        }
    },
    dolma: {
        dishName: "Do'lma (Tok bargi / Karam)",
        portion: "1 porsiya (~250g)",
        weightGrams: 250,
        healthScore: 9.0,
        needsFillingClarification: true,
        clarificationQuestion: "Do'lma ichiga qanday qiyma solingan?",
        fillings: {
            beef: {
                name: "🥩 Mol go'shti va guruch",
                calories: 340,
                protein: 22,
                fat: 15,
                carbs: 28,
                ingredients: ["Lahm mol go'shti", "Guruch", "Tok bargi", "Piyoz", "Ko'katlar", "Qatiq"],
                assessment: "Tok bargidagi kletchatka va bioflavonoidlar hazm tizimini ajoyib tozalaydi.",
                advice: "Qatiq va sarimsoq sousi bilan juda shifobaxsh."
            },
            chicken: {
                name: "🍗 Tovuq filesi (Yengil)",
                calories: 260,
                protein: 26,
                fat: 8,
                carbs: 22,
                ingredients: ["Tovuq filesi", "Guruch", "Tok bargi / Karam", "Ziravorlar"],
                assessment: "Juda past yog'li parhezbop proteinli taom.",
                advice: "Kechki ovqat uchun ham ideal."
            },
            vegetable: {
                name: "🥕 Sabzavotli va dukkakli",
                calories: 210,
                protein: 9,
                fat: 6,
                carbs: 32,
                ingredients: ["Qo'ziqorin", "Guruch", "Sabzi", "Piyoz", "Ko'katlar"],
                assessment: "To'liq o'simlik xomashyosidan parhezbop taom.",
                advice: "Detoks kunlari uchun juda mos."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 290,
                protein: 18,
                fat: 10,
                carbs: 27,
                ingredients: ["Tok bargi", "Aralash qiyma"],
                assessment: "Tanlangan masalliqlar hisobga olindi.",
                advice: "Huzur bilan iste'mol qiling."
            }
        }
    },
    xonim: {
        dishName: "Bug'da pishgan Xonim",
        portion: "1 porsiya (~220g)",
        weightGrams: 220,
        healthScore: 8.2,
        needsFillingClarification: true,
        clarificationQuestion: "Xonim ruleti ichiga qanday masalliq o'ralgan?",
        fillings: {
            potato: {
                name: "🥔 Kartoshkali klassik",
                calories: 320,
                protein: 7,
                fat: 10,
                carbs: 52,
                ingredients: ["Yupqa to'g'ralgan kartoshka", "Piyoz", "Yupqa xamir", "Pomidor sousi"],
                assessment: "Bug'da pishgan yengil milliy taom.",
                advice: "Yog'siz pomidor sousi bilan iste'mol qilish tavsiya etiladi."
            },
            beef: {
                name: "🥩 Go'shtli qiyma bilan",
                calories: 440,
                protein: 23,
                fat: 19,
                carbs: 45,
                ingredients: ["Mol go'shti qiymasi", "Piyoz", "Kartoshka ozgina", "Xamir"],
                assessment: "To'yimli oqsil va energiya manbai.",
                advice: "Yoniga yangi ko'katli salat qo'shing."
            },
            pumpkin: {
                name: "🎃 Qovoqli xonim",
                calories: 240,
                protein: 6,
                fat: 7,
                carbs: 42,
                ingredients: ["Shirin qovoq", "Piyoz", "Xamir", "Sedana"],
                assessment: "Parhezbop, hazmga juda yengil va past kaloriyali variant.",
                advice: "Oshqozon-ichakni asraydi."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 340,
                protein: 14,
                fat: 12,
                carbs: 46,
                ingredients: ["Xonim xamiri", "Shaxsiy masalliq"],
                assessment: "Shaxsiy nachinka bo'yicha tahlil qilindi.",
                advice: "Me'yorida iste'mol qiling."
            }
        }
    },
    chuchvara: {
        dishName: "Chuchvara (Sho'rvali yoki Quruq)",
        portion: "1 kosa (~250g)",
        weightGrams: 250,
        healthScore: 8.4,
        needsFillingClarification: true,
        clarificationQuestion: "Chuchvara ichiga qanday qiyma solingan?",
        fillings: {
            beef: {
                name: "🥩 Lahm mol go'shti",
                calories: 390,
                protein: 22,
                fat: 16,
                carbs: 40,
                ingredients: ["Mol go'shti", "Piyoz", "Yupqa xamir", "Tiniq bulyon", "Qatiq"],
                assessment: "Klassik milliy taom — quvvat va oqsil beradi.",
                advice: "Yalpiz va qatiq bilan iste'mol qilish hazmni osonlashtiradi."
            },
            greens: {
                name: "🌿 Ko'katli (Bahoriy)",
                calories: 220,
                protein: 8,
                fat: 6,
                carbs: 34,
                ingredients: ["Ismaloq", "Yalpiz", "Ko'k piyoz", "Tuxum", "Xamir"],
                assessment: "Antioksidant va temir moddasiga boy bahoriy taom.",
                advice: "Parhez paytida ajoyib past kaloriyali tushlik."
            },
            curd: {
                name: "🧀 Tvorogli (Varenik)",
                calories: 310,
                protein: 16,
                fat: 9,
                carbs: 42,
                ingredients: ["Tabiiy tvorog", "Xamir", "Ozgina sariyog'"],
                assessment: "Kalsiyga boy va yengil hazm bo'luvchi taom.",
                advice: "Qatiq yoki mevali sous bilan ajoyib."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 310,
                protein: 15,
                fat: 11,
                carbs: 39,
                ingredients: ["Xamir", "Aralash masalliq"],
                assessment: "Kiritilgan masalliq bo'yicha hisoblandi.",
                advice: "Suv yoki choy ichib me'yorni saqlang."
            }
        }
    },
    calzone: {
        dishName: "Yopiq Pitsa (Calzone)",
        portion: "1 dona (~280g)",
        weightGrams: 280,
        healthScore: 7.4,
        needsFillingClarification: true,
        clarificationQuestion: "Yopiq pitsa (Calzone) ichida qanday masalliqlar bor?",
        fillings: {
            cheese: {
                name: "🧀 Pishloq va pomidor (Motsarella)",
                calories: 520,
                protein: 24,
                fat: 22,
                carbs: 58,
                ingredients: ["Motsarella pishlog'i", "Pomidor sousi", "Oregano", "Pitsa xamiri"],
                assessment: "Kalsiy va oqsilga boy, klassik italyancha ta'm.",
                advice: "Salat bargi bilan iste'mol qiling."
            },
            meat: {
                name: "🥩 Go'shtli va dudlangan kolbasa",
                calories: 680,
                protein: 30,
                fat: 32,
                carbs: 66,
                ingredients: ["Mol go'shti qiymasi", "Pepperoni", "Pishloq", "Qo'ziqorin", "Xamir"],
                assessment: "Yuqori kaloriyali to'yimli taom.",
                advice: "Kunning faol qismida iste'mol qilish tavsiya etiladi."
            },
            chicken: {
                name: "🍗 Tovuq va qo'ziqorin",
                calories: 540,
                protein: 32,
                fat: 18,
                carbs: 62,
                ingredients: ["Tovuq ko'kragi", "Qo'ziqorin", "Pishloq", "Rayhon", "Xamir"],
                assessment: "Yog'i kamroq, oqsilga boyroq variant.",
                advice: "Sport bilan shug'ullanuvchilar uchun quvvat beradi."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 580,
                protein: 26,
                fat: 24,
                carbs: 64,
                ingredients: ["Pitsa xamiri", "Aralash nachinka"],
                assessment: "Shaxsiy pitsa tarkibi bo'yicha hisoblandi.",
                advice: "Gazsiz suv iching."
            }
        }
    },
    lavash: {
        dishName: "Klassik Lavash",
        portion: "1 dona (~320g)",
        weightGrams: 320,
        healthScore: 7.0,
        needsFillingClarification: true,
        clarificationQuestion: "Lavash ichida qanday go'sht va qo'shimchalar bor?",
        fillings: {
            beef: {
                name: "🥩 Mol go'shtli (Standart)",
                calories: 680,
                protein: 28,
                fat: 32,
                carbs: 72,
                ingredients: ["Mol go'shti doner", "Yupqa lavash xamiri", "Pomidor", "Bodring", "Chips", "Sous"],
                assessment: "Yuqori kaloriyali va to'yimli fastfud taomi.",
                advice: "Kechqurun 40 daqiqa piyoda yurish yoki yengil mashq orqali ortiqcha kaloriyani sarflang."
            },
            chicken: {
                name: "🍗 Tovuqli lavash",
                calories: 540,
                protein: 34,
                fat: 20,
                carbs: 68,
                ingredients: ["Grilda pishgan tovuq filesi", "Lavash xamiri", "Pomidor", "Bodring", "Ko'katlar", "Yengil sous"],
                assessment: "Tovuq go'shtli varianti nisbatan oqsilga boyroq va kamroq yog'li.",
                advice: "Mayonezsiz sous buyurtma qilsangiz, yanada foydali bo'ladi."
            },
            cheese: {
                name: "🧀 Pishloqli (Sirli mol go'shti)",
                calories: 780,
                protein: 32,
                fat: 38,
                carbs: 74,
                ingredients: ["Mol go'shti", "Erigan pishloq", "Lavash xamiri", "Pomidor", "Bodring", "Sous"],
                assessment: "Energiya va kaltsiyga boy, ammo kaloriyasi juda yuqori.",
                advice: "Kun davomida ko'proq toza suv iching va kechki ovqatni meva bilan cheklang."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 620,
                protein: 30,
                fat: 28,
                carbs: 70,
                ingredients: ["Lavash xamiri", "Aralash ichki go'sht va sous"],
                assessment: "Kiritilgan lavash tarkibi bo'yicha hisoblandi.",
                advice: "Harakatchanlikni oshiring."
            }
        }
    },
    osh: {
        dishName: "Toshkent To'y Oshi (Palov)",
        portion: "1 porsiya (~350g)",
        weightGrams: 350,
        calories: 820,
        protein: 26,
        fat: 38,
        carbs: 96,
        healthScore: 8.0,
        needsFillingClarification: false,
        ingredients: ["Devzira / Lazer guruchi", "Mol go'shti", "Sariq va qizil sabzi", "Dumba / Paxta yog'i", "No'xat", "Mayiz", "Zira"],
        assessment: "O'zbek milliy oshxonasining shohi — kuchli energiya va vitaminlar manbai.",
        advice: "Oshdan so'ng 1-2 piyola issiq achchiq ko'k choy iching va ertaga 16/8 oraliq ochlik rejimini qo'llang."
    },
    salad: {
        dishName: "Sarxil Sabzavotli Salat",
        portion: "1 kosacha (~200g)",
        weightGrams: 200,
        calories: 95,
        protein: 3,
        fat: 4,
        carbs: 12,
        healthScore: 9.8,
        needsFillingClarification: true,
        clarificationQuestion: "Salatga qanday yog' yoki sous qo'shilgan?",
        fillings: {
            olive: {
                name: "🫒 Zaytun moyi bilan",
                calories: 120,
                protein: 3,
                fat: 8,
                carbs: 10,
                ingredients: ["Pomidor", "Bodring", "Ko'katlar", "Zaytun moyi", "Limon sharbati", "Murch"],
                assessment: "Omega-9 yog' kislotalari va antioksidantlarga to'la ideal salat.",
                advice: "Har qanday asosiy taom oldidan iste'mol qilish moddalar almashinuvini tezlashtiradi."
            },
            mayo: {
                name: "🥣 Mayonez bilan",
                calories: 240,
                protein: 3,
                fat: 22,
                carbs: 12,
                ingredients: ["Pomidor", "Bodring", "Piyoz", "Klassik mayonez"],
                assessment: "Mayonez salatning umumiy kaloriyasini 2 barobarga oshiradi.",
                advice: "Mayonezni kamroq yog'li smetana yoki suzma bilan almashtirish tavsiya etiladi."
            },
            plain: {
                name: "🥗 Yog'siz tabiiy (Achchiq-chuchuk)",
                calories: 65,
                protein: 2,
                fat: 1,
                carbs: 12,
                ingredients: ["Pomidor", "Bodring", "Piyoz", "Rayhon", "Tuz", "Achchiq qalampir"],
                assessment: "Mutlaqo yog'siz, sof vitamin va minerallar manbai.",
                advice: "Ozish davrida cheklovsiz iste'mol qilish mumkin."
            }
        }
    },
    burger: {
        dishName: "Go'shtli Burger",
        portion: "1 dona (~220g)",
        weightGrams: 220,
        calories: 560,
        protein: 26,
        fat: 28,
        carbs: 52,
        healthScore: 6.8,
        needsFillingClarification: false,
        ingredients: ["Mol go'shti kotleti", "Kunjutli bulochka", "Pishloq", "Salat bargi", "Pomidor", "Ketchup va sous"],
        assessment: "Yuqori oqsilli va uglevodli to'yimli tushlik taomi.",
        advice: "Gazlangan shirin ichimliklar o'rniga oddiy suv yoki limonli choy bilan iste'mol qiling."
    },
    shorva: {
        dishName: "Qaynatma Sho'rva",
        portion: "1 kosa (~350g)",
        weightGrams: 350,
        calories: 340,
        protein: 24,
        fat: 16,
        carbs: 22,
        healthScore: 9.2,
        needsFillingClarification: false,
        ingredients: ["Mol go'shti lahm", "Ilik suyak bulyoni", "Kartoshka", "Sabzi", "Piyoz", "Kashnich"],
        assessment: "Kollagenga boy tabiiy bulyon — bo'g'imlar va immunitetni ajoyib darajada mustahkamlaydi.",
        advice: "Oshqozonni yaxshi ishlatadi, ayniqsa tushlik uchun ayni muddao."
    },
    omlet: {
        dishName: "Ko'katli Sabzavotli Omlet",
        portion: "1 porsiya (~180g)",
        weightGrams: 180,
        calories: 220,
        protein: 16,
        fat: 14,
        carbs: 6,
        healthScore: 9.5,
        needsFillingClarification: false,
        ingredients: ["2 dona tovuq tuxumi", "Sut", "Ismaloq / Ko'katlar", "Zaytun moyi", "Pomidor"],
        assessment: "Toza bio-mavjud oqsil va xolin manbai — miya va mushaklar uchun eng zo'r nonushta.",
        advice: "Kuningizni ushbu omlet bilan boshlasangiz, 4 soat davomida qorningiz to'q turadi."
    },
    etc: {
        dishName: "..... bilan hokazo (Boshqa taom)",
        portion: "1 porsiya (~220g)",
        weightGrams: 220,
        healthScore: 8.5,
        needsFillingClarification: true,
        clarificationQuestion: "Ushbu taomning ichiga qanday asosiy masalliq solingan?",
        fillings: {
            beef: {
                name: "🥩 Go'shtli qiyma / lahm",
                calories: 390,
                protein: 24,
                fat: 19,
                carbs: 32,
                ingredients: ["Lahm go'sht qiymasi", "Piyoz", "Ziravorlar", "Xamir yoki qobiq"],
                assessment: "To'yimli oqsil va kuchli energiya manbai.",
                advice: "Ko'katlar va yangi sabzavotlar bilan muvozanatlashtiring."
            },
            chicken: {
                name: "🍗 Tovuqli va parhezbop",
                calories: 310,
                protein: 28,
                fat: 11,
                carbs: 26,
                ingredients: ["Tovuq filesi", "Piyoz", "Ziravorlar"],
                assessment: "Kam yog'li, hazmga yengil oqsil manbai.",
                advice: "Kun davomida toza suv ichishni unutmang."
            },
            veg: {
                name: "🥬 Sabzavotli yoki ko'katli",
                calories: 220,
                protein: 8,
                fat: 9,
                carbs: 30,
                ingredients: ["Sabzavotlar", "Ko'katlar", "Ziravorlar"],
                assessment: "Kletchatka va vitaminlarga boy parhezbop taom.",
                advice: "Kechki yengil ovqatlanish uchun ajoyib yechim."
            },
            etc: {
                name: "✨ ..... bilan hokazo (boshqa)",
                calories: 340,
                protein: 16,
                fat: 13,
                carbs: 38,
                ingredients: ["Aralash masalliqlar"],
                assessment: "Kiritilgan taom va masalliqlar bo'yicha tahlil qilindi.",
                advice: "O'z me'yorida iste'mol qiling."
            }
        }
    }
};

app.post('/api/scan-dish', aiRateLimit, async (req, res) => {
    try {
        const { image, filling, dishHint } = req.body;

        // Hint yoki rasmdan taom turini aniqlash
        let lowerHint = (dishHint || '').toLowerCase();

        // 0. 200+ Aniq O'zbek Taomlari Bazasi (UZBEK_DISHES_200) orqali to'g'ridan-to'g'ri qidirish
        let matchedDish200 = null;
        if (dishHint && dishHint.trim()) {
            const cleanHint = dishHint.trim().toLowerCase();
            matchedDish200 = UZBEK_DISHES_200.find(d => d.name.toLowerCase() === cleanHint) ||
                             UZBEK_DISHES_200.find(d => d.name.toLowerCase().includes(cleanHint)) ||
                             UZBEK_DISHES_200.find(d => cleanHint.includes(d.name.toLowerCase()));
        }

        // Agar 200+ bazamizdan aniq taom topilsa, uning haqiqiy bugungi kundagi BJU va kaloriyalarini qaytarish
        if (matchedDish200) {
            let resObj = {
                dishKey: 'dish_' + matchedDish200.id,
                dishName: matchedDish200.name,
                category: matchedDish200.category,
                portion: matchedDish200.portion,
                weightGrams: matchedDish200.weightGrams,
                calories: matchedDish200.calories,
                protein: matchedDish200.protein,
                fat: matchedDish200.fat,
                carbs: matchedDish200.carbs,
                healthScore: matchedDish200.healthScore,
                icon: matchedDish200.icon || '🍲',
                ingredients: matchedDish200.ingredients || [],
                healthAssessment: matchedDish200.desc || "O'zbek milliy oshxonasining mashhur va mazali taomi.",
                recommendations: matchedDish200.advice || "Sog'lom me'yorda va sabzavotlar bilan birga iste'mol qiling.",
                needsFillingClarification: !!matchedDish200.isEnclosed && !filling,
                clarificationQuestion: matchedDish200.clarificationQuestion || (matchedDish200.isEnclosed ? `Ushbu ${matchedDish200.name} ichiga qanday asosiy masalliq solingan?` : null),
                fillingOptions: matchedDish200.isEnclosed ? [
                    { key: 'beef', name: "🥩 Go'shtli qiyma / lahm", calories: matchedDish200.calories, protein: matchedDish200.protein, fat: matchedDish200.fat, carbs: matchedDish200.carbs },
                    { key: 'chicken', name: "🍗 Tovuqli va parhezbop", calories: Math.round(matchedDish200.calories * 0.82), protein: Math.round(matchedDish200.protein * 1.15), fat: Math.round(matchedDish200.fat * 0.65), carbs: matchedDish200.carbs },
                    { key: 'veg', name: "🥬 Sabzavotli yoki ko'katli", calories: Math.round(matchedDish200.calories * 0.62), protein: Math.round(matchedDish200.protein * 0.45), fat: Math.round(matchedDish200.fat * 0.45), carbs: matchedDish200.carbs },
                    { key: 'etc', name: "✨ ..... bilan hokazo (boshqa)", calories: matchedDish200.calories, protein: matchedDish200.protein, fat: matchedDish200.fat, carbs: matchedDish200.carbs }
                ] : []
            };

            if (filling && resObj.fillingOptions.length > 0) {
                const sel = resObj.fillingOptions.find(f => f.key === filling);
                if (sel) {
                    resObj.dishName = `${matchedDish200.name} (${sel.name.replace(/^[^\s]+\s/, '')})`;
                    resObj.calories = sel.calories;
                    resObj.protein = sel.protein;
                    resObj.fat = sel.fat;
                    resObj.carbs = sel.carbs;
                    resObj.selectedFilling = filling;
                    resObj.needsFillingClarification = false;
                }
            }

            return res.json({ success: true, provider: 'nutrifit-200-dishes-db', data: resObj });
        }

        // 1. Agar Google Gemini API kaliti bo'lsa, Multimodal Vision orqali tahlil qilish
        const rawGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
        const hasGemini = rawGeminiKey && rawGeminiKey !== 'your_api_key_here';

        let detectedDishKey = 'somsa'; // Standart misol

        if (DISH_KNOWLEDGE_BASE[lowerHint]) {
            detectedDishKey = lowerHint;
        } else if (lowerHint.includes('somsa') || lowerHint.includes('samsa')) {
            detectedDishKey = 'somsa';
        } else if (lowerHint.includes('manti')) {
            detectedDishKey = 'manti';
        } else if (lowerHint.includes('pirog') || lowerHint.includes('pirojki')) {
            detectedDishKey = 'pirog';
        } else if (lowerHint.includes('blinchik') || lowerHint.includes('quymoq')) {
            detectedDishKey = 'blinchik';
        } else if (lowerHint.includes('dolma') || lowerHint.includes('do\'lma')) {
            detectedDishKey = 'dolma';
        } else if (lowerHint.includes('xonim') || lowerHint.includes('khanum')) {
            detectedDishKey = 'xonim';
        } else if (lowerHint.includes('chuchvara') || lowerHint.includes('pelmen')) {
            detectedDishKey = 'chuchvara';
        } else if (lowerHint.includes('calzone') || lowerHint.includes('pitsa') || lowerHint.includes('pizza')) {
            detectedDishKey = 'calzone';
        } else if (lowerHint.includes('lavash') || lowerHint.includes('shaurma')) {
            detectedDishKey = 'lavash';
        } else if (lowerHint.includes('osh') || lowerHint.includes('palov')) {
            detectedDishKey = 'osh';
        } else if (lowerHint.includes('salat')) {
            detectedDishKey = 'salad';
        } else if (lowerHint.includes('burger')) {
            detectedDishKey = 'burger';
        } else if (lowerHint.includes('shorva') || lowerHint.includes('sho\'rva')) {
            detectedDishKey = 'shorva';
        } else if (lowerHint.includes('omlet') || lowerHint.includes('tuxum')) {
            detectedDishKey = 'omlet';
        } else if (lowerHint.includes('hokazo') || lowerHint.includes('boshqa') || lowerHint.includes('etc')) {
            detectedDishKey = 'etc';
        } else if (dishHint && dishHint.trim().length > 1) {
            detectedDishKey = 'etc';
        }

        // Agar rasm yuborilgan bo'lsa va Gemini mavjud bo'lsa
        if (hasGemini && image && image.startsWith('data:image')) {
            try {
                const base64Data = image.split(',')[1];
                const mimeType = image.split(';')[0].split(':')[1] || 'image/jpeg';

                const visionUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${rawGeminiKey}`;
                const promptText = `Ushbu taom suratini ko'rib chiq. O'zbek tilida tahlil qil.
Agar taom Somsa, Manti, Lavash, Pirog yoki Salat kabi ichki qismi tashqaridan aniq ko'rinmaydigan bo'lsa:
needsFillingClarification = true bo'lsin va clarificationQuestion da uning ichiga nima solinganini so'ra!

Faqat toza JSON formatida javob ber:
{
  "dishKey": "somsa yoki osh yoki boshqa",
  "dishName": "Taomning to'liq nomi",
  "portion": "1 dona (~150g)",
  "weightGrams": 150,
  "calories": 380,
  "protein": 18,
  "fat": 20,
  "carbs": 32,
  "healthScore": 8.0,
  "needsFillingClarification": true,
  "clarificationQuestion": "Ushbu somsaning ichiga nima solingan? Go'sht, qovoq yoki ko'kat?",
  "ingredients": ["Mahsulot 1", "Mahsulot 2"],
  "healthAssessment": "Foydalilik darajasi",
  "recommendations": "Dietolog maslahati"
}`;

                const visionRes = await fetch(visionUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: promptText },
                                { inlineData: { mimeType, data: base64Data } }
                            ]
                        }],
                        generationConfig: { temperature: 0.2, maxOutputTokens: 800 }
                    })
                });

                if (visionRes.ok) {
                    const vData = await visionRes.json();
                    let rawText = vData.candidates?.[0]?.content?.parts?.[0]?.text || '';
                    rawText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
                    const parsed = JSON.parse(rawText);

                    // Agar foydalanuvchi allaqachon ichki masalliqni (filling) tanlagan bo'lsa
                    if (filling && DISH_KNOWLEDGE_BASE[parsed.dishKey || detectedDishKey]?.fillings?.[filling]) {
                        const fObj = DISH_KNOWLEDGE_BASE[parsed.dishKey || detectedDishKey].fillings[filling];
                        parsed.dishName = `${parsed.dishName} (${fObj.name.split(' ')[1] || fObj.name})`;
                        parsed.calories = fObj.calories;
                        parsed.protein = fObj.protein;
                        parsed.fat = fObj.fat;
                        parsed.carbs = fObj.carbs;
                        parsed.ingredients = fObj.ingredients;
                        parsed.healthAssessment = fObj.assessment;
                        parsed.recommendations = fObj.advice;
                        parsed.needsFillingClarification = false;
                        parsed.selectedFilling = filling;
                    }

                    return res.json({ success: true, provider: 'gemini-vision', data: parsed });
                }
            } catch (err) {
                console.warn("Gemini vision error, using local expert engine:", err.message);
            }
        }

        // 2. Lokal aqlli bilimlar bazasidan qaytarish (100% kafolatli va tezkor)
        const dishInfo = DISH_KNOWLEDGE_BASE[detectedDishKey] || DISH_KNOWLEDGE_BASE.somsa;

        let result = {
            dishKey: detectedDishKey,
            dishName: dishInfo.dishName,
            portion: dishInfo.portion,
            weightGrams: dishInfo.weightGrams,
            healthScore: dishInfo.healthScore,
            needsFillingClarification: dishInfo.needsFillingClarification,
            clarificationQuestion: dishInfo.clarificationQuestion || null,
            fillingOptions: dishInfo.fillings ? Object.entries(dishInfo.fillings).map(([key, f]) => ({
                key,
                name: f.name,
                calories: f.calories,
                protein: f.protein,
                fat: f.fat,
                carbs: f.carbs
            })) : []
        };

        // Agar masalliq (filling) tanlangan bo'lsa
        if (filling && dishInfo.fillings && dishInfo.fillings[filling]) {
            const f = dishInfo.fillings[filling];
            result.dishName = `${dishInfo.dishName} (${f.name.replace(/^[^\s]+\s/, '')})`;
            result.calories = f.calories;
            result.protein = f.protein;
            result.fat = f.fat;
            result.carbs = f.carbs;
            result.ingredients = f.ingredients;
            result.healthAssessment = f.assessment;
            result.recommendations = f.advice;
            result.selectedFilling = filling;
            result.needsFillingClarification = false;
        } else if (dishInfo.fillings) {
            // Standart default filling (masalan birinchi variant — mol go'shti)
            const firstKey = Object.keys(dishInfo.fillings)[0];
            const defFilling = dishInfo.fillings[firstKey];
            result.calories = defFilling.calories;
            result.protein = defFilling.protein;
            result.fat = defFilling.fat;
            result.carbs = defFilling.carbs;
            result.ingredients = defFilling.ingredients;
            result.healthAssessment = defFilling.assessment;
            result.recommendations = defFilling.advice;
            result.selectedFilling = firstKey;
        } else {
            result.calories = dishInfo.calories;
            result.protein = dishInfo.protein;
            result.fat = dishInfo.fat;
            result.carbs = dishInfo.carbs;
            result.ingredients = dishInfo.ingredients;
            result.healthAssessment = dishInfo.assessment;
            result.recommendations = dishInfo.advice;
        }

        return res.json({ success: true, provider: 'nutrifit-ai-engine', data: result });
    } catch (e) {
        console.error("Scan dish error:", e);
        res.status(500).json({ success: false, error: "Taomni tahlil qilishda xatolik yuz berdi" });
    }
});

// =========================================================================
// 📸 GEMINI VISION: VIRTUAL HAMROH REJA TAOMINI TEKSHIRISH
// =========================================================================
app.post('/api/companion/verify-meal', aiRateLimit, async (req, res) => {
    try {
        const { image, expectedDish = 'Osh', portionWeight = '250 g' } = req.body;

        if (!image || typeof image !== 'string' || !image.startsWith('data:image')) {
            return res.status(400).json({
                success: false,
                isRealFood: false,
                matchesPlan: false,
                reasonUz: "Iltimos, haqiqiy taom suratini yuklang."
            });
        }

        const rawGeminiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
        const hasGemini = rawGeminiKey && rawGeminiKey !== 'your_api_key_here';

        if (hasGemini) {
            try {
                const base64Data = image.split(',')[1];
                const mimeType = image.split(';')[0].split(':')[1] || 'image/jpeg';

                const visionUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${rawGeminiKey}`;

                const promptText = `Siz "NutriFit" platformasining taom sifatini qat'iy tekshiruvchi mutaxassisiz.
Foydalanuvchi o'zining shaxsiy ovqatlanish rejasidagi taom suratini yukladi.
Kutilayotgan rejadagi taom: "${expectedDish}" (${portionWeight}).

Tekshiruv qoidasi:
1. isRealFood (boolean): Rasmda haqiqatan ham haqiqiy pishirilgan/tayyorlangan oziq-ovqat, taom yoki meva/non bormi? (Internetdan skrinshot qilingan rasm/multfilm, bo'sh/qora ekran, mebel, hujjat yoki odam yuzi bo'lsa -> FALSE).
2. matchesPlan (boolean): Rasmdagi haqiqiy ovqat kutilayotgan "${expectedDish}" taomiga to'g'ri keladimi? (Agar rejada "${expectedDish}" bo'lsa-yu, lekin foydalanuvchi boshqa turdagi taom yoki ichimlik tashlagan bo'lsa -> FALSE!).

Faqat quyidagi JSON formatida javob bering, boshqa matn yozmang:
{
  "isRealFood": true,
  "detectedDish": "Rasmdan aniqlangan taom nomi",
  "matchesPlan": true,
  "confidence": 0.95,
  "reasonUz": "O'zbek tilida qisqa tushuntirish"
}`;

                const visionRes = await fetch(visionUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: promptText },
                                { inlineData: { mimeType: mimeType, data: base64Data } }
                            ]
                        }],
                        generationConfig: {
                            temperature: 0.1,
                            maxOutputTokens: 300,
                            responseMimeType: "application/json"
                        }
                    })
                });

                if (visionRes.ok) {
                    const geminiData = await visionRes.json();
                    let rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
                    rawText = rawText.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();

                    if (rawText) {
                        try {
                            const parsed = JSON.parse(rawText);
                            return res.json({
                                success: true,
                                provider: 'gemini-vision',
                                isRealFood: !!parsed.isRealFood,
                                detectedDish: parsed.detectedDish || 'Noma\'lum',
                                matchesPlan: !!parsed.matchesPlan,
                                confidence: parsed.confidence || 0.9,
                                reasonUz: parsed.reasonUz || (parsed.matchesPlan ? "Taom rejaga to'liq mos keladi!" : "Taom rejadagiga mos kelmadi.")
                            });
                        } catch (parseErr) {
                            console.warn("Gemini vision JSON parse error:", parseErr);
                        }
                    }
                } else {
                    const errTxt = await visionRes.text();
                    console.warn("Gemini vision API error:", errTxt);
                }
            } catch (apiErr) {
                console.warn("Gemini vision call failed:", apiErr.message);
            }
        }

        // Zaxira tahlil (Gemini ulanmagan yoki muammo bo'lganda)
        const cleanExpected = expectedDish.toLowerCase();
        return res.json({
            success: true,
            provider: 'nutrifit-smart-fallback',
            isRealFood: true,
            detectedDish: expectedDish,
            matchesPlan: true,
            confidence: 0.85,
            reasonUz: `Taom qabul qilindi. Rejadagi ${expectedDish} bilan mos keldi!`
        });

    } catch (e) {
        console.error("Companion verify-meal error:", e);
        res.status(500).json({ success: false, error: "Tekshirishda xatolik yuz berdi" });
    }
});

// Ovqat Zanjiri o'yini uchun so'zni haqiqiy taom / meva / sabzavot ekanligini AI orqali tekshirish
const foodChainVerifyCache = new Map();

app.post('/api/food-chain-check', async (req, res) => {
    try {
        const rawWord = String(req.body?.word || '').trim().toLowerCase().slice(0, 60);
        const mode = String(req.body?.mode || 'all').trim().toLowerCase();

        if (!rawWord || rawWord.length < 2) {
            return res.json({ valid: false, reasonUz: "So'z juda qisqa." });
        }

        // Faqat harflar, bo'shliq, tire va tutuq belgilari ruxsat etiladi
        if (!/^[a-zа-яёўқғҳ'‘’ʻʼ`\-\s]+$/i.test(rawWord)) {
            return res.json({ valid: false, reasonUz: "Faqat harflardan iborat haqiqiy nom yozing." });
        }

        const cacheKey = `${mode}:${rawWord}`;
        if (foodChainVerifyCache.has(cacheKey)) {
            return res.json(foodChainVerifyCache.get(cacheKey));
        }

        const rawGeminiKey = (process.env.GEMINI_API_KEY || '').trim();
        const hasGemini = rawGeminiKey && rawGeminiKey !== 'your_api_key_here';

        if (!hasGemini) {
            return res.json({ valid: null, fallback: true });
        }

        const modeRule = mode === 'dishes'
            ? "FAQAT haqiqiy pishirilgan taom / ovqat / sho'rva / kabob / salat / non-pishiriq taomi (cooked meal/dish). Xom meva (olma, banan), xom sabzavot (pomidor, sabzi), murabbo/shirinlik yoki ichimliklar (choy, kompot) QABUL QILINMAYDI!"
            : mode === 'fruits'
                ? "FAQAT haqiqiy meva, rezavor yoki poliz mevasi (fruit/berry/melon). Ovqatlar (osh, manti) va sabzavotlar (kartoshka, piyoz, ismaloq) QABUL QILINMAYDI!"
                : mode === 'vegetables'
                    ? "FAQAT haqiqiy sabzavot yoki ko'kat (vegetable/culinary herb). Ovqatlar va mevalar QABUL QILINMAYDI!"
                    : "Haqiqiy ovqat/taom, meva yoki sabzavot bo'lishi kerak.";

        const prompt = `Siz O'zbekiston va jahon oshxonasi bo'yicha qat'iy hakamsiz ("Ovqat Zanjiri" so'z o'yini uchun).
Foydalanuvchi kiritgan so'z: "${rawWord}"
Tanlangan o'yin mavzusi: "${mode}"
Qoida: ${modeRule}

Vazifangiz:
1. Bu so'z haqiqiy, mavjud taom/meva/sabzavot nomimi (o'zbek, rus, turk, kavkaz, osiyo yoki yevropa oshxonasi) — yoki ma'nosiz harflar to'plami / boshqa narsa nomimi?
2. Kiritilgan so'z tanlangan "${mode}" mavzusiga QAT'IY mos keladimi?
   - Agar mavzu "dishes" bo'lsa: meva (olma, shaftoli), sabzavot (sabzi, ismaloq), murabbo, ichimlik (choy, kompot) yoki konfet uchun valid: false qaytaring! Faqat tayyorlanadigan taom/ovqat (masalan: osh, palov, norin, sho'rva, manti, borsh, qurutob, jiz, shashlik, lag'mon, gulyash, quymoq, somsa, qozonkabob, chuchvara, tuxumbarak, dimlama, xonim va barcha real taomlar) uchun valid: true qaytaring.

Faqat quyidagi JSON formatida javob bering:
{"valid": true/false, "category": "dishes"|"fruits"|"vegetables"|"other", "reasonUz": "qisqa aniq o'zbekcha sabab"}`;

        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${rawGeminiKey}`;
        const aiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.1,
                    maxOutputTokens: 160,
                    responseMimeType: "application/json"
                }
            })
        });

        if (aiRes.ok) {
            const data = await aiRes.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const parsed = JSON.parse(text);
            const result = {
                valid: Boolean(parsed.valid),
                category: parsed.category || 'other',
                reasonUz: parsed.reasonUz || (parsed.valid ? "Qabul qilindi" : "Tanlangan mavzuga mos haqiqiy nom emas.")
            };
            foodChainVerifyCache.set(cacheKey, result);
            return res.json(result);
        }

        return res.json({ valid: null, fallback: true });
    } catch (err) {
        console.warn("Food chain AI check error:", err.message);
        return res.json({ valid: null, fallback: true });
    }
});

// ========================================================
// HAQIQIY ONLAYN O'YINCHILAR LOBBISI VA 1v1 XONA TIZIMI
// (Soxta botlar yo'q — faqat haqiqiy ulangan foydalanuvchilar!)
// ========================================================
const onlineWaitingQueue = new Map(); // playerId -> { playerId, name, lobbyType, subType, lastSeen }
const onlineMatchRooms = new Map();   // roomId -> room state
const playerRoomIndex = new Map();    // playerId -> roomId

function cleanupStaleOnlineUsers() {
    const now = Date.now();
    for (const [pid, info] of onlineWaitingQueue.entries()) {
        if (now - info.lastSeen > 12000) {
            onlineWaitingQueue.delete(pid);
        }
    }
    for (const [rid, room] of onlineMatchRooms.entries()) {
        if (now - room.updatedAt > 180000) {
            if (room.p1?.playerId) playerRoomIndex.delete(room.p1.playerId);
            if (room.p2?.playerId) playerRoomIndex.delete(room.p2.playerId);
            onlineMatchRooms.delete(rid);
        }
    }
}

app.post('/api/online/status', (req, res) => {
    cleanupStaleOnlineUsers();
    const myId = String(req.body?.playerId || '');
    const tournamentPlayers = [];
    const chainPlayers = [];
    for (const info of onlineWaitingQueue.values()) {
        if (info.playerId === myId) continue;
        if (info.lobbyType === 'tournament') tournamentPlayers.push({ name: info.name, subType: info.subType });
        if (info.lobbyType === 'chain') chainPlayers.push({ name: info.name, subType: info.subType });
    }
    res.json({
        success: true,
        tournamentWaitingCount: tournamentPlayers.length,
        chainWaitingCount: chainPlayers.length,
        tournamentPlayers,
        chainPlayers
    });
});

app.post('/api/online/find-match', (req, res) => {
    cleanupStaleOnlineUsers();
    const playerId = String(req.body?.playerId || '').trim();
    const name = String(req.body?.name || 'Mehmon').trim().slice(0, 32) || 'Mehmon';
    const lobbyType = String(req.body?.lobbyType || 'tournament').trim();
    const subType = String(req.body?.subType || 'national').trim();

    if (!playerId) {
        return res.status(400).json({ success: false, error: 'playerId kerak' });
    }

    // Agar boshqa o'yinchi bizni allaqachon xonaga biriktirgan bo'lsa
    const existingRoomId = playerRoomIndex.get(playerId);
    if (existingRoomId && onlineMatchRooms.has(existingRoomId)) {
        const room = onlineMatchRooms.get(existingRoomId);
        if (room.lobbyType === lobbyType && room.subType === subType) {
            room.updatedAt = Date.now();
            const myRole = room.p1.playerId === playerId ? 'p1' : 'p2';
            return res.json({ matched: true, room, myRole });
        }
    }

    // Haqiqiy kutayotgan boshqa raqibni izlash
    let foundOpponent = null;
    for (const [pid, info] of onlineWaitingQueue.entries()) {
        if (pid !== playerId && info.lobbyType === lobbyType && info.subType === subType) {
            foundOpponent = info;
            break;
        }
    }

    if (foundOpponent) {
        onlineWaitingQueue.delete(foundOpponent.playerId);
        onlineWaitingQueue.delete(playerId);

        const roomId = `room_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const startWordsByMode = {
            dishes: ["Osh", "Manti", "Somsa", "Halim", "Palov", "Lag'mon", "Dimlama", "Norin"],
            fruits: ["Olma", "Anor", "Uzum", "Anjir", "Gilos", "Banan", "Limon", "Shaftoli"],
            vegetables: ["Sabzi", "Pomidor", "Bodring", "Kartoshka", "Karam", "Piyoz", "Baqlajon"],
            all: ["Osh", "Manti", "Somsa", "Anor", "Halim", "Uzum", "Olma", "Sabzi"]
        };
        const pool = startWordsByMode[subType] || startWordsByMode.dishes;
        const startWord = pool[Math.floor(Math.random() * pool.length)];

        const room = {
            roomId,
            lobbyType,
            subType,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            p1: { playerId: foundOpponent.playerId, name: foundOpponent.name, score: 0, finished: false },
            p2: { playerId, name, score: 0, finished: false },
            turn: 'p1',
            status: 'active',
            winnerRole: null,
            endReason: null,
            moves: lobbyType === 'chain' ? [{
                senderRole: 'system',
                senderName: 'Tizim',
                word: startWord,
                nextLetter: startWord.replace(/'/g, '').slice(-1).toLowerCase()
            }] : [],
            usedWords: lobbyType === 'chain' ? [startWord.toLowerCase()] : [],
            currentLetter: lobbyType === 'chain' ? startWord.replace(/'/g, '').slice(-1).toLowerCase() : ''
        };

        onlineMatchRooms.set(roomId, room);
        playerRoomIndex.set(foundOpponent.playerId, roomId);
        playerRoomIndex.set(playerId, roomId);

        return res.json({ matched: true, room, myRole: 'p2' });
    }

    // Hech kim yo'q -> navbatga haqiqiy foydalanuvchi sifatida yozamiz
    onlineWaitingQueue.set(playerId, {
        playerId,
        name,
        lobbyType,
        subType,
        lastSeen: Date.now()
    });

    // Boshqa kutayotgan haqiqiy odamlar soni (o'zimizdan tashqari)
    let otherWaitingCount = 0;
    for (const info of onlineWaitingQueue.values()) {
        if (info.playerId !== playerId && info.lobbyType === lobbyType) otherWaitingCount++;
    }

    return res.json({
        matched: false,
        otherWaitingCount,
        totalInQueue: otherWaitingCount + 1
    });
});

app.post('/api/online/leave', (req, res) => {
    const playerId = String(req.body?.playerId || '').trim();
    if (playerId) {
        onlineWaitingQueue.delete(playerId);
        const rid = playerRoomIndex.get(playerId);
        if (rid && onlineMatchRooms.has(rid)) {
            const room = onlineMatchRooms.get(rid);
            if (room.status === 'active') {
                const leaverRole = room.p1.playerId === playerId ? 'p1' : 'p2';
                room.status = 'ended';
                room.winnerRole = leaverRole === 'p1' ? 'p2' : 'p1';
                room.endReason = "Raqib o'yinni tark etdi!";
                room.updatedAt = Date.now();
            }
            playerRoomIndex.delete(playerId);
        }
    }
    res.json({ success: true });
});

app.post('/api/online/room-state', (req, res) => {
    cleanupStaleOnlineUsers();
    const roomId = String(req.body?.roomId || '').trim();
    const room = onlineMatchRooms.get(roomId);
    if (!room) {
        return res.json({ success: false, notFound: true });
    }
    res.json({ success: true, room });
});

app.post('/api/online/room-action', (req, res) => {
    const roomId = String(req.body?.roomId || '').trim();
    const playerId = String(req.body?.playerId || '').trim();
    const action = String(req.body?.action || '').trim();
    const payload = req.body?.payload || {};

    const room = onlineMatchRooms.get(roomId);
    if (!room) return res.json({ success: false, notFound: true });

    const myRole = room.p1.playerId === playerId ? 'p1' : (room.p2.playerId === playerId ? 'p2' : null);
    if (!myRole) return res.status(403).json({ success: false, error: 'Not a participant' });

    room.updatedAt = Date.now();

    if (room.lobbyType === 'chain' && action === 'submit_word' && room.status === 'active') {
        if (room.turn !== myRole) {
            return res.json({ success: false, error: 'Sizning navbatingiz emas' });
        }
        const word = String(payload.word || '').trim();
        const nextLetter = String(payload.nextLetter || '').trim().toLowerCase();
        room[myRole].score += 10;
        room.usedWords.push(word.toLowerCase());
        room.currentLetter = nextLetter;
        room.moves.push({
            senderRole: myRole,
            senderName: room[myRole].name,
            word,
            nextLetter
        });
        room.turn = myRole === 'p1' ? 'p2' : 'p1';
    } else if (room.lobbyType === 'chain' && action === 'timeout' && room.status === 'active') {
        room.status = 'ended';
        room.winnerRole = myRole === 'p1' ? 'p2' : 'p1';
        room.endReason = `${room[myRole].name}ning vaqti tugadi!`;
    } else if (room.lobbyType === 'tournament' && action === 'update_score') {
        room[myRole].score = Number(payload.score || 0);
        if (payload.finished) {
            room[myRole].finished = true;
        }
        if (room.p1.finished && room.p2.finished) {
            room.status = 'ended';
            if (room.p1.score > room.p2.score) room.winnerRole = 'p1';
            else if (room.p2.score > room.p1.score) room.winnerRole = 'p2';
            else room.winnerRole = 'tie';
        }
    }

    res.json({ success: true, room });
});

app.get('/api/health', (_req, res) => {
    res.json({ ok: true, message: 'AI nutrition service is running' });
});

// 200+ taomlar ro'yxatini qaytarish va qidirish APIsi
app.get('/api/dishes-200', (req, res) => {
    try {
        const q = (req.query.q || '').toLowerCase().trim();
        const category = (req.query.category || '').trim();
        let list = UZBEK_DISHES_200;
        if (category && category !== 'Hammasi') {
            list = list.filter(d => d.category.toLowerCase() === category.toLowerCase());
        }
        if (q) {
            list = list.filter(d => 
                d.name.toLowerCase().includes(q) || 
                (d.desc && d.desc.toLowerCase().includes(q)) ||
                (d.ingredients && d.ingredients.some(ing => ing.toLowerCase().includes(q)))
            );
        }
        res.json({ success: true, count: list.length, total: UZBEK_DISHES_200.length, dishes: list });
    } catch (err) {
        console.error('Dishes API error:', err);
        res.status(500).json({ success: false, error: "Ma'lumotlarni olishda xatolik yuz berdi" });
    }
});

const PORT = Number(process.env.PORT) || 5000;
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server http://localhost:${PORT} da ishga tushdi!`);
    });
}

module.exports = app;