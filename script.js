document.addEventListener('DOMContentLoaded', () => {
    // --- Configuration ---
    const MAX_FREE_USAGE = 2; // 무료 체험 횟수
    const USAGE_KEY = 'calc_premium_usage_v1';
    
    // --- DOM Elements ---
    const calcForm = document.getElementById('calcForm');
    const input1 = document.getElementById('input1'); // 투자금
    const input2 = document.getElementById('input2'); // 수익률
    const input3 = document.getElementById('input3'); // 기간
    
    const resultArea = document.getElementById('resultArea');
    const finalResultFn = document.getElementById('finalResult');
    const remainCountSpan = document.getElementById('remainCount');
    const paywallOverlay = document.getElementById('paywallOverlay');
    const resetBtn = document.getElementById('resetBtn');

    // --- Initialize ---
    let currentUsage = parseInt(localStorage.getItem(USAGE_KEY) || '0', 10);
    
    // UI 초기 상태 업데이트
    updateUsageDisplay();
    checkPaywallStatus();

    // --- Event Listeners ---
    calcForm.addEventListener('submit', handleCalculation);
    
    resetBtn.addEventListener('click', () => {
        // 이미 한도 초과했는지 확인
        if (isLimitReached()) {
            showPaywall();
            return;
        }
        
        // 폼 초기화 및 결과 숨김
        calcForm.reset();
        resultArea.classList.add('hidden');
        input1.focus();
    });

    // --- Core Logic ---
    function handleCalculation(e) {
        e.preventDefault();

        // 1. Check Usage Limit
        if (isLimitReached()) {
            showPaywall();
            return; 0
        }

        // 2. Validate Inputs (HTML5 validation handles basic stuff)
        const principal = parseFloat(input1.value); // 만원 단위
        const rate = parseFloat(input2.value);
        const months = parseFloat(input3.value);

        if (isNaN(principal) || isNaN(rate) || isNaN(months)) {
            alert("모든 값을 올바르게 입력해주세요.");
            return;
        }

        // 3. Increment Usage & Save
        currentUsage++;
        localStorage.setItem(USAGE_KEY, currentUsage.toString());
        updateUsageDisplay();

        // 4. Calculate (복리 계산 공식 예시)
        // 공식: 원금 * (1 + 월수익률/100)^개월수
        // 월 수익률 단순 대입 (연수익률 아님 가정)
        const result = principal * Math.pow((1 + rate / 100), months);
        const finalValue = Math.floor(result); // 정수 처리

        // 5. Show Result with Animation
        resultArea.classList.remove('hidden');
        animateValue(finalResultFn, 0, finalValue, 1500);
        
        // 스크롤 약간 이동 (모바일 배려)
        if(window.innerWidth < 600) {
            resultArea.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }

        // 6. Check if this was the last free turn
        if (currentUsage >= MAX_FREE_USAGE) {
            // 이번 결과까지만 보여주고, 잠시 후 혹은 다음 액션에서 막기 위해 상태 체크 로직이 다음 수행 시 작동함.
            // UX적으로: 사용자가 "어? 벌써 끝?" 하기 전에 결과는 일단 보여줌.
        }
    }

    function isLimitReached() {
        return currentUsage >= MAX_FREE_USAGE;
    }

    function updateUsageDisplay() {
        // 남은 횟수 계산 (음수 방지)
        const remain = Math.max(0, MAX_FREE_USAGE - currentUsage);
        remainCountSpan.textContent = remain;
    }

    function checkPaywallStatus() {
        // 페이지 로드 시 이미 2회 다 썼으면 오버레이
        // 단, 요구사항상 '결과 확인 후' 차단일 수도 있으나,
        // 여기서는 '진입 시'가 아니라 '계산 시도 시'를 주 차단 시점으로 잡았음.
        // 다만, UI 상으로 이미 다 썼다는걸 보여주고 싶다면 아래 주석 해제.
        /*
        if (isLimitReached()) {
            showPaywall();
        }
        */
    }

    function showPaywall() {
        paywallOverlay.classList.remove('hidden');
        calcForm.style.filter = 'blur(4px)'; // 뒷 배경 블러 처리 효과 강화
    }

    // --- Helper: Number Counting Animation ---
    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            // Easing function for smooth stop (easeOutExpo)
            const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            
            const currentVal = Math.floor(easeProgress * (end - start) + start);
            obj.innerHTML = new Intl.NumberFormat('ko-KR').format(currentVal);
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
});
