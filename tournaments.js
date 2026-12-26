/**
 * ============================================================================
 * NutriFit - Turnirlar, Kulinariya O'yinlari va Jamoaviy Bellashuvlar Moduli
 * ============================================================================
 * Funksiyalar:
 * 1. "Ovqat Zanjiri" (Taom Top) 1v1 O'yini:
 *    - Taom / Meva aytish zanjiri (oxirgi harf qoidasi: Osh -> Halim -> Manti).
 *    - 2 kishilik (jonli do'st yoki AI Raqib "Master Oshpaz").
 *    - Vaqt taymeri (20s), so'zlar lug'ati tekshiruvi, takrorlanish nazorati.
 * 2. "Pazandachilik Viktorinasi" (Chef Quiz Duel):
 *    - Ovqatlar qanday pishirilishi, masalliqlar, retseptlar va oshxona sirlari.
 *    - 15 soniya, 4 ta variant, jonli ochko hisoblash.
 * 3. "Guruhlar / Jamoaviy Bellashuv" (Oshxona Gildiyalari):
 *    - Guruhga qo'shilish yoki o'z jamoasini tuzish.
 *    - Jamoaviy reyting va haftalik sovrin jamg'armasi.
 *    - Birgalikdagi kulinariya topshiriqlari.
 * 4. NutriStore bilan integratsiya:
 *    - G'olib bo'lganda 🪙 Coin mukofotlari!
 */

(function () {
    'use strict';

    // =========================================================================
    // 📖 QAT'IY TOIFALANGAN O'ZBEK TAOMLARI, MEVALAR VA SABZAVOTLAR LUG'ATI
    // =========================================================================

    // Bot aytishi mumkin bo'lgan faqat toza, sof o'zbekcha mashhur taomlar (xato/ruscha dublikatlarsiz!)
    const BOT_DISHES = [
        "osh", "oshpalov", "palov", "halim", "manti", "chuchvara", "lag'mon", "norin", "somsa",
        "shashlik", "qovurma", "sho'rva", "mastava", "moshxo'rda", "moshkichiri", "moshava", "dimlama",
        "qozonkabob", "kabob", "tandir kabob", "hasip", "o'rama", "kotlet", "tuxumbarak", "shivit oshi",
        "beshbarmoq", "qazi", "do'lma", "bifshteks", "gulxanim", "xonim", "atala", "sutli osh",
        "bo'tqa", "chalop", "sumalak", "patir", "obi non", "lochira", "yupqa", "bo'g'irsoq",
        "gumma", "pirojki", "lavash", "shaurma", "doner", "pitsa", "burger", "steyk",
        "teftel", "golubtsi", "mampar", "ugra", "xo'rda", "shavla", "qovurdoq", "jiz",
        "okroshka", "borsh", "omlet", "quymoq", "blinchik", "shirguruch", "olivye", "vinegret",
        "sezar", "achichuk", "shakarob", "makaron", "spagetti", "lazanya", "grechka", "ragu",
        "gulyash", "tovuq tabaka", "naggets", "sendvich", "cheburek", "belyash", "qutab",
        "xachapuri", "xinkali", "ramen", "sushi", "funchuza", "pelmen", "kalla pocha",
        "no'xat sho'rva", "qaynatma sho'rva", "ko'za sho'rva", "shakshuka", "dushbara",
        "qovurma baliq", "dimlama tovuq", "qovurma lag'mon", "choyxona palov", "to'y oshi",
        "devzira osh", "yovg'on sho'rva", "zog'ora baliq", "iskandar kabob", "ichak qovurma",
        "urpa", "qurutob", "basma", "bo'g'lama", "siltama", "xash", "yorma oshi",
        "eskalop", "asal quymoq", "imom bayildi", "italyan pastasi", "ikra", "andijon oshi"
    ];

    // O'yinchi uchun kengaytirilgan taomlar bazasi (barcha milliy va jahon taomlari)
    const DISHES_DICTIONARY = Array.from(new Set([
        ...BOT_DISHES,
        "plov", "samsa", "shurpa", "shurva", "katlet", "dolma", "beshbarmak", "shivitoshi",
        "sutliosh", "qozon kabob", "tandir go'sht", "o'pka", "o'pka hasip", "o'rdak qovurma",
        "o'zbek palovi", "o'zbek oshi", "toshkent oshi", "samarqand palovi", "buxoro oshi",
        "xorazm oshi", "andijon oshi", "jizzax somsasi", "olot somsa", "tandir somsa",
        "varaqa somsa", "qatlama somsa", "ko'k somsa", "go'shtli somsa", "tovuqli somsa",
        "qo'y go'shtli sho'rva", "tovuq sho'rva", "baliq sho'rva", "frikadelka sho'rva",
        "mosh sho'rva", "murch sho'rva", "qo'ziqorin sho'rva", "kesma osh", "ugra osh",
        "uyg'ur lag'mon", "cho'zma lag'mon", "suyuq lag'mon", "ko'k barak", "qovoq barak",
        "ismaloq barak", "barak", "karam do'lma", "uzum bargi do'lma", "bulg'ori do'lma",
        "baqlajon do'lma", "lula kabob", "tovuq kabob", "jigar kabob", "adana kabob",
        "qiyma shashlik", "jaz shashlik", "tovuq shashlik", "baliq shashlik", "kabobcha",
        "qaynatma", "qovurilgan baliq", "qovurilgan kartoshka", "kartoshka fri", "kartoshka pyure",
        "pyure", "shirkovoq", "qo'qon patir", "qatlama", "gijda", "shirmoy", "shirmoy non",
        "non", "jizzali non", "go'shtli non", "chalpak", "gulxonim", "frikadelka", "shnitsel",
        "entrekot", "langet", "otbivnaya", "azu", "julien", "julyen", "graten", "zapekanka",
        "befstroganov", "jarkoye", "kuskus", "bulgur", "perlovka", "rizotto", "paelya",
        "kasha", "ovsyanka", "gerkules", "suli bo'tqasi", "mannaya kasha", "yaichnitsa",
        "oladyi", "syrnik", "pankeyk", "tost", "klab sendvich", "gamburger", "chizburger",
        "chikenburger", "hotdog", "tantuni", "giros", "burrito", "tako", "kesadilya",
        "margarita", "pepperoni", "kaltsone", "pasta", "karbonara", "bolonyeze", "fettuchini",
        "ravioli", "vareniki", "pide", "lahmajun", "kofte", "kebab", "xarcho", "shchi",
        "solyanka", "rassolnik", "uxa", "svekolnik", "tarator", "tom yam", "miso", "fo bo",
        "sup", "baqlajon ikra", "kabachki ikra", "achchiq-chuchuk", "grekcha salat",
        "baqlajon salati", "fransuzcha salat", "mujskoy kapriz", "damskiy kapriz", "mimoza",
        "shuba", "krab salati", "tovuqli salat", "sabzavotli salat", "svejiy salat",
        "kimchi", "chimchi", "kimbap", "bibimbap", "kuksu", "kuksi", "xe", "baliq xe",
        "tovuq xe", "roll", "filadelfiya", "kaliforniya", "tempura", "udon", "soba", "dimsam",
        "falafel", "xumus", "tabule", "bozbash", "piti", "naryn", "norin", "qarta", "jigar",
        "tovuq qovurma", "qiyma", "makaron po-flotski", "stripts", "qanotcha", "kurochka",
        "tushonka", "rulet go'shtli", "so'ma", "shovla", "siltama", "ikra",
        "asalli quymoq", "shirin quymoq", "sutli quymoq", "qaymoqli quymoq", "tuxumli quymoq",
        "parmuza", "parmuzda", "merjimek", "ezogelin", "chechevitsa", "yasmiq sho'rva",
        "ismaloq somsa", "qovoq manti", "qovoq somsa", "kartoshka somsa", "qozon somsa",
        "choyxona oshi", "zig'ir osh", "sofi osh", "osh sofi", "qazili osh", "no'xatli osh",
        "mayizli osh", "samarqand oshi", "samarqand noni", "poshsho non", "qovoq sho'rva",
        "sabzavot sho'rva", "karam sho'rva", "shovul sho'rva", "ismaloq sho'rva",
        "guruch bo'tqa", "suli bo'tqa", "qovoq bo'tqa", "mosh bo'tqa", "grechka bo'tqa"
    ]));

    const BOT_FRUITS = [
        "olma", "anor", "anjir", "nok", "shaftoli", "o'rik", "olxo'ri", "gilos", "olcha", "uzum",
        "tarvuz", "qovun", "handalak", "tut", "limon", "apelsin", "mandarin", "banan", "kivi",
        "qulupnay", "malina", "smorodina", "maymunjon", "xurmo", "behi", "avokado", "ananas",
        "greypfrut", "mango", "papayya", "kokos", "laym", "pomelo", "jiyda", "do'lana", "zirk",
        "chilonjiyda", "dovcha", "nektarin", "rambutan"
    ];

    const FRUITS_DICTIONARY = Array.from(new Set([
        ...BOT_FRUITS,
        "hurmo", "avakado", "injir", "zardolu", "tog'olcha", "qoraqat", "qorag'at",
        "klyukva", "chernika", "golubika", "brusnika", "oblepixa", "na'matak", "feyxoa",
        "lichi", "yertut", "mayiz", "turshak", "marakuyya", "guava", "durian", "ryabina",
        "karambola", "kumkvat", "kalina", "mushmula", "figa", "sliva", "yuzu", "irg'ay",
        "irga", "tamarind", "pamela", "jekfrut", "longan", "unabi", "olma", "persik",
        "abrikos", "granat", "ayva", "banan", "mangostin", "liychi", "pomidor emas" // remove non-fruit
    ].filter(x => x !== "pomidor emas")));

    const BOT_VEGETABLES = [
        "kartoshka", "piyoz", "sabzi", "sarimsoq", "pomidor", "bodring", "qalampir", "baqlajon",
        "karam", "gulkaram", "brokkoli", "sholg'om", "turp", "rediska", "lavlagi", "no'xat",
        "mosh", "loviya", "makkajo'xori", "qovoq", "qovoqcha", "kabachki", "zanjabil",
        "kashnich", "ukrop", "shivit", "petrushka", "rayhon", "yalpiz", "ismaloq", "selderey"
    ];

    const VEGETABLES_DICTIONARY = Array.from(new Set([
        ...BOT_VEGETABLES,
        "qizilcha", "patisson", "otquloq", "jambil", "ko'k piyoz", "sarimsoqpiyoz", "rukola",
        "shpinat", "sparja", "artishok", "yerqalampir", "xren", "batat", "oshqovoq", "yasmiq",
        "soya", "bulg'or qalampiri", "achchiq qalampir", "turup", "pekin karami", "qizil karam"
    ]));

    // Bir xil taomning turlicha yozilishlari (dublikat bo'lmasligi uchun: masalan Norin -> Naryn qabul qilinmaydi!)
    const SYNONYM_GROUPS = [
        ["norin", "naryn"],
        ["palov", "plov"],
        ["sho'rva", "shurpa", "shurva"],
        ["somsa", "samsa"],
        ["do'lma", "dolma"],
        ["kotlet", "katlet"],
        ["beshbarmoq", "beshbarmak"],
        ["shivit oshi", "shivitoshi"],
        ["sutli osh", "sutliosh"],
        ["qozon kabob", "qozonkabob"],
        ["gulxanim", "gulxonim"],
        ["xurmo", "hurmo"],
        ["avokado", "avakado"],
        ["anjir", "injir"],
        ["o'rik", "zardolu"],
        ["qoraqat", "qorag'at", "smorodina"],
        ["qulupnay", "yertut"],
        ["lavlagi", "qizilcha"],
        ["turp", "turup"],
        ["shivit", "ukrop"],
        ["chilonjiyda", "unabi"],
        ["julien", "julyen"],
        ["kimchi", "chimchi"],
        ["kuksu", "kuksi"]
    ];

    // AI orqali tasdiqlangan so'zlarni brauzerda saqlab qolish (keyingi safar darhol ishlashi uchun)
    const VERIFIED_CACHE_KEY = 'nutrifit_verified_chain_words_v1';
    function getVerifiedCache() {
        try {
            return JSON.parse(localStorage.getItem(VERIFIED_CACHE_KEY) || '{}');
        } catch (e) {
            return {};
        }
    }
    function saveVerifiedWord(mode, wordNorm) {
        try {
            const cache = getVerifiedCache();
            if (!Array.isArray(cache[mode])) cache[mode] = [];
            if (!cache[mode].includes(wordNorm)) {
                cache[mode].push(wordNorm);
                localStorage.setItem(VERIFIED_CACHE_KEY, JSON.stringify(cache));
            }
        } catch (e) { }
    }

    function buildAllDishesList() {
        const cache = getVerifiedCache();
        const extra = Array.isArray(cache.dishes) ? cache.dishes : [];
        return Array.from(new Set([...DISHES_DICTIONARY, ...extra].map(w => normalizeFoodInput(w))));
    }

    function normalizeFoodInput(word) {
        return String(word || '')
            .trim()
            .toLowerCase()
            .replace(/[‘’ʻʼ`´]/g, "'")
            .replace(/\s+/g, ' ');
    }

    function stripApostrophes(word) {
        return normalizeFoodInput(word).replace(/'/g, '');
    }

    function getCanonicalGroupKey(word) {
        const stripped = stripApostrophes(word);
        for (let i = 0; i < SYNONYM_GROUPS.length; i++) {
            const grp = SYNONYM_GROUPS[i];
            if (grp.some(alias => stripApostrophes(alias) === stripped)) {
                return `group:${i}`;
            }
        }
        return `word:${stripped}`;
    }

    function isWordAlreadyUsed(word) {
        const targetKey = getCanonicalGroupKey(word);
        return chainUsedWords.some(used => getCanonicalGroupKey(used) === targetKey);
    }

    function findWordInDictionary(word, list) {
        const norm = normalizeFoodInput(word);
        const stripped = stripApostrophes(word);
        if (!norm) return null;
        for (let i = 0; i < list.length; i++) {
            const itemNorm = normalizeFoodInput(list[i]);
            if (itemNorm === norm || stripApostrophes(itemNorm) === stripped) {
                return itemNorm;
            }
        }
        return null;
    }

    // So'z ma'nosiz harflar to'plami ("qolljdjcdhfy") emas, talaffuz qilinadigan haqiqiy so'z ekanini tekshirish
    function isPlausibleWordToken(token) {
        const clean = stripApostrophes(token).replace(/[^a-z]/g, '');
        if (clean.length < 2) return false;
        // Kamida bitta unli bo'lishi shart
        if (!/[aeiouy]/.test(clean)) return false;
        // Ketma-ket 5 tadan ortiq undosh ("lljdjcdhf") bo'lsa ma'nosiz terish
        if (/[bcdfghjklmnpqrstvwxz]{5,}/.test(clean)) return false;
        // Bir xil harf 3 marta ketma-ket ("aaa", "jjj") kelmasin
        if (/(.)\1\1/.test(clean)) return false;
        return true;
    }

    // Qo'shma o'zbekcha taom / meva / sabzavot nomlarini ham aniqlash (masalan: "asal quymoq", "tovuqli somsa", "qizil olma")
    function matchesCulinaryCompound(word, mode) {
        const norm = normalizeFoodInput(word);
        const parts = norm.split(' ').filter(Boolean);
        if (parts.length < 2 || parts.length > 4) return false;

        // Har bir bo'lak ma'nosiz harflar terimi bo'lmasligi shart
        if (!parts.every(p => isPlausibleWordToken(p))) return false;

        const last = stripApostrophes(parts[parts.length - 1]);

        if (mode === 'dishes' || mode === 'all') {
            const dishHeads = [
                "osh", "oshi", "palov", "palovi", "sho'rva", "sho'rvasi", "manti", "mantisi",
                "somsa", "somsasi", "kabob", "kabobi", "shashlik", "shashligi", "lag'mon", "lag'moni",
                "do'lma", "do'lmasi", "barak", "baragi", "qovurma", "qovurmasi", "dimlama", "dimlamasi",
                "bo'tqa", "bo'tqasi", "salat", "salati", "pitsa", "pitsasi", "burger", "lavash",
                "shaurma", "non", "noni", "patir", "patiri", "kotlet", "kotleti", "steyk", "sup",
                "blinchik", "blinchigi", "omlet", "omleti", "quymoq", "quymog'i", "kasha", "kashasi",
                "pirog", "pirogi", "rulet", "ruleti", "pasta", "pastasi", "chuchvara", "chuchvarasi",
                "xonim", "norin", "norini", "hasip", "puding", "graten", "ragu", "ikra", "ikrasi",
                "xe", "tovuq", "tovug'i", "baliq", "balig'i", "go'sht", "go'shti", "qazi", "pide",
                "tost", "sendvich", "shavla", "mastava", "moshxo'rda", "tuxumbarak", "halim",
                "sumalak", "bo'g'irsoq", "chalpak", "katlama", "qatlama", "gulyash", "pishiriq"
            ];
            if (dishHeads.some(h => stripApostrophes(h) === last)) {
                return true;
            }
        }

        if (mode === 'fruits' || mode === 'all') {
            const fruitHeads = [
                "olma", "olmasi", "anor", "anori", "anjir", "anjiri", "nok", "noki",
                "shaftoli", "shaftolisi", "o'rik", "o'rigi", "olxo'ri", "olxo'risi",
                "gilos", "gilosi", "olcha", "olchasi", "uzum", "uzumi", "tarvuz", "tarvuzi",
                "qovun", "qovuni", "tut", "tuti", "limon", "apelsin", "mandarin", "banan",
                "qulupnay", "malina", "smorodina", "xurmo", "xurmosi", "behi", "behisi", "meva", "mevasi"
            ];
            if (fruitHeads.some(h => stripApostrophes(h) === last)) {
                return true;
            }
        }

        if (mode === 'vegetables' || mode === 'all') {
            const vegHeads = [
                "kartoshka", "piyoz", "piyozi", "sabzi", "sabzisi", "sarimsoq", "pomidor",
                "bodring", "qalampir", "qalampiri", "baqlajon", "karam", "karami",
                "sholg'om", "turp", "lavlagi", "no'xat", "mosh", "loviya", "qovoq", "qovog'i",
                "ko'kat", "ismaloq"
            ];
            if (vegHeads.some(h => stripApostrophes(h) === last)) {
                return true;
            }
        }

        return false;
    }

    function getActiveChainDictionary(mode) {
        const cache = getVerifiedCache();
        const allDishes = buildAllDishesList();
        const allFruits = Array.from(new Set([...FRUITS_DICTIONARY, ...(Array.isArray(cache.fruits) ? cache.fruits : [])]));
        const allVegs = Array.from(new Set([...VEGETABLES_DICTIONARY, ...(Array.isArray(cache.vegetables) ? cache.vegetables : [])]));

        if (mode === 'dishes') return allDishes;
        if (mode === 'fruits') return allFruits;
        if (mode === 'vegetables') return allVegs;
        return Array.from(new Set([...allDishes, ...allFruits, ...allVegs, ...(Array.isArray(cache.all) ? cache.all : [])]));
    }

    function getBotPoolForMode(mode) {
        if (mode === 'dishes') return BOT_DISHES;
        if (mode === 'fruits') return BOT_FRUITS;
        if (mode === 'vegetables') return BOT_VEGETABLES;
        return Array.from(new Set([...BOT_DISHES, ...BOT_FRUITS, ...BOT_VEGETABLES]));
    }

    function getModeMeta(mode) {
        if (mode === 'dishes') {
            return {
                badge: "🍲 Faqat Taomlar",
                itemLabel: "taom (ovqat)",
                placeholder: "Istalgan haqiqiy taom nomini yozing (masalan: Halim, Manti, Qurutob)...",
                startWords: ["Osh", "Manti", "Somsa", "Halim", "Palov", "Lag'mon", "Dimlama", "Norin"]
            };
        }
        if (mode === 'fruits') {
            return {
                badge: "🍎 Faqat Mevalar",
                itemLabel: "meva",
                placeholder: "Faqat meva nomini yozing (masalan: Anor, Olma, Uzum)...",
                startWords: ["Olma", "Anor", "Uzum", "Anjir", "Gilos", "Banan", "Limon", "Shaftoli"]
            };
        }
        if (mode === 'vegetables') {
            return {
                badge: "🥦 Faqat Sabzavotlar",
                itemLabel: "sabzavot",
                placeholder: "Faqat sabzavot nomini yozing (masalan: Sabzi, Pomidor, Karam)...",
                startWords: ["Sabzi", "Pomidor", "Bodring", "Kartoshka", "Karam", "Piyoz", "Baqlajon"]
            };
        }
        return {
            badge: "🥗 Barcha Oziq-ovqatlar",
            itemLabel: "taom, meva yoki sabzavot",
            placeholder: "Taom, meva yoki sabzavot nomini yozing...",
            startWords: ["Osh", "Manti", "Somsa", "Anor", "Halim", "Uzum", "Olma", "Sabzi"]
        };
    }

    // =========================================================================
    // 🧠 KULINARIYA VIKTORINASI SAVOLLARI BAZASI
    // =========================================================================
    const QUIZ_QUESTIONS = [
        {
            question: "Palov (Osh) pishirishda guruchdan oldin qaysi masalliq qozonga solinadi va dimlanadi?",
            options: ["Zirvak (Go'sht va sabzi)", "Faqat pomidor", "Kartoshka fri", "Shakar qiyomi"],
            correct: 0,
            tip: "Oshning asosiy siri — uning me'yorida pishirilgan qizg'ish zirvagidadir."
        },
        {
            question: "An'anaviy O'zbek Somsa xamiri qat-qat (varaqa) bo'lishi uchun unga nima surtiladi?",
            options: ["Eritilgan saryog' yoki mol/qo'y yog'i", "Faqat sovuq suv", "Pomidor pastasi", "Sirka"],
            correct: 0,
            tip: "Varaqa xamir uchun qavatlar orasiga saryog' surtib o'raladi."
        },
        {
            question: "Xorazmning mashhur 'Tuxumbarak' taomi qanday usulda pishiriladi?",
            options: ["Qaynab turgan sho'r suvda pishiriladi", "Tandirda yopiladi", "Olovda dudlanadi", "Quruq tovada qovuriladi"],
            correct: 0,
            tip: "Tuxumbarak konvert xamir ichiga suyuq tuxum massasi quyilib, darhol qaynoq suvda pishiriladi."
        },
        {
            question: "Go'shtni yumshoq va sersuv pishirish uchun tuz qaysi bosqichda solinishi tavsiya etiladi?",
            options: ["Qovurish oxirida yoki qaynab chiqqach", "Qovurishdan 2 soat oldin muzlatib", "Faqat dasturxonga tortishda", "Tuz solish mumkin emas"],
            correct: 0,
            tip: "Go'shtni juda erta tuzlasangiz, u o'z shirasini erta chiqarib yuboradi va qotishi mumkin."
        },
        {
            question: "Mastava taomi o'zining qaysi o'ziga xos xususiyati bilan oddiy sho'rvadan ajralib turadi?",
            options: ["Qovurma asosida guruch bilan pishiriladi va qatiq bilan tortiladi", "Faqat baliqdan qilinadi", "Suvsiz dimlanadi", "Muzdek ichiladi"],
            correct: 0,
            tip: "Mastava ko'pincha suzma (qatiq) va rayhon bilan tortiladigan to'yimli suyuq oshdir."
        },
        {
            question: "Ko'katli 'Shivit Oshi' O'zbekistonning qaysi viloyatining tashrif qog'ozi hisoblanadi?",
            options: ["Xorazm (Xiva)", "Samarqand", "Farg'ona", "Surxondaryo"],
            correct: 0,
            tip: "Shivit oshi xamiriga yangi maydalangan shivit qo'shilib, unga yashil rang va tansiq ta'm beriladi."
        },
        {
            question: "Qaynatma sho'rva tiniq va chiroyli chiqishi uchun qanday qoidaga rioya qilish kerak?",
            options: ["Qaynab chiqqanda ko'pigini yaxshilab olish va olovni pasaytirish", "Qopqog'ini mahkam yopib baland olovda qaynatish", "Ichiga un sepish", "Muz bo'laklari tashlash"],
            correct: 0,
            tip: "Baland olov sho'rvani loyqalantiradi, past olovda sokin qaynatish esa tiniq qiladi."
        }
    ];

    // =========================================================================
    // 🛡️ 20 KISHILIK KLAN GURUHLARI & 3 KUNLIK MAVSUM TIZIMI
    // =========================================================================
    const CLAN_SEASON_MS = 3 * 24 * 60 * 60 * 1000; // Har bir guruh 3 kun davom etadi
    const CLAN_GROUP_SIZE = 20;
    const CLAN_TOP_WINNERS = 3;
    const CLAN_TOP_PRIZE_COINS = 10;
    const CLAN_STATE_KEY = 'nutrifit_clan_season_state_v1';

    const CLAN_GROUP_TITLES = [
        "Oltin Qozon Klani",
        "Ziravorlar Chempionlari",
        "Sog'lom Avlod Guruhi",
        "Mohir Oshpazlar Ligasi",
        "Milliy Taomlar Ustasi",
        "Baraka Dasturxoni Klani"
    ];

    const CLAN_RIVAL_NAMES = [
        "Akbar_Chef", "Nilufar_Fit", "Jasur_Palov", "Madina_Cook", "Sardor_Pro",
        "Zarina_Health", "Bekzod_Grill", "Dilnoza_Uz", "Umar_Oshpaz", "Kamola_Bio",
        "Aziz_Master", "Sevara_Diet", "Temur_Kitchen", "Rayhon_Fresh", "Bobur_Bistro",
        "Malika_Spice", "Farrux_Vita", "Gulnoza_Mix", "Doston_Food", "Shahlo_Chef",
        "Javohir_Art", "Mohira_Bowl", "Rustam_Somsa", "Nargiza_Eco", "Shoxrux_Peak"
    ];

    let clanCountdownInterval = null;

    function getUserDisplayNameForClan() {
        try {
            const p = JSON.parse(localStorage.getItem('nutrifit_profile') || '{}');
            if (p && p.name && String(p.name).trim()) return String(p.name).trim();
        } catch (e) { }
        return 'Siz (Oshpaz)';
    }

    function createClanSeasonGroup(seasonNum, startTimeMs) {
        const now = typeof startTimeMs === 'number' ? startTimeMs : Date.now();
        const endsAt = now + CLAN_SEASON_MS;
        const groupTitle = CLAN_GROUP_TITLES[(seasonNum - 1) % CLAN_GROUP_TITLES.length];
        const rotatedNames = CLAN_RIVAL_NAMES
            .slice()
            .sort((a, b) => ((a.charCodeAt(0) * 17 + seasonNum * 31) % 97) - ((b.charCodeAt(0) * 17 + seasonNum * 31) % 97));

        const members = [
            {
                id: 'user',
                name: getUserDisplayNameForClan(),
                isUser: true,
                points: 0,
                ratePerHour: 0,
                burstOffset: 0
            }
        ];

        for (let i = 0; i < CLAN_GROUP_SIZE - 1; i++) {
            const seed = (seasonNum * 37 + i * 19) % 100;
            members.push({
                id: `member_${seasonNum}_${i + 1}`,
                name: rotatedNames[i % rotatedNames.length],
                isUser: false,
                basePoints: (seed % 3), // 0..2 boshlang'ich Clan
                ratePerHour: Number((0.06 + (seed % 11) * 0.025).toFixed(3)),
                burstOffset: seed % 5
            });
        }

        return {
            seasonNum,
            groupId: `CLAN-M${seasonNum}-${String(now).slice(-4)}`,
            groupName: `${groupTitle} #${seasonNum}`,
            startedAt: now,
            endsAt,
            members
        };
    }

    function loadClanStateRaw() {
        try {
            const raw = localStorage.getItem(CLAN_STATE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && parsed.current && Array.isArray(parsed.current.members)) {
                    if (!Array.isArray(parsed.history)) parsed.history = [];
                    return parsed;
                }
            }
        } catch (e) { }
        const initial = {
            current: createClanSeasonGroup(1, Date.now()),
            history: []
        };
        localStorage.setItem(CLAN_STATE_KEY, JSON.stringify(initial));
        return initial;
    }

    function saveClanState(state) {
        localStorage.setItem(CLAN_STATE_KEY, JSON.stringify(state));
    }

    function computeClanMemberPoints(member, currentGroup, nowMs) {
        if (member.isUser) return Math.max(0, Number(member.points || 0));
        const clampedNow = Math.min(nowMs, currentGroup.endsAt);
        const elapsedHours = Math.max(0, (clampedNow - currentGroup.startedAt) / (60 * 60 * 1000));
        const base = Number(member.basePoints || 0);
        const rate = Number(member.ratePerHour || 0.1);
        const wave = Math.floor(elapsedHours * rate + (elapsedHours > 1 ? Number(member.burstOffset || 0) * 0.25 : 0));
        return base + Math.max(0, wave);
    }

    function getRankedClanMembers(group, nowMs) {
        const t = typeof nowMs === 'number' ? nowMs : Date.now();
        const userName = getUserDisplayNameForClan();
        return group.members.map(m => ({
            ...m,
            displayName: m.isUser ? userName : m.name,
            score: computeClanMemberPoints(m, group, t)
        })).sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.isUser !== b.isUser) return a.isUser ? -1 : 1;
            return a.displayName.localeCompare(b.displayName);
        });
    }

    // =========================================================================
    // 🎮 1. "OVQAT ZANJIRI" (FOOD WORD CHAIN) O'YINI STATE
    // =========================================================================
    let chainGameActive = false;
    let chainTurn = 'player'; // 'player' yoki 'opponent'
    let chainUsedWords = [];
    let chainCurrentRequiredLetter = '';
    let chainTimerInterval = null;
    let chainBotTimeout = null;
    let chainRemainingSeconds = 30;
    let chainPlayerScore = 0;
    let chainOpponentScore = 0;
    let chainGameMode = 'all'; // 'all', 'dishes', 'fruits'
    let chainOpponentType = 'bot'; // 'bot' yoki 'friend'
    let chainIsChecking = false;

    // =========================================================================
    // 🧠 2. "KULINARIYA VIKTORINASI" (CHEF QUIZ DUEL) STATE
    // =========================================================================
    let quizActive = false;
    let quizCurrentQuestionIndex = 0;
    let quizScore = 0;
    let quizTimerInterval = null;
    let quizNextTimeout = null;
    let quizRemainingSeconds = 15;
    let quizSelectedOption = null;

    let tournamentMatchmakingInterval = null;
    let tournamentMatchmakingDoneTimeout = null;
    let tournamentOpponentTimeout = null;

    // Haqiqiy Onlayn O'yin Holati (Soxta botsiz!)
    let onlineRoomId = null;
    let onlineMyRole = null;
    let onlineRoomPollInterval = null;
    let onlineLastMoveCount = 0;
    let onlineChainSearchInterval = null;

    function getOnlinePlayerId() {
        try {
            let pid = sessionStorage.getItem('nutrifit_online_pid');
            if (!pid) {
                pid = `p_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
                sessionStorage.setItem('nutrifit_online_pid', pid);
            }
            return pid;
        } catch (e) {
            return `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        }
    }

    function getOnlinePlayerName() {
        try {
            const n = localStorage.getItem('nutrifit_companion_user_name');
            return (n && n.trim()) ? n.trim() : "Foydalanuvchi";
        } catch (e) {
            return "Foydalanuvchi";
        }
    }

    async function apiOnlinePost(endpoint, payload) {
        try {
            const resp = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload || {})
            });
            if (!resp.ok) return null;
            return await resp.json();
        } catch (e) {
            return null;
        }
    }

    function stopOnlineNetworkLoops(notifyServer = true) {
        if (onlineRoomPollInterval) {
            clearInterval(onlineRoomPollInterval);
            onlineRoomPollInterval = null;
        }
        if (onlineChainSearchInterval) {
            clearInterval(onlineChainSearchInterval);
            onlineChainSearchInterval = null;
        }
        if (notifyServer) {
            apiOnlinePost('/api/online/leave', { playerId: getOnlinePlayerId() });
        }
        onlineRoomId = null;
        onlineMyRole = null;
        onlineLastMoveCount = 0;
    }

    try {
        window.addEventListener('beforeunload', () => {
            try {
                if (navigator.sendBeacon) {
                    const blob = new Blob([JSON.stringify({ playerId: getOnlinePlayerId() })], { type: 'application/json' });
                    navigator.sendBeacon('/api/online/leave', blob);
                }
            } catch (e) { }
        });
    } catch (e) { }

    // =========================================================================
    // 🔔 TOAST XABARNOMA YORDAMCHISI
    // =========================================================================
    function showToast(text, icon = '✨') {
        try {
            const toast = document.createElement('div');
            toast.className = 'fixed bottom-20 right-5 z-[9999] bg-slate-900 border border-purple-500/50 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-bold transition-all duration-300';
            toast.innerHTML = `<span>${icon}</span> <span>${text}</span>`;
            document.body.appendChild(toast);
            setTimeout(() => {
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 350);
            }, 3200);
        } catch (e) { }
    }

    // =========================================================================
    // 🔊 AUDIO SIGNAL VA OVOZ EFFEKTI (Web Audio API)
    // =========================================================================
    function playTone(freq, duration = 0.15, type = 'sine') {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            const ctx = new AudioContextClass();
            if (ctx.state === 'suspended') ctx.resume();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        } catch (e) { }
    }

    // =========================================================================
    // 🎮 "OVQAT ZANJIRI" O'YINI FUNKSIYALARI
    // =========================================================================
    function showChainValidationError(msg) {
        const errBox = document.getElementById('chain-validation-error');
        if (errBox) {
            errBox.innerHTML = `<span>⛔</span> <span>${msg}</span>`;
            errBox.classList.remove('hidden');
        }
        showToast(msg, '⛔');
    }

    function hideChainValidationError() {
        const errBox = document.getElementById('chain-validation-error');
        if (errBox) errBox.classList.add('hidden');
    }

    function cancelOnlineChainSearch() {
        if (onlineChainSearchInterval) {
            clearInterval(onlineChainSearchInterval);
            onlineChainSearchInterval = null;
        }
        apiOnlinePost('/api/online/leave', { playerId: getOnlinePlayerId() });
        const waitBox = document.getElementById('chain-online-waiting-box');
        if (waitBox) waitBox.classList.add('hidden');
    }

    function enterOnlineChainArena(room, myRole) {
        cancelOnlineChainSearch();
        onlineRoomId = room.roomId;
        onlineMyRole = myRole;
        chainGameMode = room.subType || 'dishes';
        chainOpponentType = 'online';
        chainGameActive = true;
        chainUsedWords = (room.usedWords || []).slice();
        chainCurrentRequiredLetter = room.currentLetter || '';
        chainPlayerScore = room[myRole]?.score || 0;
        const oppRole = myRole === 'p1' ? 'p2' : 'p1';
        const oppName = room[oppRole]?.name || "Onlayn O'yinchi";
        chainOpponentScore = room[oppRole]?.score || 0;
        chainTurn = (room.turn === myRole) ? 'player' : 'opponent';
        chainIsChecking = false;

        const meta = getModeMeta(chainGameMode);
        const arena = document.getElementById('food-chain-arena');
        const setup = document.getElementById('food-chain-setup');
        const restartBtn = document.getElementById('chain-game-restart-btn');
        const modeBadge = document.getElementById('chain-mode-badge');
        const inputEl = document.getElementById('chain-word-input');
        const oppStatusEl = document.getElementById('chain-opponent-status');

        if (arena && setup) {
            setup.classList.add('hidden');
            arena.classList.remove('hidden');
        }
        if (restartBtn) restartBtn.classList.add('hidden');
        if (modeBadge) modeBadge.innerText = `${meta.badge} • 🌐 Online`;
        if (oppStatusEl) {
            oppStatusEl.innerText = chainTurn === 'player' ? `${oppName} (Kutmoqda)` : `${oppName} o'ylamoqda...`;
        }
        if (inputEl) {
            inputEl.value = '';
            inputEl.placeholder = meta.placeholder;
            if (chainTurn === 'player') inputEl.focus();
        }
        hideChainValidationError();
        updateChainScoreBoard();
        clearChainChat();

        const firstMove = room.moves && room.moves[0];
        const firstWord = firstMove ? firstMove.word : '';
        addChainChatMessage('Tizim', `Haqiqiy onlayn raqib "${oppName}" topildi! (${meta.badge}). Ilk so'z: "${firstWord}". ${chainTurn === 'player' ? 'Siz boshlaysiz!' : oppName + ' boshlaydi!'} ("${chainCurrentRequiredLetter.toUpperCase()}" harfi)`, 'system');
        onlineLastMoveCount = (room.moves || []).length;

        resetChainTimer();
        playTone(660, 0.25, 'triangle');

        if (onlineRoomPollInterval) clearInterval(onlineRoomPollInterval);
        onlineRoomPollInterval = setInterval(async () => {
            if (!chainGameActive || chainOpponentType !== 'online' || !onlineRoomId) return;
            const res = await apiOnlinePost('/api/online/room-state', { roomId: onlineRoomId, playerId: getOnlinePlayerId() });
            if (!res || !res.success || !res.room) return;
            const r = res.room;

            const newMoves = r.moves || [];
            if (newMoves.length > onlineLastMoveCount) {
                for (let i = onlineLastMoveCount; i < newMoves.length; i++) {
                    const mv = newMoves[i];
                    if (mv.senderRole !== onlineMyRole && mv.senderRole !== 'system') {
                        chainUsedWords.push(mv.word.toLowerCase());
                        chainCurrentRequiredLetter = mv.nextLetter;
                        playTone(550, 0.15, 'sine');
                        addChainChatMessage(mv.senderName, `"${mv.word.toUpperCase()}" ➡️ Sizning navbatingiz ("${mv.nextLetter.toUpperCase()}" harfi)!`, 'opponent');
                    }
                }
                onlineLastMoveCount = newMoves.length;
                chainTurn = (r.turn === onlineMyRole) ? 'player' : 'opponent';
                chainPlayerScore = r[onlineMyRole]?.score || 0;
                chainOpponentScore = r[oppRole]?.score || 0;
                updateChainScoreBoard();
                if (oppStatusEl) {
                    oppStatusEl.innerText = chainTurn === 'player' ? `${oppName} (Kutmoqda)` : `${oppName} o'ylamoqda...`;
                }
                resetChainTimer();
            }

            if (r.status === 'ended' && chainGameActive) {
                clearInterval(onlineRoomPollInterval);
                onlineRoomPollInterval = null;
                if (r.winnerRole === onlineMyRole) {
                    endChainGame('player_win', r.endReason || `${oppName} yutqazdi!`);
                } else {
                    endChainGame('player_loss', r.endReason || `${oppName} g'alaba qozondi!`);
                }
            }
        }, 900);
    }

    async function startOnlineChainSearch(mode) {
        cancelOnlineChainSearch();
        const waitBox = document.getElementById('chain-online-waiting-box');
        const iconEl = document.getElementById('chain-online-status-icon');
        const titleEl = document.getElementById('chain-online-status-title');
        const descEl = document.getElementById('chain-online-status-desc');

        if (waitBox) waitBox.classList.remove('hidden');
        if (iconEl) iconEl.innerText = '🌐';
        if (titleEl) titleEl.innerText = "Haqiqiy onlayn o'yinchilar qidirilmoqda...";
        if (descEl) descEl.innerText = "Saytda hozir Ovqat Zanjirini onlayn o'ynamoqchi bo'lgan foydalanuvchi bor-yo'qligi tekshirilmoqda...";

        let checks = 0;
        const doCheck = async () => {
            checks++;
            const res = await apiOnlinePost('/api/online/find-match', {
                playerId: getOnlinePlayerId(),
                name: getOnlinePlayerName(),
                lobbyType: 'chain',
                subType: mode
            });

            if (res && res.matched && res.room) {
                enterOnlineChainArena(res.room, res.myRole);
                return true;
            }

            if (checks >= 2) {
                if (iconEl) iconEl.innerText = '😔';
                if (!res) {
                    if (titleEl) titleEl.innerText = "Onlayn serverga ulanib bo'lmadi (Odamlar yo'q)";
                    if (descEl) descEl.innerText = "Hozirda onlayn o'yinchi topilmadi. Sayt Miyasi (Offline) bilan o'ynashingiz mumkin.";
                } else {
                    if (titleEl) titleEl.innerText = "Hozirda onlayn o'ynamoqchi bo'lgan haqiqiy odam yo'q!";
                    if (descEl) descEl.innerText = `Saytda hozir boshqa faol raqib topilmadi (${res.otherWaitingCount || 0} ta boshqa o'yinchi). Agar boshqa odam kirsa avtomatik ulanasiz, yoki Sayt Miyasi bilan o'ynang.`;
                }
            }
            return false;
        };

        const foundNow = await doCheck();
        if (!foundNow) {
            onlineChainSearchInterval = setInterval(async () => {
                await doCheck();
            }, 2000);
        }
    }

    function startFoodChainGame(mode = 'dishes', opponent = 'bot') {
        cancelOnlineChainSearch();
        if (opponent === 'online') {
            startOnlineChainSearch(mode);
            return;
        }

        chainGameMode = mode;
        chainOpponentType = opponent;
        chainGameActive = true;
        chainUsedWords = [];
        chainPlayerScore = 0;
        chainOpponentScore = 0;
        chainTurn = 'player';
        chainIsChecking = false;

        const meta = getModeMeta(mode);
        const startWords = meta.startWords;
        const initialWord = startWords[Math.floor(Math.random() * startWords.length)];
        chainUsedWords.push(normalizeFoodInput(initialWord));
        chainCurrentRequiredLetter = getEffectiveLastLetter(initialWord);

        const arena = document.getElementById('food-chain-arena');
        const setup = document.getElementById('food-chain-setup');
        const restartBtn = document.getElementById('chain-game-restart-btn');
        const modeBadge = document.getElementById('chain-mode-badge');
        const inputEl = document.getElementById('chain-word-input');
        const oppStatusEl = document.getElementById('chain-opponent-status');

        if (arena && setup) {
            setup.classList.add('hidden');
            arena.classList.remove('hidden');
        }
        if (restartBtn) restartBtn.classList.add('hidden');
        if (modeBadge) modeBadge.innerText = meta.badge;
        if (inputEl) {
            inputEl.value = '';
            inputEl.placeholder = meta.placeholder;
            inputEl.focus();
        }
        if (oppStatusEl) {
            oppStatusEl.innerText = opponent === 'friend' ? "2-o'yinchi (Do'st)" : "Master Oshpaz";
        }
        hideChainValidationError();

        updateChainScoreBoard();
        clearChainChat();
        addChainChatMessage('Tizim', `O'yin boshlandi (${meta.badge})! Ilk so'z: "${initialWord}". Faqat haqiqiy ${meta.itemLabel} nomini yozing! Navbat "${chainCurrentRequiredLetter.toUpperCase()}" harfiga.`, 'system');

        resetChainTimer();
    }

    function resetChainTimer() {
        if (chainTimerInterval) clearInterval(chainTimerInterval);
        chainRemainingSeconds = 30;
        updateChainTimerDisplay();

        chainTimerInterval = setInterval(() => {
            chainRemainingSeconds--;
            updateChainTimerDisplay();
            if (chainRemainingSeconds <= 0) {
                clearInterval(chainTimerInterval);
                handleChainTimeout();
            }
        }, 1000);
    }

    function updateChainTimerDisplay() {
        const timerEl = document.getElementById('chain-timer-badge');
        if (timerEl) {
            timerEl.innerText = `${chainRemainingSeconds}s`;
            if (chainRemainingSeconds <= 5) {
                timerEl.className = "px-3 py-1 bg-red-500/20 text-red-300 border border-red-500/40 rounded-full font-mono font-black text-xs animate-pulse";
                playTone(300, 0.08, 'sawtooth');
            } else {
                timerEl.className = "px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full font-mono font-black text-xs";
            }
        }
    }

    function getEffectiveLastLetter(word) {
        let clean = normalizeFoodInput(word).replace(/[^a-z']/gi, '');
        if (clean.endsWith("'")) {
            clean = clean.slice(0, -1);
        }
        return clean.slice(-1);
    }

    async function verifyFoodWordWithAI(word, mode) {
        try {
            const resp = await fetch('/api/food-chain-check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ word, mode })
            });
            if (!resp.ok) return null;
            return await resp.json();
        } catch (e) {
            return null;
        }
    }

    function setChainSubmitLoading(isLoading) {
        const btn = document.getElementById('chain-submit-btn');
        if (!btn) return;
        btn.disabled = isLoading;
        btn.innerHTML = isLoading
            ? '<span>Tekshirilmoqda</span> <span>⏳</span>'
            : '<span>Aytish</span> <span>➡️</span>';
    }

    async function submitPlayerChainWord() {
        if (!chainGameActive || chainIsChecking) return;
        if (chainOpponentType === 'bot' && chainTurn !== 'player') return;

        const input = document.getElementById('chain-word-input');
        if (!input) return;

        const raw = normalizeFoodInput(input.value);
        if (!raw) return;

        const meta = getModeMeta(chainGameMode);

        // 1. Birinchi harfi mosligini tekshirish
        const firstLetter = raw.charAt(0);
        if (firstLetter !== chainCurrentRequiredLetter.toLowerCase()) {
            showChainValidationError(`So'z "${chainCurrentRequiredLetter.toUpperCase()}" harfidan boshlanishi shart!`);
            playTone(220, 0.2, 'sawtooth');
            input.focus();
            return;
        }

        // 2. Takrorlanishni tekshirish (sinonimlarni ham hisobga oladi, masalan Norin -> Naryn o'tmaydi)
        if (isWordAlreadyUsed(raw)) {
            showChainValidationError(`"${raw.toUpperCase()}" oldin aytilgan! Yangi ${meta.itemLabel} toping.`);
            playTone(220, 0.2, 'sawtooth');
            input.focus();
            return;
        }

        // 3. Avval tezkor mahalliy lug'at va qo'shma taom qoidasi bilan tekshiramiz
        const activeList = getActiveChainDictionary(chainGameMode);
        let acceptedWord = findWordInDictionary(raw, activeList);

        if (!acceptedWord && matchesCulinaryCompound(raw, chainGameMode)) {
            acceptedWord = raw;
        }

        // Boshqa toifadagi ma'lum so'z bo'lsa darhol rad etamiz (masalan Taomlar rejimida "olma" yoki Mevalar rejimida "osh")
        if (!acceptedWord) {
            const isDish = findWordInDictionary(raw, buildAllDishesList());
            const isFruit = findWordInDictionary(raw, FRUITS_DICTIONARY);
            const isVeg = findWordInDictionary(raw, VEGETABLES_DICTIONARY);

            if (chainGameMode === 'dishes' && (isFruit || isVeg)) {
                showChainValidationError(`"${raw.toUpperCase()}" — bu taom emas (${isFruit ? 'meva' : 'sabzavot'})! Hozir faqat ovqat/taom nomini yozing.`);
                playTone(220, 0.25, 'sawtooth');
                input.focus();
                return;
            }
            if (chainGameMode === 'fruits' && (isDish || isVeg)) {
                showChainValidationError(`"${raw.toUpperCase()}" — bu meva emas (${isDish ? 'taom' : 'sabzavot'})! Hozir faqat meva nomini yozing.`);
                playTone(220, 0.25, 'sawtooth');
                input.focus();
                return;
            }
            if (chainGameMode === 'vegetables' && (isDish || isFruit)) {
                showChainValidationError(`"${raw.toUpperCase()}" — bu sabzavot emas (${isDish ? 'taom' : 'meva'})! Hozir faqat sabzavot nomini yozing.`);
                playTone(220, 0.25, 'sawtooth');
                input.focus();
                return;
            }

            // 4. Mahalliy lug'atda yo'q bo'lsa — barcha taomlarni biladigan Aqlli AI hakam orqali tekshiramiz!
            chainIsChecking = true;
            setChainSubmitLoading(true);
            if (chainTimerInterval) clearInterval(chainTimerInterval);

            const aiResult = await verifyFoodWordWithAI(raw, chainGameMode);
            chainIsChecking = false;
            setChainSubmitLoading(false);

            if (!chainGameActive) return;

            if (aiResult && aiResult.valid === true) {
                acceptedWord = raw;
                saveVerifiedWord(chainGameMode, raw);
            } else if (aiResult && aiResult.valid === false) {
                showChainValidationError(aiResult.reasonUz || `"${raw.toUpperCase()}" — haqiqiy ${meta.itemLabel} nomi emas!`);
                playTone(220, 0.25, 'sawtooth');
                // Taymerni qolgan vaqtdan davom ettirish
                chainTimerInterval = setInterval(() => {
                    chainRemainingSeconds--;
                    updateChainTimerDisplay();
                    if (chainRemainingSeconds <= 0) {
                        clearInterval(chainTimerInterval);
                        handleChainTimeout();
                    }
                }, 1000);
                input.focus();
                return;
            } else {
                // Server bilan aloqa yo'q bo'lsa — faqat ma'lum ro'yxatdan tekshiradi
                showChainValidationError(`"${raw.toUpperCase()}" — haqiqiy ${meta.itemLabel} nomi emas yoki ro'yxatda topilmadi!`);
                playTone(220, 0.25, 'sawtooth');
                chainTimerInterval = setInterval(() => {
                    chainRemainingSeconds--;
                    updateChainTimerDisplay();
                    if (chainRemainingSeconds <= 0) {
                        clearInterval(chainTimerInterval);
                        handleChainTimeout();
                    }
                }, 1000);
                input.focus();
                return;
            }
        }

        // To'g'ri qabul qilindi!
        hideChainValidationError();
        playTone(600, 0.15, 'sine');
        chainUsedWords.push(acceptedWord);
        chainCurrentRequiredLetter = getEffectiveLastLetter(acceptedWord);
        input.value = '';

        if (chainOpponentType === 'friend') {
            if (chainTurn === 'player') {
                chainPlayerScore += 10;
                addChainChatMessage("1-o'yinchi (Siz)", `"${acceptedWord.toUpperCase()}" ➡️ Navbat 2-o'yinchiga ("${chainCurrentRequiredLetter.toUpperCase()}" harfi)`, 'player');
                chainTurn = 'opponent';
            } else {
                chainOpponentScore += 10;
                addChainChatMessage("2-o'yinchi (Do'stingiz)", `"${acceptedWord.toUpperCase()}" ➡️ Navbat 1-o'yinchiga ("${chainCurrentRequiredLetter.toUpperCase()}" harfi)`, 'opponent');
                chainTurn = 'player';
            }
            updateChainScoreBoard();
            resetChainTimer();
            input.focus();
            return;
        }

        if (chainOpponentType === 'online' && onlineRoomId) {
            chainPlayerScore += 10;
            addChainChatMessage("Siz", `"${acceptedWord.toUpperCase()}" ➡️ Navbat onlayn raqibga ("${chainCurrentRequiredLetter.toUpperCase()}" harfi)`, 'player');
            updateChainScoreBoard();
            chainTurn = 'opponent';
            resetChainTimer();
            const statusEl = document.getElementById('chain-opponent-status');
            if (statusEl) statusEl.innerText = "Raqib o'ylamoqda...";
            await apiOnlinePost('/api/online/room-action', {
                roomId: onlineRoomId,
                playerId: getOnlinePlayerId(),
                action: 'submit_word',
                payload: { word: acceptedWord, nextLetter: chainCurrentRequiredLetter }
            });
            return;
        }

        // Bot bilan o'yinda
        chainPlayerScore += 10;
        addChainChatMessage("Siz", `"${acceptedWord.toUpperCase()}" ➡️ Navbat raqibga ("${chainCurrentRequiredLetter.toUpperCase()}" harfi)`, 'player');
        updateChainScoreBoard();

        chainTurn = 'opponent';
        resetChainTimer();

        const statusEl = document.getElementById('chain-opponent-status');
        if (statusEl) statusEl.innerText = "Raqib o'ylamoqda...";

        if (chainBotTimeout) clearTimeout(chainBotTimeout);
        chainBotTimeout = setTimeout(() => {
            chainBotTimeout = null;
            botMakeChainMove();
        }, Math.floor(1400 + Math.random() * 1400));
    }

    function botMakeChainMove() {
        if (!chainGameActive || chainTurn !== 'opponent' || chainOpponentType !== 'bot') return;

        const req = chainCurrentRequiredLetter.toLowerCase();
        const botPool = getBotPoolForMode(chainGameMode);
        const activeList = getActiveChainDictionary(chainGameMode);

        // Bot faqat toza o'zbekcha taomlar/mevalar ro'yxatidan va hali ishlatilmagan (sinonim bo'lmagan!) so'zlarni tanlaydi
        const candidateWords = botPool.filter(w => {
            const norm = normalizeFoodInput(w);
            return norm.startsWith(req) && !isWordAlreadyUsed(norm);
        });

        const statusEl = document.getElementById('chain-opponent-status');
        if (statusEl) statusEl.innerText = "Kutmoqda";

        if (candidateWords.length === 0) {
            // Bot so'z topolmadi! O'yinchi yutdi!
            endChainGame('player_win', "Raqib mos so'z topa olmadi!");
            return;
        }

        // Keyingi harfda kamida 2 ta ishlatilmagan so'z borlarini ustun qo'yadi, boshi berk so'zlarni olmaydi
        const smartCandidates = candidateWords.filter(w => {
            const nextL = getEffectiveLastLetter(w);
            const nextOptions = activeList.filter(nx => {
                const n = normalizeFoodInput(nx);
                return n.startsWith(nextL) &&
                    getCanonicalGroupKey(n) !== getCanonicalGroupKey(w) &&
                    !isWordAlreadyUsed(n);
            });
            return nextOptions.length >= 2;
        });
        const nonDeadCandidates = candidateWords.filter(w => {
            const nextL = getEffectiveLastLetter(w);
            return activeList.some(nx => {
                const n = normalizeFoodInput(nx);
                return n.startsWith(nextL) &&
                    getCanonicalGroupKey(n) !== getCanonicalGroupKey(w) &&
                    !isWordAlreadyUsed(n);
            });
        });
        const pool = smartCandidates.length > 0 ? smartCandidates : (nonDeadCandidates.length > 0 ? nonDeadCandidates : candidateWords);
        const chosen = pool[Math.floor(Math.random() * pool.length)];

        chainUsedWords.push(chosen);
        chainOpponentScore += 10;
        chainCurrentRequiredLetter = getEffectiveLastLetter(chosen);

        playTone(500, 0.15, 'sine');
        addChainChatMessage("Master Oshpaz (Raqib)", `"${chosen.toUpperCase()}" ➡️ Sizning navbatingiz ("${chainCurrentRequiredLetter.toUpperCase()}" harfi)!`, 'opponent');
        updateChainScoreBoard();

        chainTurn = 'player';
        resetChainTimer();

        const input = document.getElementById('chain-word-input');
        if (input) input.focus();
    }

    function handleChainTimeout() {
        if (!chainGameActive) return;

        if (chainOpponentType === 'online' && onlineRoomId) {
            if (chainTurn === 'player') {
                apiOnlinePost('/api/online/room-action', {
                    roomId: onlineRoomId,
                    playerId: getOnlinePlayerId(),
                    action: 'timeout'
                });
                endChainGame('player_loss', "Vaqtingiz tugadi!");
            }
            return;
        }

        if (chainTurn === 'player') {
            endChainGame('player_loss', "Vaqtingiz tugadi!");
        } else {
            endChainGame('player_win', "Raqibning vaqti tugadi!");
        }
    }

    function endChainGame(result, reason) {
        chainGameActive = false;
        chainIsChecking = false;
        setChainSubmitLoading(false);
        hideChainValidationError();
        if (chainTimerInterval) clearInterval(chainTimerInterval);

        if (result === 'player_win') {
            playTone(880, 0.4, 'triangle');
            // Oddiy/Offline: +1 Clan, Online haqiqiy raqib ustidan g'alaba: +2 Clan
            const rewardClan = (chainOpponentType === 'online') ? 2 : 1;
            const newSeasonClan = addClanPoints(rewardClan);
            showToast(`G'alaba! 🎉 ${reason} Klaningizga +${rewardClan} Clan 🛡️ qo'shildi (Jami: ${newSeasonClan} Clan)!`, '🛡️');
            if (typeof confetti === 'function') {
                try { confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } }); } catch (e) { }
            }
            addChainChatMessage("Hakam", `🏆 TABRIKLAYMIZ! Siz g'alaba qozondingiz! Guruhingiz hisobiga +${rewardClan} Clan 🛡️ qo'shildi.`, 'system');
        } else {
            playTone(200, 0.5, 'sawtooth');
            showToast(`Mag'lubiyat! 😢 ${reason}`, '❌');
            addChainChatMessage("Hakam", `O'yin tugadi. ${reason} Yana sinab ko'ring!`, 'system');
        }

        const arena = document.getElementById('food-chain-arena');
        const setup = document.getElementById('food-chain-setup');
        const endBtn = document.getElementById('chain-game-restart-btn');
        if (endBtn) endBtn.classList.remove('hidden');
    }

    function exitChainGame(silent = false) {
        const wasActive = chainGameActive;
        chainGameActive = false;
        chainIsChecking = false;
        setChainSubmitLoading(false);
        hideChainValidationError();
        cancelOnlineChainSearch();
        if (onlineRoomPollInterval) {
            clearInterval(onlineRoomPollInterval);
            onlineRoomPollInterval = null;
        }
        if (onlineRoomId) {
            stopOnlineNetworkLoops(true);
        }
        if (chainTimerInterval) {
            clearInterval(chainTimerInterval);
            chainTimerInterval = null;
        }
        if (chainBotTimeout) {
            clearTimeout(chainBotTimeout);
            chainBotTimeout = null;
        }
        clearChainChat();

        const arena = document.getElementById('food-chain-arena');
        const setup = document.getElementById('food-chain-setup');
        const restartBtn = document.getElementById('chain-game-restart-btn');
        if (restartBtn) restartBtn.classList.add('hidden');
        if (arena && setup) {
            arena.classList.add('hidden');
            setup.classList.remove('hidden');
        }
        if (!silent && wasActive) {
            showToast("Ovqat Zanjiri o'yini to'xtatildi va yakunlandi.", '⏹️');
        }
    }

    function updateChainScoreBoard() {
        const pScoreEl = document.getElementById('chain-player-score');
        const oScoreEl = document.getElementById('chain-opponent-score');
        const reqEl = document.getElementById('chain-required-letter');

        if (pScoreEl) pScoreEl.innerText = chainPlayerScore;
        if (oScoreEl) oScoreEl.innerText = chainOpponentScore;
        if (reqEl) reqEl.innerText = chainCurrentRequiredLetter.toUpperCase();
    }

    function clearChainChat() {
        const container = document.getElementById('chain-chat-stream');
        if (container) container.innerHTML = '';
    }

    function addChainChatMessage(sender, text, type) {
        const container = document.getElementById('chain-chat-stream');
        if (!container) return;

        let bgClass = "bg-slate-900 border-slate-800 text-slate-200";
        if (type === 'player') bgClass = "bg-emerald-950/70 border-emerald-500/40 text-emerald-100 ml-auto";
        else if (type === 'opponent') bgClass = "bg-purple-950/70 border-purple-500/40 text-purple-100";
        else if (type === 'system') bgClass = "bg-amber-950/70 border-amber-500/40 text-amber-200 text-center";

        const bubble = document.createElement('div');
        bubble.className = `p-2.5 rounded-2xl border text-xs max-w-[85%] space-y-0.5 shadow-sm ${bgClass}`;
        bubble.innerHTML = `
            <div class="flex items-center gap-1.5 font-bold text-[10px] opacity-75">
                <span>${type === 'player' ? '👤' : type === 'opponent' ? '👨‍🍳' : '📢'}</span>
                <span>${sender}</span>
            </div>
            <div class="font-medium leading-relaxed">${text}</div>
        `;
        container.appendChild(bubble);
        container.scrollTop = container.scrollHeight;
    }

    // =========================================================================
    // 🧠 2. KULINARIYA VIKTORINASI (CHEF QUIZ DUEL)
    // =========================================================================
    function startQuizGame() {
        quizActive = true;
        quizCurrentQuestionIndex = 0;
        quizScore = 0;
        quizSelectedOption = null;

        const arena = document.getElementById('quiz-arena');
        const setup = document.getElementById('quiz-setup');
        if (arena && setup) {
            setup.classList.add('hidden');
            arena.classList.remove('hidden');
        }

        renderCurrentQuizQuestion();
    }

    function renderCurrentQuizQuestion() {
        if (quizCurrentQuestionIndex >= QUIZ_QUESTIONS.length) {
            endQuizGame();
            return;
        }

        quizSelectedOption = null;
        const q = QUIZ_QUESTIONS[quizCurrentQuestionIndex];

        const numEl = document.getElementById('quiz-question-number');
        const textEl = document.getElementById('quiz-question-text');
        const scoreEl = document.getElementById('quiz-score-badge');
        const optionsContainer = document.getElementById('quiz-options-container');

        if (numEl) numEl.innerText = `Savol ${quizCurrentQuestionIndex + 1} / ${QUIZ_QUESTIONS.length}`;
        if (textEl) textEl.innerText = q.question;
        if (scoreEl) scoreEl.innerText = `${quizScore} Ball`;

        if (optionsContainer) {
            optionsContainer.innerHTML = q.options.map((opt, idx) => `
                <button type="button" onclick="window.NutriTournaments.selectQuizOption(${idx})" id="quiz-opt-btn-${idx}"
                    class="p-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left text-xs font-bold text-slate-200 transition cursor-pointer flex items-center justify-between gap-3 group active:scale-[0.98]">
                    <span class="flex items-center gap-2.5">
                        <span class="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] text-purple-300 font-mono font-black">${String.fromCharCode(65 + idx)}</span>
                        <span>${opt}</span>
                    </span>
                    <span class="text-sm opacity-0 group-hover:opacity-100 transition">👉</span>
                </button>
            `).join('');
        }

        // 15 soniyalik taymer
        if (quizTimerInterval) clearInterval(quizTimerInterval);
        quizRemainingSeconds = 15;
        updateQuizTimerDisplay();

        quizTimerInterval = setInterval(() => {
            quizRemainingSeconds--;
            updateQuizTimerDisplay();
            if (quizRemainingSeconds <= 0) {
                clearInterval(quizTimerInterval);
                selectQuizOption(-1); // vaqt tugadi
            }
        }, 1000);
    }

    function updateQuizTimerDisplay() {
        const timerEl = document.getElementById('quiz-timer-badge');
        if (timerEl) {
            timerEl.innerText = `${quizRemainingSeconds}s`;
            if (quizRemainingSeconds <= 4) {
                timerEl.className = "px-3 py-1 bg-red-500/20 text-red-300 border border-red-500/40 rounded-full font-mono font-black text-xs animate-pulse";
            } else {
                timerEl.className = "px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded-full font-mono font-black text-xs";
            }
        }
    }

    function selectQuizOption(index) {
        if (quizSelectedOption !== null) return; // allaqachon tanlangan
        if (quizTimerInterval) clearInterval(quizTimerInterval);

        quizSelectedOption = index;
        const q = QUIZ_QUESTIONS[quizCurrentQuestionIndex];

        // To'g'ri va noto'g'ri javoblarni bo'yash
        q.options.forEach((_, idx) => {
            const btn = document.getElementById(`quiz-opt-btn-${idx}`);
            if (!btn) return;
            if (idx === q.correct) {
                btn.className = "p-3.5 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-left text-xs font-bold text-white transition flex items-center justify-between gap-3 shadow-md shadow-emerald-500/20";
            } else if (idx === index) {
                btn.className = "p-3.5 rounded-2xl bg-red-500/20 border-2 border-red-400 text-left text-xs font-bold text-red-200 transition flex items-center justify-between gap-3";
            }
        });

        if (index === q.correct) {
            playTone(800, 0.2, 'sine');
            quizScore += 20;
            showToast("To'g'ri javob! +20 Ball ✨", '✅');
        } else {
            playTone(220, 0.3, 'sawtooth');
            showToast("Noto'g'ri! Oshxona sirlarini o'rganishda davom eting.", '❌');
        }

        const scoreEl = document.getElementById('quiz-score-badge');
        if (scoreEl) scoreEl.innerText = `${quizScore} Ball`;

        // Keyingi savolga 2 soniyada o'tadi
        if (quizNextTimeout) clearTimeout(quizNextTimeout);
        quizNextTimeout = setTimeout(() => {
            quizNextTimeout = null;
            if (!quizActive) return;
            quizCurrentQuestionIndex++;
            renderCurrentQuizQuestion();
        }, 1800);
    }

    function endQuizGame() {
        quizActive = false;
        if (quizTimerInterval) {
            clearInterval(quizTimerInterval);
            quizTimerInterval = null;
        }
        if (quizNextTimeout) {
            clearTimeout(quizNextTimeout);
            quizNextTimeout = null;
        }

        const arena = document.getElementById('quiz-arena');
        const setup = document.getElementById('quiz-setup');

        // Oddiy/Offline Viktorina yutug'i: +1 yoki +2 Clan
        const rewardClan = (quizScore >= 100) ? 2 : (quizScore >= 40 ? 1 : 0);
        if (rewardClan > 0) {
            const totalClan = addClanPoints(rewardClan);
            showToast(`Viktorina yakunlandi! Siz ${quizScore} ball to'pladingiz va +${rewardClan} Clan 🛡️ oldingiz (Jami: ${totalClan} Clan)! 🎉`, '🛡️');
        } else {
            showToast(`Viktorina yakunlandi! ${quizScore} ball. Clan olish uchun kamida 2 ta to'g'ri javob toping.`, 'ℹ️');
        }
        if (typeof confetti === 'function') {
            try { confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } }); } catch (e) { }
        }

        if (arena && setup) {
            arena.classList.add('hidden');
            setup.classList.remove('hidden');
        }
    }

    function exitQuizGame(silent = false) {
        const wasActive = quizActive;
        quizActive = false;
        if (quizTimerInterval) {
            clearInterval(quizTimerInterval);
            quizTimerInterval = null;
        }
        if (quizNextTimeout) {
            clearTimeout(quizNextTimeout);
            quizNextTimeout = null;
        }

        const arena = document.getElementById('quiz-arena');
        const setup = document.getElementById('quiz-setup');
        if (arena && setup) {
            arena.classList.add('hidden');
            setup.classList.remove('hidden');
        }
        if (!silent && wasActive) {
            showToast("Viktorina o'yini to'xtatildi va yakunlandi.", '⏹️');
        }
    }

    // =========================================================================
    // 🛡️ 3. 20 KISHILIK KLAN GURUHI & 3 KUNLIK MAVSUM BOSHQARUVI
    // =========================================================================
    function formatRemainingClanTime(ms) {
        const safeMs = Math.max(0, ms);
        const totalSeconds = Math.floor(safeMs / 1000);
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;
        const pad = n => String(n).padStart(2, '0');
        return `${days}k ${pad(hours)}s ${pad(mins)}d ${pad(secs)}son`;
    }

    function checkAndFinalizeClanSeason(nowMs) {
        const now = typeof nowMs === 'number' ? nowMs : Date.now();
        const state = loadClanStateRaw();

        if (now < state.current.endsAt) {
            return { state, finalized: null };
        }

        // Joriy 3 kunlik mavsum yakunlandi -> Top-3 aniqlanadi va yangi guruhga o'tiladi
        const finished = state.current;
        const ranked = getRankedClanMembers(finished, finished.endsAt);
        const userRank = ranked.findIndex(m => m.isUser) + 1;
        const userEntry = ranked.find(m => m.isUser);
        const userPoints = userEntry ? userEntry.score : 0;
        // Izoh: Agar foydalanuvchi Top-3 ga kirgan bo'lsa (+10 Coin)
        const isTop3 = userRank >= 1 && userRank <= CLAN_TOP_WINNERS;
        const awardedCoins = isTop3 ? CLAN_TOP_PRIZE_COINS : 0;

        if (awardedCoins > 0 && window.NutriStore && typeof window.NutriStore.addCoins === 'function') {
            window.NutriStore.addCoins(awardedCoins);
        }

        const summaryRecord = {
            seasonNum: finished.seasonNum,
            groupId: finished.groupId,
            groupName: finished.groupName,
            endedAt: finished.endsAt,
            userRank,
            userPoints,
            awardedCoins,
            top3: ranked.slice(0, 3).map((m, idx) => ({
                rank: idx + 1,
                name: m.displayName,
                score: m.score,
                isUser: !!m.isUser
            }))
        };

        state.history.unshift(summaryRecord);
        if (state.history.length > 12) {
            state.history = state.history.slice(0, 12);
        }

        // Nechta 3 kunlik davr o'tganini hisoblab, foydalanuvchini darhol yangi 20 kishilik guruhga qo'shish
        const elapsedSeasons = Math.max(1, Math.floor((now - finished.startedAt) / CLAN_SEASON_MS));
        const nextSeasonNum = finished.seasonNum + elapsedSeasons;
        const nextStart = finished.startedAt + elapsedSeasons * CLAN_SEASON_MS;
        state.current = createClanSeasonGroup(nextSeasonNum, nextStart);
        saveClanState(state);

        if (awardedCoins > 0) {
            showToast(`🏆 ${finished.groupName} yakunlandi! Siz #${userRank}-o'rinni oldingiz va +${awardedCoins} Coin 🪙 yutdingiz! Yangi guruhga qo'shildingiz.`, '👑');
        } else {
            showToast(`🔄 ${finished.groupName} yakunlandi (#${userRank}-o'rin). Siz yangi "${state.current.groupName}" (20 kishi) guruhiga qo'shildingiz!`, '🛡️');
        }

        return { state, finalized: summaryRecord };
    }

    function addClanPoints(points, nowMs) {
        const pts = Math.max(0, Number(points || 0));
        const { state } = checkAndFinalizeClanSeason(nowMs);
        const userMember = state.current.members.find(m => m.isUser);
        if (userMember) {
            userMember.points = Number(userMember.points || 0) + pts;
        }
        saveClanState(state);
        renderGuildList(nowMs);
        return userMember ? userMember.points : pts;
    }

    function updateClanCountdownUI(nowMs) {
        const timerEl = document.getElementById('clan-countdown-timer');
        if (!timerEl) return;
        const now = typeof nowMs === 'number' ? nowMs : Date.now();
        const state = loadClanStateRaw();
        if (now >= state.current.endsAt) {
            renderGuildList(now);
            return;
        }
        timerEl.innerText = formatRemainingClanTime(state.current.endsAt - now);
    }

    function ensureClanCountdownTimer() {
        if (clanCountdownInterval) return;
        clanCountdownInterval = setInterval(() => {
            updateClanCountdownUI();
        }, 1000);
    }

    function escapeHtmlClan(str) {
        return String(str || '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function renderClanHistory(history) {
        const section = document.getElementById('clan-history-section');
        const container = document.getElementById('clan-past-seasons-container');
        if (!section || !container) return;

        if (!Array.isArray(history) || history.length === 0) {
            section.classList.add('hidden');
            container.innerHTML = '';
            return;
        }

        section.classList.remove('hidden');
        container.innerHTML = history.map(item => `
            <div class="p-3.5 rounded-2xl bg-slate-900 border ${item.awardedCoins > 0 ? 'border-amber-400' : 'border-slate-700'} flex flex-wrap items-center justify-between gap-3">
                <div class="space-y-0.5">
                    <div class="text-xs font-black text-white">${escapeHtmlClan(item.groupName)} <span class="text-slate-300 font-normal">• #${item.userRank}-o'rin (${item.userPoints} Clan)</span></div>
                    <div class="text-[11px] text-slate-300">Top-3: ${(item.top3 || []).map(t => `#${t.rank} ${escapeHtmlClan(t.name)} (${t.score})`).join(' • ')}</div>
                </div>
                ${item.awardedCoins > 0
                    ? `<span class="px-3 py-1 rounded-full bg-amber-400 border border-amber-600 text-slate-950 text-xs font-black">+${item.awardedCoins} Coin 🪙</span>`
                    : `<span class="px-3 py-1 rounded-full bg-slate-800 text-slate-200 text-[11px] font-bold">Top-3 dan tashqari</span>`}
            </div>
        `).join('');
    }

    function renderGuildList(nowMs) {
        const now = typeof nowMs === 'number' ? nowMs : Date.now();
        const { state } = checkAndFinalizeClanSeason(now);
        const currentGroup = state.current;
        const ranked = getRankedClanMembers(currentGroup, now);
        const userRank = ranked.findIndex(m => m.isUser) + 1;
        const userMember = ranked.find(m => m.isUser);
        const userScore = userMember ? userMember.score : 0;

        const bannerClanEl = document.getElementById('events-my-clan-points');
        if (bannerClanEl) bannerClanEl.innerText = `${userScore} Clan`;

        const seasonBadgeEl = document.getElementById('clan-season-badge');
        if (seasonBadgeEl) seasonBadgeEl.innerText = `Mavsum #${currentGroup.seasonNum} • ${ranked.length} ta foydalanuvchi`;

        const groupTitleEl = document.getElementById('clan-group-title');
        if (groupTitleEl) groupTitleEl.innerText = currentGroup.groupName;

        const countdownEl = document.getElementById('clan-countdown-timer');
        if (countdownEl) countdownEl.innerText = formatRemainingClanTime(currentGroup.endsAt - now);

        const rankDisplayEl = document.getElementById('clan-my-rank-display');
        if (rankDisplayEl) {
            rankDisplayEl.innerText = `#${userRank} / ${ranked.length} • ${userScore} Clan`;
            rankDisplayEl.className = userRank <= CLAN_TOP_WINNERS
                ? 'text-lg font-black text-amber-300 font-heading'
                : 'text-lg font-black text-white font-heading';
        }

        const container = document.getElementById('guild-list-container');
        if (container) {
            container.innerHTML = ranked.map((m, index) => {
                const rank = index + 1;
                const isTop3 = rank <= CLAN_TOP_WINNERS;
                const medal = rank === 1 ? '🥇' : (rank === 2 ? '🥈' : (rank === 3 ? '🥉' : `#${rank}`));

                let rowStyle;
                let medalStyle;
                let nameStyle;
                let subStyle;
                let youBadgeStyle;
                let scoreBadgeStyle;

                if (isTop3) {
                    rowStyle = m.isUser
                        ? 'border-2 border-indigo-600 ring-2 ring-indigo-500/30 bg-gradient-to-r from-amber-100 via-yellow-100 to-amber-100 shadow-md'
                        : 'border-amber-500 bg-gradient-to-r from-amber-100 via-yellow-50 to-amber-100 shadow-sm';
                    medalStyle = 'bg-amber-400 text-slate-950 border border-amber-600 shadow-sm';
                    nameStyle = 'text-slate-950';
                    subStyle = 'text-amber-950 font-bold';
                    youBadgeStyle = 'bg-indigo-700 text-white border border-indigo-900';
                    scoreBadgeStyle = 'bg-slate-900 border border-amber-500/70 text-amber-300';
                } else if (m.isUser) {
                    rowStyle = 'border-2 border-indigo-400 bg-indigo-950 shadow-lg shadow-indigo-500/20';
                    medalStyle = 'bg-indigo-600 text-white border border-indigo-300';
                    nameStyle = 'text-white';
                    subStyle = 'text-indigo-200 font-semibold';
                    youBadgeStyle = 'bg-indigo-500 text-white border border-indigo-300';
                    scoreBadgeStyle = 'bg-slate-950 border border-indigo-400/60 text-indigo-200';
                } else {
                    rowStyle = 'border-slate-700 bg-slate-900';
                    medalStyle = 'bg-slate-800 text-slate-200 border border-slate-700';
                    nameStyle = 'text-white';
                    subStyle = 'text-slate-300';
                    youBadgeStyle = 'bg-indigo-500 text-white border border-indigo-300';
                    scoreBadgeStyle = 'bg-slate-950 border border-purple-500/40 text-purple-200';
                }

                return `
                    <div class="p-3 rounded-2xl border ${rowStyle} flex items-center justify-between gap-3 transition">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="w-9 h-9 rounded-xl ${medalStyle} flex items-center justify-center font-black text-sm shrink-0">
                                ${medal}
                            </span>
                            <div class="min-w-0">
                                <div class="flex items-center gap-2">
                                    <span class="text-sm font-black ${nameStyle} truncate">${escapeHtmlClan(m.displayName)}</span>
                                    ${m.isUser ? `<span class="px-2 py-0.5 rounded-full ${youBadgeStyle} text-[10px] font-black shrink-0">Siz</span>` : ''}
                                </div>
                                <div class="text-[11px] ${subStyle}">
                                    ${isTop3 ? 'Top-3 mukofot zonasi: +10 Coin 🪙' : 'Top-3 ga kirish uchun o‘yinlarda yuting'}
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center gap-2 shrink-0">
                            ${isTop3 ? '<span class="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-amber-400 border border-amber-600 text-slate-950 text-[11px] font-black">+10 Coin 🪙</span>' : ''}
                            <span class="px-3 py-1.5 rounded-xl ${scoreBadgeStyle} text-xs font-black">
                                🛡️ ${m.score} Clan
                            </span>
                        </div>
                    </div>
                `;
            }).join('');
        }

        renderClanHistory(state.history);
    }

    // =========================================================================
    // 🌐 TABLARNI ALMASHTIRISH (Events ichidagi tablar)
    // =========================================================================
    
    // =========================================================================
    // 🏆 TURNIRLAR ARENASI (ONLINE & OFFLINE - Veb-Sayt Miyasi Bilan)
    // =========================================================================

    const TOURNAMENT_QUESTIONS_DB = {
        national: [
            {
                q: "Palov (Osh) tayyorlashda qaysi bosqichda go'sht qovuriladi va zirvak qaynaydi?",
                options: ["Guruch solishdan oldin", "Guruch damlangandan so'ng", "Osh likopchaga suzilgach", "Faqat suv qaynaganda go'sht tashlanadi"],
                correct: 0,
                fact: "Palovning asosi zirvakdir: go'sht, piyoz va sabzi guruchdan oldin pishiriladi.",
                aiThoughts: ["Bu juda asosiy qoida, zirvak doim guruchdan oldin tayyor bo'lishi kerak!"]
            },
            {
                q: "Manti pishirishda go'sht qiymasining shirasini saqlab qolish uchun nima muhim?",
                options: ["Piyozni yetarlicha mayda to'g'rash va dumba qo'shish", "Go'shtni qaynatib olish", "Go'shtni suvda ezib tashlash", "Faqat kraxmal solish"],
                correct: 0,
                fact: "Piyoz shira beradi, dumba esa mantining ichki yumshoqligini ta'minlaydi.",
                aiThoughts: ["Manti ichidagi piyoz suvi go'sht bilan aralashganda ajoyib shira beradi."]
            },
            {
                q: "Qovurma Lag'mon xamiri qanday usulda cho'ziladi?",
                options: ["Pishitilib, moy surtib dumaloqlanadi va stolga urib cho'ziladi", "Faqat jo'va bilan yoyiladi", "Mikserda tayyorlanadi", "Qolipga quyib pishiriladi"],
                correct: 0,
                fact: "Lag'mon cho'zish — o'ziga xos mahorat bo'lib, xamir moylanib bosqichma-bosqich cho'ziladi.",
                aiThoughts: ["Lag'mon pishiq xamir va elastiklikni talab qiladi, mening neyronlarim xamir qalinligini darhol sezadi!"]
            },
            {
                q: "Sho'rvaning suvi tiniq, tiniq va mazali chiqishi uchun eng asosiy qoida nima?",
                options: ["Qaynab chiqqanda ko'pigini yaxshilab olish va past olovda miltillatib qaynatish", "Juda baland olovda qaynatish", "Suviga darhol sut quyish", "Sho'rvani qopqog'ini ochmasdan 5 soat qaynatish"],
                correct: 0,
                fact: "Baland olov sho'rvani loyqalatadi, shuning uchun ko'pik olinib past olovda pishiriladi.",
                aiThoughts: ["Baland olov sho'rvani xiralashtirib qo'yadi, shuning uchun past olovda miltillashi zarur!"]
            },
            {
                q: "Qazi qanday go'shtdan va qanday ziravorlar bilan tayyorlanadi?",
                options: ["Ot go'shti va qovurg'a yog'i, zira, murch va tuz", "Tovuq go'shti va shakar", "Faqat mol go'shti va shivit", "Baliq go'shti va rayhon"],
                correct: 0,
                fact: "An'anaviy O'zbek qazisi otning qovurg'a go'shti va charvidan, zira va murch bilan to'ldiriladi.",
                aiThoughts: ["O'zbek dasturxonining shohi bu albatta ot go'shtidan qilingan qazidir!"]
            },
            {
                q: "Tandir somsa xamiri qarsildoq va qavat-qavat (varaqa) bo'lishining siri nimada?",
                options: ["Xamir qavatlariga saryog' yoki dumba yog'i surtib o'rash", "Faqat qaynoq suv quyish", "Xamirga ko'p shakar qo'shish", "Faqat quruq un bilan yoyish"],
                correct: 0,
                fact: "Qavatlar orasiga surtilgan yog' pishganda bug' hosil qilib, qatlamalarni bir-biridan ajratadi.",
                aiThoughts: ["Varaqa somsa xamiri orasiga saryog' surtilsa, tandirda qarsildoq qavatlar hosil bo'ladi!"]
            },
            {
                q: "Samarqand nonining o'rtasiga bosiladigan maxsus naqshli asbob qanday ataladi?",
                options: ["Chekich", "O'qlov", "Kafgir", "Tesha"],
                correct: 0,
                fact: "Chekich nonning o'rtasi shishib ketmasligi va chiroyli naqsh tushishi uchun bosiladi.",
                aiThoughts: ["Chekichsiz an'anaviy o'zbek nonini tasavvur qilib bo'lmaydi!"]
            },
            {
                q: "Xorazmcha 'Tuxumbarak' pishirilganda qanday idishda tayyorlanadi?",
                options: ["Qaynab turgan sho'r suv solingan qozonda", "Tandirda qizartirib", "Yog'da qovurib", "Duxovkada dimlab"],
                correct: 0,
                fact: "Tuxumbarak konvertdek tugilib, ichiga xom tuxum-sut aralashmasi quyilib qaynoq suvga tashlanadi.",
                aiThoughts: ["Tuxumbarak Xorazmning betakror durdonasi, uni qaynoq suvda chaqqonlik bilan pishirish kerak!"]
            }
        ],
        health: [
            {
                q: "Sabzavotlardagi vitaminlar va minerallar maksimal saqlanib qolishi uchun qaysi usul eng afzal?",
                options: ["Bug'da pishirish yoki qisqa blanshirlash", "Juda ko'p yog'da uzoq qovurish", "Suvda 2 soat qaynatib suvini to'kib tashlash", "Mikroto'lqinda kuydirish"],
                correct: 0,
                fact: "Bug'da pishirilganda suvda eriydigan C va B vitaminlari parchalanmaydi.",
                aiThoughts: ["Sog'lom ovqatlanishda bug'da pishirish vitamini saqlash bo'yicha chempion usuldir!"]
            },
            {
                q: "Yurak va qon tomirlar salomatligi uchun qaysi to'yinmagan yog' kislotalari eng foydali hisoblanadi?",
                options: ["Omega-3 va Omega-9 (Zaytun, baliq, zig'ir)", "Trans-yog'lar (Margarin)", "Juda ko'p qizdirilgan qora moy", "Sun'iy qotirilgan palma yog'i"],
                correct: 0,
                fact: "Omega-3 qondagi xolesterin darajasini me'yorlashtiradi va tomirlar elastikligini oshiradi.",
                aiThoughts: ["Zaytun va zig'ir moyidagi toza Omega kislotalar qon bosimini me'yorda ushlaydi."]
            },
            {
                q: "Kunlik ovqatlanish ratsionida ichak mikroflorasi va yaxshi hazm uchun nima eng zarur?",
                options: ["Kletchatka (Oziq-ovqat tolalari, sabzavot va mevalar)", "Oq shakar va shirin ichimliklar", "Faqat qovurilgan go'sht", "Quruq un mahsulotlari"],
                correct: 0,
                fact: "Kletchatka ichak faoliyatini rag'batlantiradi va foydali bakteriyalarni oziqlantiradi.",
                aiThoughts: ["Kletchatkasiz sog'lom metabolizmni tasavvur qilib bo'lmaydi!"]
            },
            {
                q: "JSST (Jahon Sog'liqni Saqlash Tashkiloti) bo'yicha kunlik osh tuzi me'yori qancha?",
                options: ["Maksimal 5 gramm (taxminan 1 choy qoshiq)", "20 gramm (1 osh qoshiq to'la)", "50 gramm", "Cheklov yo'q, xohlagancha"],
                correct: 0,
                fact: "Kuniga 5 grammdan ortiq tuz iste'mol qilish arterial qon bosimini oshirishi mumkin.",
                aiThoughts: ["Tuzni me'yorida ishlatish yurak va buyraklar salomatligini asraydi."]
            },
            {
                q: "Qaysi o'simlik mahsuloti oqsil (protein) miqdori bo'yicha go'shtga juda yaqin turadi?",
                options: ["Mosh, loviya, no'xat va yasmiq", "Bodring", "Tarvuz", "Oq non"],
                correct: 0,
                fact: "Dukkaklilar (mosh, no'xat) 20-25% toza o'simlik oqsiliga ega.",
                aiThoughts: ["Mosh va no'xat — o'zbek oshxonasidagi eng kuchli oqsil manbalaridir."]
            }
        ],
        speed: [
            {
                q: "Tuxum qattiq (qotgan) holatda pishishi uchun qaynoq suvda necha daqiqa qaynatilishi yetarli?",
                options: ["8-10 daqiqa", "30 daqiqa", "1 daqiqa", "2 soat"],
                correct: 0,
                fact: "8-10 daqiqada tuxum oqi va sarig'i to'liq qotadi, undan ortiq qaynatilsa sarig'i ko'karadi.",
                aiThoughts: ["10 daqiqadan oshirsangiz tuxum sarig'ida temir sulfid hosil bo'lib kulrang tus oladi!"]
            },
            {
                q: "Pomidorni po'stini oson archish uchun tezkor oshpazlik usuli nima?",
                options: ["Ustini xoch shaklida tilib, 30 soniya qaynoq suvga solib so'ng sovuq suvga olish", "Muzlatgichga 1 kunga qo'yish", "Faqat tish bilan archish", "Mikroto'lqinli pechda quritish"],
                correct: 0,
                fact: "Bu usul 'blanching' deb ataladi va po'stlog'i soniyalarda o'z-o'zidan ajraladi.",
                aiThoughts: ["Kulinariyada blanching usuli pomidor po'stini tez va nozik ajratadi!"]
            },
            {
                q: "Go'sht tovada qovurilayotganda sharbati oqib ketmasligi uchun eng muhim qoida qaysi?",
                options: ["Tovani oldindan juda qattiq qizdirish va go'shtni birdan to'ldirib tashlamaslik", "Muzdek tovaga go'shtni solib olov yoqish", "Go'sht ustiga ko'p sovuq suv quyish", "Go'shtni doimiy ezib turish"],
                correct: 0,
                fact: "Qizigan tova go'shtning ustki qatlamini darhol qisqartirib ('muhrlab'), sharbatini ichida saqlaydi.",
                aiThoughts: ["Go'shtni muhrlash (searing) shira va mazasini ichida ushlab qoladi!"]
            },
            {
                q: "Piyoz to'g'rayotganda ko'z yoshlanmasligi uchun nima qilish tavsiya etiladi?",
                options: ["Pichoqni sovuq suvda namlash va o'tkir pichoq ishlatish", "Piyozni issiq choyga solish", "Piyozni xona o'rtasiga otish", "Pichoqni qizdirib olish"],
                correct: 0,
                fact: "O'tkir pichoq piyoz hujayralarini kamroq ezadi, sovuq suv esa uchuvchi oltingugurt birikmalarini neytrallaydi.",
                aiThoughts: ["O'tkir pichoq va sovuq suv ko'zni yoshlantiruvchi gaz ajralishini kamaytiradi!"]
            }
        ]
    };

    // Turnir holati
    let tournamentSubMode = 'offline'; // 'offline' (Veb-sayt Miyasi) | 'online' (Jonli Playoff)
    let tournamentActiveType = 'national';
    let tournamentRound = 0; // 0: 1/4 Final, 1: 1/2 Final, 2: Katta Final
    let tournamentPlayerScore = 0;
    let tournamentOpponentScore = 0;
    let tournamentMatchQuestions = [];
    let tournamentCurrentQIndex = 0;
    let tournamentTimerInterval = null;
    let tournamentTimeLeft = 15;
    let tournamentPlayerAnswered = false;
    let tournamentOpponentAnswered = false;
    let tournamentCurrentOpponent = null;
    let tournamentBracketData = null;

    const TOURNAMENT_OPPONENTS_OFFLINE = [
        {
            name: "Havaskor AI Oshpaz",
            avatar: "🤖",
            title: "1/4 Chorak Final Raqibi",
            iq: 65,
            thoughts: "Men endigina retseptlarni o'rganyapman, lekin sizga osonlikcha yutqazmayman!"
        },
        {
            name: "Mohir Pazanda AI",
            avatar: "👨‍🍳",
            title: "1/2 Yarim Final Raqibi",
            iq: 82,
            thoughts: "Mening oshxona tajribam 500+ soatlik hisob-kitoblarga ega. Haqiqiy bellashuv endi boshlanadi!"
        },
        {
            name: "NutriAI Super-Miya (Bosh Shef)",
            avatar: "🧠",
            title: "🏆 GRAND FINAL: Veb-sayt Bosh Miyasi",
            iq: 96,
            thoughts: "Men NutriFit platformasining markaziy intellektiman. Barcha o'zbek milliy taomlari va salomatlik sirlari mening neyronlarimda!"
        }
    ];

    // Real online status yangilash
    async function refreshOnlineTournamentStatus() {
        const statusBadge = document.getElementById('tourn-online-live-status');
        const b1 = document.getElementById('tourn-online-count-badge-1');
        const b2 = document.getElementById('tourn-online-count-badge-2');

        const res = await apiOnlinePost('/api/online/status', { playerId: getOnlinePlayerId() });
        if (!res || !res.success) {
            if (statusBadge) statusBadge.innerText = "🔴 Onlayn: 0 ta odam";
            if (b1) b1.innerText = "0 ta raqib onlayn";
            if (b2) b2.innerText = "0 ta raqib onlayn";
            return;
        }

        const count = res.tournamentWaitingCount || 0;
        if (statusBadge) {
            statusBadge.innerText = count > 0 ? `🟢 ${count} ta haqiqiy odam onlayn` : "⚪ Hozir onlayn: 0 ta odam";
            statusBadge.className = count > 0
                ? "px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold shrink-0"
                : "px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-bold shrink-0";
        }
        if (b1) b1.innerText = `${count} ta raqib onlayn`;
        if (b2) b2.innerText = `${count} ta raqib onlayn`;
    }

    // Submodeni almashtirish (Offline vs Online)
    function switchTournamentSubMode(mode) {
        tournamentSubMode = mode;
        const offBtn = document.getElementById('tourn-submode-btn-offline');
        const onBtn = document.getElementById('tourn-submode-btn-online');
        const offCards = document.getElementById('tourn-cards-offline');
        const onCards = document.getElementById('tourn-cards-online');

        if (mode === 'offline') {
            if (offBtn) {
                offBtn.className = 'px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black text-xs shadow-lg shadow-purple-900/40 transition cursor-pointer flex items-center gap-2';
            }
            if (onBtn) {
                onBtn.className = 'px-5 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 font-bold text-xs border border-slate-800 transition cursor-pointer flex items-center gap-2';
            }
            if (offCards) offCards.classList.remove('hidden');
            if (onCards) onCards.classList.add('hidden');
        } else {
            if (onBtn) {
                onBtn.className = 'px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-600 text-white font-black text-xs shadow-lg shadow-amber-900/40 transition cursor-pointer flex items-center gap-2';
            }
            if (offBtn) {
                offBtn.className = 'px-5 py-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 font-bold text-xs border border-slate-800 transition cursor-pointer flex items-center gap-2';
            }
            if (offCards) offCards.classList.add('hidden');
            if (onCards) onCards.classList.remove('hidden');
            refreshOnlineTournamentStatus();
        }

        playTone(440, 0.1, 'sine');
    }

    function switchToOfflineFromOnline() {
        exitTournament(true);
        switchTournamentSubMode('offline');
        startTournament(tournamentActiveType || 'national', 'offline');
    }

    // Turnirni boshlash (Lobbydan)
    function startTournament(type = 'national', mode = null) {
        if (mode) tournamentSubMode = mode;
        tournamentActiveType = type;
        tournamentRound = 0;
        tournamentPlayerScore = 0;
        tournamentOpponentScore = 0;

        playTone(520, 0.15, 'triangle');

        if (tournamentSubMode === 'online') {
            showTournamentView('matchmaking');
            startRealOnlineTournamentSearch();
        } else {
            generateOfflineBracket();
            showTournamentView('bracket');
        }
    }

    function showTournamentView(viewName) {
        const views = ['lobby', 'matchmaking', 'bracket', 'arena', 'victory'];
        views.forEach(v => {
            const el = document.getElementById(`tourn-view-${v}`);
            if (el) {
                if (v === viewName) el.classList.remove('hidden');
                else el.classList.add('hidden');
            }
        });
    }

    // Haqiqiy Onlayn Matchmaking (Soxta botsiz! Faqat haqiqiy odam bo'lsa ulanadi)
    async function startRealOnlineTournamentSearch() {
        const listEl = document.getElementById('tourn-matchmaking-list');
        const countEl = document.getElementById('tourn-matchmaking-count');
        const titleEl = document.getElementById('tourn-matchmaking-title');
        const spinnerEl = document.getElementById('tourn-matchmaking-spinner');
        const iconEl = document.getElementById('tourn-matchmaking-icon');
        const emptyActionsEl = document.getElementById('tourn-matchmaking-empty-actions');
        const cancelWrapEl = document.getElementById('tourn-matchmaking-cancel-wrap');

        if (spinnerEl) spinnerEl.className = "w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-400 flex items-center justify-center mx-auto animate-spin";
        if (iconEl) iconEl.innerText = "🌐";
        if (titleEl) titleEl.innerText = "Haqiqiy Onlayn Ishtirokchi Qidirilmoqda...";
        if (countEl) countEl.innerText = "Saytda onlayn raqib bor-yo'qligi tekshirilmoqda...";
        if (emptyActionsEl) emptyActionsEl.classList.add('hidden');
        if (cancelWrapEl) cancelWrapEl.classList.remove('hidden');

        if (listEl) {
            listEl.innerHTML = `
                <div class="flex items-center gap-3 p-2.5 rounded-xl bg-purple-500/20 border border-purple-500/40">
                    <span class="text-xl">👤</span>
                    <div>
                        <strong class="text-white text-xs font-bold">${getOnlinePlayerName()} (Siz)</strong>
                        <p class="text-[10px] text-emerald-400">Onlayn navbatda ✅</p>
                    </div>
                </div>
            `;
        }

        if (tournamentMatchmakingInterval) clearInterval(tournamentMatchmakingInterval);
        if (tournamentMatchmakingDoneTimeout) clearTimeout(tournamentMatchmakingDoneTimeout);

        let attempts = 0;
        const pollOnce = async () => {
            attempts++;
            const res = await apiOnlinePost('/api/online/find-match', {
                playerId: getOnlinePlayerId(),
                name: getOnlinePlayerName(),
                lobbyType: 'tournament',
                subType: tournamentActiveType
            });

            if (res && res.matched && res.room) {
                clearInterval(tournamentMatchmakingInterval);
                tournamentMatchmakingInterval = null;

                onlineRoomId = res.room.roomId;
                onlineMyRole = res.myRole;
                const oppRole = onlineMyRole === 'p1' ? 'p2' : 'p1';
                const realOppName = res.room[oppRole]?.name || "Onlayn O'yinchi";

                if (spinnerEl) spinnerEl.className = "w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto";
                if (iconEl) iconEl.innerText = "✅";
                if (titleEl) titleEl.innerText = `Haqiqiy Raqib Topildi: ${realOppName}!`;
                if (countEl) countEl.innerText = "2 / 2 haqiqiy ishtirokchi tayyor! Jang boshlanmoqda...";
                if (emptyActionsEl) emptyActionsEl.classList.add('hidden');
                if (listEl) {
                    listEl.innerHTML += `
                        <div class="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 animate-fadeIn">
                            <span class="text-xl">🧑‍🍳</span>
                            <div>
                                <strong class="text-white text-xs font-bold">${realOppName}</strong>
                                <p class="text-[10px] text-emerald-300">Haqiqiy Onlayn Raqib ✅</p>
                            </div>
                        </div>
                    `;
                }

                playTone(720, 0.3, 'triangle');
                tournamentMatchmakingDoneTimeout = setTimeout(() => {
                    tournamentMatchmakingDoneTimeout = null;
                    generateRealOnlineBracket(realOppName);
                    showTournamentView('bracket');
                    showToast(`Haqiqiy raqib ${realOppName} bilan turnir boshlandi!`, "🏆");
                }, 1200);
                return;
            }

            // 2 marta tekshirgandan keyin ham hech kim bo'lmasa — rosti bilan "odam yo'q" deb ko'rsatadi
            if (attempts >= 2) {
                if (spinnerEl) spinnerEl.className = "w-16 h-16 rounded-full bg-amber-500/15 border-2 border-amber-500/40 flex items-center justify-center mx-auto";
                if (iconEl) iconEl.innerText = "😔";
                if (titleEl) titleEl.innerText = "Hozirda onlayn o'ynamoqchi bo'lgan haqiqiy odam yo'q!";
                if (countEl) {
                    countEl.innerText = !res
                        ? "Onlayn server ulanmagan yoki boshqa foydalanuvchi yo'q (0 ta)."
                        : `Saytda hozir boshqa onlayn o'yinchi topilmadi (${res.otherWaitingCount || 0} ta).`;
                }
                if (emptyActionsEl) emptyActionsEl.classList.remove('hidden');
                if (cancelWrapEl) cancelWrapEl.classList.add('hidden');
            }
        };

        await pollOnce();
        if (!onlineRoomId) {
            tournamentMatchmakingInterval = setInterval(pollOnce, 1800);
        }
    }

    // Haqiqiy Onlayn 1v1 Bracket generatsiyasi
    function generateRealOnlineBracket(realOpponentName) {
        const finalPrize = getCurrentTournamentPrize();
        tournamentRound = 2; // To'g'ridan-to'g'ri Final 1v1 Duel haqiqiy raqib bilan
        tournamentBracketData = {
            roundIndex: 2,
            isRealOnline: true,
            matches: [
                {
                    stage: "🌐 HAQIQIY ONLAYN 1v1 FINAL",
                    opponent: {
                        name: realOpponentName,
                        avatar: "🧑‍🍳",
                        title: "Haqiqiy Onlayn Raqib",
                        isRealHuman: true,
                        thoughts: "Haqiqiy o'yinchi jonli javob bermoqda..."
                    },
                    reward: finalPrize.label,
                    completed: false,
                    winner: null
                }
            ]
        };
        // Round index matches array index 0 in 1v1 real duel
        tournamentRound = 0;
        renderBracketView();
    }

    // Turnir mukofotlarini hisoblash (Offline: 1-2 Clan, Online: 2-3 Clan)
    function getCurrentTournamentPrize() {
        if (tournamentSubMode === 'online') {
            if (tournamentActiveType === 'speed') return { clan: 3, label: '+3 Clan 🛡️' };
            return { clan: 2, label: '+2 Clan 🛡️' };
        }
        if (tournamentActiveType === 'health') return { clan: 1, label: '+1 Clan 🛡️' };
        if (tournamentActiveType === 'speed') return { clan: 2, label: '+2 Clan 🛡️' };
        return { clan: 2, label: '+2 Clan 🛡️' };
    }

    // Offline Bracket generatsiyasi
    function generateOfflineBracket() {
        const finalPrize = getCurrentTournamentPrize();
        tournamentBracketData = {
            roundIndex: tournamentRound,
            matches: [
                {
                    stage: "1/4 Chorak Final",
                    opponent: TOURNAMENT_OPPONENTS_OFFLINE[0],
                    reward: "Yarim finalga yo'llanma",
                    completed: false,
                    winner: null
                },
                {
                    stage: "1/2 Yarim Final",
                    opponent: TOURNAMENT_OPPONENTS_OFFLINE[1],
                    reward: "Finalga yo'llanma",
                    completed: false,
                    winner: null
                },
                {
                    stage: "🏆 KATTA GRAND FINAL",
                    opponent: TOURNAMENT_OPPONENTS_OFFLINE[2],
                    reward: finalPrize.label,
                    completed: false,
                    winner: null
                }
            ]
        };

        renderBracketView();
    }

    // Bracket ko'rinishini render qilish
    function renderBracketView() {
        const container = document.getElementById('tourn-bracket-container');
        if (!container || !tournamentBracketData) return;

        const roundNames = ["1/4 Chorak Final", "1/2 Yarim Final", "🏆 GRAND FINAL"];

        container.innerHTML = tournamentBracketData.matches.map((m, idx) => {
            const isCurrent = idx === tournamentRound;
            const isPassed = idx < tournamentRound;

            let statusBadge = '';
            if (isPassed) {
                statusBadge = '<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black">YUTILDINGIZ ✅</span>';
            } else if (isCurrent) {
                statusBadge = '<span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black animate-pulse">HOZIRGI JANG ⚔️</span>';
            } else {
                statusBadge = '<span class="px-2 py-0.5 rounded-full bg-slate-800 text-slate-500 text-[10px] font-bold">Kutilmoqda 🔒</span>';
            }

            return `
                <div class="p-4 rounded-3xl border ${isCurrent ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10 ring-2 ring-amber-400/30' : (isPassed ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-slate-800 bg-slate-950/60 opacity-70')} flex flex-col justify-between space-y-3 transition">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-black text-purple-300 font-heading uppercase tracking-wider">${m.stage}</span>
                        ${statusBadge}
                    </div>

                    <div class="space-y-2 py-1">
                        <div class="flex items-center justify-between p-2 rounded-xl bg-slate-900/90 border border-white/5">
                            <div class="flex items-center gap-2">
                                <span class="text-lg">👤</span>
                                <span class="text-xs font-black text-white">Siz</span>
                            </div>
                            <span class="text-xs font-black text-emerald-400">${isPassed ? 'G\'ALABA' : (isCurrent ? 'Jangchi' : '-')}</span>
                        </div>
                        <div class="text-center text-[10px] text-slate-500 font-black">VS</div>
                        <div class="flex items-center justify-between p-2 rounded-xl bg-slate-900/90 border border-white/5">
                            <div class="flex items-center gap-2">
                                <span class="text-lg">${m.opponent.avatar}</span>
                                <span class="text-xs font-bold text-slate-300">${m.opponent.name}</span>
                            </div>
                            <span class="text-xs font-black text-amber-400">${isPassed ? 'Mag\'lub' : (isCurrent ? 'Raqib' : '-')}</span>
                        </div>
                    </div>

                    <div class="pt-2 border-t border-white/5 flex items-center justify-between text-[11px]">
                        <span class="text-slate-400">Mukofot: <strong class="text-amber-400">${m.reward}</strong></span>
                        ${isCurrent ? `
                            <button type="button" onclick="window.NutriTournaments.enterCurrentTournamentMatch()"
                                class="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black text-xs shadow-md transition cursor-pointer active:scale-95 animate-bounce">
                                Jangga Kirish ⚔️
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');
    }

    // Joriy turnir jangiga kirish
    function enterCurrentTournamentMatch() {
        if (!tournamentBracketData) return;
        const currentMatch = tournamentBracketData.matches[tournamentRound];
        tournamentCurrentOpponent = currentMatch.opponent;

        // Savollarni tayyorlash (har bir match 3 ta savoldan iborat)
        const qList = (TOURNAMENT_QUESTIONS_DB[tournamentActiveType] || TOURNAMENT_QUESTIONS_DB.national).slice();
        // Shuffle
        for (let i = qList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [qList[i], qList[j]] = [qList[j], qList[i]];
        }
        tournamentMatchQuestions = qList.slice(0, 3);
        tournamentCurrentQIndex = 0;
        tournamentPlayerScore = 0;
        tournamentOpponentScore = 0;

        showTournamentView('arena');
        renderTournamentMatchRound();
        playTone(660, 0.2, 'sawtooth');

        if (tournamentBracketData.isRealOnline && onlineRoomId) {
            if (onlineRoomPollInterval) clearInterval(onlineRoomPollInterval);
            onlineRoomPollInterval = setInterval(async () => {
                if (!onlineRoomId || !tournamentBracketData || !tournamentBracketData.isRealOnline) return;
                const res = await apiOnlinePost('/api/online/room-state', { roomId: onlineRoomId, playerId: getOnlinePlayerId() });
                if (!res || !res.success || !res.room) return;
                const r = res.room;
                const oppRole = onlineMyRole === 'p1' ? 'p2' : 'p1';
                const realOppScore = r[oppRole]?.score || 0;
                tournamentOpponentScore = realOppScore;
                const oScoreEl = document.getElementById('tourn-arena-opponent-score');
                if (oScoreEl) oScoreEl.innerText = realOppScore;
                const quoteEl = document.getElementById('tourn-arena-opponent-quote');
                if (quoteEl) {
                    quoteEl.innerText = r[oppRole]?.finished
                        ? `🧑‍🍳 "${tournamentCurrentOpponent.name} barcha savollarni tugatdi (${realOppScore} ball)!"`
                        : `🧑‍🍳 "${tournamentCurrentOpponent.name} hozir ${realOppScore} ball to'pladi!"`;
                }
            }, 1200);
        }
    }

    // Jang maydonini render qilish
    function renderTournamentMatchRound() {
        if (tournamentTimerInterval) clearInterval(tournamentTimerInterval);

        tournamentPlayerAnswered = false;
        tournamentOpponentAnswered = false;
        tournamentTimeLeft = 15;

        const currentMatch = tournamentBracketData.matches[tournamentRound];
        const q = tournamentMatchQuestions[tournamentCurrentQIndex];

        // UI elementlar
        const stageEl = document.getElementById('tourn-arena-stage-title');
        const qCountEl = document.getElementById('tourn-arena-question-counter');
        const pScoreEl = document.getElementById('tourn-arena-player-score');
        const oScoreEl = document.getElementById('tourn-arena-opponent-score');
        const oppNameEl = document.getElementById('tourn-arena-opponent-name');
        const oppAvatarEl = document.getElementById('tourn-arena-opponent-avatar');
        const oppQuoteEl = document.getElementById('tourn-arena-opponent-quote');
        const questionTextEl = document.getElementById('tourn-arena-question-text');
        const optionsContainer = document.getElementById('tourn-arena-options-container');
        const timerBar = document.getElementById('tourn-arena-timer-bar');
        const timerText = document.getElementById('tourn-arena-timer-text');
        const feedbackEl = document.getElementById('tourn-arena-feedback-box');
        const nextBtn = document.getElementById('tourn-arena-next-btn');

        if (stageEl) stageEl.innerText = currentMatch.stage;
        if (qCountEl) qCountEl.innerText = `Savol ${tournamentCurrentQIndex + 1} / 3`;
        if (pScoreEl) pScoreEl.innerText = tournamentPlayerScore;
        if (oScoreEl) oScoreEl.innerText = tournamentOpponentScore;
        if (oppNameEl) oppNameEl.innerText = tournamentCurrentOpponent.name;
        if (oppAvatarEl) oppAvatarEl.innerText = tournamentCurrentOpponent.avatar;
        if (oppQuoteEl) oppQuoteEl.innerText = `"${tournamentCurrentOpponent.thoughts}"`;
        if (feedbackEl) feedbackEl.classList.add('hidden');
        if (nextBtn) nextBtn.classList.add('hidden');

        if (questionTextEl) questionTextEl.innerText = q.q;

        if (optionsContainer) {
            optionsContainer.innerHTML = q.options.map((opt, idx) => `
                <button type="button" onclick="window.NutriTournaments.selectTournamentAnswer(${idx})" id="tourn-opt-btn-${idx}"
                    class="w-full text-left p-4 rounded-2xl bg-slate-900/90 hover:bg-purple-900/30 border border-slate-800 hover:border-purple-500/50 text-white font-bold text-xs transition duration-150 flex items-center justify-between cursor-pointer group active:scale-[0.99]">
                    <div class="flex items-center gap-3">
                        <span class="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center justify-center font-black text-xs group-hover:bg-purple-500 group-hover:text-white transition">
                            ${String.fromCharCode(65 + idx)}
                        </span>
                        <span class="text-sm">${opt}</span>
                    </div>
                    <span id="tourn-opt-mark-${idx}" class="text-xs font-black"></span>
                </button>
            `).join('');
        }

        // Taymerni boshlash
        updateTournamentArenaTimerDisplay();
        tournamentTimerInterval = setInterval(() => {
            tournamentTimeLeft--;
            updateTournamentArenaTimerDisplay();
            if (tournamentTimeLeft <= 0) {
                clearInterval(tournamentTimerInterval);
                handleTournamentQuestionTimeout();
            }
        }, 1000);

        // Raqib (yoki Veb-sayt Miyasi) avtomatik o'ylaydi va javob tanlaydi
        simulateOpponentAnswer(q);
    }

    function updateTournamentArenaTimerDisplay() {
        const timerBar = document.getElementById('tourn-arena-timer-bar');
        const timerText = document.getElementById('tourn-arena-timer-text');
        if (timerText) timerText.innerText = `${tournamentTimeLeft}s`;
        if (timerBar) {
            const pct = (tournamentTimeLeft / 15) * 100;
            timerBar.style.width = `${pct}%`;
            if (tournamentTimeLeft <= 4) {
                timerBar.className = "h-full bg-rose-500 transition-all duration-300";
                playTone(280, 0.05, 'sawtooth');
            } else {
                timerBar.className = "h-full bg-gradient-to-r from-purple-500 to-amber-400 transition-all duration-300";
            }
        }
    }

    // Haqiqiy Onlayn raqib holatini sinxronlash yoki Offline AI Miyasi javobi
    function simulateOpponentAnswer(question) {
        if (tournamentOpponentTimeout) clearTimeout(tournamentOpponentTimeout);

        if (tournamentBracketData && tournamentBracketData.isRealOnline && onlineRoomId) {
            const quoteEl = document.getElementById('tourn-arena-opponent-quote');
            if (quoteEl) quoteEl.innerText = `🌐 "${tournamentCurrentOpponent.name} javob tanlamoqda..."`;
            return;
        }

        // Offline AI Miyasi javob berish vaqti: 2 dan 5 soniyagacha
        const thinkMs = (2 + Math.random() * 3) * 1000;

        tournamentOpponentTimeout = setTimeout(() => {
            tournamentOpponentTimeout = null;
            if (!tournamentBracketData || tournamentOpponentAnswered || tournamentCurrentQIndex >= tournamentMatchQuestions.length) return;

            const accuracy = tournamentCurrentOpponent.iq || 75;
            const isCorrect = (Math.random() * 100) <= accuracy;
            let chosenIdx = question.correct;

            if (!isCorrect) {
                // Xato variant tanlaydi
                const wrongIndices = [0, 1, 2, 3].filter(i => i !== question.correct);
                chosenIdx = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
            }

            tournamentOpponentAnswered = true;
            if (isCorrect) {
                tournamentOpponentScore += 10;
                const oScoreEl = document.getElementById('tourn-arena-opponent-score');
                if (oScoreEl) oScoreEl.innerText = tournamentOpponentScore;
            }

            const quoteEl = document.getElementById('tourn-arena-opponent-quote');
            if (quoteEl) {
                if (tournamentSubMode === 'offline') {
                    quoteEl.innerText = isCorrect 
                        ? `🧠 "Men bu savolni ${Math.floor(thinkMs / 1000)} soniyada topdim! Bu - mening neyronlarim kuchi!"`
                        : `🧠 "Oho, men bu savolda biroz adashdim shekilli..."`;
                } else {
                    quoteEl.innerText = isCorrect 
                        ? `🧑‍🍳 "${tournamentCurrentOpponent.name} to'g'ri javobni tanladi!"`
                        : `🧑‍🍳 "${tournamentCurrentOpponent.name} shoshib xato qildi!"`;
                }
            }

            // Belgilash
            const mark = document.getElementById(`tourn-opt-mark-${chosenIdx}`);
            if (mark) {
                mark.innerHTML = `<span class="px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-500/40 text-[10px] font-bold">${tournamentCurrentOpponent.avatar} tanladi</span>`;
            }
        }, thinkMs);
    }

    // O'yinchi javob tanlaganda
    function selectTournamentAnswer(index) {
        if (tournamentPlayerAnswered) return;
        tournamentPlayerAnswered = true;
        if (tournamentTimerInterval) clearInterval(tournamentTimerInterval);

        const q = tournamentMatchQuestions[tournamentCurrentQIndex];
        const isCorrect = index === q.correct;

        const btn = document.getElementById(`tourn-opt-btn-${index}`);
        if (isCorrect) {
            playTone(880, 0.25, 'triangle');
            const bonus = Math.floor(tournamentTimeLeft / 2);
            tournamentPlayerScore += (10 + bonus);
            const pScoreEl = document.getElementById('tourn-arena-player-score');
            if (pScoreEl) pScoreEl.innerText = tournamentPlayerScore;

            if (btn) {
                btn.className = "w-full text-left p-4 rounded-2xl bg-emerald-950/80 border-2 border-emerald-500 text-white font-bold text-xs flex items-center justify-between";
            }
            showToast(`To'g'ri javob! +10 ball va +${bonus} tezlik bonusi!`, "✨");
        } else {
            playTone(220, 0.35, 'sawtooth');
            if (btn) {
                btn.className = "w-full text-left p-4 rounded-2xl bg-rose-950/80 border-2 border-rose-500 text-white font-bold text-xs flex items-center justify-between";
            }
            const correctBtn = document.getElementById(`tourn-opt-btn-${q.correct}`);
            if (correctBtn) {
                correctBtn.className = "w-full text-left p-4 rounded-2xl bg-emerald-950/60 border border-emerald-500/50 text-white font-bold text-xs flex items-center justify-between";
            }
            showToast("Noto'g'ri javob!", "❌");
        }

        if (tournamentBracketData && tournamentBracketData.isRealOnline && onlineRoomId) {
            apiOnlinePost('/api/online/room-action', {
                roomId: onlineRoomId,
                playerId: getOnlinePlayerId(),
                action: 'update_score',
                payload: { score: tournamentPlayerScore, finished: tournamentCurrentQIndex >= 2 }
            });
        }

        // Barcha tugmalarni muzlatish
        for (let i = 0; i < q.options.length; i++) {
            const b = document.getElementById(`tourn-opt-btn-${i}`);
            if (b) b.disabled = true;
        }

        // Feedback va Fakt
        const feedbackEl = document.getElementById('tourn-arena-feedback-box');
        const feedbackText = document.getElementById('tourn-arena-feedback-text');
        const nextBtn = document.getElementById('tourn-arena-next-btn');

        if (feedbackEl && feedbackText) {
            feedbackText.innerHTML = `💡 <strong>Fakt:</strong> ${q.fact}`;
            feedbackEl.classList.remove('hidden');
        }

        if (nextBtn) {
            nextBtn.classList.remove('hidden');
            nextBtn.innerText = (tournamentCurrentQIndex < 2) ? "Keyingi Savolga O'tish ➡️" : "Jang Natijasini Ko'rish 🏁";
        }
    }

    function handleTournamentQuestionTimeout() {
        if (tournamentPlayerAnswered) return;
        selectTournamentAnswer(-1); // timeout
    }

    // Keyingi savol yoki jang yakuni
    function nextTournamentStep() {
        tournamentCurrentQIndex++;
        if (tournamentCurrentQIndex < 3) {
            renderTournamentMatchRound();
        } else {
            finishTournamentMatch();
        }
    }

    // Jang yakunlanishi
    function finishTournamentMatch() {
        const isTieWin = (tournamentPlayerScore === tournamentOpponentScore && tournamentPlayerScore > 0);
        const isPlayerWon = (tournamentPlayerScore > tournamentOpponentScore) || isTieWin;
        const currentMatch = tournamentBracketData.matches[tournamentRound];
        const isFinalStage = tournamentBracketData.isRealOnline || tournamentRound === (tournamentBracketData.matches.length - 1);
        currentMatch.completed = true;
        currentMatch.winner = isPlayerWon ? 'player' : 'opponent';

        if (isPlayerWon) {
            playTone(880, 0.4, 'triangle');
            if (isFinalStage) {
                // GRAND FINAL YUTILDI!
                celebrateGrandChampion();
            } else {
                // Keyingi bosqichga chiqildi!
                tournamentRound++;
                const scoreInfo = `(${tournamentPlayerScore} : ${tournamentOpponentScore})`;
                showToast(`G'alaba ${scoreInfo}! ${currentMatch.stage} yutildi va keyingi bosqichga yo'l oldingiz!`, "🎉");
                showTournamentView('bracket');
                renderBracketView();
            }
        } else {
            playTone(180, 0.6, 'sawtooth');
            showToast(`Mag'lubiyat (${tournamentPlayerScore} : ${tournamentOpponentScore})! ${tournamentCurrentOpponent.name} g'alaba qozondi. Qaytadan urinib ko'ring!`, "😢");
            showTournamentView('bracket');
            renderBracketView();
        }
    }

    // Grand Final Chempionligi!
    function celebrateGrandChampion() {
        showTournamentView('victory');
        playTone(980, 0.6, 'triangle');

        if (typeof confetti === 'function') {
            try {
                confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 } });
            } catch (e) { }
        }

        const prize = getCurrentTournamentPrize();
        const clanReward = prize.clan;

        const prizeEl = document.getElementById('tourn-victory-prize-text');
        if (prizeEl) {
            prizeEl.innerHTML = `🏆 Mukofot: <strong class="text-purple-300">+${clanReward} Clan 🛡️</strong>!`;
        }

        // Klan guruhi hisobiga qo'shish
        const totalSeasonClan = addClanPoints(clanReward);

        showToast(`🏆 TABRIKLAYMIZ! Siz Turnir Chempioni bo'ldingiz! +${clanReward} Clan 🛡️ qo'shildi (Jami: ${totalSeasonClan} Clan)!`, "🛡️");
    }

    function exitTournament(silent = false) {
        const lobbyEl = document.getElementById('tourn-view-lobby');
        const wasOpen = lobbyEl ? lobbyEl.classList.contains('hidden') : false;

        if (tournamentTimerInterval) {
            clearInterval(tournamentTimerInterval);
            tournamentTimerInterval = null;
        }
        if (tournamentMatchmakingInterval) {
            clearInterval(tournamentMatchmakingInterval);
            tournamentMatchmakingInterval = null;
        }
        if (tournamentMatchmakingDoneTimeout) {
            clearTimeout(tournamentMatchmakingDoneTimeout);
            tournamentMatchmakingDoneTimeout = null;
        }
        if (tournamentOpponentTimeout) {
            clearTimeout(tournamentOpponentTimeout);
            tournamentOpponentTimeout = null;
        }
        stopOnlineNetworkLoops(true);
        tournamentBracketData = null;
        showTournamentView('lobby');

        if (!silent && wasOpen) {
            showToast("Turnir o'yini to'xtatildi va yakunlandi.", '⏹️');
        }
    }

    // Boshqa bo'lim yoki o'yinga o'tilganda joriy o'yinni darhol yopish va taymerlarni to'xtatish
    function stopAllActiveGames(exceptTab = null) {
        if (exceptTab !== 'chain') {
            cancelOnlineChainSearch();
            const chainArena = document.getElementById('food-chain-arena');
            if (chainGameActive || (chainArena && !chainArena.classList.contains('hidden'))) {
                exitChainGame(false);
            }
        }
        if (exceptTab !== 'quiz') {
            const quizArena = document.getElementById('quiz-arena');
            if (quizActive || (quizArena && !quizArena.classList.contains('hidden'))) {
                exitQuizGame(false);
            }
        }
        if (exceptTab !== 'tournaments') {
            const lobbyEl = document.getElementById('tourn-view-lobby');
            if (tournamentBracketData || tournamentTimerInterval || tournamentMatchmakingInterval || (lobbyEl && lobbyEl.classList.contains('hidden'))) {
                exitTournament(false);
            }
        }
    }

    function switchEventSubTab(tabName) {
        // Boshqa o'yinga o'tilganda avvalgi faol o'yin darhol to'xtatiladi va yopiladi
        stopAllActiveGames(tabName);

        const tabs = ['tournaments', 'chain', 'quiz', 'guilds'];
        tabs.forEach(t => {
            const btn = document.getElementById(`event-tab-btn-${t}`);
            const pane = document.getElementById(`event-tab-pane-${t}`);
            if (btn && pane) {
                if (t === tabName) {
                    btn.className = 'px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-700 text-white font-black text-xs shadow-lg shadow-purple-900/30 transition cursor-pointer flex items-center gap-2 shrink-0';
                    pane.classList.remove('hidden');
                } else {
                    btn.className = 'px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs transition cursor-pointer flex items-center gap-2 border border-slate-800 shrink-0';
                    pane.classList.add('hidden');
                }
            }
        });

        if (tabName === 'guilds') {
            renderGuildList();
        }
    }

    // =========================================================================
    // INIT
    // =========================================================================
    function init() {
        checkAndFinalizeClanSeason();
        renderGuildList();
        ensureClanCountdownTimer();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.NutriTournaments = {
        init,
        switchEventSubTab,
        stopAllActiveGames,
        // Chain
        startFoodChainGame,
        submitPlayerChainWord,
        exitChainGame,
        cancelOnlineChainSearch,
        // Quiz
        startQuizGame,
        selectQuizOption,
        exitQuizGame,
        // Clan Season (20 kishilik 3 kunlik guruh)
        addClanPoints,
        checkAndFinalizeClanSeason,
        renderGuildList,
        // Turnirlar (Online & Offline - Wep Sayt Miyasi)
        switchTournamentSubMode,
        switchToOfflineFromOnline,
        startTournament,
        enterCurrentTournamentMatch,
        selectTournamentAnswer,
        nextTournamentStep,
        exitTournament
    };

})();
