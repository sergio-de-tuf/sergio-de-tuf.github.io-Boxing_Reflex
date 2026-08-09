// // --- Глобальные переменные ---
// let roundTimeMs = 0;
// let restTimeMs = 0;
// let numberOfRounds = 1;
// let currentRound = 0;
// let currentTimeMs = 0;
// let timerInterval = null;
// let state = "idle"; // idle, countdown, training, resting, finished, paused
// let isSignalActive = false;
// let audioContext = null;
// let gongAudio = null;
// let signalTimeout = null;
// let roundEndTime = null;
// let restEndTime = null;

// // --- переменные для паузы ---
// let pausedState = null; // Сохраняем состояние до паузы ('training' или 'resting')
// let pausedTimeRemaining = 0; // Сохраняем оставшееся время
// let pausedEndTime = null; // Сохраняем время окончания
// let pausedRound = 0; // Сохраняем текущий раунд
// let finishTimeoutId = null; // Таймер для автоматического возврата после завершения

// // --- DOM Elements ---
// const settingsScreen = document.getElementById("settingsScreen");
// const trainingScreen = document.getElementById("trainingScreen");
// const timerDisplay = document.getElementById("timerDisplay");
// const statusDisplay = document.getElementById("statusDisplay");
// const startButton = document.getElementById("startButton");
// const stopButton = document.getElementById("stopButton");
// const pauseButton = document.getElementById("pauseButton");
// const roundMinutesInput = document.getElementById("roundMinutes");
// const roundSecondsInput = document.getElementById("roundSeconds");
// const restMinutesInput = document.getElementById("restMinutes");
// const restSecondsInput = document.getElementById("restSeconds");
// const roundsInput = document.getElementById("roundsNumber");
// const roundIndicator = document.getElementById("roundIndicator");

// //pop-up
// const infoButton = document.getElementById("infoButton");
// const infoPopup = document.getElementById("infoPopup");
// const closePopupBtn = document.getElementById("closePopupBtn");

// // --- Функция управления видимостью кнопки старта ---
// function updateStartButtonVisibility() {
//   if (!startButton) return;

//   // Показываем кнопку только в состоянии idle
//   if (state === "idle") {
//     startButton.style.display = "flex";
//     startButton.disabled = false;
//   } else {
//     // Скрываем кнопку во всех остальных состояниях (включая паузу)
//     startButton.style.display = "none";
//     startButton.disabled = true;
//   }
// }

// // --- Функции ---

// function setBodyState(trainingState) {
//   document.body.classList.remove(
//     "state-resting",
//     "state-training",
//     "state-finished",
//     "state-paused",
//     "state-idle",
//   );
//   if (trainingState === "resting") {
//     document.body.classList.add("state-resting");
//   } else if (trainingState === "training") {
//     document.body.classList.add("state-training");
//   } else if (trainingState === "finished") {
//     document.body.classList.add("state-finished");
//   } else if (trainingState === "paused") {
//     document.body.classList.add("state-paused");
//   } else if (trainingState === "idle") {
//     document.body.classList.add("state-idle");
//   }

//   // Обновляем видимость кнопки при смене состояния
//   updateStartButtonVisibility();
// }

// function updateRoundIndicator() {
//   if (!roundIndicator) return;
//   roundIndicator.innerHTML = "";
//   for (let i = 1; i <= numberOfRounds; i++) {
//     const dot = document.createElement("span");
//     dot.className = "round-dot";
//     if (i < currentRound) dot.classList.add("completed");
//     else if (i === currentRound && (state === "training" || state === "paused"))
//       dot.classList.add("active");
//     roundIndicator.appendChild(dot);
//   }
// }

// function updateTimeDisplays() {
//   const totalSeconds = Math.ceil(currentTimeMs / 1000);
//   const minutes = Math.floor(totalSeconds / 60)
//     .toString()
//     .padStart(2, "0");
//   const seconds = (totalSeconds % 60).toString().padStart(2, "0");
//   timerDisplay.textContent = `${minutes}:${seconds}`;
// }

// function updateRoundDisplay() {
//   if (
//     state === "training" ||
//     state === "resting" ||
//     (state === "paused" &&
//       (pausedState === "training" || pausedState === "resting"))
//   ) {
//     const displayState = state === "paused" ? pausedState : state;
//     if (displayState === "training") {
//       statusDisplay.textContent = `Раунд ${currentRound} из ${numberOfRounds}`;
//     } else if (displayState === "resting") {
//       statusDisplay.textContent = "⏸ Пауза - Отдых";
//     }
//   }
//   updateRoundIndicator();
// }

// function updatePauseButtonText() {
//   if (pauseButton) {
//     if (state === "paused") {
//       pauseButton.innerHTML = "▶ Продолжить";
//       pauseButton.classList.add("btn--resume");
//     } else {
//       pauseButton.innerHTML = "⏸ Пауза";
//       pauseButton.classList.remove("btn--resume");
//     }
//   }
// }

// function playBeep(frequency = 800, duration = 100) {
//   if (!audioContext) {
//     audioContext = new (window.AudioContext || window.webkitAudioContext)();
//   }

//   const oscillator = audioContext.createOscillator();
//   const gainNode = audioContext.createGain();

//   oscillator.connect(gainNode);
//   gainNode.connect(audioContext.destination);

//   oscillator.frequency.value = frequency;
//   oscillator.type = "sine";

//   gainNode.gain.setValueAtTime(0.7, audioContext.currentTime);
//   gainNode.gain.exponentialRampToValueAtTime(
//     0.001,
//     audioContext.currentTime + duration / 1000.0,
//   );

//   oscillator.start();
//   oscillator.stop(audioContext.currentTime + duration / 1000.0);
// }

// function playGong() {
//   if (!gongAudio) {
//     gongAudio = new Audio("./sounds/gong.mp3");
//     gongAudio.volume = 0.8;
//   }
//   gongAudio.currentTime = 0;
//   gongAudio.play().catch((e) => console.warn("Gong sound could not play:", e));
// }

// function flashBackgroundAndBeep(count) {
//   if (isSignalActive) return;

//   isSignalActive = true;
//   document.body.classList.add("signal-active");

//   let beepCount = 0;
//   const beepInterval = setInterval(() => {
//     playBeep();
//     beepCount++;
//     if (beepCount >= count) {
//       clearInterval(beepInterval);
//       setTimeout(() => {
//         document.body.classList.remove("signal-active");
//         isSignalActive = false;
//       }, 100);
//     }
//   }, 150);
// }

// function scheduleNextSignal() {
//   (function internalSchedule() {
//     if (state !== "training") {
//       return;
//     }

//     if (signalTimeout) {
//       clearTimeout(signalTimeout);
//     }

//     // Вычисляем время до конца текущего раунда
//     const timeUntilRoundEnd = roundEndTime - Date.now();

//     // Если до конца раунда меньше минимальной задержки (3000мс) или уже прошло - выходим
//     if (timeUntilRoundEnd <= 3000) {
//       return;
//     }

//     // Случайное время до следующего сигнала от 3 до 9 секунд
//     const minDelay = 3000;
//     const maxDelay = 9000;
//     const delay = minDelay + Math.random() * (maxDelay - minDelay);

//     // Также проверяем, чтобы не выйти за рамки раунда
//     const adjustedDelay = Math.min(delay, timeUntilRoundEnd - 100); // -100мс для гарантии

//     // Запланировать следующий сигнал
//     signalTimeout = setTimeout(() => {
//       // Проверяем состояние СНОВА перед выполнением кода внутри таймаута
//       if (state === "training") {
//         const numSignals = Math.floor(Math.random() * 3) + 1; // 1, 2 или 3
//         flashBackgroundAndBeep(numSignals);
//         internalSchedule();
//       }
//       // Сброс ID после выполнения или выхода из-за состояния
//       signalTimeout = null;
//     }, adjustedDelay);
//   })(); // Вызов IIFE
// }

// function updateTrainingTimer() {
//   if (state === "training") {
//     currentTimeMs = Math.max(0, roundEndTime - Date.now());
//     updateTimeDisplays();

//     if (currentTimeMs <= 0) {
//       endRound();
//     }
//   } else if (state === "resting") {
//     currentTimeMs = Math.max(0, restEndTime - Date.now());
//     updateTimeDisplays();

//     if (currentTimeMs <= 0) {
//       if (currentRound < numberOfRounds) {
//         startRound();
//       } else {
//         finishTraining();
//       }
//     }
//   }
// }

// // --- Пауза ---
// function pauseTraining() {
//   if (state !== "training" && state !== "resting") return;

//   // Сохраняем текущее состояние
//   pausedState = state;

//   if (state === "training") {
//     pausedTimeRemaining = roundEndTime - Date.now();
//     pausedEndTime = roundEndTime;
//     pausedRound = currentRound;
//   } else if (state === "resting") {
//     pausedTimeRemaining = restEndTime - Date.now();
//     pausedEndTime = restEndTime;
//     pausedRound = currentRound;
//   }

//   // Останавливаем таймер
//   if (timerInterval) {
//     clearInterval(timerInterval);
//     timerInterval = null;
//   }

//   // Останавливаем сигналы
//   if (signalTimeout) {
//     clearTimeout(signalTimeout);
//     signalTimeout = null;
//   }

//   // Меняем состояние
//   state = "paused";
//   setBodyState("paused");

//   // Обновляем текст кнопки
//   updatePauseButtonText();

//   // Обновляем статус
//   statusDisplay.textContent =
//     pausedState === "training"
//       ? `⏸ Пауза - Раунд ${currentRound} из ${numberOfRounds}`
//       : "⏸ Пауза - Отдых";

//   // Время остается на таймере
//   updateTimeDisplays();
// }

// // --- Продолжить тренировку ---
// function resumeTraining() {
//   if (state !== "paused") return;

//   if (pausedState === "training") {
//     state = "training";
//     roundEndTime = Date.now() + pausedTimeRemaining;
//     currentTimeMs = pausedTimeRemaining;

//     // Запускаем таймер
//     if (timerInterval) clearInterval(timerInterval);
//     timerInterval = setInterval(updateTrainingTimer, 100);

//     // Возобновляем сигналы
//     scheduleNextSignal();

//     setBodyState("training");
//     statusDisplay.textContent = `Раунд ${currentRound} из ${numberOfRounds}`;
//   } else if (pausedState === "resting") {
//     state = "resting";
//     restEndTime = Date.now() + pausedTimeRemaining;
//     currentTimeMs = pausedTimeRemaining;

//     // Запускаем таймер
//     if (timerInterval) clearInterval(timerInterval);
//     timerInterval = setInterval(updateTrainingTimer, 100);

//     setBodyState("resting");
//     statusDisplay.textContent = "Отдых!";
//   }

//   // Сбрасываем переменные паузы
//   pausedState = null;
//   pausedTimeRemaining = 0;
//   pausedEndTime = null;

//   // Обновляем текст кнопки
//   updatePauseButtonText();

//   // Обновляем индикатор
//   updateRoundIndicator();
//   updateTimeDisplays();
// }

// function startRound() {
//   if (currentRound >= numberOfRounds) {
//     finishTraining();
//     return;
//   }

//   currentRound++;
//   state = "training";
//   setBodyState("training");
//   updateRoundDisplay();
//   roundEndTime = Date.now() + roundTimeMs;
//   currentTimeMs = roundTimeMs;
//   updateTimeDisplays();
//   playGong();
//   scheduleNextSignal();
// }

// function endRound() {
//   state = "resting";
//   setBodyState("resting");
//   restEndTime = Date.now() + restTimeMs;
//   currentTimeMs = restTimeMs;
//   statusDisplay.textContent = "Отдых!";
//   updateRoundIndicator();
//   playGong();
//   if (signalTimeout) {
//     clearTimeout(signalTimeout);
//     signalTimeout = null;
//   }
// }

// function finishTraining() {
//   state = "finished";
//   setBodyState("finished");
//   if (timerInterval) {
//     clearInterval(timerInterval);
//     timerInterval = null;
//   }
//   if (signalTimeout) {
//     clearTimeout(signalTimeout);
//     signalTimeout = null;
//   }
//   statusDisplay.textContent = `Тренировка завершена! Раундов: ${numberOfRounds}`;
//   timerDisplay.textContent = "00:00";
//   playGong();

//   // Скрываем кнопку паузы при завершении
//   if (pauseButton) {
//     pauseButton.style.display = "none";
//   }

//   // Устанавливаем таймер для автоматического возврата
//   finishTimeoutId = setTimeout(() => {
//     if (state === "finished") {
//       stopTraining();
//     }
//   }, 3000);
// }

// function startTraining() {
  
//   const roundTotalSecs =
//     parseInt(roundMinutesInput.value) * 60 + parseInt(roundSecondsInput.value);
//   const restTotalSecs =
//     parseInt(restMinutesInput.value) * 60 + parseInt(restSecondsInput.value);
//   const rounds = parseInt(roundsInput.value);

//   // Обновляем проверку: rounds > 12
//   if (
//     isNaN(roundTotalSecs) ||
//     isNaN(restTotalSecs) ||
//     isNaN(rounds) ||
//     roundTotalSecs <= 0 ||
//     restTotalSecs < 0 ||
//     rounds < 1 ||
//     rounds > 12
//   ) {
//     alert(
//       "Пожалуйста, введите корректное время для раунда, перерыва (не отрицательное) и количество раундов (от 1 до 12).",
//     );
//     return;
//   }

//   roundTimeMs = roundTotalSecs * 1000;
//   restTimeMs = restTotalSecs * 1000;
//   numberOfRounds = rounds;
//   currentRound = 0;

//   // Сбрасываем состояние паузы
//   pausedState = null;
//   pausedTimeRemaining = 0;

//   // Показываем кнопку паузы
//   if (pauseButton) {
//     pauseButton.style.display = "flex";
//     pauseButton.innerHTML = "⏸ Пауза";
//   }

//   settingsScreen.classList.add("hidden");
//   trainingScreen.classList.remove("hidden");

//   startRound();

//   if (timerInterval) clearInterval(timerInterval);
//   timerInterval = setInterval(updateTrainingTimer, 100);
// }

// function stopTraining() {
//   if (timerInterval) {
//     clearInterval(timerInterval);
//     timerInterval = null;
//   }
//   if (signalTimeout) {
//     clearTimeout(signalTimeout);
//     signalTimeout = null;
//   }
//   // Очищаем таймер завершения при остановке вручную
//   if (finishTimeoutId) {
//     clearTimeout(finishTimeoutId);
//     finishTimeoutId = null;
//   }

//   state = "idle";
//   isSignalActive = false;
//   pausedState = null;
//   pausedTimeRemaining = 0;

//   document.body.classList.remove("signal-active");
//   setBodyState("idle");

//   settingsScreen.classList.remove("hidden");
//   trainingScreen.classList.add("hidden");

//   // Показываем кнопку паузы (скрываем, если была скрыта)
//   if (pauseButton) {
//     pauseButton.style.display = "flex";
//   }
// }

// // --- Функции для Popup ---
// function openInfoPopup() {
//   infoPopup.classList.remove("hidden");
//   closePopupBtn.focus();
// }

// function closeInfoPopup() {
//   infoPopup.classList.add("hidden");
//   infoButton.focus();
// }

// // --- Обработчики событий ---
// startButton.addEventListener("click", startTraining);
// stopButton.addEventListener("click", stopTraining);
// pauseButton.addEventListener("click", () => {
//   if (state === "paused") {
//     resumeTraining();
//   } else if (state === "training" || state === "resting") {
//     pauseTraining();
//   }
// });

// // --- Обработчики событий для Popup ---
// infoButton.addEventListener("click", openInfoPopup);
// closePopupBtn.addEventListener("click", closeInfoPopup);

// infoPopup.addEventListener("click", (event) => {
//   if (event.target === infoPopup) {
//     closeInfoPopup();
//   }
// });

// document.addEventListener("keydown", (event) => {
//   if (event.key === "Escape" && !infoPopup.classList.contains("hidden")) {
//     closeInfoPopup();
//   }
// });



// // --- Инициализация ---
// // Устанавливаем начальное состояние
// state = "idle";
// setBodyState("idle");
// updatePauseButtonText();

// // Регистрация Service Worker
// if ("serviceWorker" in navigator) {
//   window.addEventListener("load", () => {
//     navigator.serviceWorker
//       .register("./sw.js")
//       .then((registration) => {
//         console.log("Service Worker зарегистрирован:", registration);
//       })
//       .catch((error) => {
//         console.warn("Ошибка регистрации Service Worker:", error);
//       });
//   });
// }


// --- Глобальные переменные ---
let roundTimeMs = 0;
let restTimeMs = 0;
let numberOfRounds = 1;
let currentRound = 0;
let currentTimeMs = 0;
let timerInterval = null;
let state = "idle"; // idle, countdown, training, resting, finished, paused
let isSignalActive = false;
let audioContext = null;
let gongAudio = null; // Для хранения объекта Audio
let signalTimeout = null;
let roundEndTime = null;
let restEndTime = null;

// --- переменные для паузы ---
let pausedState = null; // Сохраняем состояние до паузы ('training' или 'resting')
let pausedTimeRemaining = 0; // Сохраняем оставшееся время
let pausedEndTime = null; // Сохраняем время окончания
let pausedRound = 0; // Сохраняем текущий раунд
let finishTimeoutId = null; // Таймер для автоматического возврата после завершения

// --- DOM Elements ---
const settingsScreen = document.getElementById("settingsScreen");
const trainingScreen = document.getElementById("trainingScreen");
const timerDisplay = document.getElementById("timerDisplay");
const statusDisplay = document.getElementById("statusDisplay");
const startButton = document.getElementById("startButton");
const stopButton = document.getElementById("stopButton");
const pauseButton = document.getElementById("pauseButton");
const roundMinutesInput = document.getElementById("roundMinutes");
const roundSecondsInput = document.getElementById("roundSeconds");
const restMinutesInput = document.getElementById("restMinutes");
const restSecondsInput = document.getElementById("restSeconds");
const roundsInput = document.getElementById("roundsNumber");
const roundIndicator = document.getElementById("roundIndicator");

//pop-up
const infoButton = document.getElementById("infoButton");
const infoPopup = document.getElementById("infoPopup");
const closePopupBtn = document.getElementById("closePopupBtn");

// --- Функция управления видимостью кнопки старта ---
function updateStartButtonVisibility() {
  if (!startButton) return;

  // Показываем кнопку только в состоянии idle
  if (state === "idle") {
    startButton.style.display = "flex";
    startButton.disabled = false;
  } else {
    // Скрываем кнопку во всех остальных состояниях (включая паузу)
    startButton.style.display = "none";
    startButton.disabled = true;
  }
}

// --- Функции ---

function setBodyState(trainingState) {
  document.body.classList.remove(
    "state-resting",
    "state-training",
    "state-finished",
    "state-paused",
    "state-idle",
  );
  if (trainingState === "resting") {
    document.body.classList.add("state-resting");
  } else if (trainingState === "training") {
    document.body.classList.add("state-training");
  } else if (trainingState === "finished") {
    document.body.classList.add("state-finished");
  } else if (trainingState === "paused") {
    document.body.classList.add("state-paused");
  } else if (trainingState === "idle") {
    document.body.classList.add("state-idle");
  }

  // Обновляем видимость кнопки при смене состояния
  updateStartButtonVisibility();
}

function updateRoundIndicator() {
  if (!roundIndicator) return;
  roundIndicator.innerHTML = "";
  for (let i = 1; i <= numberOfRounds; i++) {
    const dot = document.createElement("span");
    dot.className = "round-dot";
    if (i < currentRound) dot.classList.add("completed");
    else if (i === currentRound && (state === "training" || state === "paused"))
      dot.classList.add("active");
    roundIndicator.appendChild(dot);
  }
}

function updateTimeDisplays() {
  const totalSeconds = Math.ceil(currentTimeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

function updateRoundDisplay() {
  if (
    state === "training" ||
    state === "resting" ||
    (state === "paused" &&
      (pausedState === "training" || pausedState === "resting"))
  ) {
    const displayState = state === "paused" ? pausedState : state;
    if (displayState === "training") {
      statusDisplay.textContent = `Раунд ${currentRound} из ${numberOfRounds}`;
    } else if (displayState === "resting") {
      statusDisplay.textContent = "⏸ Пауза - Отдых";
    }
  }
  updateRoundIndicator();
}

function updatePauseButtonText() {
  if (pauseButton) {
    if (state === "paused") {
      pauseButton.innerHTML = "▶ Продолжить";
      pauseButton.classList.add("btn--resume");
    } else {
      pauseButton.innerHTML = "⏸ Пауза";
      pauseButton.classList.remove("btn--resume");
    }
  }
}

function playBeep(frequency = 800, duration = 100) {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.value = frequency;
  oscillator.type = "sine";

  gainNode.gain.setValueAtTime(0.7, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration / 1000.0,
  );

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration / 1000.0);
}

// --- Функция воспроизведения звука гонга ---
function playGong() {
  if (!gongAudio) {
    gongAudio = new Audio("./sounds/gong.mp3");
    gongAudio.volume = 0.8;
  }
  gongAudio.currentTime = 0;
  gongAudio.play().catch((e) => console.warn("Gong sound could not play:", e));
}

function flashBackgroundAndBeep(count) {
  if (isSignalActive) return;

  isSignalActive = true;
  document.body.classList.add("signal-active");

  let beepCount = 0;
  const beepInterval = setInterval(() => {
    playBeep();
    beepCount++;
    if (beepCount >= count) {
      clearInterval(beepInterval);
      setTimeout(() => {
        document.body.classList.remove("signal-active");
        isSignalActive = false;
      }, 100);
    }
  }, 150);
}

function scheduleNextSignal() {
  (function internalSchedule() {
    if (state !== "training") {
      return;
    }

    if (signalTimeout) {
      clearTimeout(signalTimeout);
    }

    // Вычисляем время до конца текущего раунда
    const timeUntilRoundEnd = roundEndTime - Date.now();

    // Если до конца раунда меньше минимальной задержки (3000мс) или уже прошло - выходим
    if (timeUntilRoundEnd <= 3000) {
      return;
    }

    // Случайное время до следующего сигнала от 3 до 9 секунд
    const minDelay = 3000;
    const maxDelay = 9000;
    const delay = minDelay + Math.random() * (maxDelay - minDelay);

    // Также проверяем, чтобы не выйти за рамки раунда
    const adjustedDelay = Math.min(delay, timeUntilRoundEnd - 100); // -100мс для гарантии

    // Запланировать следующий сигнал
    signalTimeout = setTimeout(() => {
      // Проверяем состояние СНОВА перед выполнением кода внутри таймаута
      if (state === "training") {
        const numSignals = Math.floor(Math.random() * 3) + 1; // 1, 2 или 3
        flashBackgroundAndBeep(numSignals);
        internalSchedule();
      }
      // Сброс ID после выполнения или выхода из-за состояния
      signalTimeout = null;
    }, adjustedDelay);
  })(); // Вызов IIFE
}

function updateTrainingTimer() {
  if (state === "training") {
    currentTimeMs = Math.max(0, roundEndTime - Date.now());
    updateTimeDisplays();

    if (currentTimeMs <= 0) {
      endRound();
    }
  } else if (state === "resting") {
    currentTimeMs = Math.max(0, restEndTime - Date.now());
    updateTimeDisplays();

    if (currentTimeMs <= 0) {
      if (currentRound < numberOfRounds) {
        startRound();
      } else {
        finishTraining();
      }
    }
  }
}

// --- Пауза ---
function pauseTraining() {
  if (state !== "training" && state !== "resting") return;

  // Сохраняем текущее состояние
  pausedState = state;

  if (state === "training") {
    pausedTimeRemaining = roundEndTime - Date.now();
    pausedEndTime = roundEndTime;
    pausedRound = currentRound;
  } else if (state === "resting") {
    pausedTimeRemaining = restEndTime - Date.now();
    pausedEndTime = restEndTime;
    pausedRound = currentRound;
  }

  // Останавливаем таймер
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  // Останавливаем сигналы
  if (signalTimeout) {
    clearTimeout(signalTimeout);
    signalTimeout = null;
  }

  // Меняем состояние
  state = "paused";
  setBodyState("paused");

  // Обновляем текст кнопки
  updatePauseButtonText();

  // Обновляем статус
  statusDisplay.textContent =
    pausedState === "training"
      ? `⏸ Пауза - Раунд ${currentRound} из ${numberOfRounds}`
      : "⏸ Пауза - Отдых";

  // Время остается на таймере
  updateTimeDisplays();
}

// --- Продолжить тренировку ---
function resumeTraining() {
  if (state !== "paused") return;

  if (pausedState === "training") {
    state = "training";
    roundEndTime = Date.now() + pausedTimeRemaining;
    currentTimeMs = pausedTimeRemaining;

    // Запускаем таймер
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTrainingTimer, 100);

    // Возобновляем сигналы
    scheduleNextSignal();

    setBodyState("training");
    statusDisplay.textContent = `Раунд ${currentRound} из ${numberOfRounds}`;
  } else if (pausedState === "resting") {
    state = "resting";
    restEndTime = Date.now() + pausedTimeRemaining;
    currentTimeMs = pausedTimeRemaining;

    // Запускаем таймер
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTrainingTimer, 100);

    setBodyState("resting");
    statusDisplay.textContent = "Отдых!";
  }

  // Сбрасываем переменные паузы
  pausedState = null;
  pausedTimeRemaining = 0;
  pausedEndTime = null;

  // Обновляем текст кнопки
  updatePauseButtonText();

  // Обновляем индикатор
  updateRoundIndicator();
  updateTimeDisplays();
}

function startRound() {
  if (currentRound >= numberOfRounds) {
    finishTraining();
    return;
  }

  currentRound++;
  state = "training";
  setBodyState("training");
  updateRoundDisplay();
  roundEndTime = Date.now() + roundTimeMs;
  currentTimeMs = roundTimeMs;
  updateTimeDisplays();
  playGong();
  scheduleNextSignal();
}

function endRound() {
  state = "resting";
  setBodyState("resting");
  restEndTime = Date.now() + restTimeMs;
  currentTimeMs = restTimeMs;
  statusDisplay.textContent = "Отдых!";
  updateRoundIndicator();
  playGong();
  if (signalTimeout) {
    clearTimeout(signalTimeout);
    signalTimeout = null;
  }
}

function finishTraining() {
  state = "finished";
  setBodyState("finished");
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (signalTimeout) {
    clearTimeout(signalTimeout);
    signalTimeout = null;
  }
  statusDisplay.textContent = `Тренировка завершена! Раундов: ${numberOfRounds}`;
  timerDisplay.textContent = "00:00";
  playGong();

  // Скрываем кнопку паузы при завершении
  if (pauseButton) {
    pauseButton.style.display = "none";
  }

  // Устанавливаем таймер для автоматического возврата
  finishTimeoutId = setTimeout(() => {
    if (state === "finished") {
      stopTraining();
    }
  }, 3000);
}

function startTraining() {
  // Создаём контекст, если его нет
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  // Разрешаем воспроизведение аудио на мобильных
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }

  // Инициализируем аудио при первом клике
  if (!gongAudio) {
    gongAudio = new Audio("./sounds/gong.mp3");
    gongAudio.volume = 0.8;
    gongAudio.load(); // Загружаем заранее
  }

  const roundTotalSecs =
    parseInt(roundMinutesInput.value) * 60 + parseInt(roundSecondsInput.value);
  const restTotalSecs =
    parseInt(restMinutesInput.value) * 60 + parseInt(restSecondsInput.value);
  const rounds = parseInt(roundsInput.value);

  // Обновляем проверку: rounds > 12
  if (
    isNaN(roundTotalSecs) ||
    isNaN(restTotalSecs) ||
    isNaN(rounds) ||
    roundTotalSecs <= 0 ||
    restTotalSecs < 0 ||
    rounds < 1 ||
    rounds > 12
  ) {
    alert(
      "Пожалуйста, введите корректное время для раунда, перерыва (не отрицательное) и количество раундов (от 1 до 12).",
    );
    return;
  }

  roundTimeMs = roundTotalSecs * 1000;
  restTimeMs = restTotalSecs * 1000;
  numberOfRounds = rounds;
  currentRound = 0;

  // Сбрасываем состояние паузы
  pausedState = null;
  pausedTimeRemaining = 0;

  // Показываем кнопку паузы
  if (pauseButton) {
    pauseButton.style.display = "flex";
    pauseButton.innerHTML = "⏸ Пауза";
  }

  settingsScreen.classList.add("hidden");
  trainingScreen.classList.remove("hidden");

  startRound();

  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(updateTrainingTimer, 100);
}

function stopTraining() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  if (signalTimeout) {
    clearTimeout(signalTimeout);
    signalTimeout = null;
  }
  // Очищаем таймер завершения при остановке вручную
  if (finishTimeoutId) {
    clearTimeout(finishTimeoutId);
    finishTimeoutId = null;
  }

  state = "idle";
  isSignalActive = false;
  pausedState = null;
  pausedTimeRemaining = 0;

  document.body.classList.remove("signal-active");
  setBodyState("idle");

  settingsScreen.classList.remove("hidden");
  trainingScreen.classList.add("hidden");

  // Показываем кнопку паузы (скрываем, если была скрыта)
  if (pauseButton) {
    pauseButton.style.display = "flex";
  }
}

// --- Функции для Popup ---
function openInfoPopup() {
  infoPopup.classList.remove("hidden");
  closePopupBtn.focus();
}

function closeInfoPopup() {
  infoPopup.classList.add("hidden");
  infoButton.focus();
}

// --- Обработчики событий ---
startButton.addEventListener("click", startTraining);
stopButton.addEventListener("click", stopTraining);
pauseButton.addEventListener("click", () => {
  if (state === "paused") {
    resumeTraining();
  } else if (state === "training" || state === "resting") {
    pauseTraining();
  }
});

// --- Обработчики событий для Popup ---
infoButton.addEventListener("click", openInfoPopup);
closePopupBtn.addEventListener("click", closeInfoPopup);

infoPopup.addEventListener("click", (event) => {
  if (event.target === infoPopup) {
    closeInfoPopup();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !infoPopup.classList.contains("hidden")) {
    closeInfoPopup();
  }
});

// --- Инициализация ---
// Устанавливаем начальное состояние
state = "idle";
setBodyState("idle");
updatePauseButtonText();

// Регистрация Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((registration) => {
        console.log("Service Worker зарегистрирован:", registration);
      })
      .catch((error) => {
        console.warn("Ошибка регистрации Service Worker:", error);
      });
  });
}