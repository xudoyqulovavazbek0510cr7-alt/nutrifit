/**
 * NutriFit O'zbekiston — Gamifikatsiya & Interaktiv Modullar Tizimi
 * Muallif: NutriFit AI Engine (2026)
 * Modullar:
 *  1. Stories Engine (Instagram formatidagi mini-kontent & Quiz)
 *  2. Virtual Qahramon (Tamagotchi) + Streak & Suv trekeri
 *  3. Kunlik Questlar & XP / Level Tizimi
 *  4. "Bugun nima yeyman?" Ruletkasi (Spin the Wheel)
 *  5. AI-Murabbiy Persona Switcher (Qattiqqo'l vs Mehribon)
 *  6. Do'stlar bilan Challenge (Leaderboard & Taklif)
 */

(function () {
    'use strict';

    // =========================================================================
    // 1. ASOSIY HOLAT VA STORAGE BOSHQARUVI (STATE & STORAGE)
    // =========================================================================
    const STORAGE_KEY = 'nutrifit_gamification_state_v1';

    const defaultState = {
        xp: 160,
        level: 2,
        streak: 5,
        lastActiveDate: new Date().toISOString().slice(0, 10),
        waterToday: 750, // ml
        waterGoal: 2000, // ml
        coachPersona: 'strict', // 'strict' (Rustam aka) yoki 'kind' (Nilufar opa)
        completedQuests: {
            quest_water: false,
            quest_sugar: false,
            quest_veggie: false,
            quest_wheel: false
        },
        viewedStories: [],
        quizCompleted: false,
        lastWheelResult: null,
        totalWheelSpins: 0
    };

    let state = loadGamificationState();

    function loadGamificationState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...defaultState };
            const parsed = JSON.parse(raw);
            const todayStr = new Date().toISOString().slice(0, 10);

            // Agar yangi kunga o'tgan bo'lsa: suv va questlarni yangilash, streakni tekshirish
            if (parsed.lastActiveDate !== todayStr) {
                const lastDate = new Date(parsed.lastActiveDate);
                const curDate = new Date(todayStr);
                const diffDays = Math.round((curDate - lastDate) / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                    // Ketma-ket kun: streak oshadi
                    parsed.streak = (parsed.streak || 0) + 1;
                } else if (diffDays > 1) {
                    // Streak uzildi, lekin yangi boshlanadi
                    parsed.streak = 1;
                }

                parsed.lastActiveDate = todayStr;
                parsed.waterToday = 0;
                parsed.completedQuests = {
                    quest_water: false,
                    quest_sugar: false,
                    quest_veggie: false,
                    quest_wheel: false
                };
                parsed.quizCompleted = false;
            }

            return { ...defaultState, ...parsed };
        } catch (e) {
            console.warn('Gamification state yuklashda xatolik:', e);
            return { ...defaultState };
        }
    }

    function saveGamificationState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Gamification state saqlashda xatolik:', e);
        }
    }

    // =========================================================================
    // 2. XP, LEVEL VA TOAST BILDIRISHNOMALARI
    // =========================================================================
    const LEVEL_TIERS = [
        { level: 1, minXp: 0, title: "Yangi Boshlovchi", badge: "🌱" },
        { level: 2, minXp: 100, title: "Sog'lom Intiluvchi", badge: "🌿" },
        { level: 3, minXp: 250, title: "Nutri Chempion", badge: "⚡" },
        { level: 4, minXp: 500, title: "Master Dietolog", badge: "🏆" },
        { level: 5, minXp: 850, title: "Super Sog'lom Qahramon", badge: "👑" }
    ];

    function calculateLevel(xp) {
        let currentTier = LEVEL_TIERS[0];
        for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
            if (xp >= LEVEL_TIERS[i].minXp) {
                currentTier = LEVEL_TIERS[i];
                break;
            }
        }
        return currentTier;
    }

    function addXP(amount, reason = '') {
        const oldTier = calculateLevel(state.xp);
        state.xp += amount;
        const newTier = calculateLevel(state.xp);
        state.level = newTier.level;

        saveGamificationState();
        renderAllGamificationUI();

        // Visual toast
        showToast(`+${amount} XP! ${reason}`, '⚡', 'emerald');

        // Agar level ko'tarilsa - bayramona confetti!
        if (newTier.level > oldTier.level) {
            triggerConfettiBlast();
            showToast(`TABRIKLAYMIZ! Yangi darajaga yetdingiz: ${newTier.badge} ${newTier.title}!`, '🎉', 'purple');
            speakCoach('levelup');
        }
    }

    function triggerConfettiBlast() {
        if (typeof window.confetti === 'function') {
            window.confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 }
            });
        }
    }

    function showToast(message, icon = '✨', color = 'emerald') {
        let container = document.getElementById('nutri-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'nutri-toast-container';
            container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full px-4';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        const colorClass = color === 'purple'
            ? 'bg-purple-950/90 border-purple-500/50 text-purple-200 shadow-purple-900/40'
            : (color === 'rose'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200 shadow-rose-900/40'
                : 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200 shadow-emerald-900/40');

        toast.className = `pointer-events-auto backdrop-blur-xl border p-3.5 rounded-2xl shadow-xl flex items-center gap-3 transform translate-y-4 opacity-0 transition-all duration-300 ${colorClass}`;
        toast.innerHTML = `
            <span class="text-2xl shrink-0">${icon}</span>
            <div class="text-xs font-bold leading-snug flex-1">${message}</div>
        `;

        container.appendChild(toast);

        // Animatsiya
        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-4', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');
        });

        setTimeout(() => {
            toast.classList.remove('translate-y-0', 'opacity-100');
            toast.classList.add('translate-y-4', 'opacity-0');
            setTimeout(() => {
                if (toast.parentElement) toast.parentElement.removeChild(toast);
            }, 350);
        }, 3200);
    }

    // =========================================================================
    // 3. INSTAGRAM STORIES ENGINE (STORIES & QUIZ)
    // =========================================================================
    const STORIES_DATA = [
        {
            id: 'sugar_facts',
            title: "Shakar siri",
            icon: "🍬",
            coverGradient: "from-pink-500 via-rose-500 to-amber-500",
            badge: "Muhim Fakt",
            slides: [
                {
                    heading: "1 stakan gazli ichimlikda qancha shakar bor?",
                    text: "Oddiy 0.5L gazli ichimlik tarkibida 10-12 choy qoshiq (taxminan 50g) toza shakar bor! Bu insonning 2 kunlik me'yoridan ortiq.",
                    tip: "💡 Kunlik shakar me'yori: Erkaklar uchun 36g, Ayollar uchun 25g dan oshmasligi kerak.",
                    emoji: "🥤"
                },
                {
                    heading: "Shakarni kamaytirsangiz nima bo'ladi?",
                    text: "Atigi 7 kun shakar iste'mol qilmaslik: yuz terisidagi toshmalarni 40% kamaytiradi, ertalabki charchoqni yo'qotadi va qorin sohasidagi shishlarni ketkazadi.",
                    tip: "🔥 O'rniga nima yeyish mumkin? Quruq mevalar, yong'oq, asal (me'yorda) va olma.",
                    emoji: "✨"
                }
            ]
        },
        {
            id: 'water_secret',
            title: "Suv quvvati",
            icon: "💧",
            coverGradient: "from-cyan-400 via-blue-500 to-indigo-600",
            badge: "Gidratatsiya",
            slides: [
                {
                    heading: "Suv — eng yaxshi yog' erituvchi!",
                    text: "Tanada suv yetishmasa, jigar birinchi navbatda buyraklarga yordamga keladi va yog'larni parchalashni to'xtatib qo'yadi. Natijada vazn to'xtab qoladi.",
                    tip: "💧 Oddiy hisob: Vazningiz x 30 ml = Sizning kunlik sof toza suv me'yoringiz.",
                    emoji: "🌊"
                },
                {
                    heading: "Ertalabki 1 stakan iliq suv",
                    text: "Uyg'ongach 10 daqiqa ichida ichilgan iliq suv oshqozon-ichak shilliq qavatini yuvadi, ichki a'zolarni uyg'otadi va metabolizmni 24% ga tezlashtiradi.",
                    tip: "🍋 Ta'm berish uchun 1 bo'lak limon yoki yalpiz qo'shish ayni muddao!",
                    emoji: "🍋"
                }
            ]
        },
        {
            id: 'quiz_protein',
            title: "1 daqiqa test",
            icon: "🧠",
            coverGradient: "from-emerald-400 via-teal-500 to-cyan-500",
            badge: "Interaktiv Quiz",
            isQuiz: true,
            question: "Qaysi 100 gramm mahsulotda eng ko'p sof oqsil (protein) mavjud?",
            options: [
                { text: "Qaynatilgan tuxum (~13g)", correct: false },
                { text: "Tovuq ko'krak filesi (~31g)", correct: true },
                { text: "Grechka bo'tqasi (~4.5g)", correct: false },
                { text: "Yong'oq mag'zi (~15g)", correct: false }
            ],
            explanation: "Tovuq filesi — dietologlarning eng sevimli oqsil manbai. 100 grammida 31 gramm sof to'yimli oqsil bor va yog'i deyarli yo'q!",
            slides: []
        },
        {
            id: 'palov_calories',
            title: "Osh kaloriyasi",
            icon: "🍲",
            coverGradient: "from-amber-400 via-orange-500 to-rose-600",
            badge: "Milliy Oshxona",
            slides: [
                {
                    heading: "Toshkent To'y Oshi: haqiqiy kaloriyalar",
                    text: "1 porsiya (taxminan 350-400 gramm) to'y oshida 750 dan 950 kilokaloriya bor. Qo'y yog'i va dumba miqdoriga qarab kaloriya yana oshishi mumkin.",
                    tip: "🥗 Maslahat: Osh bilan birga achchiq-chuchuk (pomidor-bodring) va piyoz yeyish yog'larning so'rilishini 20% ga sekinlashtiradi.",
                    emoji: "🥘"
                },
                {
                    heading: "Osh yegandan so'ng qanday kompensatsiya qilinadi?",
                    text: "Oshni kunduzi tushlikda yeyish kerak. Kechki ovqatga esa faqat 1 stakan qatiq yoki barra ko'katli salat iste'mol qilinsa, ortiqcha yog' yig'ilmaydi.",
                    tip: "🚶 Oshdan keyin 30 daqiqa ochiq havoda xotirjam piyoda yurish qondagi shakarni muvozanatlaydi.",
                    emoji: "🚶‍♂️"
                }
            ]
        },
        {
            id: 'metabolism_boost',
            title: "Metabolizm",
            icon: "⚡",
            coverGradient: "from-purple-500 via-indigo-600 to-blue-600",
            badge: "O'sish Sirlari",
            slides: [
                {
                    heading: "Metabolizmni nima tezlashtiradi?",
                    text: "Och qolish metabolizmni sekinlashtiradi! Tana oziq-ovqat yetishmovchiligini sezganda yog'ni tejash rejimiga o'tadi. Tez ozish uchun kam-kamdan 3-4 mahal to'g'ri taomlanish zarur.",
                    tip: "⚡ Ko'k choy va zanjabil ichimligi moddalar almashinuvini 5-8% ga kuchaytiradi.",
                    emoji: "🍵"
                }
            ]
        },
        {
            id: 'sleep_weight',
            title: "Uyqu & Vazn",
            icon: "🌙",
            coverGradient: "from-violet-500 via-purple-600 to-emerald-600",
            badge: "Gormonlar",
            slides: [
                {
                    heading: "Tunda uxlash orqali ozish mumkinmi?",
                    text: "Ha! Soat 23:00 dan 02:00 gacha tanada 'Somatotropin' (o'sish va yog' parchalovchi gormon) eng faol ishlaydi. 7-8 soat sifatli uyqu kunlik 400 kkal yog'ni eritadi.",
                    tip: "😴 Uxlashdan 2 soat oldin telefon va ko'k nurlardan uzoqroq bo'ling.",
                    emoji: "🛏️"
                }
            ]
        }
    ];

    let currentStoryIndex = 0;
    let currentSlideIndex = 0;
    let storyTimer = null;
    let isStoryPaused = false;
    let storyProgressVal = 0;
    const SLIDE_DURATION_MS = 6000;

    function renderStoriesBar() {
        const container = document.getElementById('stories-bar-container');
        if (!container) return;

        container.innerHTML = STORIES_DATA.map((story, idx) => {
            const isViewed = state.viewedStories.includes(story.id);
            const ringClass = isViewed
                ? 'border-slate-700/60 opacity-70'
                : 'border-transparent bg-gradient-to-tr from-emerald-400 via-teal-300 to-purple-500 p-[2.5px] shadow-lg shadow-emerald-500/20';

            return `
                <div onclick="window.NutriStories.openStory(${idx})"
                    class="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group transition-transform active:scale-95 select-none">
                    <div class="relative w-16 h-16 sm:w-18 sm:h-18 rounded-full ${ringClass} transition-all duration-300 group-hover:scale-105">
                        <div class="w-full h-full rounded-full bg-slate-900 border-2 border-slate-950 flex items-center justify-center text-2xl sm:text-3xl relative overflow-hidden">
                            <span>${story.icon}</span>
                            ${!isViewed ? '<span class="absolute top-1 right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border border-slate-950 animate-ping"></span>' : ''}
                        </div>
                    </div>
                    <span class="text-[11px] font-bold text-slate-300 max-w-[70px] truncate text-center group-hover:text-emerald-400 transition">
                        ${story.title}
                    </span>
                </div>
            `;
        }).join('');
    }

    function openStory(index) {
        currentStoryIndex = index;
        currentSlideIndex = 0;
        const story = STORIES_DATA[index];

        if (!state.viewedStories.includes(story.id)) {
            state.viewedStories.push(story.id);
            saveGamificationState();
            renderStoriesBar();
        }

        const modal = document.getElementById('stories-modal');
        if (!modal) return;

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        renderStoryContent();
        startStoryTimer();
    }

    function closeStory() {
        clearInterval(storyTimer);
        const modal = document.getElementById('stories-modal');
        if (modal) modal.classList.add('hidden');
        document.body.style.overflow = '';
        renderStoriesBar();
    }

    function renderStoryContent() {
        const story = STORIES_DATA[currentStoryIndex];
        const contentBox = document.getElementById('story-modal-body');
        const progressBarsBox = document.getElementById('story-progress-bars');
        const headerTitle = document.getElementById('story-header-title');
        const headerBadge = document.getElementById('story-header-badge');
        const headerIcon = document.getElementById('story-header-icon');

        if (!contentBox || !story) return;

        if (headerTitle) headerTitle.innerText = story.title;
        if (headerBadge) headerBadge.innerText = story.badge;
        if (headerIcon) headerIcon.innerText = story.icon;

        // Progress barlarni chizish
        const totalSlides = story.isQuiz ? 1 : story.slides.length;
        if (progressBarsBox) {
            progressBarsBox.innerHTML = Array.from({ length: totalSlides }).map((_, i) => {
                let fillWidth = '0%';
                if (i < currentSlideIndex) fillWidth = '100%';
                else if (i === currentSlideIndex) fillWidth = `${storyProgressVal}%`;

                return `
                    <div class="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <div class="h-full bg-emerald-400 rounded-full transition-all duration-100" style="width: ${fillWidth}"></div>
                    </div>
                `;
            }).join('');
        }

        // Kontentni chizish
        if (story.isQuiz) {
            // Quiz Story
            const isAnswered = state.quizCompleted;
            contentBox.innerHTML = `
                <div class="space-y-6 text-center max-w-md mx-auto py-4">
                    <div class="w-16 h-16 mx-auto rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 flex items-center justify-center text-3xl shadow-lg shadow-emerald-500/20">
                        🧠
                    </div>
                    <div class="space-y-2">
                        <span class="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-emerald-300 uppercase tracking-wider">
                            Kunlik Mini-Viktorina (+10 XP)
                        </span>
                        <h3 class="text-xl sm:text-2xl font-black text-white leading-snug">
                            ${story.question}
                        </h3>
                    </div>

                    <div class="space-y-2.5 pt-2" id="quiz-options-container">
                        ${story.options.map((opt, i) => `
                            <button type="button" onclick="window.NutriStories.answerQuiz(${i})"
                                class="w-full p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-bold text-sm text-left transition-all active:scale-95 flex items-center justify-between group cursor-pointer">
                                <span>${opt.text}</span>
                                <span class="w-6 h-6 rounded-full border border-white/30 flex items-center justify-center text-xs group-hover:border-emerald-400 transition">👉</span>
                            </button>
                        `).join('')}
                    </div>

                    <div id="quiz-explanation-box" class="hidden p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs leading-relaxed text-left animate-fade-in">
                        <strong>💡 To'g'ri javob:</strong> ${story.explanation}
                    </div>
                </div>
            `;
        } else {
            // Oddiy Slide
            const slide = story.slides[currentSlideIndex] || story.slides[0];
            contentBox.innerHTML = `
                <div class="space-y-6 text-center max-w-md mx-auto py-4">
                    <div class="w-20 h-20 mx-auto rounded-3xl bg-white/10 text-white border border-white/20 flex items-center justify-center text-4xl shadow-2xl animate-bounce-slow">
                        ${slide.emoji || '✨'}
                    </div>
                    <div class="space-y-3">
                        <h3 class="text-2xl sm:text-3xl font-black text-white leading-tight font-heading">
                            ${slide.heading}
                        </h3>
                        <p class="text-sm text-slate-200 leading-relaxed font-normal">
                            ${slide.text}
                        </p>
                    </div>

                    ${slide.tip ? `
                        <div class="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/30 text-emerald-300 text-xs text-left leading-relaxed shadow-lg">
                            ${slide.tip}
                        </div>
                    ` : ''}

                    <div class="pt-4 flex items-center justify-center gap-2 text-slate-400 text-xs font-medium">
                        <span>Davom etish uchun o'ng tomonga bosing</span>
                        <span>👉</span>
                    </div>
                </div>
            `;
        }
    }

    function startStoryTimer() {
        clearInterval(storyTimer);
        storyProgressVal = 0;
        const intervalMs = 60;
        const step = 100 / (SLIDE_DURATION_MS / intervalMs);

        storyTimer = setInterval(() => {
            if (isStoryPaused) return;

            storyProgressVal += step;
            if (storyProgressVal >= 100) {
                storyProgressVal = 0;
                nextStorySlide();
            } else {
                updateCurrentProgressBar();
            }
        }, intervalMs);
    }

    function updateCurrentProgressBar() {
        const progressBarsBox = document.getElementById('story-progress-bars');
        if (!progressBarsBox) return;
        const bars = progressBarsBox.children;
        if (bars[currentSlideIndex]) {
            const inner = bars[currentSlideIndex].firstElementChild;
            if (inner) inner.style.width = `${Math.min(100, storyProgressVal)}%`;
        }
    }

    function nextStorySlide() {
        const story = STORIES_DATA[currentStoryIndex];
        const totalSlides = story.isQuiz ? 1 : story.slides.length;

        if (currentSlideIndex < totalSlides - 1) {
            currentSlideIndex++;
            storyProgressVal = 0;
            renderStoryContent();
        } else {
            // Keyingi storyga o'tish
            if (currentStoryIndex < STORIES_DATA.length - 1) {
                currentStoryIndex++;
                currentSlideIndex = 0;
                storyProgressVal = 0;
                const nextStory = STORIES_DATA[currentStoryIndex];
                if (!state.viewedStories.includes(nextStory.id)) {
                    state.viewedStories.push(nextStory.id);
                    saveGamificationState();
                }
                renderStoryContent();
            } else {
                // Hamma storylar tugadi
                closeStory();
            }
        }
    }

    function prevStorySlide() {
        if (currentSlideIndex > 0) {
            currentSlideIndex--;
            storyProgressVal = 0;
            renderStoryContent();
        } else if (currentStoryIndex > 0) {
            currentStoryIndex--;
            const prevStory = STORIES_DATA[currentStoryIndex];
            currentSlideIndex = prevStory.isQuiz ? 0 : Math.max(0, prevStory.slides.length - 1);
            storyProgressVal = 0;
            renderStoryContent();
        }
    }

    function answerQuiz(optionIndex) {
        const story = STORIES_DATA[currentStoryIndex];
        if (!story || !story.isQuiz) return;

        const opt = story.options[optionIndex];
        const container = document.getElementById('quiz-options-container');
        const explBox = document.getElementById('quiz-explanation-box');

        if (!container) return;

        // To'xtatib turish
        isStoryPaused = true;

        const btns = container.querySelectorAll('button');
        btns.forEach((btn, idx) => {
            btn.disabled = true;
            if (story.options[idx].correct) {
                btn.className = "w-full p-4 rounded-2xl bg-emerald-600/80 border-2 border-emerald-400 text-white font-extrabold text-sm text-left flex items-center justify-between";
                btn.innerHTML += '<span class="text-lg">✅</span>';
            } else if (idx === optionIndex) {
                btn.className = "w-full p-4 rounded-2xl bg-rose-600/80 border-2 border-rose-400 text-white font-extrabold text-sm text-left flex items-center justify-between";
                btn.innerHTML += '<span class="text-lg">❌</span>';
            } else {
                btn.className = "w-full p-4 rounded-2xl bg-white/5 border border-white/10 text-slate-400 text-sm text-left opacity-40";
            }
        });

        if (explBox) explBox.classList.remove('hidden');

        if (opt.correct) {
            if (!state.quizCompleted) {
                state.quizCompleted = true;
                addXP(10, "Viktorina to'g'ri topildi!");
                triggerConfettiBlast();
                speakCoach('quiz_win');
            } else {
                showToast("To'g'ri javob!", '🎯', 'emerald');
            }
        } else {
            showToast("Noto'g'ri, to'g'ri javob: Tovuq filesi!", 'ℹ️', 'rose');
        }

        setTimeout(() => {
            isStoryPaused = false;
        }, 3000);
    }

    // =========================================================================
    // 4. VIRTUAL QAHRAMON (TAMAGOTCHI) & SUV TREKERI
    // =========================================================================
    const TAMAGOTCHI_STAGES = [
        {
            stage: 1,
            name: "Nihol Urug'i",
            icon: "🌰",
            desc: "Uyg'onish arafasida. Uni parvarishlash uchun suv quying!",
            svg: `<svg viewBox="0 0 100 100" class="w-full h-full"><circle cx="50" cy="55" r="28" fill="#a16207"/><circle cx="44" cy="50" r="3" fill="#ffffff"/><circle cx="56" cy="50" r="3" fill="#ffffff"/><path d="M46 62 Q50 66 54 62" stroke="#451a03" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M50 27 Q50 40 50 45" stroke="#65a30d" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="44" cy="28" rx="6" ry="3" fill="#84cc16" transform="rotate(-30 44 28)"/></svg>`
        },
        {
            stage: 2,
            name: "Kichik Maysa",
            icon: "🌱",
            desc: "Birinchi barglar yozildi! Har kuni suv ichib quvvatlang.",
            svg: `<svg viewBox="0 0 100 100" class="w-full h-full"><path d="M50 85 L50 45" stroke="#65a30d" stroke-width="5" stroke-linecap="round"/><path d="M50 50 Q30 35 25 45 Q30 60 50 50" fill="#84cc16"/><path d="M50 45 Q70 25 75 35 Q70 52 50 45" fill="#4ade80"/><circle cx="44" cy="65" r="3.5" fill="#1e293b"/><circle cx="56" cy="65" r="3.5" fill="#1e293b"/><path d="M44 75 Q50 82 56 75" stroke="#1e293b" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
        },
        {
            stage: 3,
            name: "Baquvvat O'simlik",
            icon: "🌿",
            desc: "Kuch-quvvatga to'lyapti! Siz bilan birga sog'lom o'smoqda.",
            svg: `<svg viewBox="0 0 100 100" class="w-full h-full"><path d="M50 90 Q48 55 50 35" stroke="#15803d" stroke-width="6" stroke-linecap="round"/><path d="M50 60 Q20 45 18 60 Q25 75 50 60" fill="#22c55e"/><path d="M50 45 Q80 30 82 45 Q75 60 50 45" fill="#16a34a"/><circle cx="43" cy="48" r="3.5" fill="#ffffff"/><circle cx="57" cy="48" r="3.5" fill="#ffffff"/><path d="M43 56 Q50 64 57 56" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
        },
        {
            stage: 4,
            name: "Gullagan O'simlik",
            icon: "🌸",
            desc: "Natijalar ko'rina boshladi! Ajoyib rejimdasiz.",
            svg: `<svg viewBox="0 0 100 100" class="w-full h-full"><path d="M50 90 L50 35" stroke="#15803d" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="25" r="14" fill="#fb7185"/><circle cx="36" cy="22" r="11" fill="#f43f5e"/><circle cx="64" cy="22" r="11" fill="#f43f5e"/><circle cx="50" cy="10" r="11" fill="#f43f5e"/><circle cx="50" cy="25" r="7" fill="#fef08a"/><circle cx="45" cy="55" r="3.5" fill="#ffffff"/><circle cx="55" cy="55" r="3.5" fill="#ffffff"/><path d="M44 63 Q50 70 56 63" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
        },
        {
            stage: 5,
            name: "Super Qahramon",
            icon: "🌟",
            desc: "Maksimal sog'lom daraja! Siz haqiqiy Nutri Chempionsiz!",
            svg: `<svg viewBox="0 0 100 100" class="w-full h-full"><polygon points="50,5 64,32 95,36 72,57 78,88 50,73 22,88 28,57 5,36 36,32" fill="#eab308"/><circle cx="42" cy="45" r="4.5" fill="#1e293b"/><circle cx="58" cy="45" r="4.5" fill="#1e293b"/><path d="M40 58 Q50 70 60 58" stroke="#1e293b" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="25" rx="8" ry="3" fill="#fef08a"/></svg>`
        }
    ];

    function getTamagotchiStage() {
        const pct = Math.min(100, (state.waterToday / state.waterGoal) * 100);
        if (state.level >= 5 && pct >= 100) return TAMAGOTCHI_STAGES[4];
        if (pct >= 100) return TAMAGOTCHI_STAGES[3];
        if (pct >= 60) return TAMAGOTCHI_STAGES[2];
        if (pct >= 25) return TAMAGOTCHI_STAGES[1];
        return TAMAGOTCHI_STAGES[0];
    }

    function addWater(amountMl = 250) {
        state.waterToday += amountMl;
        addXP(10, `${amountMl} ml suv ichildi!`);

        // Agar maqsadga yetsak
        if (state.waterToday >= state.waterGoal && !state.completedQuests.quest_water) {
            state.completedQuests.quest_water = true;
            addXP(25, "Kunlik suv me'yori to'liq bajarildi!");
            triggerConfettiBlast();
            speakCoach('water_goal');
        } else {
            speakCoach('water_sip');
        }

        saveGamificationState();
        renderTamagotchiAndWater();
        renderQuests();

        // Qahramon sakrashi animatsiyasi
        const heroBox = document.getElementById('tamagotchi-hero-box');
        if (heroBox) {
            heroBox.classList.remove('animate-bounce');
            void heroBox.offsetWidth;
            heroBox.classList.add('animate-bounce');
            setTimeout(() => heroBox.classList.remove('animate-bounce'), 1000);
        }
    }

    function resetWater() {
        state.waterToday = 0;
        state.completedQuests.quest_water = false;
        saveGamificationState();
        renderTamagotchiAndWater();
        renderQuests();
        showToast("Suv hisoblagich nollashtirildi", '💧', 'purple');
    }

    function renderTamagotchiAndWater() {
        const heroStage = getTamagotchiStage();
        const stageNameEl = document.getElementById('tamagotchi-stage-name');
        const stageDescEl = document.getElementById('tamagotchi-stage-desc');
        const heroSvgBox = document.getElementById('tamagotchi-svg-container');
        const waterTextEl = document.getElementById('water-progress-text');
        const waterPctEl = document.getElementById('water-progress-pct');
        const waterBarEl = document.getElementById('water-progress-bar');
        const streakNumberEl = document.getElementById('streak-days-counter');

        if (stageNameEl) stageNameEl.innerText = `${heroStage.icon} ${heroStage.name}`;
        if (stageDescEl) stageDescEl.innerText = heroStage.desc;
        if (heroSvgBox) heroSvgBox.innerHTML = heroStage.svg;

        const pct = Math.min(100, Math.round((state.waterToday / state.waterGoal) * 100));
        if (waterTextEl) waterTextEl.innerText = `${state.waterToday.toLocaleString('uz-UZ')} / ${state.waterGoal.toLocaleString('uz-UZ')} ml`;
        if (waterPctEl) waterPctEl.innerText = `${pct}%`;
        if (waterBarEl) waterBarEl.style.width = `${pct}%`;

        if (streakNumberEl) streakNumberEl.innerText = state.streak;
    }

    // =========================================================================
    // 5. KUNLIK QUESTLAR & LEVEL TIZIMI
    // =========================================================================
    const QUESTS_LIST = [
        {
            id: 'quest_water',
            icon: '💧',
            title: "1.5 litr toza suv ichish",
            xp: 25,
            autoCheck: () => state.waterToday >= 1500
        },
        {
            id: 'quest_sugar',
            icon: '🚫',
            title: "Bugun shakarli gazlangan ichimlik ichmaslik",
            xp: 20,
            autoCheck: null
        },
        {
            id: 'quest_veggie',
            icon: '🥗',
            title: "Tushlik yoki kechkiga barra sabzavot/ko'kat qo'shish",
            xp: 20,
            autoCheck: null
        },
        {
            id: 'quest_wheel',
            icon: '🎡',
            title: "\"Bugun nima yeyman?\" ruletkasini aylantirish",
            xp: 15,
            autoCheck: () => state.totalWheelSpins > 0
        }
    ];

    function toggleQuest(questId) {
        const quest = QUESTS_LIST.find(q => q.id === questId);
        if (!quest) return;

        const isDone = !state.completedQuests[questId];
        state.completedQuests[questId] = isDone;

        if (isDone) {
            addXP(quest.xp, `"${quest.title}" bajarildi!`);
            triggerConfettiBlast();
            speakCoach('quest_done');
        } else {
            // Kamaytirish
            state.xp = Math.max(0, state.xp - quest.xp);
            saveGamificationState();
            renderAllGamificationUI();
            showToast(`-${quest.xp} XP bekor qilindi`, '↩️', 'rose');
        }
    }

    function renderQuests() {
        const container = document.getElementById('quests-list-container');
        if (!container) return;

        container.innerHTML = QUESTS_LIST.map(quest => {
            const isCompleted = state.completedQuests[quest.id] || (quest.autoCheck && quest.autoCheck());
            return `
                <div onclick="window.NutriQuests.toggleQuest('${quest.id}')"
                    class="p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 select-none ${isCompleted
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'}">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-xl flex items-center justify-center text-lg ${isCompleted ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
                            ${quest.icon}
                        </div>
                        <div>
                            <span class="text-xs font-bold block ${isCompleted ? 'line-through opacity-70' : ''}">
                                ${quest.title}
                            </span>
                            <span class="text-[10px] text-emerald-400 font-bold">+${quest.xp} XP</span>
                        </div>
                    </div>
                    <div class="w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isCompleted ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-black text-xs' : 'border-slate-600 bg-slate-800/40'}">
                        ${isCompleted ? '✓' : ''}
                    </div>
                </div>
            `;
        }).join('');

        // Level & XP Bar
        const currentTier = calculateLevel(state.xp);
        const levelBadgeEl = document.getElementById('user-level-badge');
        const levelTitleEl = document.getElementById('user-level-title');
        const userXpTextEl = document.getElementById('user-xp-text');
        const userXpBarEl = document.getElementById('user-xp-bar');

        const nextTier = LEVEL_TIERS.find(t => t.level === currentTier.level + 1) || { minXp: currentTier.minXp + 500 };
        const tierBaseXp = currentTier.minXp;
        const tierNeededXp = nextTier.minXp - tierBaseXp;
        const tierCurrentXp = state.xp - tierBaseXp;
        const progressPct = Math.min(100, Math.max(0, Math.round((tierCurrentXp / tierNeededXp) * 100)));

        if (levelBadgeEl) levelBadgeEl.innerText = `${currentTier.badge} Level ${currentTier.level}`;
        if (levelTitleEl) levelTitleEl.innerText = currentTier.title;
        if (userXpTextEl) userXpTextEl.innerText = `${state.xp} XP (Keyingi daraja: ${nextTier.minXp} XP)`;
        if (userXpBarEl) userXpBarEl.style.width = `${progressPct}%`;
    }

    // =========================================================================
    // 6. "BUGUN NIMA YEYMAN?" RULETKASI (SPIN THE WHEEL)
    // =========================================================================
    const WHEEL_DISHES = [
        {
            name: "Tovuq filesi + grechka",
            icon: "🍗",
            calories: 380,
            protein: 34,
            fat: 8,
            carbs: 42,
            desc: "Klassik dietik tushlik: to'yimli, yuqori oqsilli va yog'siz mushak qurish uchun ideal."
        },
        {
            name: "Tvorog va mevalar",
            icon: "🥣",
            calories: 260,
            protein: 24,
            fat: 5,
            carbs: 28,
            desc: "Kazein oqsiliga boy, hazm bo'lishi yengil va uzoq vaqt to'qlik beradi."
        },
        {
            name: "Mastava (kam yog'li)",
            icon: "🍲",
            calories: 320,
            protein: 18,
            fat: 7,
            carbs: 45,
            desc: "Issiq milliy suyuq taom: oshqozonni iliq tutadi va vitaminlarga boy."
        },
        {
            name: "Tuxumli omlet + salat",
            icon: "🍳",
            calories: 290,
            protein: 20,
            fat: 14,
            carbs: 6,
            desc: "Past uglevodli (Low-carb) variant: ertalabki energiya va oqsil uchun mukammal."
        },
        {
            name: "Baliq va dimlangan sabzavot",
            icon: "🐟",
            calories: 310,
            protein: 32,
            fat: 9,
            carbs: 18,
            desc: "Omega-3 yog' kislotalari va toza oqsil: yurak va miya faoliyatini qo'llab-quvvatlaydi."
        },
        {
            name: "Suli bo'tqasi + yong'oq",
            icon: "🌾",
            calories: 270,
            protein: 11,
            fat: 8,
            carbs: 38,
            desc: "Murakkab uglevodlar va kletchatka: qondagi shakarni barqaror ushlab turadi."
        },
        {
            name: "Yengil moxora sho'rva",
            icon: "🥣",
            calories: 340,
            protein: 22,
            fat: 10,
            carbs: 36,
            desc: "No'xat va mol go'shtidan tabiiy oqsilli to'yimli milliy taom."
        },
        {
            name: "Mol go'shti + sabzavotli ragu",
            icon: "🥩",
            calories: 360,
            protein: 28,
            fat: 12,
            carbs: 30,
            desc: "Temir moddasi va antioksidantlarga boy: immunitetni ko'taradi."
        }
    ];

    let wheelCurrentRotation = 0;
    let isWheelSpinning = false;

    function drawWheel() {
        const canvas = document.getElementById('spin-wheel-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const w = 320;
        const h = 320;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.scale(dpr, dpr);

        const center = w / 2;
        const radius = center - 12;
        const numSegments = WHEEL_DISHES.length;
        const arc = (Math.PI * 2) / numSegments;

        ctx.clearRect(0, 0, w, h);

        const colors = [
            '#059669', '#0d9488', '#0284c7', '#2563eb',
            '#7c3aed', '#9333ea', '#c026d3', '#db2777'
        ];

        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(wheelCurrentRotation);

        for (let i = 0; i < numSegments; i++) {
            const angle = i * arc;

            // Segment fon
            ctx.beginPath();
            ctx.fillStyle = colors[i % colors.length];
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, radius, angle, angle + arc);
            ctx.lineTo(0, 0);
            ctx.fill();

            // Segment chegarasi
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            // Matn va belgi
            ctx.save();
            ctx.rotate(angle + arc / 2);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px Inter, system-ui, sans-serif';
            ctx.shadowColor = 'rgba(0,0,0,0.6)';
            ctx.shadowBlur = 4;

            const dish = WHEEL_DISHES[i];
            const shortName = dish.name.length > 16 ? dish.name.slice(0, 15) + '..' : dish.name;
            ctx.fillText(`${dish.icon} ${shortName}`, radius - 18, 4);

            ctx.restore();
        }

        // Markaziy doira
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#10b981';
        ctx.stroke();

        ctx.font = '14px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#10b981';
        ctx.fillText('🥗', 0, 0);

        ctx.restore();
    }

    function spinWheel() {
        if (isWheelSpinning) return;
        isWheelSpinning = true;

        const spinBtn = document.getElementById('spin-wheel-btn');
        if (spinBtn) {
            spinBtn.disabled = true;
            spinBtn.classList.add('opacity-50', 'cursor-not-allowed');
        }

        // Qaysi taom tushishini tasodifiy tanlash
        const selectedIndex = Math.floor(Math.random() * WHEEL_DISHES.length);
        const numSegments = WHEEL_DISHES.length;
        const arc = (Math.PI * 2) / numSegments;

        // Pointer tepada (270 gradus yoki 3*PI/2)
        // Shuning uchun tanlangan segment tepaga kelishi uchun aylanish burchagi:
        const extraRounds = (Math.floor(Math.random() * 3) + 5) * (Math.PI * 2); // 5-7 to'liq aylanish
        const targetAngle = (Math.PI * 1.5) - (selectedIndex * arc + arc / 2);
        const finalRotation = wheelCurrentRotation + extraRounds + ((targetAngle - (wheelCurrentRotation % (Math.PI * 2)) + Math.PI * 4) % (Math.PI * 2));

        const duration = 4000;
        const startRot = wheelCurrentRotation;
        const startTime = performance.now();

        function animateWheel(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(1, elapsed / duration);

            // Easing: easeOutCubic
            const ease = 1 - Math.pow(1 - progress, 3);
            wheelCurrentRotation = startRot + (finalRotation - startRot) * ease;

            drawWheel();

            if (progress < 1) {
                requestAnimationFrame(animateWheel);
            } else {
                isWheelSpinning = false;
                if (spinBtn) {
                    spinBtn.disabled = false;
                    spinBtn.classList.remove('opacity-50', 'cursor-not-allowed');
                }

                // Natijani ko'rsatish
                const winningDish = WHEEL_DISHES[selectedIndex];
                state.lastWheelResult = winningDish;
                state.totalWheelSpins = (state.totalWheelSpins || 0) + 1;

                // Questni tekshirish
                if (!state.completedQuests.quest_wheel) {
                    state.completedQuests.quest_wheel = true;
                    addXP(15, 'Ruletka aylantirildi!');
                }

                saveGamificationState();
                renderWheelResult(winningDish);
                renderQuests();
                triggerConfettiBlast();
                speakCoach('wheel_win');
            }
        }

        requestAnimationFrame(animateWheel);
    }

    function renderWheelResult(dish) {
        const resultCard = document.getElementById('wheel-result-card');
        if (!resultCard || !dish) return;

        resultCard.classList.remove('hidden');
        resultCard.innerHTML = `
            <div class="p-5 rounded-3xl bg-gradient-to-br from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/40 shadow-2xl space-y-4 animate-fade-in">
                <div class="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                    <span class="text-xs font-black uppercase text-emerald-300 tracking-wider flex items-center gap-1.5">
                        <span>🎯</span> <span>Bugungi Tavsiya Qilingan Taom</span>
                    </span>
                    <span class="text-xs bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/30">
                        ${dish.calories} kkal
                    </span>
                </div>

                <div class="flex items-center gap-4">
                    <div class="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-3xl shrink-0 shadow-lg shadow-emerald-500/10">
                        ${dish.icon}
                    </div>
                    <div>
                        <h4 class="text-lg font-black text-white font-heading">${dish.name}</h4>
                        <p class="text-xs text-slate-300 mt-0.5 leading-relaxed">${dish.desc}</p>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-2.5 pt-1 text-center">
                    <div class="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span class="text-[10px] text-slate-400 block font-bold">Oqsil (P)</span>
                        <strong class="text-xs font-black text-emerald-400">${dish.protein}g</strong>
                    </div>
                    <div class="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span class="text-[10px] text-slate-400 block font-bold">Yog' (F)</span>
                        <strong class="text-xs font-black text-amber-400">${dish.fat}g</strong>
                    </div>
                    <div class="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                        <span class="text-[10px] text-slate-400 block font-bold">Uglevod (C)</span>
                        <strong class="text-xs font-black text-sky-400">${dish.carbs}g</strong>
                    </div>
                </div>

                <div class="flex items-center gap-2 pt-2">
                    <button type="button" onclick="switchTab('recipes')"
                        class="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition active:scale-95 text-center shadow-lg shadow-emerald-500/20">
                        Retseptlar bo'limida ko'rish →
                    </button>
                    <button type="button" onclick="window.NutriWheel.spinWheel()"
                        class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition active:scale-95">
                        Qaytadan
                    </button>
                </div>
            </div>
        `;
    }

    // =========================================================================
    // 7. AI-MURABBIY PERSONA SWITCHER (RUSTAM AKA VS NILUFAR OPA)
    // =========================================================================
    const COACH_PERSONAS = {
        strict: {
            id: 'strict',
            name: "Rustam aka",
            title: "Qattiqqo'l Murabbiy",
            avatar: "🥊",
            badgeClass: "bg-rose-500/20 text-rose-300 border-rose-500/30",
            quotes: {
                welcome: "Yana shirinlikka qarayapsanmi? O'zingga kel, suv ichib darhol rejaga qayt!",
                water_sip: "Yaxshi! Lekin bu bilan to'xtab qolma, me'yor hali to'lmadi!",
                water_goal: "Mana buni natija desa bo'ladi! Suv me'yori bajarildi, endi ovqatlanishni ham shunday ushla!",
                quest_done: "Barakalla! Bahona qidirganga yo'l yo'q, faqat intizom natija keltiradi!",
                quiz_win: "Aqling joyida! Endi bu bilimlarni oshxonada amalda ko'rsat!",
                wheel_win: "Taom tanlandi! Endi mayda-chuyda qo'shmasdan, aynan shu reja bo'yicha yegin!",
                levelup: "Yangi daraja! Lekin ko'p hovliqma, oldinda yanada katta marralar bor!",
                random: [
                    "Kechqurun soat 9 dan keyin muzlatgich eshigini yop!",
                    "Vazn o'z-o'zidan ketmaydi, harakat qilmasang ertaga afsuslanasan!",
                    "Shirin gazli suv ichguncha, 1 stakan toza suv ich — tanang rahmat aytadi!",
                    "Intizom bu — xohlamagan paytingda ham to'g'ri narsani qilishdir!"
                ]
            }
        },
        kind: {
            id: 'kind',
            name: "Nilufar opa",
            title: "Mehribon Do'st",
            avatar: "🌸",
            badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
            quotes: {
                welcome: "Salom, azizim! Bugun sen bilan ajoyib sog'lom qadamlar tashlaymiz, o'zingni asra!",
                water_sip: "Ajoyib! Har bir qultum toza suv tanangga go'zallik va yengillik bag'ishlaydi.",
                water_goal: "Ofarin! Bugungi suv me'yorini to'liq uddalading, sen bilan faxrlanaman!",
                quest_done: "Qoyilmaqom! Har bir kichik g'alaba seni orzuingdagi ideal qomatga yaqinlashtiradi.",
                quiz_win: "Juda to'g'ri! Sog'lom taomlarni bunchalik yaxshi bilishing meni quvontirdi.",
                wheel_win: "Mazali va juda foydali tanlov! Ushbu taom senga ajoyib energiya beradi.",
                levelup: "Uraa! Yangi darajaga ko'tarilding! Bu sening tinimsiz mehnating mevasi, tabriklayman!",
                random: [
                    "O'zingga mehr ber, har kuni ozgina bo'lsa ham oldinga qadam tashla.",
                    "Xatolardan qo'rqma, bugun ozgina reja buzilgan bo'lsa ham ertaga yangi imkoniyat!",
                    "Chuqur nafas ol, toza suv ich va o'zingga ishon — sen albatta uddalaysan!",
                    "Sog'lom hayot — bu cheklov emas, balki o'z tanangni chin dildan sevishdir."
                ]
            }
        }
    };

    function switchCoach(personaId) {
        if (!COACH_PERSONAS[personaId]) return;
        state.coachPersona = personaId;
        saveGamificationState();
        renderCoachUI();
        speakCoach('welcome');
        showToast(`Murabbiy o'zgardi: ${COACH_PERSONAS[personaId].avatar} ${COACH_PERSONAS[personaId].name}`, '🔄', 'purple');
    }

    function speakCoach(eventKey) {
        const coach = COACH_PERSONAS[state.coachPersona] || COACH_PERSONAS.strict;
        let text = '';

        if (eventKey === 'random') {
            const list = coach.quotes.random;
            text = list[Math.floor(Math.random() * list.length)];
        } else if (coach.quotes[eventKey]) {
            text = coach.quotes[eventKey];
        } else {
            const list = coach.quotes.random;
            text = list[Math.floor(Math.random() * list.length)];
        }

        const bubbleEl = document.getElementById('coach-speech-bubble');
        if (bubbleEl) {
            bubbleEl.classList.remove('opacity-100');
            bubbleEl.classList.add('opacity-0');

            setTimeout(() => {
                bubbleEl.innerText = `"${text}"`;
                bubbleEl.classList.remove('opacity-0');
                bubbleEl.classList.add('opacity-100');
            }, 180);
        }
    }

    function renderCoachUI() {
        const coach = COACH_PERSONAS[state.coachPersona] || COACH_PERSONAS.strict;
        const avatarEl = document.getElementById('coach-avatar-icon');
        const nameEl = document.getElementById('coach-name-display');
        const titleEl = document.getElementById('coach-title-display');
        const strictBtn = document.getElementById('coach-btn-strict');
        const kindBtn = document.getElementById('coach-btn-kind');

        if (avatarEl) avatarEl.innerText = coach.avatar;
        if (nameEl) nameEl.innerText = coach.name;
        if (titleEl) titleEl.innerText = coach.title;

        if (strictBtn && kindBtn) {
            if (state.coachPersona === 'strict') {
                strictBtn.className = "flex-1 py-2 px-3 rounded-xl text-xs font-black transition cursor-pointer bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm flex items-center justify-center gap-1.5";
                kindBtn.className = "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center gap-1.5";
            } else {
                kindBtn.className = "flex-1 py-2 px-3 rounded-xl text-xs font-black transition cursor-pointer bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm flex items-center justify-center gap-1.5";
                strictBtn.className = "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center gap-1.5";
            }
        }
    }

    // =========================================================================
    // 8. DO'STLAR BILAN CHALLENGE (MINI LEADERBOARD)
    // =========================================================================
    function getLeaderboardList() {
        const userObj = {
            id: 'current_user',
            name: "Siz (Foydalanuvchi)",
            avatar: "👤",
            xp: state.xp,
            streak: state.streak,
            isUser: true
        };

        const mockFriends = [
            { id: 'f1', name: "Jasur B. (Toshkent)", avatar: "🧗", xp: 820, streak: 7, isUser: false },
            { id: 'f2', name: "Madina R. (Samarqand)", avatar: "🏃‍♀️", xp: 610, streak: 5, isUser: false },
            { id: 'f3', name: "Sherzod K. (Farg'ona)", avatar: "🚴", xp: 480, streak: 4, isUser: false },
            { id: 'f4', name: "Malika O. (Buxoro)", avatar: "🧘‍♀️", xp: 350, streak: 3, isUser: false }
        ];

        const all = [userObj, ...mockFriends];
        all.sort((a, b) => b.xp - a.xp);
        return all;
    }

    function renderLeaderboard() {
        const container = document.getElementById('leaderboard-list-container');
        if (!container) return;

        const list = getLeaderboardList();
        const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

        container.innerHTML = list.map((item, idx) => {
            const isUserClass = item.isUser
                ? 'bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-500/10'
                : 'bg-slate-900/40 border-slate-800/80';

            return `
                <div class="p-3 rounded-2xl border flex items-center justify-between gap-3 transition ${isUserClass}">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="text-base shrink-0">${medals[idx] || (idx + 1)}</span>
                        <div class="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sm shrink-0">
                            ${item.avatar}
                        </div>
                        <div class="min-w-0">
                            <span class="text-xs font-black block truncate ${item.isUser ? 'text-emerald-300' : 'text-slate-200'}">
                                ${item.name}
                            </span>
                            <span class="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                                <span>🔥</span> <span>${item.streak} kunlik streak</span>
                            </span>
                        </div>
                    </div>
                    <div class="text-right shrink-0">
                        <strong class="text-xs font-black text-white block">${item.xp.toLocaleString('uz-UZ')} XP</strong>
                        <span class="text-[10px] text-slate-400 font-medium">ball</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function copyInviteLink() {
        const link = "https://nutrifit.uz/?ref=streak_challenge";
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(link).then(() => {
                showToast("Havola nusxalandi! Do'stlaringizga ulashing 🚀", '📋', 'emerald');
                addXP(10, "Do'st taklif qilindi!");
            }).catch(() => {
                fallbackCopy(link);
            });
        } else {
            fallbackCopy(link);
        }
    }

    function fallbackCopy(text) {
        const el = document.createElement('textarea');
        el.value = text;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        showToast("Havola nusxalandi! Do'stlaringizga ulashing 🚀", '📋', 'emerald');
        addXP(10, "Do'st taklif qilindi!");
    }

    // =========================================================================
    // 9. UMUMIY UI RENDERING VA INIT
    // =========================================================================
    function renderAllGamificationUI() {
        renderStoriesBar();
        renderTamagotchiAndWater();
        renderQuests();
        drawWheel();
        if (state.lastWheelResult) renderWheelResult(state.lastWheelResult);
        renderCoachUI();
        renderLeaderboard();
    }

    function initGamification() {
        renderAllGamificationUI();
        speakCoach('welcome');

        // Stories modal tashqarisini bosganda yopish
        const modal = document.getElementById('stories-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeStory();
            });
        }

        // Window resize bo'lganda ruletkani qayta chizish
        window.addEventListener('resize', () => {
            drawWheel();
        });
    }

    // Ommaviy APIlarni window obyektiga ochish
    window.NutriGamification = {
        getState: () => state,
        addXP,
        showToast,
        triggerConfettiBlast,
        init: initGamification,
        renderAll: renderAllGamificationUI
    };

    window.NutriStories = {
        openStory,
        closeStory,
        nextStorySlide,
        prevStorySlide,
        answerQuiz
    };

    window.NutriTamagotchi = {
        addWater,
        resetWater
    };

    window.NutriQuests = {
        toggleQuest
    };

    window.NutriWheel = {
        spinWheel,
        drawWheel
    };

    window.NutriCoach = {
        switchCoach,
        speakCoach
    };

    window.NutriLeaderboard = {
        copyInviteLink
    };

    // Sahifa tayyor bo'lganda ishga tushirish
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initGamification);
    } else {
        initGamification();
    }

})();
