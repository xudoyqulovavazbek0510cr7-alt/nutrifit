/**
 * ============================================================================
 * NutriFit - NutriStore: Coinlar va Xavfsiz To'lov Tizimi
 * ============================================================================
 * Iqtisodiyot:
 * 1. Oylik bepul limit: 100 Coin (10 ta reja, har biri 10 Coin).
 * 2. Coin paketlari:
 *    - 10 Coin = 5 000 so'm
 *    - 100 Coin = 90 000 so'm
 *    - 200 Coin = 160 000 so'm
 * 3. Xavfsiz karta to'lovi (Uzcard, Humo, Click, Payme, Uzum) + SMS OTP tasdiqlash.
 */

(function () {
    'use strict';

    const STORAGE_COINS = 'nutrifit_wallet_coins';
    const STORAGE_MONTHLY_RESET = 'nutrifit_wallet_last_reset';
    const STORAGE_HISTORY = 'nutrifit_wallet_history';

    const PLAN_COST_COINS = 10;

    let currentPendingPurchase = null;
    let otpTimerInterval = null;
    let otpRemainingSeconds = 60;

    // 1. Balansni yuklash va oylik bepul 100 Coinni tekshirish
    function getCoins() {
        const val = localStorage.getItem(STORAGE_COINS);
        return val !== null ? parseInt(val, 10) : 100; // Boshlang'ich bepul 100 coin
    }

    function setCoins(val) {
        localStorage.setItem(STORAGE_COINS, Math.max(0, parseInt(val, 10)));
        updateWalletDisplays();
    }

    function addCoins(amount) {
        const cur = getCoins();
        const next = Math.max(0, cur + parseInt(amount, 10));
        setCoins(next);
        return next;
    }

    function checkMonthlyAllowance() {
        const now = new Date();
        const currentMonthKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
        const lastReset = localStorage.getItem(STORAGE_MONTHLY_RESET);

        if (lastReset !== currentMonthKey) {
            localStorage.setItem(STORAGE_MONTHLY_RESET, currentMonthKey);
            const currentCoins = getCoins();
            // Yangi oy boshlanganda foydalanuvchiga 100 Coin taqdim etiladi
            if (currentCoins < 100) {
                setCoins(100);
            }
            addTransactionHistory({
                type: 'allowance',
                title: 'Oylik bepul limit (100 Coin)',
                amountCoins: 100,
                date: new Date().toLocaleString('uz-UZ')
            });
        }
    }

    function addTransactionHistory(record) {
        try {
            const raw = localStorage.getItem(STORAGE_HISTORY);
            const list = raw ? JSON.parse(raw) : [];
            list.unshift({
                id: 'TRX-' + Math.floor(100000 + Math.random() * 900000),
                date: new Date().toLocaleString('uz-UZ'),
                ...record
            });
            localStorage.setItem(STORAGE_HISTORY, JSON.stringify(list.slice(0, 30)));
        } catch (e) { }
    }

    function getTransactionHistory() {
        try {
            const raw = localStorage.getItem(STORAGE_HISTORY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    // 2. Displeylarni yangilash (Navbar va Do'kon ichi)
    function updateWalletDisplays() {
        const coins = getCoins();

        // Navbar'dagi vidjet
        const navCoins = document.getElementById('header-coins-val');
        if (navCoins) navCoins.innerText = coins.toLocaleString();

        // Do'kon modalidagi vidjet
        const storeCoins = document.getElementById('store-modal-coins');
        if (storeCoins) storeCoins.innerText = coins.toLocaleString();
    }

    // 3. Reja tuzish imkoniyatini tekshirish va sarflash
    function canAffordPlan(cost = PLAN_COST_COINS) {
        return getCoins() >= cost;
    }

    function deductCoins(cost = PLAN_COST_COINS, reason = "Shaxsiy ovqatlanish rejasi tuzish") {
        const current = getCoins();
        if (current < cost) {
            return false;
        }
        setCoins(current - cost);
        addTransactionHistory({
            type: 'spend',
            title: reason,
            amountCoins: -cost,
            date: new Date().toLocaleString('uz-UZ')
        });
        showWalletToast(`10 Coin sarflandi. Qoldiq: ${getCoins()} Coin 🪙`, '🪙');
        return true;
    }

    function showInsufficientCoinsModal(required = PLAN_COST_COINS) {
        const curCoins = getCoins();

        const modal = document.getElementById('insufficient-coins-modal');
        const msgEl = document.getElementById('insufficient-coins-msg');
        if (msgEl) {
            msgEl.innerHTML = `Yangi reja tuzish uchun <strong>${required} Coin</strong> kerak.<br>Sizning balansingizda <strong>${curCoins} Coin</strong> mavjud.`;
        }

        if (modal) {
            modal.classList.remove('hidden', 'pointer-events-none');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modal.classList.add('opacity-100');
            }, 20);
        }
    }

    function closeInsufficientCoinsModal() {
        const modal = document.getElementById('insufficient-coins-modal');
        if (modal) {
            modal.classList.remove('opacity-100');
            modal.classList.add('opacity-0');
            setTimeout(() => {
                modal.classList.add('hidden', 'pointer-events-none');
            }, 300);
        }
    }

    // 4. Do'kon Modali (NutriStore)
    function openStore(tab = 'coins') {
        closeInsufficientCoinsModal();
        const modal = document.getElementById('nutristore-modal');
        updateWalletDisplays();
        switchStoreTab(tab);

        if (modal) {
            modal.classList.remove('hidden', 'pointer-events-none');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modal.classList.add('opacity-100');
            }, 20);
        }
    }

    function closeStore() {
        const modal = document.getElementById('nutristore-modal');
        if (modal) {
            modal.classList.remove('opacity-100');
            modal.classList.add('opacity-0');
            setTimeout(() => {
                modal.classList.add('hidden', 'pointer-events-none');
            }, 300);
        }
    }

    function switchStoreTab(tabName) {
        const targetTab = (tabName === 'history') ? 'history' : 'coins';
        const tabs = ['coins', 'history'];
        tabs.forEach(t => {
            const btn = document.getElementById(`store-tab-btn-${t}`);
            const pane = document.getElementById(`store-tab-pane-${t}`);
            if (btn && pane) {
                if (t === targetTab) {
                    btn.className = 'px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs shadow-md shadow-emerald-500/20 transition cursor-pointer flex items-center gap-2 shrink-0';
                    pane.classList.remove('hidden');
                } else {
                    btn.className = 'px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs transition cursor-pointer flex items-center gap-2 border border-slate-800 shrink-0';
                    pane.classList.add('hidden');
                }
            }
        });

        if (targetTab === 'history') {
            renderHistoryPane();
        }
    }

    // 5. Xavfsiz Xarid va To'lov Oynasi (Checkout)
    function startPurchase(type, itemTitle, amount, priceSum) {
        currentPendingPurchase = {
            type: 'coins',
            title: itemTitle,
            amount: amount,
            priceSum: priceSum,
            paymentMethod: 'card'
        };

        const modal = document.getElementById('checkout-payment-modal');
        const titleEl = document.getElementById('checkout-item-title');
        const priceEl = document.getElementById('checkout-item-price');
        const totalPayEl = document.getElementById('checkout-total-pay-btn-text');

        if (titleEl) titleEl.innerText = itemTitle;
        if (priceEl) priceEl.innerText = priceSum.toLocaleString() + " so'm";
        if (totalPayEl) totalPayEl.innerText = `${priceSum.toLocaleString()} so'm to'lash`;

        // Reset to Step 1: Karta va to'lov usuli
        showCheckoutStep(1);

        if (modal) {
            modal.classList.remove('hidden', 'pointer-events-none');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modal.classList.add('opacity-100');
            }, 20);
        }
    }

    function closeCheckout() {
        if (otpTimerInterval) {
            clearInterval(otpTimerInterval);
            otpTimerInterval = null;
        }
        const modal = document.getElementById('checkout-payment-modal');
        if (modal) {
            modal.classList.remove('opacity-100');
            modal.classList.add('opacity-0');
            setTimeout(() => {
                modal.classList.add('hidden', 'pointer-events-none');
            }, 300);
        }
        currentPendingPurchase = null;
    }

    function showCheckoutStep(step) {
        const step1 = document.getElementById('checkout-step-1');
        const step2 = document.getElementById('checkout-step-2');
        const step3 = document.getElementById('checkout-step-3');

        if (step1) step1.classList.toggle('hidden', step !== 1);
        if (step2) step2.classList.toggle('hidden', step !== 2);
        if (step3) step3.classList.toggle('hidden', step !== 3);
    }

    function selectPaymentMethod(method) {
        if (!currentPendingPurchase) return;
        currentPendingPurchase.paymentMethod = method;

        const methods = ['card', 'click', 'payme', 'uzum'];
        methods.forEach(m => {
            const btn = document.getElementById(`pay-method-btn-${m}`);
            if (btn) {
                if (m === method) {
                    btn.className = 'p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1 bg-emerald-500/15 border-emerald-400 shadow-md shadow-emerald-500/20';
                } else {
                    btn.className = 'p-3 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center gap-1 bg-slate-900 border-slate-700/80 hover:border-slate-500 text-slate-300';
                }
            }
        });
    }

    // Karta raqamini chiroyli 4 xonali formatda kiritish (8600 0000 0000 0000)
    function handleCardNumberInput(input) {
        let val = input.value.replace(/\D/g, '').substring(0, 16);
        let formatted = val.match(/.{1,4}/g)?.join(' ') || val;
        input.value = formatted;
    }

    function handleCardExpiryInput(input) {
        let val = input.value.replace(/\D/g, '').substring(0, 4);
        if (val.length >= 2) {
            input.value = val.substring(0, 2) + '/' + val.substring(2);
        } else {
            input.value = val;
        }
    }

    function handlePhoneInput(input) {
        let val = input.value.replace(/[^\d+]/g, '');
        if (!val.startsWith('+998')) {
            val = '+998';
        }
        input.value = val.substring(0, 13);
    }

    // 1-bosqich: To'lash tugmasi bosilganda SMS kod jo'natish simulyatsiyasi
    function submitCheckoutPayment() {
        const cardInput = document.getElementById('checkout-card-number');
        const expInput = document.getElementById('checkout-card-expiry');
        const phoneInput = document.getElementById('checkout-card-phone');

        const cardVal = cardInput ? cardInput.value.replace(/\s/g, '') : '';
        const expVal = expInput ? expInput.value.trim() : '';

        if (cardVal.length < 16) {
            showWalletToast("Iltimos, 16 xonali karta raqamini to'liq kiriting!", "⚠️");
            if (cardInput) cardInput.focus();
            return;
        }

        if (expVal.length < 5) {
            showWalletToast("Karta amal qilish muddatini to'g'ri kiriting (MM/YY)!", "⚠️");
            if (expInput) expInput.focus();
            return;
        }

        // 2-bosqich: SMS OTP kodi kiritish bosqichiga o'tamiz
        showCheckoutStep(2);

        // Taymerni boshlash (60 soniya)
        otpRemainingSeconds = 60;
        const timerEl = document.getElementById('checkout-otp-timer');
        if (timerEl) timerEl.innerText = "01:00";

        const otpInput = document.getElementById('checkout-otp-code');
        if (otpInput) {
            otpInput.value = '';
            otpInput.focus();
        }

        if (otpTimerInterval) clearInterval(otpTimerInterval);
        otpTimerInterval = setInterval(() => {
            otpRemainingSeconds--;
            if (otpRemainingSeconds <= 0) {
                clearInterval(otpTimerInterval);
                if (timerEl) timerEl.innerText = "00:00 (Kodni qayta so'rang)";
            } else {
                const s = String(otpRemainingSeconds % 60).padStart(2, '0');
                if (timerEl) timerEl.innerText = `00:${s}`;
            }
        }, 1000);

        showWalletToast("Karta ulangan telefon raqamga SMS tasdiqlash kodi yuborildi 📲", "🔒");
    }

    // 2-bosqich: SMS kodni tasdiqlash va hisobni to'ldirish
    function verifyOtpAndCompletePayment() {
        const otpInput = document.getElementById('checkout-otp-code');
        const otpVal = otpInput ? otpInput.value.trim() : '';

        if (!otpVal || otpVal.length < 4) {
            showWalletToast("Iltimos, SMS-kodni to'liq kiriting!", "⚠️");
            if (otpInput) otpInput.focus();
            return;
        }

        if (otpTimerInterval) {
            clearInterval(otpTimerInterval);
            otpTimerInterval = null;
        }

        if (!currentPendingPurchase) return;

        // Hisobga qo'shish (Faqat Coin)
        setCoins(getCoins() + currentPendingPurchase.amount);

        // Tranzaksiya tarixiga yozish
        addTransactionHistory({
            type: 'purchase',
            title: currentPendingPurchase.title,
            amountCoins: currentPendingPurchase.amount,
            priceSum: currentPendingPurchase.priceSum,
            paymentMethod: currentPendingPurchase.paymentMethod,
            date: new Date().toLocaleString('uz-UZ')
        });

        // 3-bosqich: Muvaffaqiyat kvitansiyasi
        const successItemTitle = document.getElementById('receipt-item-title');
        const successPrice = document.getElementById('receipt-price-sum');
        const successTrxId = document.getElementById('receipt-trx-id');
        const successTime = document.getElementById('receipt-date-time');

        if (successItemTitle) successItemTitle.innerText = currentPendingPurchase.title;
        if (successPrice) successPrice.innerText = currentPendingPurchase.priceSum.toLocaleString() + " so'm";
        if (successTrxId) successTrxId.innerText = 'TRX-' + Math.floor(100000 + Math.random() * 900000);
        if (successTime) successTime.innerText = new Date().toLocaleString('uz-UZ');

        showCheckoutStep(3);
        updateWalletDisplays();

        if (typeof confetti === 'function') {
            try { confetti({ particleCount: 90, spread: 90, origin: { y: 0.6 } }); } catch (e) { }
        }
    }

    // Tranzaksiyalar tarixini chizish
    function renderHistoryPane() {
        const container = document.getElementById('store-history-container');
        if (!container) return;

        const history = getTransactionHistory();
        if (history.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8 text-slate-400 space-y-2">
                    <span class="text-3xl block">📜</span>
                    <p class="text-xs">Hozircha xaridlar tarixi mavjud emas.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = history.map(item => {
            let icon = '🪙';
            let badgeColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
            let amountText = '';

            if (item.type === 'spend') {
                icon = '📉';
                badgeColor = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
                amountText = `${item.amountCoins} Coin`;
            } else if (item.type === 'convert') {
                icon = '🔄';
                badgeColor = 'text-purple-400 bg-purple-500/10 border-purple-500/20';
                amountText = `+${item.amountCoins} Coin`;
            } else if (item.type === 'purchase') {
                icon = '🪙';
                badgeColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
                amountText = `+${item.amountCoins || 0} Coin`;
            } else {
                icon = '🎁';
                badgeColor = 'text-teal-400 bg-teal-500/10 border-teal-500/20';
                amountText = `+${item.amountCoins} Coin`;
            }

            return `
                <div class="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between gap-3 text-xs">
                    <div class="flex items-center gap-2.5 min-w-0">
                        <span class="text-xl shrink-0">${icon}</span>
                        <div class="min-w-0">
                            <strong class="text-white block font-bold truncate">${item.title}</strong>
                            <span class="text-[10px] text-slate-400 block">${item.date} • ${item.id}</span>
                        </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-xl border font-black text-xs shrink-0 ${badgeColor}">
                        ${amountText}
                    </span>
                </div>
            `;
        }).join('');
    }

    function showWalletToast(msg, icon = '🪙') {
        if (typeof showToast === 'function') {
            showToast(msg, icon);
        } else {
            alert(msg);
        }
    }

    // 7. Init
    function init() {
        checkMonthlyAllowance();
        updateWalletDisplays();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Global eksport
    window.NutriStore = {
        init,
        getCoins,
        addCoins,
        canAffordPlan,
        deductCoins,
        openStore,
        closeStore,
        switchStoreTab,
        startPurchase,
        closeCheckout,
        selectPaymentMethod,
        handleCardNumberInput,
        handleCardExpiryInput,
        handlePhoneInput,
        submitCheckoutPayment,
        verifyOtpAndCompletePayment,
        showInsufficientCoinsModal,
        closeInsufficientCoinsModal
    };

})();
