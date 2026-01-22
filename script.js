document.addEventListener('DOMContentLoaded', () => {
    // --- 설정 ---
    const MAX_FREE_USAGE = 2; // 무료 이용 제한 횟수
    const USAGE_KEY = 'calc_usage_v2'; // 키 이름 변경 (버전 관리)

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
    let currentUsage = parseInt(localStorage.getItem(USAGE_KEY) || '0', 10);
    updateDisplay();

    // 초기 로딩 시 이미 한도가 초과되었다면 오버레이 표시?
    // 요구사항: "무료 체험 횟수 소진 시... 결제 페이지로 이동할 수 있는 버튼 활성화"
    // 해석: 계산 시도 시 막거나 진입 시 막음. 여기서는 계산 시도 시 막고, 재진입 시에도 계속 막혀있는게 자연스러움.
    if (currentUsage >= MAX_FREE_USAGE) {
        // 이미 횟수를 다 썼다면 계산 버튼을 비활성화하거나 바로 오버레이를 띄울 수 있음.
        // 비즈니스 로직상 바로 안내하는게 나음.
        // showOverlay(); (진입 시 바로 뜨면 거부감 들 수 있으니, 버튼 누르면 뜨게 하거나 폼 하단에 경고 등 선택)
        // 여기서는 '결과 확인하기'를 눌렀을 때 또는 이미 다 쓴 상태면 버튼 텍스트 변경 등으로 유연하게 처리
    }

    // --- 이벤트 핸들러 ---
    calcForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. 제한 확인
        if (currentUsage >= MAX_FREE_USAGE) {
            showOverlay();
            return;
        }

        // 2. 값 유효성 검사
        const val1 = Number(input1.value);
        const val2 = Number(input2.value);
        const val3 = Number(input3.value);

        if (!input1.value || !input2.value || !input3.value) {
            alert("모든 값을 입력해주세요.");
            return;
        }

        // 3. 횟수 차감 및 저장
        currentUsage++;
        localStorage.setItem(USAGE_KEY, currentUsage.toString());
        updateDisplay();

        // 4. 계산 로직 (예시: 원금 * (1 + 이율/100 * (개월/12))) - 단리 예시로 단순화 혹은 기존 복리 유지
        // 여기서는 기존 복리 로직 유지하되 심플하게
        // 공식: 투자원금 * (1 + 수익률/100)^개월수
        const result = val1 * Math.pow((1 + val2 / 100), val3);
        const finalValue = Math.floor(result).toLocaleString('ko-KR');

        // 5. 결과 표시
        finalResultFn.textContent = finalValue;
        resultArea.classList.remove('hidden');

        // 결과창으로 스크롤 (모바일 UX)
        // resultArea.scrollIntoView({ behavior: 'smooth' });

        // 6. 2회차 사용 직후였다면, 다음 동작을 위해 뭔가 처리가 필요할 수 있음.
        if (currentUsage >= MAX_FREE_USAGE) {
            // 이번 결과는 보여주고, 다음 클릭부터 막음.
            // 버튼 텍스트 변경
            // calcBtn.textContent = "무료 체험 종료";
        }
    });

    resetBtn.addEventListener('click', () => {
        if (currentUsage >= MAX_FREE_USAGE) {
            showOverlay();
            return;
        }

        calcForm.reset();
        resultArea.classList.add('hidden');
        input1.focus();
    });

    // --- 유틸리티 ---
    function updateDisplay() {
        const remain = Math.max(0, MAX_FREE_USAGE - currentUsage);
        remainCountFn.textContent = remain;
    }

    function showOverlay() {
        limitOverlay.classList.remove('hidden');
        // 오버레이가 뜨면 배경 스크롤이나 입력을 막는 것이 좋음
        input1.disabled = true;
        input2.disabled = true;
        input3.disabled = true;
        calcBtn.disabled = true;
    }
});
