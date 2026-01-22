document.addEventListener('DOMContentLoaded', () => {
    // --- 설정 ---
    const MAX_FREE_USAGE = 2; // 무료 이용 제한 횟수
    const USAGE_KEY = 'biz_calc_v3_clean_start'; // 키 변경하여 이전 기록 초기화

    // --- DOM 요소 ---
    const calcForm = document.getElementById('calcForm');
    const input1 = document.getElementById('input1');
    const input2 = document.getElementById('input2');
    const input3 = document.getElementById('input3');
    const calcBtn = document.getElementById('calcBtn');

    const resultArea = document.getElementById('resultArea');
    const finalResultFn = document.getElementById('finalResult');
    const remainCountFn = document.getElementById('remainCount');
    const limitOverlay = document.getElementById('limitOverlay');
    const resetBtn = document.getElementById('resetBtn');

    // --- 초기화 ---
    // NaN 방지 및 안전한 파싱
    let currentUsage = localStorage.getItem(USAGE_KEY)
        ? parseInt(localStorage.getItem(USAGE_KEY), 10)
        : 0;

    // 만약 이상한 값이 들어있으면 0으로 초기화
    if (isNaN(currentUsage)) currentUsage = 0;

    console.log(`Current Usage: ${currentUsage}`); // 디버깅용
    updateUI();

    // 시작하자마자 오버레이를 띄우지 않습니다. 
    // 기존 로직 삭제됨.

    // --- 이벤트 핸들러 ---
    calcForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // --- 핵심 비즈니스 로직 [검증] ---

        // 1. 이미 사용 횟수를 다 쓴 경우 (2회 이상 사용한 상태에서 버튼 클릭 시)
        if (currentUsage >= MAX_FREE_USAGE) {
            showOverlay();
            return;
        }

        // 2. 입력값 검증
        if (!input1.value || !input2.value || !input3.value) {
            alert("모든 값을 입력해주세요.");
            return;
        }

        const val1 = Number(input1.value);
        const val2 = Number(input2.value);
        const val3 = Number(input3.value);

        // 3. 계산 수행 (유효한 클릭 시 횟수 차감 전 계산 먼저 해도 되고, 동시에 해도 됨)
        // 공식: 복리 계산
        const result = val1 * Math.pow((1 + val2 / 100), val3);
        const finalValue = Math.floor(result).toLocaleString('ko-KR');

        // 4. 결과 표시
        finalResultFn.textContent = finalValue;
        resultArea.classList.remove('hidden');

        // 5. 사용 횟수 증가 및 저장
        currentUsage++;
        localStorage.setItem(USAGE_KEY, currentUsage.toString());

        console.log(`Usage updated: ${currentUsage}`);
        updateUI();

        // 6. 방금 2회를 다 썼다면? 
        // 요구사항: "무료 체험 횟수(2회) 소진 시... 결제 페이지로 이동 버튼 활성화"
        // UX: 결과는 보여주고, '다시 계산하기'나 '계산하기'를 누를 때 막는 것이 일반적이지만,
        // 명확한 제한을 위해 지금이 마지막 회차였다면 바로 오버레이를 띄우지는 않고
        // "다음 번엔 안됩니다"를 인지시키거나,
        // 혹은 심플하게 버튼을 비활성 상태로 바꿉니다.

        if (currentUsage >= MAX_FREE_USAGE) {
            // 이번이 마지막 계산이었음.
            // 버튼 텍스트 변경으로 사용자에게 암시
            // calcBtn.textContent = "무료 체험 종료 (유료 전환 필요)";
            // calcBtn.disabled = false; // 버튼은 살려두어 누르면 오버레이가 뜨게 유도 (trigger 역할)
        }
    });

    resetBtn.addEventListener('click', (e) => {
        e.preventDefault(); // form 안 버튼일 경우 대비

        // 초기화 버튼 눌렀을 때도 횟수가 다 찼으면 오버레이
        // 혹은 초기화는 허용하되 다시 계산할 때 막음. (후자가 더 자연스러움)

        if (currentUsage >= MAX_FREE_USAGE) {
            // 이미 다 썼는데 초기화해서 다시 하려고 하면 막는다?
            // 네, 다시 계산할 기회를 주는 건 오해의 소지가 있음.
            // 하지만 폼을 비우는 동작 자체는 허용해도 됨.
        }

        calcForm.reset();
        resultArea.classList.add('hidden');
        input1.focus();
    });

    // --- 유틸리티 ---
    function updateUI() {
        const remaining = Math.max(0, MAX_FREE_USAGE - currentUsage);
        remainCountFn.textContent = remaining;

        // 만약 이미 다 쓴 상태라면 UI에 반영 (선택 사항)
        if (currentUsage >= MAX_FREE_USAGE) {
            remainCountFn.style.color = "#ef4444"; // 빨간색 표시
        }
    }

    function showOverlay() {
        limitOverlay.classList.remove('hidden');

        // 배경 요소 비활성화 (포커스 방지 등 접근성 고려)
        input1.disabled = true;
        input2.disabled = true;
        input3.disabled = true;
        calcBtn.disabled = true;
        resetBtn.disabled = true;
    }
});
