// 게임 상태 관리
const gameState = {
    players: [
        { name: '플레이어 1', score: 0 },
        { name: '플레이어 2', score: 0 }
    ],
    currentRound: 1,
    currentPlayerIndex: 0,
    totalRounds: 5,
    cards: [],
    revealed: [],
    gameActive: false,
    selectedCard: null,
    chatMessages: []
};

// 게임 시작
function startGame() {
    const player1 = document.getElementById('player1Name').value || '플레이어 1';
    const player2 = document.getElementById('player2Name').value || '플레이어 2';
    
    gameState.players[0].name = player1;
    gameState.players[1].name = player2;
    gameState.currentRound = 1;
    gameState.currentPlayerIndex = 0;
    gameState.players[0].score = 0;
    gameState.players[1].score = 0;
    
    showScreen('gamePlay');
    startNewRound();
}

// 새 라운드 시작
function startNewRound() {
    gameState.cards = generateCards();
    gameState.revealed = new Array(gameState.cards.length).fill(false);
    gameState.selectedCard = null;
    gameState.chatMessages = [];
    gameState.gameActive = true;
    
    updateGameDisplay();
    renderCards();
    renderChat();
    
    // 시스템 메시지
    addSystemMessage(`${gameState.players[gameState.currentPlayerIndex].name}의 차례입니다!`);
}

// 카드 생성 (1~20 숫자)
function generateCards() {
    const cards = [];
    for (let i = 1; i <= 12; i++) {
        cards.push(i);
    }
    // 카드 섞기
    return shuffle(cards);
}

// 배열 섞기 (Fisher-Yates)
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// 게임 화면 업데이트
function updateGameDisplay() {
    const current = gameState.players[gameState.currentPlayerIndex];
    document.getElementById('currentPlayer').textContent = `👤 ${current.name}`;
    document.getElementById('currentScore').textContent = `점수: ${current.score}점`;
    document.getElementById('roundNumber').textContent = gameState.currentRound;
}

// 카드 렌더링
function renderCards() {
    const grid = document.getElementById('cardsGrid');
    grid.innerHTML = '';
    
    gameState.cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        
        if (gameState.revealed[index]) {
            cardElement.textContent = card;
            cardElement.classList.add('flipped');
            cardElement.style.cursor = 'default';
            cardElement.onclick = null;
        } else {
            cardElement.textContent = '?';
            cardElement.onclick = () => selectCard(index);
        }
        
        grid.appendChild(cardElement);
    });
}

// 카드 선택
function selectCard(index) {
    if (gameState.revealed[index] || gameState.selectedCard === index) return;
    
    gameState.selectedCard = index;
    addSystemMessage(`${gameState.players[gameState.currentPlayerIndex].name}이(가) 카드를 선택했습니다!`);
    renderCards();
}

// 계속 버튼 (카드 오픈 및 점수 계산)
function continueRound() {
    if (gameState.selectedCard === null) {
        alert('카드를 먼저 선택하세요!');
        return;
    }
    
    const selectedIndex = gameState.selectedCard;
    const cardValue = gameState.cards[selectedIndex];
    gameState.revealed[selectedIndex] = true;
    
    // 점수 계산 (카드값 + 협상 보너스)
    let points = cardValue;
    
    // 협상한 메시지 길이에 따라 보너스
    const messageCount = gameState.chatMessages.filter(
        m => m.sender === gameState.currentPlayerIndex
    ).length;
    points += messageCount;
    
    gameState.players[gameState.currentPlayerIndex].score += points;
    
    addSystemMessage(`🎯 ${cardValue} 획득! +${points}점 (협상 보너스: +${messageCount}점)`);
    
    // 라운드 종료 확인
    if (gameState.currentRound < gameState.totalRounds) {
        setTimeout(() => {
            showScreen('roundResult');
            showRoundResult(cardValue, points);
        }, 1500);
    } else {
        setTimeout(() => {
            showScreen('endScreen');
            showFinalResult();
        }, 1500);
    }
}

// 라운드 결과 표시
function showRoundResult(cardValue, points) {
    const current = gameState.players[gameState.currentPlayerIndex];
    const resultHTML = `
        <p><strong>${current.name}</strong>이(가) 카드를 오픈했습니다!</p>
        <p style="font-size: 2em; color: #f5576c;">🃏 ${cardValue}</p>
        <p style="font-size: 1.5em; color: #667eea;">+${points}점 획득!</p>
        <hr style="margin: 20px 0;">
        <h3>현재 점수</h3>
        <p style="font-size: 1.2em;">${gameState.players[0].name}: ${gameState.players[0].score}점</p>
        <p style="font-size: 1.2em;">${gameState.players[1].name}: ${gameState.players[1].score}점</p>
    `;
    document.getElementById('resultContent').innerHTML = resultHTML;
}

// 게임 최종 결과
function showFinalResult() {
    const p1 = gameState.players[0];
    const p2 = gameState.players[1];
    const winner = p1.score > p2.score ? p1 : p2;
    
    let resultHTML = `
        <p style="font-size: 1.3em;">🎉 게임이 끝났습니다! 🎉</p>
        <hr style="margin: 20px 0;">
        <p style="font-size: 1.2em;">${p1.name}: ${p1.score}점</p>
        <p style="font-size: 1.2em;">${p2.name}: ${p2.score}점</p>
        <hr style="margin: 20px 0;">
    `;
    
    if (p1.score === p2.score) {
        resultHTML += `<p class="winner" style="color: #ffc107;">🏆 동점! 모두 승자입니다! 🏆</p>`;
    } else {
        resultHTML += `<p class="winner">🏆 ${winner.name}이(가) 승리했습니다! 🏆</p>`;
    }
    
    document.getElementById('finalResult').innerHTML = resultHTML;
}

// 다음 라운드
function nextRound() {
    gameState.currentRound++;
    gameState.currentPlayerIndex = (gameState.currentPlayerIndex + 1) % 2;
    
    if (gameState.currentRound <= gameState.totalRounds) {
        showScreen('gamePlay');
        startNewRound();
    } else {
        showScreen('endScreen');
        showFinalResult();
    }
}

// 협상 메시지 전송
function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (message === '') return;
    
    gameState.chatMessages.push({
        sender: gameState.currentPlayerIndex,
        text: message
    });
    
    input.value = '';
    renderChat();
}

// 시스템 메시지 추가
function addSystemMessage(message) {
    gameState.chatMessages.push({
        sender: -1,
        text: message
    });
    renderChat();
}

// 채팅 렌더링
function renderChat() {
    const chatLog = document.getElementById('chatLog');
    chatLog.innerHTML = '';
    
    gameState.chatMessages.forEach(msg => {
        const msgElement = document.createElement('div');
        msgElement.className = 'chat-message';
        
        if (msg.sender === -1) {
            msgElement.classList.add('system');
            msgElement.textContent = msg.text;
        } else {
            msgElement.classList.add(`player${msg.sender + 1}`);
            msgElement.innerHTML = `<strong>${gameState.players[msg.sender].name}:</strong> ${msg.text}`;
        }
        
        chatLog.appendChild(msgElement);
    });
    
    // 스크롤 맨 아래로
    chatLog.scrollTop = chatLog.scrollHeight;
}

// Enter 키로 메시지 전송
function handleChatKey(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// 화면 전환
function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}