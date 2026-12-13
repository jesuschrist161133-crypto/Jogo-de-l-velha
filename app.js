(() => {
  const WIN_PATTERNS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const SVG_X = `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <line class="mark-x" x1="20" y1="20" x2="80" y2="80" />
      <line class="mark-x" x1="80" y1="20" x2="20" y2="80" />
    </svg>`;

  const SVG_O = `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle class="mark-o" cx="50" cy="50" r="33" />
    </svg>`;

  let board = Array(9).fill(null);
  let currentPlayer = "X";
  let gameMode = "hard"; // "pvp" | "easy" | "hard"
  let gameActive = true;
  let aiThinking = false;

  const scores = JSON.parse(localStorage.getItem("jdv_neon_scores")) || {
    X: 0,
    O: 0,
    draw: 0
  };

  const cells = document.querySelectorAll(".cell");
  const statusBanner = document.getElementById("status-banner");
  const scoreXEl = document.getElementById("score-x");
  const scoreOEl = document.getElementById("score-o");
  const scoreDrawEl = document.getElementById("score-draw");
  const labelOEl = document.getElementById("label-o");
  const modeBtns = document.querySelectorAll(".mode-btn");
  const btnRestart = document.getElementById("btn-restart");
  const btnResetScore = document.getElementById("btn-reset-score");
  const btnInstall = document.getElementById("btn-install");

  function saveScores() {
    localStorage.setItem("jdv_neon_scores", JSON.stringify(scores));
  }

  function renderScores() {
    scoreXEl.textContent = scores.X;
    scoreOEl.textContent = scores.O;
    scoreDrawEl.textContent = scores.draw;
    labelOEl.textContent = gameMode === "pvp" ? "JOGADOR O" : "IA (O)";
  }

  function setStatus(html) {
    statusBanner.innerHTML = html;
  }

  function checkWinner(state) {
    for (const [a, b, c] of WIN_PATTERNS) {
      if (state[a] && state[a] === state[b] && state[a] === state[c]) {
        return { winner: state[a], line: [a, b, c] };
      }
    }
    if (state.every(cell => cell !== null)) {
      return { winner: "draw", line: [] };
    }
    return null;
  }

  function makeMove(index, player) {
    board[index] = player;
    const cell = cells[index];
    cell.innerHTML = player === "X" ? SVG_X : SVG_O;
    cell.disabled = true;

    const result = checkWinner(board);
    if (result) {
      endGame(result);
      return true;
    }

    currentPlayer = player === "X" ? "O" : "X";
    updateTurnBanner();
    return false;
  }

  function updateTurnBanner() {
    if (gameMode === "pvp") {
      const cls = currentPlayer === "X" ? "neon-x" : "neon-o";
      setStatus(`Vez do Jogador <span class="${cls}">${currentPlayer}</span>`);
    } else if (currentPlayer === "X") {
      setStatus(`Sua vez (<span class="neon-x">X</span>)`);
    } else {
      setStatus(`IA pensando (<span class="neon-o">O</span>)...`);
    }
  }

  function endGame({ winner, line }) {
    gameActive = false;
    cells.forEach(c => (c.disabled = true));

    if (winner === "draw") {
      scores.draw += 1;
      setStatus("Empate! Deu velha.");
    } else {
      scores[winner] += 1;
      line.forEach(idx => cells[idx].classList.add("winner"));
      if (gameMode !== "pvp" && winner === "O") {
        setStatus(`A <span class="neon-o">IA (O)</span> venceu!`);
      } else {
        const cls = winner === "X" ? "neon-x" : "neon-o";
        setStatus(`Jogador <span class="${cls}">${winner}</span> venceu!`);
      }
    }
    saveScores();
    renderScores();
  }

  function getEasyMove(state) {
    const empty = state.map((v, i) => (v === null ? i : null)).filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
  }

  function minimax(state, depth, isMaximizing, alpha, beta) {
    const res = checkWinner(state);
    if (res) {
      if (res.winner === "O") return 10 - depth;
      if (res.winner === "X") return depth - 10;
      return 0;
    }

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (state[i] === null) {
          state[i] = "O";
          const val = minimax(state, depth + 1, false, alpha, beta);
          state[i] = null;
          best = Math.max(best, val);
          alpha = Math.max(alpha, best);
          if (beta <= alpha) break;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (state[i] === null) {
          state[i] = "X";
          const val = minimax(state, depth + 1, true, alpha, beta);
          state[i] = null;
          best = Math.min(best, val);
          beta = Math.min(beta, best);
          if (beta <= alpha) break;
        }
      }
      return best;
    }
  }

  function getBestMove(state) {
    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i++) {
      if (state[i] === null) {
        state[i] = "O";
        const score = minimax(state, 0, false, -Infinity, Infinity);
        state[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function triggerAiTurn() {
    if (!gameActive) return;
    aiThinking = true;
    setTimeout(() => {
      const move = gameMode === "easy" ? getEasyMove(board) : getBestMove(board);
      if (move !== undefined && move !== -1) {
        makeMove(move, "O");
      }
      aiThinking = false;
    }, 260);
  }

  function resetRound() {
    board = Array(9).fill(null);
    currentPlayer = "X";
    gameActive = true;
    aiThinking = false;
    cells.forEach(cell => {
      cell.innerHTML = "";
      cell.disabled = false;
      cell.classList.remove("winner");
    });
    updateTurnBanner();
  }

  cells.forEach(cell => {
    cell.addEventListener("click", () => {
      const idx = Number(cell.dataset.index);
      if (!gameActive || aiThinking || board[idx] !== null) return;

      const finished = makeMove(idx, currentPlayer);
      if (!finished && gameMode !== "pvp" && currentPlayer === "O") {
        triggerAiTurn();
      }
    });
  });

  modeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      modeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      gameMode = btn.dataset.mode;
      renderScores();
      resetRound();
    });
  });

  btnRestart.addEventListener("click", resetRound);

  btnResetScore.addEventListener("click", () => {
    scores.X = 0;
    scores.O = 0;
    scores.draw = 0;
    saveScores();
    renderScores();
    resetRound();
  });

  // Registro do Service Worker para funcionamento Offline / PWA
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // Botão de instalação PWA (Android / Desktop Chrome / Edge)
  let deferredPrompt;
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredPrompt = e;
    btnInstall.classList.remove("hidden");
  });

  btnInstall.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    btnInstall.classList.add("hidden");
  });

  renderScores();
  resetRound();
})();
