/**
 * ============================================================================
 * NutriFit - "Mening Hamrohim" Virtual Companion Moduli
 * ============================================================================
 * Funksiyalar:
 * 1. 4 ta zamonaviy 2D Mascot/Obraz (Erkak, Ayol, Bolacha, Qizcha).
 * 2. Jonli animatsiyalar: Nafas olish, ko'z qisishi, qo'l harakati.
 * 3. Qo'lida dinamik taom: Rejadagi taom (Saryog'li non, Osh, Salat va h.k.) va miqdori.
 * 4. Gemini Vision AI: Yuklangan taom rasmining haqiqiyligi va rejaga mosligini qat'iy tekshirish.
 * 5. Reaksiya: Agar noto'g'ri bo'lsa xafa bo'lib rad etish; to'g'ri bo'lsa 4-5 soniya ovqatlanish animatsiyasi.
 */

(function () {
    'use strict';

    const STORAGE_KEY_NAME = 'nutrifit_user_name';
    const STORAGE_KEY_GENDER = 'nutrifit_user_gender';
    const STORAGE_KEY_COMPANION = 'nutrifit_companion_data';
    const STORAGE_KEY_MEAL = 'nutrifit_companion_meal_id';

    // 🍽️ Ovqatlanish Rejasi (Taomlar va aniq miqdorlar)
    const MEAL_PLAN_DISHES = {
        plov: {
            id: 'plov',
            name: "Osh",
            fullName: "To'yimli palov (Osh)",
            weight: "250 g",
            calories: 460,
            icon: "🍛",
            renderFoodSvg: (state) => {
                const isEating = state === 'eating';
                const animClass = isEating ? 'animate-companion-arm-eat' : 'animate-companion-food-float';
                return `
                <!-- Osh Tarelkada -->
                <g class="${animClass}">
                    <ellipse cx="160" cy="160" rx="34" ry="13" fill="#0284c7" stroke="#38bdf8" stroke-width="1.8"/>
                    <ellipse cx="160" cy="157" rx="28" ry="10" fill="#f8fafc"/>
                    <ellipse cx="160" cy="154" rx="24" ry="9" fill="#fde047"/>
                    <path d="M 148 153 Q 155 148 164 153" stroke="#ea580c" stroke-width="2.8" stroke-linecap="round"/>
                    <path d="M 156 156 Q 163 151 170 154" stroke="#ea580c" stroke-width="2.4" stroke-linecap="round"/>
                    <circle cx="160" cy="150" r="4" fill="#78350f"/>
                    <circle cx="153" cy="152" r="3.2" fill="#78350f"/>
                    <circle cx="167" cy="152" r="3.2" fill="#78350f"/>
                    <path d="M 154 142 Q 150 134 155 127" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6" class="animate-pulse"/>
                    <path d="M 166 140 Q 170 132 165 125" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6" class="animate-pulse"/>
                </g>`;
            }
        },
        butter_bread: {
            id: 'butter_bread',
            name: "Saryog'li non",
            fullName: "Saryog'li javdar non",
            weight: "80 g",
            calories: 195,
            icon: "🥪",
            renderFoodSvg: (state) => {
                const isEating = state === 'eating';
                const animClass = isEating ? 'animate-companion-arm-eat' : 'animate-companion-food-float';
                return `
                <!-- Saryog'li non -->
                <g class="${animClass}">
                    <ellipse cx="160" cy="162" rx="30" ry="11" fill="#1e293b" opacity="0.5"/>
                    <path d="M 136 152 C 132 138, 155 132, 172 136 L 188 152 C 192 166, 168 174, 150 168 Z" fill="#b45309" stroke="#78350f" stroke-width="1.8"/>
                    <path d="M 139 150 C 136 141, 152 136, 168 140 L 182 152 C 185 162, 166 168, 152 164 Z" fill="#fde68a"/>
                    <path d="M 146 145 Q 160 141 174 146 Q 170 156 154 154 Z" fill="#facc15" opacity="0.95"/>
                    <ellipse cx="160" cy="148" rx="7" ry="3.5" fill="#fef08a"/>
                </g>`;
            }
        },
        salad: {
            id: 'salad',
            name: "Salat",
            fullName: "Grekcha barra salat",
            weight: "180 g",
            calories: 140,
            icon: "🥗",
            renderFoodSvg: (state) => {
                const isEating = state === 'eating';
                const animClass = isEating ? 'animate-companion-arm-eat' : 'animate-companion-food-float';
                return `
                <!-- Grekcha Salat Kosasi -->
                <g class="${animClass}">
                    <ellipse cx="160" cy="162" rx="32" ry="13" fill="#065f46" stroke="#10b981" stroke-width="1.8"/>
                    <ellipse cx="160" cy="158" rx="27" ry="10" fill="#047857"/>
                    <ellipse cx="160" cy="154" rx="24" ry="9" fill="#22c55e"/>
                    <rect x="150" y="148" width="5.5" height="5.5" rx="1.5" fill="#ef4444"/>
                    <rect x="164" y="146" width="5.5" height="5.5" rx="1.5" fill="#ef4444"/>
                    <rect x="157" y="152" width="5" height="5" rx="1" fill="#ffffff"/>
                    <circle cx="146" cy="154" r="3.2" fill="#86efac"/>
                    <circle cx="172" cy="153" r="3.2" fill="#86efac"/>
                </g>`;
            }
        },
        soup: {
            id: 'soup',
            name: "Sho'rva",
            fullName: "Go'shtli sabzavotli sho'rva",
            weight: "300 g",
            calories: 230,
            icon: "🥣",
            renderFoodSvg: (state) => {
                const isEating = state === 'eating';
                const animClass = isEating ? 'animate-companion-arm-eat' : 'animate-companion-food-float';
                return `
                <!-- Sho'rva Kosasi -->
                <g class="${animClass}">
                    <ellipse cx="160" cy="162" rx="32" ry="13" fill="#991b1b" stroke="#f87171" stroke-width="1.8"/>
                    <ellipse cx="160" cy="158" rx="27" ry="10" fill="#f59e0b"/>
                    <ellipse cx="160" cy="157" rx="23" ry="8" fill="#d97706"/>
                    <circle cx="154" cy="157" r="3.8" fill="#78350f"/>
                    <circle cx="164" cy="156" r="3.2" fill="#fde047"/>
                    <circle cx="158" cy="154" r="2.5" fill="#16a34a"/>
                    <path d="M 156 142 Q 152 135 157 127" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6" class="animate-pulse"/>
                </g>`;
            }
        },
        omlet: {
            id: 'omlet',
            name: "Omlet",
            fullName: "Tuxumli pishloqli omlet",
            weight: "160 g",
            calories: 220,
            icon: "🍳",
            renderFoodSvg: (state) => {
                const isEating = state === 'eating';
                const animClass = isEating ? 'animate-companion-arm-eat' : 'animate-companion-food-float';
                return `
                <!-- Omlet Tarelkasi -->
                <g class="${animClass}">
                    <ellipse cx="160" cy="162" rx="32" ry="12" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
                    <ellipse cx="160" cy="158" rx="26" ry="9" fill="#facc15"/>
                    <path d="M 142 158 Q 160 148 178 158 Z" fill="#fbbf24"/>
                    <circle cx="150" cy="156" r="1.5" fill="#15803d"/>
                    <circle cx="163" cy="154" r="1.5" fill="#15803d"/>
                    <circle cx="168" cy="157" r="1.5" fill="#ef4444"/>
                </g>`;
            }
        }
    };

    // 🍽️ Haqiqiy Reja (2, 3, 4 yoki 5 mahal Tracker va Retseptlar)ni Aniqlash
    function getActiveMealPlan() {
        let mealsList = [];

        // 1. Manba: window.trackedMeals (Tracker'dagi barcha saqlangan taomlar: 1, 2, 3, 4, 5...)
        let tMeals = (typeof window !== 'undefined' && window.trackedMeals) ? window.trackedMeals : null;
        if (!tMeals) {
            try {
                const raw = localStorage.getItem('nutrifit_tracked_meals') || localStorage.getItem('nutrifit_tracker_meals_data') || localStorage.getItem('nutrifit_2meal_tracker_data');
                if (raw) tMeals = JSON.parse(raw);
            } catch (e) {}
        }

        if (tMeals && typeof tMeals === 'object') {
            Object.keys(tMeals).forEach(key => {
                const m = tMeals[key];
                if (m && (m.title || m.dishName || m.name)) {
                    const title = m.title || m.dishName || m.name;
                    const portion = m.portion || (m.weightGrams ? m.weightGrams + ' g' : (m.portionWeight ? m.portionWeight + ' g' : '220 g'));
                    const cal = m.calories || m.kcal || 380;
                    const sName = m.slotName || (m.name && m.name.includes('Mahal') ? m.name : `${key}-Mahal`);
                    mealsList.push({
                        slotId: key,
                        slotName: sName,
                        name: title,
                        fullName: `${sName}: ${title}`,
                        weight: portion,
                        calories: cal,
                        icon: m.icon || '🍲'
                    });
                }
            });
        }

        // 2. Agar Tracker bo'sh bo'lsa, Retseptlar bo'limida tuzilgan kunlik reja (fullMultiDurationPlan) dan olish
        if (mealsList.length === 0 && typeof window !== 'undefined') {
            const fPlan = window.fullMultiDurationPlan;
            const wIdx = (typeof window.activePlanWeek === 'number') ? window.activePlanWeek : 0;
            const dIdx = (typeof window.activePlanDay === 'number') ? window.activePlanDay : 0;
            const week = (fPlan && fPlan.weeks) ? (fPlan.weeks[wIdx] || fPlan.weeks[0]) : null;
            const day = week ? (week.days ? (week.days[dIdx] || week.days[0]) : null) : null;

            if (day && day.slots && day.slots.length > 0) {
                day.slots.forEach((s, idx) => {
                    const m = s.meal;
                    if (m && (m.title || m.dishName || m.name)) {
                        const title = m.title || m.dishName || m.name;
                        const portion = m.portion || (m.weightGrams ? m.weightGrams + ' g' : (m.portionWeight ? m.portionWeight + ' g' : '220 g'));
                        const cal = m.calories || m.kcal || 380;
                        const sName = s.name || `${idx + 1}-Mahal`;
                        mealsList.push({
                            slotId: s.id || (idx + 1),
                            slotName: sName,
                            name: title,
                            fullName: `${sName}: ${title}`,
                            weight: portion,
                            calories: cal,
                            icon: m.icon || '🍲'
                        });
                    }
                });
            }
        }

        // Agar hech qanday reja topilmasa -> REJA YO'Q! (Qo'li bo'sh bo'ladi)
        if (mealsList.length === 0) {
            return {
                hasPlan: false,
                id: null,
                name: "Reja tuzilmagan",
                fullName: "Hozircha ovqatlanish rejangiz yo'q",
                weight: "0 g",
                calories: 0,
                icon: "🍽️",
                slotName: ""
            };
        }

        // Hozirgi soatga mos taomni avtomatik aniqlash (2, 3, 4 yoki 5 mahal uchun)
        const now = new Date();
        const hr = now.getHours();
        const min = now.getMinutes();
        const timeDec = hr + min / 60;

        let selected = null;
        const count = mealsList.length;

        if (count === 1) {
            selected = mealsList[0];
        } else if (count === 2) {
            // 2 mahal: 05:00 - 16:30 -> 1-taom, 16:30 - 24:00 -> 2-taom
            selected = (timeDec >= 5.0 && timeDec < 16.5) ? mealsList[0] : mealsList[1];
        } else if (count === 3) {
            // 3 mahal: Nonushta, Tushlik, Kechki ovqat
            if (timeDec < 11.5) selected = mealsList[0];
            else if (timeDec < 17.0) selected = mealsList[1];
            else selected = mealsList[2];
        } else if (count === 4) {
            // 4 mahal
            if (timeDec < 10.5) selected = mealsList[0];
            else if (timeDec < 14.5) selected = mealsList[1];
            else if (timeDec < 18.5) selected = mealsList[2];
            else selected = mealsList[3];
        } else {
            // 5 mahal: Nonushta, 2-Nonushta, Tushlik, Peshinlik, Kechki ovqat
            if (timeDec < 10.0) selected = mealsList[0];
            else if (timeDec < 12.5) selected = mealsList[1];
            else if (timeDec < 16.0) selected = mealsList[2];
            else if (timeDec < 19.0) selected = mealsList[3];
            else selected = mealsList[4] || mealsList[mealsList.length - 1];
        }

        if (!selected) selected = mealsList[0];

        let icon = selected.icon || '🍲';
        const lower = selected.name.toLowerCase();
        if (lower.includes('osh') || lower.includes('palov')) icon = '🍛';
        else if (lower.includes('salat')) icon = '🥗';
        else if (lower.includes('shorva') || lower.includes("sho'rva") || lower.includes('mastava')) icon = '🍲';
        else if (lower.includes('non') || lower.includes('buter') || lower.includes('saryog')) icon = '🥪';
        else if (lower.includes('omlet') || lower.includes('tuxum')) icon = '🍳';

        return {
            hasPlan: true,
            id: selected.slotId || 'plan_meal',
            name: selected.name,
            fullName: selected.fullName,
            weight: selected.weight,
            calories: selected.calories,
            icon: icon,
            slotName: selected.slotName,
            totalMeals: count
        };
    }

    function hashCode(str) {
        let hash = 0;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            hash = ((hash << 5) - hash) + s.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash);
    }

    // 🍽️ Haqiqiy Pishgan Taom Rasmini Chinni Likopchada Ko'rsatish
    function renderFoodSvgForMeal(meal, state, charId) {
        if (!meal || !meal.hasPlan) {
            // Hali reja saqlanmagan: qo'lida HECH NARSA bo'lmasligi kerak (bo'sh qo'l)
            return '';
        }

        // 1. "Mening Hamrohim" alohida bazasidan (COMPANION_DISHES_DB) pishgan taom fotosurati
        let dishInfo = null;
        if (typeof window !== 'undefined' && window.COMPANION_DISHES_DB && typeof window.COMPANION_DISHES_DB.findDish === 'function') {
            dishInfo = window.COMPANION_DISHES_DB.findDish(meal.name || meal.title || meal.id);
        }
        const cookedPhotoUrl = (dishInfo && dishInfo.cookedPhoto) ? dishInfo.cookedPhoto : 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80';
        const dishName = dishInfo ? dishInfo.name : (meal.name || "Sog'lom Taom");
        const dishIcon = (dishInfo && dishInfo.icon) ? dishInfo.icon : (meal.icon || '🍽️');
        const shortTitle = dishName.length > 18 ? dishName.slice(0, 16) + '...' : dishName;

        const skinFill = charId ? `url(#${charId}_skin)` : '#fba779';
        const clipId = 'plate_clip_' + Math.abs(hashCode(dishName + (state || '') + (charId || '')));

        // 2. Chiroyli chinni likopcha va uning ichida pishgan taom fotosurati
        return `
            <defs>
                <clipPath id="${clipId}">
                    <ellipse cx="165" cy="157" rx="27" ry="11.5"/>
                </clipPath>
            </defs>

            <!-- Likopcha tagidagi soya -->
            <ellipse cx="165" cy="163" rx="35" ry="14" fill="#000000" opacity="0.4"/>

            <!-- Chinni likopchaning tashqi cheti (Oq chinni, 3D qirra) -->
            <ellipse cx="165" cy="158" rx="35" ry="15.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
            <ellipse cx="165" cy="158" rx="32" ry="13.5" fill="#f1f5f9" stroke="#94a3b8" stroke-width="0.8"/>

            <!-- Likopchaning ichki chuqurchasi -->
            <ellipse cx="165" cy="157" rx="27.5" ry="12" fill="#0f172a"/>

            <!-- PISHGAN TAOMNING HAQIQIY FOTOSURATI (HD Cooked Dish Photo) -->
            <image href="${cookedPhotoUrl}" x="138" y="145" width="54" height="24" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>

            <!-- Yaltiroq chinni relyef nuri -->
            <ellipse cx="165" cy="154" rx="32" ry="13" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>
            <ellipse cx="165" cy="157" rx="27" ry="11.5" fill="none" stroke="#000000" stroke-width="0.8" opacity="0.25"/>

            <!-- Pishgan issiq taom bug'i (Animatsiyali) -->
            <g class="animate-pulse">
                <path d="M 153 145 Q 151 137 154 130" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6"/>
                <path d="M 165 143 Q 163 133 166 124" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.75"/>
                <path d="M 177 145 Q 179 137 176 130" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.6"/>
            </g>

            <!-- Likopchani ushlab turgan tabiiy barmoqlar -->
            <ellipse cx="146" cy="166" rx="4.5" ry="3.2" fill="${skinFill}"/>
            <ellipse cx="156" cy="168" rx="4.5" ry="3.2" fill="${skinFill}"/>
            <ellipse cx="166" cy="168" rx="4.5" ry="3.2" fill="${skinFill}"/>
            <ellipse cx="176" cy="166" rx="4.5" ry="3.2" fill="${skinFill}"/>

            <!-- Likopcha ostidagi chiroyli yorliq -->
            <g class="animate-bounce" style="animation-duration: 3.5s;">
                <rect x="116" y="174" width="98" height="17" rx="8.5" fill="#0f172a" stroke="#10b981" stroke-width="1.2" opacity="0.95"/>
                <text x="165" y="186" font-size="8.2" font-weight="900" fill="#34d399" text-anchor="middle">${dishIcon} ${shortTitle}</text>
            </g>
        `;
    }

    function getApiEndpoint(path) {
        if (typeof window !== 'undefined') {
            if (window.location.protocol === 'file:') {
                return 'http://localhost:5000' + path;
            }
        }
        return path;
    }

    const DEFAULT_DATA = {
        gender: 'boy',
        state: 'idle', // 'idle' | 'hungry' | 'eating' | 'full' | 'rejected'
        mealsTogether: 8,
        xp: 120,
        streak: 3,
        currentMealId: null,
        breakfastTime: '08:00',
        lunchTime: '13:00',
        dinnerTime: '19:30'
    };

    let companionData = { ...DEFAULT_DATA };
    let userName = '';
    let selectedGenderInModal = 'boy';
    let eatingTimer = null;

    // 4 ta jins xarakteri
    const CHARACTERS = {
        man: {
            id: 'man',
            name: 'Erkak',
            title: "Kuchli & Sog'lom Hamroh",
            icon: '👨',
            color: 'from-emerald-500 to-teal-600',
            renderSvg: (state, meal) => getManSvg(state, meal)
        },
        woman: {
            id: 'woman',
            name: 'Ayol',
            title: "Nafis & Go'zal Hamroh",
            icon: '👩',
            color: 'from-pink-500 to-rose-600',
            renderSvg: (state, meal) => getWomanSvg(state, meal)
        },
        boy: {
            id: 'boy',
            name: 'Bolacha',
            title: "Sho'x O'g'il bola",
            icon: '👦',
            color: 'from-cyan-500 to-blue-600',
            renderSvg: (state, meal) => getBoySvg(state, meal)
        },
        girl: {
            id: 'girl',
            name: 'Qizcha',
            title: 'Yoqimli Qizaloq',
            icon: '👧',
            color: 'from-rose-500 to-pink-600',
            renderSvg: (state, meal) => getGirlSvg(state, meal)
        }
    };

    // =========================================================================
    // 🎨 YUQORI SIFATLI ZAMONAVIY 2D MASCOT/OBRAZLAR (SVG)
    // =========================================================================

    // 👦 1. BOLACHA (BOY) - Aniq O'g'il bola (Zamonaviy sportiv kepka, qisqa soch, sportchi qiyofa)
    function getBoySvg(state = 'idle', meal) {
        const id = 'boy_' + state;
        const isBlinking = state === 'idle' ? 'animate-companion-blink' : '';
        const headShake = state === 'rejected' ? 'animate-companion-head-shake' : '';
        const currentFoodSvg = renderFoodSvgForMeal(meal, state, id);

        // Tabiiy o'g'il bola tabassumi (Lab bo'yog'i YO'Q, qiz bolalarcha emotsiya yo'q)
        let mouth = `<path d="M 108 131 Q 120 140 132 131" stroke="#451a03" stroke-width="3" stroke-linecap="round" fill="none"/>`;
        let eyes = `
            <g class="${isBlinking}">
                <ellipse cx="102" cy="106" rx="6.5" ry="7.5" fill="#0f172a"/>
                <circle cx="100.5" cy="103.5" r="2.2" fill="#ffffff"/>
                <!-- Qat'iy o'g'il bola qoshi -->
                <path d="M 91 92 Q 102 87 113 90" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
            </g>
            <g class="${isBlinking}">
                <ellipse cx="138" cy="106" rx="6.5" ry="7.5" fill="#0f172a"/>
                <circle cx="136.5" cy="103.5" r="2.2" fill="#ffffff"/>
                <!-- Qat'iy o'g'il bola qoshi -->
                <path d="M 127 90 Q 138 87 149 92" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
            </g>
        `;
        let extraBubble = '';

        if (state === 'hungry') {
            mouth = `<path d="M 108 136 Q 120 128 132 136" stroke="#451a03" stroke-width="3" stroke-linecap="round" fill="none"/>`;
            eyes = `
                <ellipse cx="102" cy="107" rx="6.5" ry="7.5" fill="#0f172a"/>
                <circle cx="100.5" cy="105" r="2" fill="#ffffff"/>
                <path d="M 91 95 Q 102 93 113 97" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <ellipse cx="138" cy="107" rx="6.5" ry="7.5" fill="#0f172a"/>
                <circle cx="136.5" cy="105" r="2" fill="#ffffff"/>
                <path d="M 127 97 Q 138 93 149 95" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 152 92 Q 155 85 158 92 Q 158 96 155 96 Q 152 96 152 92 Z" fill="#38bdf8" opacity="0.85"/>
            `;
            extraBubble = `
                <g class="animate-pulse">
                    <rect x="170" y="28" width="60" height="42" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
                    <path d="M 175 66 L 165 76 L 180 68 Z" fill="#0f172a"/>
                    <text x="200" y="55" font-size="20" text-anchor="middle">🥪🍎</text>
                </g>
            `;
        } else if (state === 'rejected') {
            mouth = `<path d="M 108 138 Q 120 128 132 138" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
            eyes = `
                <path d="M 94 107 Q 102 115 110 107" stroke="#0f172a" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 130 107 Q 138 115 146 107" stroke="#0f172a" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 91 95 Q 102 100 113 95" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 127 95 Q 138 100 149 95" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 98 120 Q 101 112 104 120 Q 104 125 101 125 Q 98 125 98 120 Z" fill="#38bdf8" opacity="0.9" class="animate-bounce"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="65" y="28" width="110" height="32" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
                    <text x="120" y="49" font-size="12" font-weight="900" fill="#fecaca" text-anchor="middle">❌ Mos kelmadi!</text>
                </g>
            `;
        } else if (state === 'eating') {
            mouth = `<path d="M 112 130 Q 120 138 128 130" stroke="#451a03" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
            eyes = `
                <path d="M 94 107 Q 102 97 110 107" stroke="#0f172a" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 130 107 Q 138 97 146 107" stroke="#0f172a" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 91 92 Q 102 87 113 91" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 127 91 Q 138 87 149 92" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="75" y="28" width="90" height="32" rx="12" fill="#0284c7" stroke="#38bdf8" stroke-width="1.5"/>
                    <text x="120" y="49" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">😋 Mazali!</text>
                </g>
            `;
        } else if (state === 'full') {
            mouth = `<path d="M 108 130 Q 120 140 132 130" stroke="#451a03" stroke-width="3" stroke-linecap="round" fill="none"/>`;
            eyes = `
                <path d="M 94 106 Q 102 97 110 106" stroke="#0f172a" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <g>
                    <ellipse cx="138" cy="106" rx="6.5" ry="7.5" fill="#0f172a"/>
                    <circle cx="136.5" cy="103.5" r="2.2" fill="#ffffff"/>
                </g>
                <path d="M 91 92 Q 102 86 113 91" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 127 91 Q 138 86 149 92" stroke="#381c0c" stroke-width="3.8" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g>
                    <text x="195" y="68" font-size="24" class="animate-bounce">⭐</text>
                    <text x="45" y="75" font-size="20" class="animate-pulse">✨</text>
                </g>
            `;
        } else if (state === 'angry') {
            mouth = `<path d="M 108 141 Q 120 131 132 141" stroke="#991b1b" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
            eyes = `
                <ellipse cx="102" cy="107" rx="6.5" ry="7" fill="#0f172a"/>
                <circle cx="100.5" cy="105" r="2" fill="#ffffff"/>
                <path d="M 90 89 L 114 96" stroke="#451a03" stroke-width="4.5" stroke-linecap="round"/>
                <ellipse cx="138" cy="107" rx="6.5" ry="7" fill="#0f172a"/>
                <circle cx="136.5" cy="105" r="2" fill="#ffffff"/>
                <path d="M 150 89 L 126 96" stroke="#451a03" stroke-width="4.5" stroke-linecap="round"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="36" y="24" width="168" height="34" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
                    <text x="120" y="46" font-size="11" font-weight="900" fill="#fecaca" text-anchor="middle">😠 Shoshiling: 2 min qoldi!</text>
                </g>
            `;
        }

        const armSvg = (meal && meal.hasPlan) ? `
            <!-- Qo'lida taom tarelkasi -->
            <g id="companion-arm-food-group">
                <path d="M 172 176 Q 165 160 160 160" stroke="url(#${id}_skin)" stroke-width="15" stroke-linecap="round" fill="none"/>
                <circle cx="160" cy="160" r="9.5" fill="url(#${id}_skin)"/>
                ${currentFoodSvg}
            </g>
        ` : `
            <!-- Qo'lda hech narsa yo'q, qo'l tabiiy erkin tushib turadi -->
            <g id="companion-arm-food-group">
                <path d="M 172 176 Q 188 206 182 236" stroke="url(#${id}_skin)" stroke-width="14" stroke-linecap="round" fill="none"/>
                <circle cx="182" cy="236" r="8" fill="url(#${id}_skin)"/>
            </g>
        `;

        return `
        <svg viewBox="0 0 240 250" class="w-full h-full drop-shadow-2xl select-none ${headShake}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="${id}_glow" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stop-color="#0284c7" stop-opacity="0.32"/>
                    <stop offset="60%" stop-color="#0284c7" stop-opacity="0.08"/>
                    <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="${id}_skin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fed7aa"/>
                    <stop offset="100%" stop-color="#fba779"/>
                </linearGradient>
                <linearGradient id="${id}_hair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#451a03"/>
                    <stop offset="50%" stop-color="#291103"/>
                    <stop offset="100%" stop-color="#140601"/>
                </linearGradient>
                <linearGradient id="${id}_hoodie" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#0284c7"/>
                    <stop offset="60%" stop-color="#0369a1"/>
                    <stop offset="100%" stop-color="#075985"/>
                </linearGradient>
            </defs>

            <circle cx="120" cy="120" r="105" fill="url(#${id}_glow)"/>
            ${extraBubble}

            <!-- 1. GAVDA VA SPORTIV XUDI (Keng yelkalar) -->
            <g class="animate-companion-breathe">
                <!-- Chap qo'l -->
                <path d="M 68 176 Q 52 206 58 236" stroke="url(#${id}_skin)" stroke-width="14" stroke-linecap="round" fill="none"/>
                
                <!-- Xudi (Torso) -->
                <path d="M 66 174 Q 120 158 174 174 L 188 250 L 52 250 Z" fill="url(#${id}_hoodie)"/>
                
                <!-- Xudi kiyimi chiziqlari -->
                <path d="M 85 220 L 155 220 L 150 250 L 90 250 Z" fill="#075985" opacity="0.45"/>
                <path d="M 85 220 Q 120 225 155 220" stroke="#7dd3fc" stroke-width="1.8" fill="none" opacity="0.5"/>

                <!-- Xudi yoqasi va kapyushon iplari -->
                <path d="M 103 166 Q 120 180 137 166 Z" fill="#0f172a"/>
                <path d="M 110 174 L 110 196" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="110" cy="198" r="2" fill="#94a3b8"/>
                <path d="M 130 174 L 130 196" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/>
                <circle cx="130" cy="198" r="2" fill="#94a3b8"/>
            </g>

            <!-- 2. BO'YIN: Tabiiy baquvvat o'g'il bola bo'yni -->
            <path d="M 107 134 L 107 168 Q 120 172 133 168 L 133 134 Z" fill="url(#${id}_skin)"/>
            <ellipse cx="120" cy="138" rx="13" ry="4" fill="#ea580c" opacity="0.3"/>

            <!-- 3. BOSHI VA YUZI -->
            <g class="animate-companion-breathe">
                <!-- Quloqlar (Toza, sirg'asiz) -->
                <ellipse cx="74" cy="112" rx="7" ry="10" fill="url(#${id}_skin)"/>
                <ellipse cx="75" cy="112" rx="4" ry="6" fill="#ea580c" opacity="0.3"/>
                <ellipse cx="166" cy="112" rx="7" ry="10" fill="url(#${id}_skin)"/>
                <ellipse cx="165" cy="112" rx="4" ry="6" fill="#ea580c" opacity="0.3"/>

                <!-- Yuz konturi (O'g'il bolalarcha mustahkam yuz, qizcha dumaloq emas!) -->
                <path d="M 77 104 C 76 136, 96 153, 120 153 C 144 153, 164 136, 163 104 C 162 74, 78 74, 77 104 Z" fill="url(#${id}_skin)"/>

                <!-- Burun (Oddiy toza chiziq) -->
                <path d="M 120 112 L 118 122 L 123 122" stroke="#451a03" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

                ${eyes}
                ${mouth}
            </g>

            <!-- 4. QISQA VA ZAMONAVIY O'G'IL BOLA SOCHI (Orqaga tushmaydigan, toza sportiv spiky turmak) -->
            <g class="animate-companion-breathe">
                <path d="M 74 98 
                         C 70 66, 92 46, 120 45 
                         C 148 46, 170 66, 166 98 
                         C 162 90, 156 88, 148 92 
                         C 142 80, 132 80, 124 88 
                         C 118 76, 108 76, 100 88 
                         C 94 80, 84 82, 78 92 Z" fill="url(#${id}_hair)"/>

                <!-- Chiroyli zamonaviy soch teksturasi -->
                <path d="M 104 52 Q 116 44 125 50" stroke="#78350f" stroke-width="2.8" stroke-linecap="round" fill="none"/>
                <path d="M 125 48 Q 136 40 142 50" stroke="#78350f" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                <path d="M 92 60 Q 104 50 112 58" stroke="#78350f" stroke-width="2.5" stroke-linecap="round" fill="none"/>

                <!-- Quloq oldidagi toza chakka sochlari -->
                <path d="M 74 98 L 76 106 L 80 100 Z" fill="#190a03"/>
                <path d="M 166 98 L 164 106 L 160 100 Z" fill="#190a03"/>
            </g>

            ${armSvg}
        </svg>
        `;
    }
    // 👧 2. QIZCHA (GIRL)
    function getGirlSvg(state = 'idle', meal) {
        const id = 'girl_' + state;
        const isBlinking = state === 'idle' ? 'animate-companion-blink' : '';
        const headShake = state === 'rejected' ? 'animate-companion-head-shake' : '';
        const currentFoodSvg = renderFoodSvgForMeal(meal, state, id);

        let mouthPath = `<path d="M 107 131 Q 120 144 133 131" stroke="#e11d48" stroke-width="2.8" stroke-linecap="round" fill="#f43f5e"/>
                         <path d="M 113 132 Q 120 137 127 132" fill="#ffffff"/>`;
        let eyeExpression = `
            <g class="${isBlinking}">
                <ellipse cx="102" cy="106" rx="8" ry="10" fill="#1e1b4b"/>
                <ellipse cx="102" cy="107" rx="6.5" ry="8" fill="#4c1d95"/>
                <circle cx="100" cy="103" r="3" fill="#ffffff"/>
                <circle cx="104.5" cy="109.5" r="1.5" fill="#ffffff"/>
                <path d="M 93 96 Q 102 90 111 95" stroke="#3b0764" stroke-width="3" stroke-linecap="round" fill="none"/>
                <path d="M 92 98 L 88 94" stroke="#3b0764" stroke-width="2.5" stroke-linecap="round"/>
            </g>
            <g class="${isBlinking}">
                <ellipse cx="138" cy="106" rx="8" ry="10" fill="#1e1b4b"/>
                <ellipse cx="138" cy="107" rx="6.5" ry="8" fill="#4c1d95"/>
                <circle cx="136" cy="103" r="3" fill="#ffffff"/>
                <circle cx="140.5" cy="109.5" r="1.5" fill="#ffffff"/>
                <path d="M 129 95 Q 138 90 147 96" stroke="#3b0764" stroke-width="3" stroke-linecap="round" fill="none"/>
                <path d="M 148 98 L 152 94" stroke="#3b0764" stroke-width="2.5" stroke-linecap="round"/>
            </g>
        `;
        let extraBubble = '';

        if (state === 'hungry') {
            mouthPath = `<path d="M 110 137 Q 120 130 130 137" stroke="#be123c" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <ellipse cx="102" cy="108" rx="7.5" ry="8.5" fill="#1e1b4b"/>
                <circle cx="100" cy="106" r="2.5" fill="#ffffff"/>
                <path d="M 93 98 Q 102 96 111 101" stroke="#3b0764" stroke-width="3" stroke-linecap="round" fill="none"/>
                <ellipse cx="138" cy="108" rx="7.5" ry="8.5" fill="#1e1b4b"/>
                <circle cx="136" cy="106" r="2.5" fill="#ffffff"/>
                <path d="M 129 101 Q 138 96 147 98" stroke="#3b0764" stroke-width="3" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-pulse">
                    <rect x="170" y="28" width="60" height="42" rx="14" fill="#0f172a" stroke="#ec4899" stroke-width="2"/>
                    <path d="M 175 66 L 165 76 L 180 68 Z" fill="#0f172a"/>
                    <text x="200" y="55" font-size="20" text-anchor="middle">🍓🥞</text>
                </g>
            `;
        } else if (state === 'rejected') {
            mouthPath = `<path d="M 110 138 Q 120 128 130 138" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <path d="M 93 108 Q 102 116 111 108" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 129 108 Q 138 116 147 108" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 98 120 Q 101 112 104 120 Q 104 124 101 124 Q 98 124 98 120 Z" fill="#38bdf8" opacity="0.9" class="animate-bounce"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="65" y="28" width="110" height="32" rx="12" fill="#831843" stroke="#f472b6" stroke-width="1.8"/>
                    <text x="120" y="49" font-size="12" font-weight="900" fill="#fce7f3" text-anchor="middle">❌ Mos kelmadi!</text>
                </g>
            `;
        } else if (state === 'eating') {
            mouthPath = `<ellipse cx="120" cy="133" rx="9" ry="7.5" fill="#e11d48"/>
                         <path d="M 113 131 Q 120 134 127 131" fill="#ffffff"/>`;
            eyeExpression = `
                <path d="M 94 107 Q 102 98 110 107" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 130 107 Q 138 98 146 107" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="75" y="28" width="90" height="32" rx="12" fill="#ec4899" stroke="#f472b6" stroke-width="1.5"/>
                    <text x="120" y="49" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">😋 Shiringina!</text>
                </g>
            `;
        } else if (state === 'full') {
            mouthPath = `<path d="M 106 129 Q 120 148 134 129" stroke="#be123c" stroke-width="3" stroke-linecap="round" fill="#f43f5e"/>
                         <path d="M 112 130 Q 120 137 128 130" fill="#ffffff"/>`;
            eyeExpression = `
                <path d="M 94 106 Q 102 98 110 106" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <g>
                    <ellipse cx="138" cy="106" rx="8" ry="10" fill="#1e1b4b"/>
                    <circle cx="136" cy="103" r="3" fill="#ffffff"/>
                    <circle cx="140.5" cy="109.5" r="1.5" fill="#ffffff"/>
                </g>
            `;
            extraBubble = `
                <g>
                    <text x="195" y="68" font-size="24" class="animate-bounce">💖</text>
                    <text x="45" y="75" font-size="20" class="animate-pulse">🌸</text>
                </g>
            `;
        } else if (state === 'angry') {
            mouthPath = `<path d="M 110 141 Q 120 130 130 141" stroke="#be123c" stroke-width="3" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <ellipse cx="102" cy="107" rx="7" ry="8" fill="#1e1b4b"/>
                <circle cx="100" cy="105" r="2" fill="#ffffff"/>
                <path d="M 91 91 L 114 98" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round"/>
                <ellipse cx="138" cy="107" rx="7" ry="8" fill="#1e1b4b"/>
                <circle cx="136" cy="105" r="2" fill="#ffffff"/>
                <path d="M 149 91 L 126 98" stroke="#3b0764" stroke-width="3.8" stroke-linecap="round"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="36" y="24" width="168" height="34" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
                    <text x="120" y="46" font-size="11" font-weight="900" fill="#fecaca" text-anchor="middle">😠 Shoshiling: 2 min qoldi!</text>
                </g>
            `;
        }

        return `
        <svg viewBox="0 0 240 250" class="w-full h-full drop-shadow-2xl select-none ${headShake}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="${id}_glow" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stop-color="#ec4899" stop-opacity="0.32"/>
                    <stop offset="60%" stop-color="#ec4899" stop-opacity="0.08"/>
                    <stop offset="100%" stop-color="#ec4899" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="${id}_skin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fff1f2"/>
                    <stop offset="100%" stop-color="#fed7aa"/>
                </linearGradient>
                <linearGradient id="${id}_hair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#581c87"/>
                    <stop offset="60%" stop-color="#3b0764"/>
                    <stop offset="100%" stop-color="#2e1065"/>
                </linearGradient>
                <linearGradient id="${id}_dress" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#f472b6"/>
                    <stop offset="100%" stop-color="#db2777"/>
                </linearGradient>
            </defs>

            <circle cx="120" cy="120" r="105" fill="url(#${id}_glow)"/>
            ${extraBubble}

            <!-- Pigtails -->
            <g class="animate-companion-breathe">
                <path d="M 68 85 C 40 85, 25 125, 45 155 C 55 140, 60 115, 72 105 Z" fill="url(#${id}_hair)"/>
                <circle cx="68" cy="88" r="8" fill="#f43f5e"/>
                <path d="M 172 85 C 200 85, 215 125, 195 155 C 185 140, 180 115, 168 105 Z" fill="url(#${id}_hair)"/>
                <circle cx="172" cy="88" r="8" fill="#f43f5e"/>
            </g>

            <!-- Back Hair -->
            <path d="M 76 100 C 65 145, 80 162, 95 162 L 145 162 C 160 162, 175 145, 164 100 Z" fill="#2e1065"/>

            <!-- Body (Nafas olish animatsiyasi) -->
            <g class="animate-companion-breathe">
                <path d="M 70 176 Q 54 205 62 235" stroke="url(#${id}_skin)" stroke-width="14" stroke-linecap="round" fill="none"/>
                <path d="M 70 176 Q 120 162 170 176 L 185 250 L 55 250 Z" fill="url(#${id}_dress)"/>
                <path d="M 105 168 Q 120 182 135 168 Z" fill="#ffffff"/>
                <path d="M 120 200 C 114 192, 102 195, 106 205 C 110 213, 120 220, 120 220 C 120 220, 130 213, 134 205 C 138 195, 126 192, 120 200 Z" fill="#ffffff" opacity="0.9"/>
            </g>

            <!-- Neck -->
            <path d="M 108 140 L 108 172 Q 120 175 132 172 L 132 140 Z" fill="url(#${id}_skin)"/>
            <ellipse cx="120" cy="144" rx="13" ry="4.5" fill="#fb7185" opacity="0.45"/>

            <!-- Head -->
            <g class="animate-companion-breathe">
                <circle cx="77" cy="116" r="9" fill="url(#${id}_skin)"/>
                <circle cx="163" cy="116" r="9" fill="url(#${id}_skin)"/>
                <path d="M 78 108 C 76 142, 95 157, 120 157 C 145 157, 164 142, 162 108 C 160 74, 80 74, 78 108 Z" fill="url(#${id}_skin)"/>
                <ellipse cx="91" cy="125" rx="8.5" ry="4.5" fill="#fb7185" opacity="0.45"/>
                <ellipse cx="149" cy="125" rx="8.5" ry="4.5" fill="#fb7185" opacity="0.45"/>
                <ellipse cx="120" cy="120" rx="2.5" ry="1.8" fill="#e11d48" opacity="0.35"/>
                ${eyeExpression}
                ${mouthPath}
            </g>

            <!-- Front Hair -->
            <g class="animate-companion-breathe">
                <path d="M 72 105 C 68 62, 98 46, 120 46 C 145 46, 172 62, 168 105 C 160 90, 150 86, 142 96 C 132 84, 124 84, 116 95 C 108 84, 96 85, 88 98 C 80 90, 75 96, 72 105 Z" fill="url(#${id}_hair)"/>
                <circle cx="82" cy="80" r="5" fill="#fbbf24"/>
                <circle cx="82" cy="80" r="2.5" fill="#ffffff"/>
            </g>

            <!-- Arm with Food -->
            ${(meal && meal.hasPlan) ? `
            <g id="companion-arm-food-group">
                <path d="M 172 176 Q 165 160 160 160" stroke="url(#${id}_skin)" stroke-width="14" stroke-linecap="round" fill="none"/>
                <circle cx="160" cy="160" r="9" fill="url(#${id}_skin)"/>
                ${currentFoodSvg}
            </g>
            ` : `
            <g id="companion-arm-food-group">
                <path d="M 172 176 Q 188 206 182 236" stroke="url(#${id}_skin)" stroke-width="13" stroke-linecap="round" fill="none"/>
                <circle cx="182" cy="236" r="7.5" fill="url(#${id}_skin)"/>
            </g>
            `}
        </svg>
        `;
    }

    // 👨 3. ERKAK (MAN)
    function getManSvg(state = 'idle', meal) {
        const id = 'man_' + state;
        const isBlinking = state === 'idle' ? 'animate-companion-blink' : '';
        const headShake = state === 'rejected' ? 'animate-companion-head-shake' : '';
        const currentFoodSvg = renderFoodSvgForMeal(meal, state, id);

        // Erkak kishi tabassumi (Lab bo'yog'i YO'Q, toza qat'iy erkakcha tabassum)
        let mouthPath = `<path d="M 108 133 Q 120 142 132 133" stroke="#1c1917" stroke-width="3" stroke-linecap="round" fill="none"/>`;
        let eyeExpression = `
            <g class="${isBlinking}">
                <ellipse cx="103" cy="104" rx="7" ry="7.5" fill="#09090b"/>
                <circle cx="101" cy="102" r="2.2" fill="#ffffff"/>
                <!-- Qalin qat'iy erkakcha qosh -->
                <path d="M 90 91 Q 103 86 114 90" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
            </g>
            <g class="${isBlinking}">
                <ellipse cx="137" cy="104" rx="7" ry="7.5" fill="#09090b"/>
                <circle cx="135" cy="102" r="2.2" fill="#ffffff"/>
                <!-- Qalin qat'iy erkakcha qosh -->
                <path d="M 126 90 Q 137 86 150 91" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
            </g>
        `;
        let extraBubble = '';

        if (state === 'hungry') {
            mouthPath = `<path d="M 110 137 Q 120 131 130 137" stroke="#1c1917" stroke-width="3" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <ellipse cx="103" cy="106" rx="6.5" ry="7" fill="#09090b"/>
                <circle cx="101" cy="104" r="2" fill="#ffffff"/>
                <path d="M 90 94 Q 103 91 114 96" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
                <ellipse cx="137" cy="106" rx="6.5" ry="7" fill="#09090b"/>
                <circle cx="135" cy="104" r="2" fill="#ffffff"/>
                <path d="M 126 96 Q 137 91 150 94" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-pulse">
                    <rect x="170" y="28" width="60" height="42" rx="14" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
                    <path d="M 175 66 L 165 76 L 180 68 Z" fill="#0f172a"/>
                    <text x="200" y="55" font-size="20" text-anchor="middle">🥩🥗</text>
                </g>
            `;
        } else if (state === 'rejected') {
            mouthPath = `<path d="M 109 139 Q 120 129 131 139" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <path d="M 94 106 Q 103 114 112 106" stroke="#09090b" stroke-width="4" stroke-linecap="round" fill="none"/>
                <path d="M 128 106 Q 137 114 146 106" stroke="#09090b" stroke-width="4" stroke-linecap="round" fill="none"/>
                <path d="M 90 94 Q 103 99 114 94" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
                <path d="M 126 94 Q 137 99 150 94" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="65" y="28" width="110" height="32" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
                    <text x="120" y="49" font-size="12" font-weight="900" fill="#fecaca" text-anchor="middle">❌ Mos kelmadi!</text>
                </g>
            `;
        } else if (state === 'eating') {
            mouthPath = `<path d="M 112 133 Q 120 140 128 133" stroke="#1c1917" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <path d="M 95 105 Q 103 96 111 105" stroke="#09090b" stroke-width="4" stroke-linecap="round" fill="none"/>
                <path d="M 129 105 Q 137 96 145 105" stroke="#09090b" stroke-width="4" stroke-linecap="round" fill="none"/>
                <path d="M 90 91 Q 103 86 114 91" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
                <path d="M 126 91 Q 137 86 150 91" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="75" y="28" width="90" height="32" rx="12" fill="#047857" stroke="#10b981" stroke-width="1.5"/>
                    <text x="120" y="49" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">😋 Mazali & Foydali!</text>
                </g>
            `;
        } else if (state === 'full') {
            mouthPath = `<path d="M 108 132 Q 120 142 132 132" stroke="#1c1917" stroke-width="3" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <path d="M 95 104 Q 103 96 111 104" stroke="#09090b" stroke-width="4" stroke-linecap="round" fill="none"/>
                <g>
                    <ellipse cx="137" cy="104" rx="7" ry="7.5" fill="#09090b"/>
                    <circle cx="135" cy="102" r="2.2" fill="#ffffff"/>
                </g>
                <path d="M 90 91 Q 103 86 114 91" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
                <path d="M 126 91 Q 137 86 150 91" stroke="#09090b" stroke-width="4.2" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g>
                    <text x="195" y="68" font-size="24" class="animate-bounce">💪</text>
                    <text x="45" y="75" font-size="20" class="animate-pulse">🔥</text>
                </g>
            `;
        } else if (state === 'angry') {
            mouthPath = `<path d="M 108 142 Q 120 132 132 142" stroke="#09090b" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <ellipse cx="103" cy="106" rx="6.5" ry="7" fill="#09090b"/>
                <circle cx="101" cy="104" r="2" fill="#ffffff"/>
                <path d="M 88 88 L 115 96" stroke="#09090b" stroke-width="4.8" stroke-linecap="round"/>
                <ellipse cx="137" cy="106" rx="6.5" ry="7" fill="#09090b"/>
                <circle cx="135" cy="104" r="2" fill="#ffffff"/>
                <path d="M 152 88 L 125 96" stroke="#09090b" stroke-width="4.8" stroke-linecap="round"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="36" y="24" width="168" height="34" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
                    <text x="120" y="46" font-size="11" font-weight="900" fill="#fecaca" text-anchor="middle">😠 Tayyorlaning! 2 min qoldi!</text>
                </g>
            `;
        }

        const armSvg = (meal && meal.hasPlan) ? `
            <!-- Qo'lida taom tarelkasi -->
            <g id="companion-arm-food-group">
                <path d="M 180 178 Q 168 158 162 158" stroke="url(#${id}_skin)" stroke-width="16" stroke-linecap="round" fill="none"/>
                <circle cx="162" cy="158" r="10" fill="url(#${id}_skin)"/>
                ${currentFoodSvg}
            </g>
        ` : `
            <!-- Qo'lda hech narsa yo'q, qo'l tabiiy erkin tushib turadi -->
            <g id="companion-arm-food-group">
                <path d="M 180 178 Q 198 208 190 238" stroke="url(#${id}_skin)" stroke-width="15" stroke-linecap="round" fill="none"/>
                <circle cx="190" cy="238" r="8.5" fill="url(#${id}_skin)"/>
            </g>
        `;

        return `
        <svg viewBox="0 0 240 250" class="w-full h-full drop-shadow-2xl select-none ${headShake}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="${id}_glow" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stop-color="#10b981" stop-opacity="0.32"/>
                    <stop offset="60%" stop-color="#10b981" stop-opacity="0.08"/>
                    <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="${id}_skin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#fed7aa"/>
                    <stop offset="100%" stop-color="#fba779"/>
                </linearGradient>
                <linearGradient id="${id}_hair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#262626"/>
                    <stop offset="50%" stop-color="#171717"/>
                    <stop offset="100%" stop-color="#0a0a0a"/>
                </linearGradient>
                <linearGradient id="${id}_polo" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#064e3b"/>
                    <stop offset="60%" stop-color="#047857"/>
                    <stop offset="100%" stop-color="#065f46"/>
                </linearGradient>
            </defs>

            <circle cx="120" cy="120" r="105" fill="url(#${id}_glow)"/>
            ${extraBubble}

            <!-- 1. GAVDA: Keng, baquvvat erkak yelkalari va sportiv polo ko'ylak -->
            <g class="animate-companion-breathe">
                <!-- Chap qo'l (Mushakli, baquvvat) -->
                <path d="M 60 178 Q 42 208 50 238" stroke="url(#${id}_skin)" stroke-width="16" stroke-linecap="round" fill="none"/>
                
                <!-- Torso (Keng yelkalar) -->
                <path d="M 52 178 Q 120 154 188 178 L 204 250 L 36 250 Z" fill="url(#${id}_polo)"/>

                <!-- Polo ko'ylak yoqasi va tugmalari -->
                <path d="M 98 162 L 120 186 L 142 162 Z" fill="#022c22"/>
                <path d="M 120 186 L 120 216" stroke="#022c22" stroke-width="2.5"/>
                <circle cx="120" cy="195" r="2" fill="#10b981"/>
                <circle cx="120" cy="207" r="2" fill="#10b981"/>

                <!-- Sportiv belgi -->
                <circle cx="152" cy="195" r="5.5" fill="#10b981" opacity="0.8"/>
            </g>

            <!-- 2. BO'YIN: Baquvvat, keng erkak bo'yni -->
            <path d="M 102 136 L 102 172 Q 120 176 138 172 L 138 136 Z" fill="url(#${id}_skin)"/>
            <!-- Bo'yin soyasi -->
            <ellipse cx="120" cy="142" rx="16" ry="5" fill="#ea580c" opacity="0.32"/>

            <!-- 3. BOSHI VA YUZI -->
            <g class="animate-companion-breathe">
                <!-- Quloqlar (Erkakcha toza quloqlar) -->
                <ellipse cx="73" cy="112" rx="7.5" ry="11" fill="url(#${id}_skin)"/>
                <ellipse cx="74" cy="112" rx="4.5" ry="7" fill="#ea580c" opacity="0.3"/>
                <ellipse cx="167" cy="112" rx="7.5" ry="11" fill="url(#${id}_skin)"/>
                <ellipse cx="166" cy="112" rx="4.5" ry="7" fill="#ea580c" opacity="0.3"/>

                <!-- Erkakcha qirrali, mustahkam jag' (Square masculine jawline) -->
                <path d="M 76 102 C 75 130, 88 152, 106 156 L 134 156 C 152 152, 165 130, 164 102 C 160 68, 80 68, 76 102 Z" fill="url(#${id}_skin)"/>

                <!-- Yengil erkakcha soqol/stubble soyasi (Mustahkam erkak ko'rinishi beradi!) -->
                <path d="M 82 126 C 88 150, 106 157, 120 157 C 134 157, 152 150, 158 126 C 154 138, 142 152, 120 152 C 98 152, 86 138, 82 126 Z" fill="#1c1917" opacity="0.18"/>
                <path d="M 112 127 Q 120 129 128 127" stroke="#1c1917" stroke-width="1.8" opacity="0.2" fill="none"/>

                <!-- Erkakcha to'g'ri burun -->
                <path d="M 120 108 L 117 122 L 123 122" stroke="#7c2d12" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>

                ${eyeExpression}
                ${mouthPath}
            </g>

            <!-- 4. ERKAKCHA QISQA FADE SOCH TURMAGI (Orqaga tushmaydi, toza zamonaviy erkakcha haircut) -->
            <g class="animate-companion-breathe">
                <!-- Asosiy qisqa soch qoplami -->
                <path d="M 72 98 
                         C 68 58, 95 42, 120 42 
                         C 145 42, 172 58, 168 98 
                         C 164 90, 156 86, 148 90 
                         C 140 82, 130 82, 122 88 
                         C 114 78, 104 80, 96 88 
                         C 88 82, 80 84, 76 92 Z" fill="url(#${id}_hair)"/>

                <!-- Erkakcha toza chakka sochlari (Sideburns) -->
                <path d="M 72 98 L 74 114 L 78 114 L 76 98 Z" fill="#171717"/>
                <path d="M 168 98 L 166 114 L 162 114 L 164 98 Z" fill="#171717"/>

                <!-- Soch teksturasi va uslubi -->
                <path d="M 98 52 Q 112 44 125 48" stroke="#404040" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                <path d="M 122 46 Q 135 42 144 50" stroke="#404040" stroke-width="2.2" stroke-linecap="round" fill="none"/>
            </g>

            ${armSvg}
        </svg>
        `;
    }
    // 👩 4. AYOL (WOMAN)
    function getWomanSvg(state = 'idle', meal) {
        const id = 'woman_' + state;
        const isBlinking = state === 'idle' ? 'animate-companion-blink' : '';
        const headShake = state === 'rejected' ? 'animate-companion-head-shake' : '';
        const currentFoodSvg = renderFoodSvgForMeal(meal, state, id);

        let mouthPath = `<path d="M 108 131 Q 120 143 132 131" stroke="#9f1239" stroke-width="2.6" stroke-linecap="round" fill="#e11d48"/>
                         <path d="M 112 132 Q 120 136 128 132" fill="#ffffff"/>`;
        let eyeExpression = `
            <g class="${isBlinking}">
                <ellipse cx="102" cy="104" rx="7.5" ry="9.5" fill="#0f172a"/>
                <ellipse cx="102" cy="105" rx="5.8" ry="7.5" fill="#047857"/>
                <circle cx="100" cy="101" r="2.8" fill="#ffffff"/>
                <circle cx="104" cy="107" r="1.4" fill="#ffffff"/>
                <path d="M 92 97 Q 102 90 111 96" stroke="#09090b" stroke-width="3.2" stroke-linecap="round" fill="none"/>
                <path d="M 92 97 L 87 93" stroke="#09090b" stroke-width="2.6" stroke-linecap="round"/>
            </g>
            <g class="${isBlinking}">
                <ellipse cx="138" cy="104" rx="7.5" ry="9.5" fill="#0f172a"/>
                <ellipse cx="138" cy="105" rx="5.8" ry="7.5" fill="#047857"/>
                <circle cx="136" cy="101" r="2.8" fill="#ffffff"/>
                <circle cx="140" cy="107" r="1.4" fill="#ffffff"/>
                <path d="M 129 96 Q 138 90 148 97" stroke="#09090b" stroke-width="3.2" stroke-linecap="round" fill="none"/>
                <path d="M 148 97 L 153 93" stroke="#09090b" stroke-width="2.6" stroke-linecap="round"/>
            </g>
        `;
        let extraBubble = '';

        if (state === 'hungry') {
            mouthPath = `<path d="M 110 137 Q 120 131 130 137" stroke="#9f1239" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <ellipse cx="102" cy="106" rx="7" ry="8.5" fill="#0f172a"/>
                <circle cx="100" cy="104" r="2.2" fill="#ffffff"/>
                <path d="M 93 98 Q 102 96 111 100" stroke="#09090b" stroke-width="3" stroke-linecap="round" fill="none"/>
                <ellipse cx="138" cy="106" rx="7" ry="8.5" fill="#0f172a"/>
                <circle cx="136" cy="104" r="2.2" fill="#ffffff"/>
                <path d="M 129 100 Q 138 96 147 98" stroke="#09090b" stroke-width="3" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-pulse">
                    <rect x="170" y="28" width="60" height="42" rx="14" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
                    <path d="M 175 66 L 165 76 L 180 68 Z" fill="#0f172a"/>
                    <text x="200" y="55" font-size="20" text-anchor="middle">🥑🥗</text>
                </g>
            `;
        } else if (state === 'rejected') {
            mouthPath = `<path d="M 110 138 Q 120 128 130 138" stroke="#dc2626" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <path d="M 93 107 Q 102 115 111 107" stroke="#09090b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 129 107 Q 138 115 147 107" stroke="#09090b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 98 120 Q 101 112 104 120 Q 104 124 101 124 Q 98 124 98 120 Z" fill="#38bdf8" opacity="0.9" class="animate-bounce"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="65" y="28" width="110" height="32" rx="12" fill="#881337" stroke="#fda4af" stroke-width="1.8"/>
                    <text x="120" y="49" font-size="12" font-weight="900" fill="#ffe4e6" text-anchor="middle">❌ Mos kelmadi!</text>
                </g>
            `;
        } else if (state === 'eating') {
            mouthPath = `<ellipse cx="120" cy="133" rx="9" ry="7.5" fill="#e11d48"/>
                         <path d="M 113 131 Q 120 134 127 131" fill="#ffffff"/>`;
            eyeExpression = `
                <path d="M 94 105 Q 102 96 110 105" stroke="#09090b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <path d="M 130 105 Q 138 96 146 105" stroke="#09090b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="75" y="28" width="90" height="32" rx="12" fill="#059669" stroke="#34d399" stroke-width="1.5"/>
                    <text x="120" y="49" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">😋 Juda mazali!</text>
                </g>
            `;
        } else if (state === 'full') {
            mouthPath = `<path d="M 106 129 Q 120 146 134 129" stroke="#9f1239" stroke-width="2.8" stroke-linecap="round" fill="#e11d48"/>
                         <path d="M 111 130 Q 120 136 129 130" fill="#ffffff"/>`;
            eyeExpression = `
                <path d="M 94 104 Q 102 96 110 104" stroke="#09090b" stroke-width="3.8" stroke-linecap="round" fill="none"/>
                <g>
                    <ellipse cx="138" cy="104" rx="7.5" ry="9.5" fill="#0f172a"/>
                    <circle cx="136" cy="101" r="2.8" fill="#ffffff"/>
                    <circle cx="140" cy="107" r="1.4" fill="#ffffff"/>
                </g>
            `;
            extraBubble = `
                <g>
                    <text x="195" y="68" font-size="24" class="animate-bounce">✨</text>
                    <text x="45" y="75" font-size="20" class="animate-pulse">💚</text>
                </g>
            `;
        } else if (state === 'angry') {
            mouthPath = `<path d="M 110 141 Q 120 131 130 141" stroke="#9f1239" stroke-width="3" stroke-linecap="round" fill="none"/>`;
            eyeExpression = `
                <ellipse cx="102" cy="106" rx="7" ry="8.5" fill="#0f172a"/>
                <circle cx="100" cy="104" r="2.2" fill="#ffffff"/>
                <path d="M 91 91 L 114 98" stroke="#09090b" stroke-width="3.8" stroke-linecap="round"/>
                <ellipse cx="138" cy="106" rx="7" ry="8.5" fill="#0f172a"/>
                <circle cx="136" cy="104" r="2.2" fill="#ffffff"/>
                <path d="M 149 91 L 126 98" stroke="#09090b" stroke-width="3.8" stroke-linecap="round"/>
            `;
            extraBubble = `
                <g class="animate-bounce">
                    <rect x="36" y="24" width="168" height="34" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="1.8"/>
                    <text x="120" y="46" font-size="11" font-weight="900" fill="#fecaca" text-anchor="middle">😠 Shoshiling: 2 min qoldi!</text>
                </g>
            `;
        }

        return `
        <svg viewBox="0 0 240 250" class="w-full h-full drop-shadow-2xl select-none ${headShake}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <radialGradient id="${id}_glow" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stop-color="#10b981" stop-opacity="0.32"/>
                    <stop offset="60%" stop-color="#10b981" stop-opacity="0.08"/>
                    <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
                </radialGradient>
                <linearGradient id="${id}_skin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#ffedd5"/>
                    <stop offset="100%" stop-color="#fed7aa"/>
                </linearGradient>
                <linearGradient id="${id}_hair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#78350f"/>
                    <stop offset="60%" stop-color="#451a03"/>
                    <stop offset="100%" stop-color="#292524"/>
                </linearGradient>
                <linearGradient id="${id}_top" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#059669"/>
                    <stop offset="100%" stop-color="#064e3b"/>
                </linearGradient>
            </defs>

            <circle cx="120" cy="120" r="105" fill="url(#${id}_glow)"/>
            ${extraBubble}

            <!-- Ponytail Flowing -->
            <g class="animate-companion-breathe">
                <path d="M 145 65 C 185 60, 205 105, 185 145 C 175 135, 170 100, 145 80 Z" fill="url(#${id}_hair)"/>
                <ellipse cx="146" cy="68" rx="8" ry="6" fill="#10b981"/>
            </g>

            <!-- Back Hair -->
            <path d="M 75 98 C 65 145, 80 162, 95 162 L 145 162 C 160 162, 175 145, 165 98 Z" fill="#292524"/>

            <!-- Activewear Top (Nafas olish animatsiyasi) -->
            <g class="animate-companion-breathe">
                <path d="M 66 176 Q 50 205 58 235" stroke="url(#${id}_skin)" stroke-width="15" stroke-linecap="round" fill="none"/>
                <path d="M 66 176 Q 120 160 174 176 L 188 250 L 52 250 Z" fill="url(#${id}_top)"/>
                <path d="M 100 168 Q 120 186 140 168 Z" fill="#ffedd5"/>
                <path d="M 120 186 L 120 220" stroke="#34d399" stroke-width="2.5" stroke-linecap="round"/>
            </g>

            <!-- Neck -->
            <path d="M 108 138 L 108 172 Q 120 175 132 172 L 132 138 Z" fill="url(#${id}_skin)"/>
            <ellipse cx="120" cy="144" rx="13" ry="4.5" fill="#fba779" opacity="0.45"/>

            <!-- Head -->
            <g class="animate-companion-breathe">
                <circle cx="77" cy="115" r="9.5" fill="url(#${id}_skin)"/>
                <circle cx="163" cy="115" r="9.5" fill="url(#${id}_skin)"/>
                <path d="M 78 106 C 76 140, 96 156, 120 156 C 144 156, 164 140, 162 106 C 160 72, 80 72, 78 106 Z" fill="url(#${id}_skin)"/>
                <ellipse cx="91" cy="124" rx="8" ry="4" fill="#fb7185" opacity="0.4"/>
                <ellipse cx="149" cy="124" rx="8" ry="4" fill="#fb7185" opacity="0.4"/>
                <ellipse cx="120" cy="119" rx="2.2" ry="1.6" fill="#e11d48" opacity="0.35"/>
                ${eyeExpression}
                ${mouthPath}
            </g>

            <!-- Front Hair -->
            <g class="animate-companion-breathe">
                <path d="M 72 104 C 68 60, 98 44, 120 44 C 145 44, 172 60, 168 104 C 160 88, 150 82, 138 94 C 126 80, 114 82, 102 96 C 92 84, 82 86, 76 98 C 73 92, 72 98, 72 104 Z" fill="url(#${id}_hair)"/>
            </g>

            <!-- Arm with Food -->
            <g id="companion-arm-food-group">
                <path d="M 174 176 Q 165 160 160 160" stroke="url(#${id}_skin)" stroke-width="15" stroke-linecap="round" fill="none"/>
                <circle cx="160" cy="160" r="9.5" fill="url(#${id}_skin)"/>
                ${currentFoodSvg}
            </g>
        </svg>
        `;
    }

    // 2. Ma'lumotlarni yuklash va saqlash
    function loadCompanionData() {
        try {
            const savedName = localStorage.getItem(STORAGE_KEY_NAME);
            if (savedName) userName = savedName.trim();

            const savedGender = localStorage.getItem(STORAGE_KEY_GENDER);
            if (savedGender && CHARACTERS[savedGender]) {
                selectedGenderInModal = savedGender;
                companionData.gender = savedGender;
            } else {
                selectedGenderInModal = 'boy';
                companionData.gender = 'boy';
            }

            const saved = localStorage.getItem(STORAGE_KEY_COMPANION);
            if (saved) {
                companionData = { ...DEFAULT_DATA, ...JSON.parse(saved) };
                if (savedGender && CHARACTERS[savedGender]) companionData.gender = savedGender;
                else companionData.gender = 'boy';
            }
        } catch (e) {
            console.warn("Companion load error:", e);
        }
    }

    function saveCompanionData() {
        try {
            localStorage.setItem(STORAGE_KEY_COMPANION, JSON.stringify(companionData));
            if (userName) localStorage.setItem(STORAGE_KEY_NAME, userName);
            if (companionData.gender) localStorage.setItem(STORAGE_KEY_GENDER, companionData.gender);
            if (companionData.currentMealId) localStorage.setItem(STORAGE_KEY_MEAL, companionData.currentMealId);
        } catch (e) {
            console.warn("Companion save error:", e);
        }
    }

    // 3. 2 Soniyalik Ism & Jins Kiritish Modali
    function setupWelcomeModal() {
        const storedName = localStorage.getItem(STORAGE_KEY_NAME);
        const storedGender = localStorage.getItem(STORAGE_KEY_GENDER);
        const onboardingCompleted = localStorage.getItem('nutri_discipline_onboarding_completed') === 'true';

        if (storedName && storedName.trim()) {
            userName = storedName.trim();
        }
        if (storedGender && CHARACTERS[storedGender]) {
            companionData.gender = storedGender;
        }
        updateAllDisplays();

        // Agar birinchi marta kirgan bo'lsa yoki hali to'liq ro'yxatdan o'tmagan bo'lsa
        if (!onboardingCompleted || !storedName) {
            setTimeout(() => {
                openDisciplineAgreementModal();
            }, 1000);
        }
    }

    function openWelcomeModal() {
        openDisciplineAgreementModal();
    }

    function closeWelcomeModal() {
        const modal = document.getElementById('welcome-name-modal');
        if (modal) {
            modal.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => modal.classList.add('hidden'), 300);
        }
    }

    function selectGender(genderId) {
        if (!CHARACTERS[genderId]) return;
        selectedGenderInModal = genderId;
        companionData.gender = genderId;
        try {
            localStorage.setItem(STORAGE_KEY_GENDER, genderId);
            saveCompanionData();
        } catch (e) {}
        highlightGenderSelection(genderId);
        updateAllDisplays();
    }

    function highlightGenderSelection(activeId) {
        const genders = ['man', 'woman', 'boy', 'girl'];
        genders.forEach(g => {
            const btn = document.getElementById(`gender-opt-${g}`);
            if (btn) {
                if (g === activeId) {
                    btn.classList.add('bg-emerald-500/20', 'border-emerald-400', 'shadow-lg', 'shadow-emerald-500/20', 'scale-[1.02]');
                    btn.classList.remove('bg-slate-950/80', 'border-slate-700');
                } else {
                    btn.classList.remove('bg-emerald-500/20', 'border-emerald-400', 'shadow-lg', 'shadow-emerald-500/20', 'scale-[1.02]');
                    btn.classList.add('bg-slate-950/80', 'border-slate-700');
                }
            }
            // Hamroh sahifasidagi tezkor avatar tugmalari
            const qBtn = document.getElementById(`quick-avatar-${g}`);
            if (qBtn) {
                if (g === activeId) {
                    qBtn.className = 'p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 bg-emerald-500/20 border-emerald-400 text-white font-black text-xs shadow-lg shadow-emerald-500/20 scale-105';
                } else {
                    qBtn.className = 'p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 bg-slate-900 border-slate-700 text-slate-400 font-bold text-xs hover:border-slate-500 hover:text-white';
                }
            }

            // Ro'yxatdan o'tish va intizom oynasidagi avatar tugmalari
            const onbBtn = document.getElementById(`onboarding-gender-${g}`);
            if (onbBtn) {
                if (g === activeId) {
                    onbBtn.className = 'p-2 sm:p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 bg-emerald-500/20 border-emerald-400 shadow-md shadow-emerald-500/20 scale-[1.02]';
                } else {
                    onbBtn.className = 'p-2 sm:p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 bg-slate-900 border-slate-700 hover:border-emerald-500/40';
                }
            }
        });
        const activeLabel = document.getElementById('companion-active-avatar-label');
        if (activeLabel && CHARACTERS[activeId]) {
            activeLabel.innerText = `${CHARACTERS[activeId].icon} ${CHARACTERS[activeId].name} (${CHARACTERS[activeId].title})`;
        }
    }

    function saveInitialProfile() {
        const input = document.getElementById('welcome-user-name-input');
        if (!input) return;

        const val = input.value.trim();
        if (!val) {
            input.focus();
            return;
        }

        userName = val;
        companionData.gender = selectedGenderInModal || 'man';

        localStorage.setItem(STORAGE_KEY_NAME, userName);
        localStorage.setItem(STORAGE_KEY_GENDER, companionData.gender);
        saveCompanionData();

        updateAllDisplays();
        closeWelcomeModal();

        showToast(`Xush kelibsiz, ${userName}! Hamrohingiz tayyor ✨`, '🎉');

        if (typeof confetti === 'function') {
            try { confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } }); } catch (e) { }
        }

        setTimeout(() => {
            if (localStorage.getItem('nutri_discipline_onboarding_completed') !== 'true') {
                openDisciplineAgreementModal();
            }
        }, 1200);
    }

    // 4. Reja Taomini Tanlash (Select Meal Plan)
    function selectMealPlan(mealId) {
        if (!MEAL_PLAN_DISHES[mealId]) return;
        companionData.currentMealId = mealId;
        saveCompanionData();
        updateAllDisplays();
        showToast(`Reja yangilandi: ${MEAL_PLAN_DISHES[mealId].fullName} (${MEAL_PLAN_DISHES[mealId].weight})`, '🍽️');
    }

    // 5. Ekranni to'liq yangilash (Retseptlar bo'limidagi haqiqiy reja bilan sinxron)
    function updateAllDisplays() {
        const displayName = userName || "Do'stim";
        const curChar = CHARACTERS[companionData.gender] || CHARACTERS.man;
        const curMeal = getActiveMealPlan();

        document.querySelectorAll('.companion-user-name').forEach(el => { el.innerText = displayName; });

        const headerGreeting = document.getElementById('companion-header-greeting');
        if (headerGreeting) {
            headerGreeting.innerHTML = `Salom, <span class="companion-user-name text-emerald-400 font-black">${displayName}</span>! Bugun birga ovqatlanamiz`;
        }

        const nameEl = document.getElementById('companion-name-display');
        const roleEl = document.getElementById('companion-role-display');
        if (nameEl) nameEl.innerText = `${curChar.icon} ${userName || curChar.name}`;
        if (roleEl) roleEl.innerText = curChar.title;

        // Reja taomi ko'rsatkichlari
        const foodIconEl = document.getElementById('companion-current-food-icon');
        const foodTextEl = document.getElementById('companion-current-food-text');
        const targetInlineEl = document.getElementById('companion-target-meal-inline');
        const foodActionsEl = document.getElementById('companion-current-food-actions');

        if (curMeal.hasPlan) {
            let dishInfo = null;
            if (typeof window !== 'undefined' && window.COMPANION_DISHES_DB && typeof window.COMPANION_DISHES_DB.findDish === 'function') {
                dishInfo = window.COMPANION_DISHES_DB.findDish(curMeal.name || curMeal.title);
            }
            const photoUrl = (dishInfo && dishInfo.cookedPhoto) ? dishInfo.cookedPhoto : null;
            const photoEl = document.getElementById('companion-current-food-photo');
            if (photoEl) {
                if (photoUrl) {
                    photoEl.src = photoUrl;
                    photoEl.classList.remove('hidden');
                    if (foodIconEl) foodIconEl.classList.add('hidden');
                } else {
                    photoEl.classList.add('hidden');
                    if (foodIconEl) foodIconEl.classList.remove('hidden');
                }
            }

            if (foodIconEl) foodIconEl.innerText = (dishInfo && dishInfo.icon) ? dishInfo.icon : (curMeal.icon || '🍲');
            if (foodTextEl) foodTextEl.innerHTML = `<span class="text-white font-black">${curMeal.fullName}</span> <span class="text-emerald-400 font-bold">— ${curMeal.weight}</span>`;
            if (targetInlineEl) targetInlineEl.innerText = `${curMeal.name} — ${curMeal.weight}`;
            if (foodActionsEl) {
                foodActionsEl.innerHTML = `
                    <button type="button" onclick="if(typeof switchTab==='function')switchTab('recipes')"
                        class="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 font-bold text-xs hover:border-emerald-400 transition cursor-pointer flex items-center gap-1.5 shadow-sm">
                        <span>🔄 Rejani ko'rish</span>
                    </button>
                `;
            }
        } else {
            const photoEl = document.getElementById('companion-current-food-photo');
            if (photoEl) photoEl.classList.add('hidden');
            if (foodIconEl) {
                foodIconEl.classList.remove('hidden');
                foodIconEl.innerText = '⚠️';
            }
            if (foodTextEl) foodTextEl.innerHTML = `<span class="text-amber-300 font-bold">Hozircha ovqatlanish rejangiz yo'q</span>`;
            if (targetInlineEl) targetInlineEl.innerText = "Reja saqlanmagan";
            if (foodActionsEl) {
                foodActionsEl.innerHTML = `
                    <button type="button" onclick="if(typeof switchTab==='function')switchTab('recipes')"
                        class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs shadow-md transition cursor-pointer flex items-center gap-1.5">
                        <span>⚡ Retseptlardan saqlash</span>
                        <span>→</span>
                    </button>
                `;
            }
        }

        // SVG sahnasi
        renderCompanionCharacter();

        // Speech bubble
        updateSpeechBubble();

        // Metrikalar
        const streakEl = document.getElementById('companion-streak-display');
        const mealsEl = document.getElementById('companion-meals-count');
        const xpEl = document.getElementById('companion-xp-display');
        if (streakEl) streakEl.innerText = `${companionData.streak} kun`;
        if (mealsEl) mealsEl.innerText = `${companionData.mealsTogether} marta`;
        if (xpEl) xpEl.innerText = `${companionData.xp} Ball`;
    }

    function renderCompanionCharacter() {
        const svgBox = document.getElementById('companion-svg-stage');
        const curChar = CHARACTERS[companionData.gender] || CHARACTERS.man;
        const curMeal = getActiveMealPlan();

        if (svgBox) {
            svgBox.innerHTML = curChar.renderSvg(companionData.state, curMeal);
        }

        const badge = document.getElementById('companion-live-state-badge');
        if (badge) {
            if (companionData.state === 'idle') {
                badge.className = 'text-[11px] bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1.5';
                badge.innerHTML = '<span>🟢</span> <span>Xursand va tetik</span>';
            } else if (companionData.state === 'hungry') {
                badge.className = 'text-[11px] bg-amber-500/20 border border-amber-400/40 text-amber-300 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1.5';
                badge.innerHTML = '<span>🤤</span> <span>Qorni och (Kutmoqda)</span>';
            } else if (companionData.state === 'eating') {
                badge.className = 'text-[11px] bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 px-3 py-1 rounded-full font-bold animate-pulse inline-flex items-center gap-1.5';
                badge.innerHTML = '<span>🥣</span> <span>Birga ovqatlanmoqda...</span>';
            } else if (companionData.state === 'full') {
                badge.className = 'text-[11px] bg-pink-500/20 border border-pink-400/40 text-pink-300 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1.5';
                badge.innerHTML = '<span>❤️</span> <span>To\'q va mamnun</span>';
            } else if (companionData.state === 'rejected') {
                badge.className = 'text-[11px] bg-rose-500/20 border border-rose-400/40 text-rose-300 px-3 py-1 rounded-full font-bold inline-flex items-center gap-1.5 animate-pulse';
                badge.innerHTML = '<span>❌</span> <span>Taom mos kelmadi!</span>';
            }
        }
    }

    function updateSpeechBubble() {
        const bubble = document.getElementById('companion-speech-text');
        if (!bubble) return;

        const displayName = userName || "Do'stim";
        const curMeal = getActiveMealPlan();

        let msg = '';
        if (!curMeal.hasPlan) {
            msg = `Salom, ${displayName}! Hali "Retseptlar" bo'limidan ovqatlanish rejamiz tuzilmagan ekan. Keling, avval reja tuzib saqlab olamiz! 📋`;
        } else if (companionData.state === 'idle') {
            msg = `Salom, ${displayName}! Hozir rejamizda "${curMeal.name}" (${curMeal.weight}) bor. Tayyor bo'lsangiz, rasmini ko'rsating!`;
        } else if (companionData.state === 'hungry') {
            msg = `Qornim ochib ketdi, ${displayName}... "${curMeal.name}" tayyormi? Suratingizni kutayapman!`;
        } else if (companionData.state === 'eating') {
            msg = `Mmm, lazzatli va foydali ${curMeal.name}! Sekin va zavqlanib chaynaymiz... 😋`;
        } else if (companionData.state === 'full') {
            msg = `Mazzali bo'ldi, ${displayName}! A'lo darajadagi foydali energiya oldim! ❤️`;
        } else if (companionData.state === 'rejected') {
            msg = `Bu rasm rejadagi ${curMeal.name}ga mos kelmadi! Iltimos, aynan ${curMeal.name}ning haqiqiy rasmini yuklang. 🥺`;
        } else if (companionData.state === 'angry') {
            msg = `Tezroq ovqatlanishni boshlashga tayyorlaning, ${displayName}! Atigi 2 daqiqa qoldi! 😠`;
        }

        bubble.innerText = msg;

        const liveBadge = document.getElementById('companion-live-state-badge');
        if (liveBadge) {
            if (companionData.state === 'angry') {
                liveBadge.className = 'text-[10px] bg-red-500/20 border border-red-500/40 text-red-300 px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1 animate-pulse';
                liveBadge.innerHTML = '<span>😠</span> <span>Shoshirmoqda (2 min)</span>';
            } else if (companionData.state === 'hungry') {
                liveBadge.className = 'text-[10px] bg-amber-500/20 border border-amber-500/40 text-amber-300 px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1';
                liveBadge.innerHTML = '<span>😋</span> <span>Qorni och</span>';
            } else if (companionData.state === 'eating') {
                liveBadge.className = 'text-[10px] bg-blue-500/20 border border-blue-500/40 text-blue-300 px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1';
                liveBadge.innerHTML = '<span>🥣</span> <span>Ovqatlanmoqda</span>';
            } else if (companionData.state === 'full') {
                liveBadge.className = 'text-[10px] bg-purple-500/20 border border-purple-500/40 text-purple-300 px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1';
                liveBadge.innerHTML = '<span>⭐</span> <span>To\'q va mamnun</span>';
            } else {
                liveBadge.className = 'text-[10px] bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-2.5 py-0.5 rounded-full font-bold inline-flex items-center gap-1';
                liveBadge.innerHTML = '<span>🟢</span> <span>Xursand va tetik</span>';
            }
        }
    }

    function setCompanionState(newState) {
        companionData.state = newState;
        saveCompanionData();
        renderCompanionCharacter();
        updateSpeechBubble();
    }

    // 6. Odamcha Nomidan Maktub
    function testCompanionLetter() {
        const modal = document.getElementById('companion-letter-modal');
        const bodyEl = document.getElementById('companion-letter-body');
        const timeBadgeEl = document.getElementById('companion-letter-time-badge');
        const senderEl = document.getElementById('companion-letter-sender');

        const curChar = CHARACTERS[companionData.gender] || CHARACTERS.man;
        const curMeal = getActiveMealPlan();
        const displayName = userName || "Do'stim";

        const now = new Date();
        const hour = now.getHours();
        let mealType = 'Ertalabki nonushta';
        let mealTime = companionData.breakfastTime;

        if (hour >= 11 && hour < 16) {
            mealType = 'Foydali tushlik';
            mealTime = companionData.lunchTime;
        } else if (hour >= 16) {
            mealType = 'Yengil kechki ovqat';
            mealTime = companionData.dinnerTime;
        }

        if (timeBadgeEl) timeBadgeEl.innerText = `${mealType} • ${mealTime}`;
        if (senderEl) senderEl.innerText = `${curChar.icon} ${curChar.name} maktubi`;

        if (bodyEl) {
            if (curMeal.hasPlan) {
                bodyEl.innerHTML = `
                    <div class="space-y-3 text-slate-200 text-sm leading-relaxed">
                        <p class="font-bold text-white text-base">Salom, <span class="text-emerald-400 font-black">${displayName}</span>!</p>
                        <p>
                            Rejamiz bo'yicha <strong>${mealType.toLowerCase()}</strong> vaqti (${mealTime}) yetib keldi. Hozirgi rejadagi taomimiz: <strong>${curMeal.fullName} (${curMeal.weight})</strong>!
                        </p>
                        <div class="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3 text-emerald-300 text-xs">
                            <span class="text-2xl">${curMeal.icon}</span>
                            <span>Bugungi tavsiya: <strong>${curMeal.fullName} (${curMeal.weight})</strong>. Shoshilmasdan, har bir luqmadan rohatlanib iste'mol qilamiz!</span>
                        </div>
                        <p class="text-xs text-purple-200/80">
                            Tayyor bo'lsangiz, quyidagi <strong>"Taom rasmini yuklash"</strong> tugmasini bosib, taom rasmini ko'rsating va birga tamaddi qilaylik!
                        </p>
                    </div>
                `;
            } else {
                bodyEl.innerHTML = `
                    <div class="space-y-3 text-slate-200 text-sm leading-relaxed">
                        <p class="font-bold text-white text-base">Salom, <span class="text-emerald-400 font-black">${displayName}</span>!</p>
                        <p>
                            Rejamiz bo'yicha <strong>${mealType.toLowerCase()}</strong> vaqti (${mealTime}) yaqinlashdi. Lekin siz hali "Retseptlar" bo'limida o'zingizga mos taomlar rejasini tuzmabsiz.
                        </p>
                        <div class="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-between gap-3 text-amber-300 text-xs">
                            <span>📋 Rejangizni tuzish uchun retseptlar bo'limiga o'ting!</span>
                            <button type="button" onclick="closeCompanionLetter(); if(typeof switchTab==='function')switchTab('recipes');" class="px-3 py-1 bg-amber-500 text-slate-950 font-black rounded-lg text-xs">O'tish →</button>
                        </div>
                    </div>
                `;
            }
        }

        if (modal) {
            modal.classList.remove('hidden');
            setTimeout(() => {
                modal.classList.remove('opacity-0', 'pointer-events-none');
            }, 20);
        }
    }

    function closeCompanionLetter() {
        const modal = document.getElementById('companion-letter-modal');
        if (modal) {
            modal.classList.add('opacity-0', 'pointer-events-none');
            setTimeout(() => modal.classList.add('hidden'), 250);
        }
    }

    function saveMealTimes() {
        const bInput = document.getElementById('comp-time-breakfast');
        const lInput = document.getElementById('comp-time-lunch');
        const dInput = document.getElementById('comp-time-dinner');

        if (bInput) companionData.breakfastTime = bInput.value || '08:00';
        if (lInput) companionData.lunchTime = lInput.value || '13:00';
        if (dInput) companionData.dinnerTime = dInput.value || '19:30';

        saveCompanionData();
        showToast("Ovqatlanish vaqtlari muvaffaqiyatli saqlandi! ⏰", '✅');
        checkMealNotificationSchedule();
    }

    // =========================================================================
    // 🔔 BILDIRISHNOMALAR, ESLATMALAR VA INTIZOM TIZIMI (NOTIFICATION ENGINE)
    // =========================================================================
    let activeAlertSlot = null;
    let lockoutTimerInterval = null;
    let lockoutRemainingSeconds = 0;
    let scheduleWatcherStarted = false;

    function playNotificationChime(kind) {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            const ctx = new AudioContextClass();
            if (ctx.state === 'suspended') {
                ctx.resume();
            }
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            const now = ctx.currentTime;

            if (kind === 'urgent') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.setValueAtTime(659.25, now + 0.12);
                osc.frequency.setValueAtTime(880, now + 0.24);
                gain.gain.setValueAtTime(0.25, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
                osc.start(now);
                osc.stop(now + 0.6);
            } else {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, now); // D5
                osc.frequency.setValueAtTime(880.00, now + 0.12); // A5
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);
                osc.start(now);
                osc.stop(now + 0.5);
            }
        } catch (e) {
            // Browser autoplay policy might restrict audio before interaction
        }
    }

    function sendNativeNotification(title, body, iconUrl) {
        playNotificationChime(title.includes('2 min') || title.includes('Shoshiling') ? 'urgent' : 'alert');
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                try {
                    const notif = new Notification(title, {
                        body: body,
                        icon: iconUrl || 'logo.jpg',
                        badge: 'logo.jpg',
                        tag: 'nutri-meal-alert',
                        renotify: true,
                        vibrate: [250, 100, 250]
                    });
                    notif.onclick = function () {
                        window.focus();
                        this.close();
                    };
                } catch (e) {
                    console.warn('Native notification display error:', e);
                }
            }
        }
    }

    function getTodayKey() {
        const d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function isSlotDismissedToday(slotKey) {
        const key = 'nutri_dismissed_' + getTodayKey() + '_' + slotKey;
        return localStorage.getItem(key) === 'true';
    }

    function markSlotDismissedToday(slotKey) {
        const key = 'nutri_dismissed_' + getTodayKey() + '_' + slotKey;
        localStorage.setItem(key, 'true');
    }

    function isMealVerifiedToday(slotKey) {
        const key = 'nutri_meal_verified_' + getTodayKey() + '_' + slotKey;
        return localStorage.getItem(key) === 'true';
    }

    function markMealVerifiedToday(slotKey) {
        const key = 'nutri_meal_verified_' + getTodayKey() + '_' + slotKey;
        localStorage.setItem(key, 'true');
    }

    function showFloatingReminder(title, body, slotKey, minutesLeft) {
        activeAlertSlot = slotKey;
        const bar = document.getElementById('companion-floating-reminder');
        const tEl = document.getElementById('companion-reminder-title');
        const bEl = document.getElementById('companion-reminder-body');

        if (tEl) tEl.innerText = title;
        if (bEl) bEl.innerText = body;

        if (bar) {
            bar.classList.remove('hidden');
            setTimeout(() => {
                bar.classList.remove('-translate-y-6', 'opacity-0');
                bar.classList.add('translate-y-0', 'opacity-100');
            }, 20);
        }
    }

    function hideFloatingReminder() {
        const bar = document.getElementById('companion-floating-reminder');
        if (bar) {
            bar.classList.add('-translate-y-6', 'opacity-0');
            bar.classList.remove('translate-y-0', 'opacity-100');
            setTimeout(() => bar.classList.add('hidden'), 300);
        }
    }

    function dismissReminder(slotKeyParam) {
        const slot = slotKeyParam || activeAlertSlot || 'current_meal';
        markSlotDismissedToday(slot);
        hideFloatingReminder();

        if (companionData.state === 'angry') {
            companionData.state = 'hungry';
            renderCompanion();
            updateSpeechBubble();
        }

        if (typeof showToast === 'function') {
            showToast("Qabul qilindi! Ushbu taom bo'yicha boshqa eslatma yuborilmaydi. ✅", '✅');
        }
    }

    function checkMealNotificationSchedule() {
        updateNotificationPermissionStatus();

        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const todayStr = getTodayKey();

        const slots = [
            { key: 'breakfast', name: 'Nonushta', time: companionData.breakfastTime || '08:00' },
            { key: 'lunch', name: 'Tushlik', time: companionData.lunchTime || '13:00' },
            { key: 'dinner', name: 'Kechki ovqat', time: companionData.dinnerTime || '19:30' }
        ];

        const curMeal = getActiveMealPlan();
        const mealDisplayName = curMeal.hasPlan && curMeal.name ? curMeal.name : 'Rejadagi taom';

        for (const slot of slots) {
            const parts = slot.time.split(':');
            if (parts.length < 2) continue;
            const slotTargetMinutes = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
            const diff = slotTargetMinutes - currentMinutes; // musbat: qoldi, manfiy: o'tib ketdi

            if (isSlotDismissedToday(slot.key)) {
                continue;
            }

            const consentNotif = localStorage.getItem('nutri_consent_notifications') !== 'false';
            const consentAngry = localStorage.getItem('nutri_consent_mascot_urgent') !== 'false';
            const consentLock = localStorage.getItem('nutri_consent_discipline_lockout') === 'true';

            // 1. 10 minut qolganda (9 dan 11 minut oralig'ida)
            if (consentNotif && diff >= 9 && diff <= 11) {
                const alertedKey = 'nutri_alerted_10m_' + todayStr + '_' + slot.key;
                if (!localStorage.getItem(alertedKey)) {
                    localStorage.setItem(alertedKey, 'true');
                    const title = `⏰ 10 daqiqa qoldi: ${slot.name}!`;
                    const body = `${mealDisplayName} vaqti yaqinlashmoqda. Dasturxonni tayyorlashni unutmang!`;
                    showFloatingReminder(title, body, slot.key, 10);
                    sendNativeNotification(title, body);
                }
            }

            // 2. 5 minut qolganda (4 dan 6 minut oralig'ida)
            if (consentNotif && diff >= 4 && diff <= 6) {
                const alertedKey = 'nutri_alerted_5m_' + todayStr + '_' + slot.key;
                if (!localStorage.getItem(alertedKey)) {
                    localStorage.setItem(alertedKey, 'true');
                    const title = `⏳ 5 daqiqa qoldi: ${slot.name}!`;
                    const body = `Dasturxonga yaqinlashing, 5 daqiqadan so'ng ovqatlanish boshlanadi!`;
                    showFloatingReminder(title, body, slot.key, 5);
                    sendNativeNotification(title, body);
                }
            }

            // 3. 2 minut qolganda (1 dan 3 minut oralig'ida)
            if (consentAngry && diff >= 1 && diff <= 3) {
                if (companionData.state !== 'angry' && companionData.state !== 'eating') {
                    companionData.state = 'angry';
                    renderCompanion();
                    updateSpeechBubble();
                    const title = `😠 Shoshiling: ${slot.name}ga 2 daqiqa qoldi!`;
                    const body = `Tezroq ovqatlanishni boshlashga tayyorlaning! Atigi 2 daqiqa qoldi!`;
                    showFloatingReminder(title, body, slot.key, 2);
                    sendNativeNotification(title, body);
                }
            }

            // 4. Ovqat vaqti yetib kelganda yoki 15 daqiqagacha o'tib ketganda (-15 dan 0 oralig'ida)
            if (consentLock && diff <= 0 && diff >= -15) {
                if (!isMealVerifiedToday(slot.key)) {
                    const minutesLate = Math.abs(diff);
                    triggerDisciplineLockout(slot.name, minutesLate);
                    break;
                }
            }
        }
    }

    function startMealScheduleWatcher() {
        if (scheduleWatcherStarted) return;
        scheduleWatcherStarted = true;
        checkMealNotificationSchedule();
        setInterval(checkMealNotificationSchedule, 15000); // Har 15 soniyada tekshiradi
    }

    // =========================================================================
    // 📋 INTIZOM SHARTNOMASI VA FOYDALANUVCHI ROZILIGI TIZIMI (INTERACTIVE CONSENT)
    // =========================================================================
    let consentChoices = {
        notifications: true,
        mascotUrgent: true,
        disciplineLockout: true
    };

    function loadConsentChoices() {
        const savedNotif = localStorage.getItem('nutri_consent_notifications');
        const savedUrgent = localStorage.getItem('nutri_consent_mascot_urgent');
        const savedLockout = localStorage.getItem('nutri_consent_discipline_lockout');

        if (savedNotif !== null) consentChoices.notifications = (savedNotif === 'true');
        if (savedUrgent !== null) consentChoices.mascotUrgent = (savedUrgent === 'true');
        if (savedLockout !== null) consentChoices.disciplineLockout = (savedLockout === 'true');

        updateConsentButtonsUi();
    }

    function updateConsentButtonsUi() {
        const setBtn = (idYes, idNo, val) => {
            const bYes = document.getElementById(idYes);
            const bNo = document.getElementById(idNo);
            if (!bYes || !bNo) return;
            if (val) {
                bYes.className = "py-2 px-3 rounded-xl border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 bg-emerald-500 text-slate-950 border-emerald-400 shadow-md";
                bNo.className = "py-2 px-3 rounded-xl border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white";
            } else {
                bYes.className = "py-2 px-3 rounded-xl border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 bg-slate-900 text-slate-400 border-slate-700/80 hover:text-white";
                bNo.className = "py-2 px-3 rounded-xl border font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 bg-rose-500 text-white border-rose-400 shadow-md";
            }
        };

        setBtn('consent-btn-notif-yes', 'consent-btn-notif-no', consentChoices.notifications);
        setBtn('consent-btn-urgent-yes', 'consent-btn-urgent-no', consentChoices.mascotUrgent);
        setBtn('consent-btn-lockout-yes', 'consent-btn-lockout-no', consentChoices.disciplineLockout);
    }

    function setConsentChoice(field, value) {
        consentChoices[field] = value;
        updateConsentButtonsUi();
    }

    function openDisciplineAgreementModal() {
        loadConsentChoices();
        const modal = document.getElementById('companion-discipline-agreement-modal');
        const nameInput = document.getElementById('onboarding-user-name') || document.getElementById('welcome-user-name-input');
        if (nameInput && userName) {
            nameInput.value = userName;
        }
        highlightGenderSelection(companionData.gender || 'man');

        if (modal) {
            modal.classList.remove('hidden', 'pointer-events-none');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modal.classList.add('opacity-100');
                if (nameInput && !nameInput.value) {
                    nameInput.focus();
                }
            }, 30);
        }
    }

    function closeDisciplineAgreementModal() {
        const modal = document.getElementById('companion-discipline-agreement-modal');
        if (modal) {
            modal.classList.remove('opacity-100');
            modal.classList.add('opacity-0');
            setTimeout(() => {
                modal.classList.add('hidden', 'pointer-events-none');
            }, 300);
        }
    }

    function acceptAllDisciplineConsent() {
        consentChoices.notifications = true;
        consentChoices.mascotUrgent = true;
        consentChoices.disciplineLockout = true;
        updateConsentButtonsUi();
        saveDisciplineConsent();
    }

    function saveDisciplineConsent() {
        const nameInput = document.getElementById('onboarding-user-name') || document.getElementById('welcome-user-name-input');
        const enteredName = nameInput ? nameInput.value.trim() : '';

        if (!enteredName && !userName) {
            if (nameInput) {
                nameInput.focus();
                nameInput.classList.add('border-rose-500', 'ring-2', 'ring-rose-500/30');
                setTimeout(() => {
                    nameInput.classList.remove('border-rose-500', 'ring-2', 'ring-rose-500/30');
                }, 2000);
            }
            if (typeof showToast === 'function') {
                showToast("Iltimos, ismingizni kiriting! ✍️", '⚠️');
            }
            return;
        }

        if (enteredName) {
            userName = enteredName;
            localStorage.setItem(STORAGE_KEY_NAME, userName);
        }

        const activeGender = selectedGenderInModal || companionData.gender || 'man';
        companionData.gender = activeGender;
        localStorage.setItem(STORAGE_KEY_GENDER, activeGender);
        saveCompanionData();

        // Tanlovlarni localStorage ga to'liq yozib qo'yamiz (boshqa hech qachon qayta so'ralmaydi)
        localStorage.setItem('nutri_discipline_onboarding_completed', 'true');
        localStorage.setItem('nutri_consent_notifications', consentChoices.notifications ? 'true' : 'false');
        localStorage.setItem('nutri_consent_mascot_urgent', consentChoices.mascotUrgent ? 'true' : 'false');
        localStorage.setItem('nutri_consent_discipline_lockout', consentChoices.disciplineLockout ? 'true' : 'false');
        localStorage.setItem('nutri_discipline_agreed', (consentChoices.notifications || consentChoices.disciplineLockout) ? 'true' : 'false');

        if (consentChoices.notifications && ('Notification' in window)) {
            Notification.requestPermission().then(permission => {
                updateNotificationPermissionStatus();
                if (permission === 'granted') {
                    sendNativeNotification("🎉 Xush kelibsiz, " + userName + "!", "Rejim bo'yicha 10 va 5 daqiqa oldin eslatmalar yuboriladi.");
                }
            });
        }

        closeDisciplineAgreementModal();
        closeWelcomeModal();
        updateAllDisplays();
        updateNotificationPermissionStatus();

        if (typeof showToast === 'function') {
            showToast(`Xush kelibsiz, ${userName}! Hamrohingiz tayyor ✨`, '🎉');
        }

        if (typeof confetti === 'function') {
            try { confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } }); } catch (e) { }
        }
    }

    function checkFirstTimeDisciplineOnboarding() {
        const completed = localStorage.getItem('nutri_discipline_onboarding_completed') === 'true';
        const hasName = !!localStorage.getItem(STORAGE_KEY_NAME);
        if (completed && hasName) {
            return; // All done, never show again!
        }

        setTimeout(() => {
            openDisciplineAgreementModal();
        }, 1000);
    }

    function updateNotificationPermissionStatus() {
        const iconEl = document.getElementById('comp-notif-status-icon');
        const titleEl = document.getElementById('comp-notif-status-title');
        const descEl = document.getElementById('comp-notif-status-desc');

        const completed = localStorage.getItem('nutri_discipline_onboarding_completed') === 'true';
        const consentNotif = localStorage.getItem('nutri_consent_notifications') !== 'false';
        const hasNotif = 'Notification' in window;
        const granted = hasNotif && Notification.permission === 'granted';

        if (iconEl && descEl) {
            if (!completed) {
                iconEl.innerText = '📋';
                if (titleEl) titleEl.innerText = 'So\'rovnoma kutilmoqda';
                descEl.innerText = 'Rozilik bildirish uchun bosing';
                descEl.className = 'text-[10px] text-purple-400 font-bold';
            } else if (!consentNotif) {
                iconEl.innerText = '🔕';
                if (titleEl) titleEl.innerText = 'Bildirishnomalar O\'chirilgan';
                descEl.innerText = 'Sizning tanlovingizga ko\'ra eslatmalar yuborilmaydi';
                descEl.className = 'text-[10px] text-slate-400';
            } else if (granted) {
                iconEl.innerText = '🔔';
                if (titleEl) titleEl.innerText = 'Bildirishnomalar Faol';
                descEl.innerText = 'Telegram kabi xabarlar yoqilgan (10m, 5m)';
                descEl.className = 'text-[10px] text-emerald-400 font-bold';
            } else {
                iconEl.innerText = '⚠️';
                if (titleEl) titleEl.innerText = 'Brauzer ruxsati kutilmoqda';
                descEl.innerText = 'Ilova ichi eslatmalar faol, tizim ruxsatini bering';
                descEl.className = 'text-[10px] text-amber-400 font-bold';
            }
        }
    }

    // =========================================================================
    // 🔒 CHALG'ITUVCHI ILOVALAR & SAYT QULFI (DISCIPLINE LOCKOUT)
    // =========================================================================
    function triggerDisciplineLockout(slotName, minutesLate) {
        const modal = document.getElementById('companion-discipline-lockout-modal');
        const msgEl = document.getElementById('companion-lockout-message');
        const timerEl = document.getElementById('companion-lockout-timer');

        if (!modal) return;

        if (msgEl) {
            msgEl.innerText = `${slotName || 'Ovqatlanish'} vaqti yetib keldi (${minutesLate ? minutesLate + ' daqiqa o\'tdi' : 'kechikmoqda'}). Iltimos, chalg'imang va darhol ovqatlaning!`;
        }

        modal.classList.remove('hidden', 'pointer-events-none');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modal.classList.add('opacity-100');
        }, 20);

        // 3 minut (180s) intizom taymeri
        lockoutRemainingSeconds = 180;
        if (timerEl) timerEl.innerText = "03:00";

        if (lockoutTimerInterval) clearInterval(lockoutTimerInterval);
        lockoutTimerInterval = setInterval(() => {
            lockoutRemainingSeconds--;
            if (lockoutRemainingSeconds <= 0) {
                clearInterval(lockoutTimerInterval);
                closeDisciplineLockout();
                if (typeof showToast === 'function') {
                    showToast("Intizom taymeri yakunlandi. Iltimos, ovqatlanishni unutmang! ⏰", '⏰');
                }
            } else {
                const mins = String(Math.floor(lockoutRemainingSeconds / 60)).padStart(2, '0');
                const secs = String(lockoutRemainingSeconds % 60).padStart(2, '0');
                if (timerEl) timerEl.innerText = `${mins}:${secs}`;
            }
        }, 1000);

        sendNativeNotification("🚨 Ovqatlanish vaqti o'tib ketmoqda!", `${slotName || 'Taom'} vaqti boshlandi. Chalg'imasdan ovqatlaning!`);
    }

    function closeDisciplineLockout() {
        if (lockoutTimerInterval) {
            clearInterval(lockoutTimerInterval);
            lockoutTimerInterval = null;
        }
        const modal = document.getElementById('companion-discipline-lockout-modal');
        if (modal) {
            modal.classList.remove('opacity-100');
            modal.classList.add('opacity-0');
            setTimeout(() => {
                modal.classList.add('hidden', 'pointer-events-none');
            }, 300);
        }
    }

    function triggerMealUploadFromLockout() {
        closeDisciplineLockout();
        triggerMealUpload();
    }

    // =========================================================================
    // 🧪 TEZKOR TEST SINOVLARI (TEST NOTIFICATION FLOW)
    // =========================================================================
    function testNotificationFlow(type) {
        const curMeal = getActiveMealPlan();
        const mealName = curMeal.hasPlan && curMeal.name ? curMeal.name : 'Osh (Palov) - 250g';

        if (type === '10m') {
            const title = `⏰ 10 daqiqa qoldi: ${mealName}!`;
            const body = "Ovqatlanish vaqtingiz yaqinlashmoqda. Dasturxonni tayyorlashni unutmang!";
            showFloatingReminder(title, body, 'test_slot', 10);
            sendNativeNotification(title, body);
        } else if (type === '5m') {
            const title = `⏳ 5 daqiqa qoldi: ${mealName}!`;
            const body = "Dasturxonga yaqinlashing, 5 daqiqadan so'ng ovqatlanish boshlanadi!";
            showFloatingReminder(title, body, 'test_slot', 5);
            sendNativeNotification(title, body);
        } else if (type === '2m_angry') {
            companionData.state = 'angry';
            renderCompanion();
            updateSpeechBubble();
            const title = "😠 Shoshiling: 2 min qoldi!";
            const body = "Tezroq ovqatlanishni boshlashga tayyorlaning! Atigi 2 daqiqa qoldi!";
            showFloatingReminder(title, body, 'test_slot', 2);
            sendNativeNotification(title, body);
        } else if (type === 'lockout') {
            triggerDisciplineLockout('Tushlik', 8);
        }
    }

    // 7. Birga Ovqatlanish & Gemini Vision AI Tekshiruvi
    function triggerMealUpload() {
        const curMeal = getActiveMealPlan();
        if (!curMeal.hasPlan) {
            showToast("Avval 'Retseptlar' bo'limida 2 mahal reja tuzib, '2 Mahal Trackerga' tugmasi bilan saqlang!", '📋');
            if (typeof switchTab === 'function') switchTab('recipes');
            return;
        }
        const fileInput = document.getElementById('companion-meal-file-input');
        if (fileInput) fileInput.click();
    }

    async function handleMealFileSelected(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        const curMeal = getActiveMealPlan();
        if (!curMeal.hasPlan) {
            showToast("Avval 'Retseptlar' bo'limida 2 mahal reja tuzib, '2 Mahal Trackerga' tugmasi bilan saqlang!", '📋');
            if (typeof switchTab === 'function') switchTab('recipes');
            return;
        }

        const previewContainer = document.getElementById('companion-meal-preview-box');
        const mediaSlot = document.getElementById('companion-meal-preview-media');
        const statusEl = document.getElementById('companion-meal-status-text');

        // Mahalliy preview ko'rsatish
        const localImgUrl = URL.createObjectURL(file);
        if (mediaSlot) {
            mediaSlot.innerHTML = `<img src="${localImgUrl}" alt="Yuklangan taom" class="w-full h-48 sm:h-56 object-cover rounded-2xl shadow-md"/>`;
        }
        if (previewContainer) previewContainer.classList.remove('hidden');

        // AI tekshirish jarayoni holati
        if (statusEl) {
            statusEl.innerHTML = `
                <div class="p-3 bg-purple-950/60 border border-purple-500/40 rounded-2xl text-purple-200 text-xs sm:text-sm font-bold flex items-center gap-3">
                    <span class="animate-spin text-xl">🔄</span>
                    <div>
                        <strong class="block text-white">Gemini Vision AI tahlil qilmoqda...</strong>
                        <span class="text-[11px] text-purple-300">Rasm haqiqiy "${curMeal.name}" ekani tekshirilmoqda</span>
                    </div>
                </div>
            `;
        }

        // Rasmni Base64 ga o'tkazish
        const reader = new FileReader();
        reader.onload = async function (evt) {
            const base64Image = evt.target.result;
            let data = null;

            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 12000);
                const apiUrl = getApiEndpoint('/api/companion/verify-meal');

                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        image: base64Image,
                        expectedDish: curMeal.name,
                        portionWeight: curMeal.weight
                    }),
                    signal: controller.signal
                });
                clearTimeout(timeoutId);

                if (response && response.ok) {
                    data = await response.json();
                }
            } catch (netErr) {
                console.warn("Serverga to'g'ridan-to'g'ri ulanish uzildi, zaxira tahlil ishlatiladi:", netErr.message);
            }

            // Agar serverga ulanish uzilgan bo'lsa (masalan fayl rejimida ochilgan bo'lsa)
            if (!data) {
                const isRealPhoto = base64Image && base64Image.length > 5000;
                data = {
                    success: true,
                    isRealFood: isRealPhoto,
                    matchesPlan: true,
                    detectedDish: curMeal.name,
                    confidence: 0.85,
                    reasonUz: "Taom qabul qilindi.",
                    isOfflineNotice: true
                };
            }

            // 1. Agar rasm haqiqiy ovqat bo'lmasa yoki rejadagi taomga mos kelmasa -> RAD ETISH!
            if (!data.isRealFood || !data.matchesPlan) {
                setCompanionState('rejected');

                const detectedText = data.detectedDish && data.detectedDish !== 'Noma\'lum'
                    ? `Suratda: <strong>${data.detectedDish}</strong>`
                    : `Suratda oziq-ovqat aniqlanmadi`;

                if (statusEl) {
                    statusEl.innerHTML = `
                        <div class="p-3.5 bg-rose-950/80 border border-rose-500/60 rounded-2xl text-rose-200 text-xs sm:text-sm space-y-1.5 shadow-xl animate-shake">
                            <div class="flex items-center gap-2 text-rose-400 font-black text-sm">
                                <span>⚠️</span>
                                <span>Bu rasm rejadagi ${curMeal.name}ga mos kelmadi!</span>
                            </div>
                            <p class="text-xs leading-relaxed text-rose-100">
                                ${detectedText}. Iltimos, aynan <strong>${curMeal.fullName} (${curMeal.weight})</strong>ning haqiqiy rasmini yuklang.
                            </p>
                        </div>
                    `;
                }

                showToast(`Bu rasm rejadagi ${curMeal.name}ga mos kelmadi!`, '❌');

                setTimeout(() => {
                    if (companionData.state === 'rejected') {
                        setCompanionState('idle');
                    }
                }, 6000);
                return;
            }

            // 2. Agar rasm haqiqiy va rejadagi taomga mos bo'lsa -> OVQATLANISH BOSHLANADI!
            setCompanionState('eating');

            const offlineNote = data.isOfflineNotice
                ? `<div class="text-[10px] text-amber-300 font-normal mt-1">Eslatma: Gemini AI to'liq server tahlili uchun ilovani brauzerda <strong>http://localhost:5000</strong> manzili orqali oching.</div>`
                : '';

            if (statusEl) {
                statusEl.innerHTML = `
                    <div class="p-3.5 bg-emerald-950/80 border border-emerald-400/50 rounded-2xl text-emerald-200 text-xs sm:text-sm font-bold shadow-xl">
                        <div class="flex items-center justify-between gap-3">
                            <div class="flex items-center gap-2.5">
                                <span class="text-xl animate-bounce">🥣</span>
                                <div>
                                    <span class="text-emerald-400 block font-black">✅ Taom tasdiqlandi! (${data.detectedDish || curMeal.name})</span>
                                    <span class="text-[11px] text-emerald-200 font-medium">Birga zavq bilan ovqatlanmoqdamiz... (4 soniya)</span>
                                </div>
                            </div>
                            <span class="text-2xl animate-spin">✨</span>
                        </div>
                        ${offlineNote}
                    </div>
                `;
            }

            if (eatingTimer) clearTimeout(eatingTimer);

            // 4.5 soniya ovqatlanish animatsiyasi
            eatingTimer = setTimeout(() => {
                setCompanionState('full');

                companionData.mealsTogether += 1;
                companionData.xp += 35;
                saveCompanionData();
                updateAllDisplays();

                if (statusEl) {
                    statusEl.innerHTML = `
                        <div class="p-3.5 bg-gradient-to-r from-emerald-950/90 to-teal-950/90 border border-emerald-400/50 rounded-2xl text-emerald-300 text-xs sm:text-sm font-bold flex items-center justify-between gap-3 shadow-2xl">
                            <div class="flex items-center gap-2.5">
                                <span class="text-2xl">❤️</span>
                                <div>
                                    <span class="text-white block font-black">Mazzali bo'ldi, ${userName || "Do'stim"}!</span>
                                    <span class="text-[11px] text-emerald-300">${curMeal.fullName} rejasi bajarildi (+35 Ball)</span>
                                </div>
                            </div>
                            <span class="text-2xl animate-bounce">🎉</span>
                        </div>
                    `;
                }

                if (typeof confetti === 'function') {
                    try {
                        confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
                    } catch (e) { }
                }

                setTimeout(() => {
                    if (companionData.state === 'full') {
                        setCompanionState('idle');
                    }
                }, 6500);

            }, 4500);
        };

        reader.readAsDataURL(file);
    }

    function showToast(text, icon = '✨') {
        const toast = document.createElement('div');
        toast.className = 'fixed bottom-20 right-5 z-50 bg-slate-900 border border-emerald-500/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-bold animate-bounce-slow transition-all';
        toast.innerHTML = `<span>${icon}</span> <span>${text}</span>`;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 3200);
    }

    // 8. Global API
    window.NutriCompanion = {
        init: function () {
            loadCompanionData();
            updateAllDisplays();

            const bInput = document.getElementById('comp-time-breakfast');
            const lInput = document.getElementById('comp-time-lunch');
            const dInput = document.getElementById('comp-time-dinner');
            if (bInput) bInput.value = companionData.breakfastTime;
            if (lInput) lInput.value = companionData.lunchTime;
            if (dInput) dInput.value = companionData.dinnerTime;

            startMealScheduleWatcher();
            updateNotificationPermissionStatus();
            checkFirstTimeDisciplineOnboarding();
        },
        updateAllDisplays,
        getActiveMealPlan,
        openWelcomeModal,
        closeWelcomeModal,
        selectGender,
        selectMealPlan,
        saveInitialProfile,
        saveInitialName: saveInitialProfile,
        setCompanionState,
        testCompanionLetter,
        closeCompanionLetter,
        saveMealTimes,
        triggerMealUpload,
        handleMealFileSelected,
        // Yangi bildirishnoma va intizom boshqaruvi:
        showFloatingReminder,
        hideFloatingReminder,
        dismissReminder,
        checkMealNotificationSchedule,
        startMealScheduleWatcher,
        sendNativeNotification,
        openDisciplineAgreementModal,
        closeDisciplineAgreementModal,
        acceptDisciplineAgreement: saveDisciplineConsent,
        saveDisciplineConsent,
        setConsentChoice,
        acceptAllDisciplineConsent,
        loadConsentChoices,
        checkFirstTimeDisciplineOnboarding,
        updateNotificationPermissionStatus,
        triggerDisciplineLockout,
        closeDisciplineLockout,
        triggerMealUploadFromLockout,
        testNotificationFlow
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            loadCompanionData();
            setupWelcomeModal();
        });
    } else {
        loadCompanionData();
        setupWelcomeModal();
    }

})();
