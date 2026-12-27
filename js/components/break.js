const BreakComponent = {
  init(onContinue) {
    this.time = document.getElementById('break-time');
    document.getElementById('break-skip-btn').addEventListener('click', onContinue);
  },

  show(hasPendingWords) {
    const done = Learning.stats(StorageManager.getData()).pomodorosToday;
    const long = Pomodoro.breakLength(done) === Pomodoro.LONG_BREAK_MS;
    document.getElementById('break-title').textContent = long ? 'Descanso largo' : 'Descanso';
    document.getElementById('break-desc').textContent =
      `Llevas ${done === 1 ? '1 pomodoro' : `${done} pomodoros`} hoy. Levántate, toma agua y descansa la vista.`;
    document.getElementById('break-skip-btn').textContent =
      hasPendingWords ? 'Saltar descanso y seguir' : 'Saltar descanso';
    this.tick();
  },

  tick() {
    this.time.textContent = Pomodoro.timeLeft();
  }
};

window.BreakComponent = BreakComponent;
