const SummaryComponent = {
  show({ wordsStudied, newWords, seconds, counts }) {
    const stats = Learning.stats(StorageManager.getData());
    const set = (id, value) => { document.getElementById(id).textContent = value; };

    set('summary-message', counts.difficult > 0
      ? 'Las palabras difíciles volverán en tu próxima sesión.'
      : 'Buen trabajo, ninguna te pareció difícil.');
    set('summary-total-words', wordsStudied);
    set('summary-new-words', newWords);
    set('summary-time', seconds < 60 ? `${seconds} s` : `${Math.round(seconds / 60)} min`);
    set('summary-streak', stats.streak === 1 ? '1 día' : `${stats.streak} días`);
    set('summary-easy', counts.easy);
    set('summary-intermediate', counts.intermediate);
    set('summary-difficult', counts.difficult);
    const breakDue = Pomodoro.isBreakDue();
    set('summary-pomodoro', breakDue
      ? '¡Completaste un pomodoro! Te ganaste un descanso.'
      : `A este pomodoro le quedan ${Pomodoro.timeLeft()}. Aprovéchalo con otra ronda.`);
    set('new-session-btn', breakDue ? 'Tomar descanso' : 'Otra ronda de palabras');
    this.showConfetti();
  },

  showConfetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const container = document.getElementById('confetti-container');
    const colors = ['#2563EB', '#10B981', '#F59E0B', '#EF4444'];
    container.replaceChildren(...Array.from({ length: 50 }, () => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      piece.style.animationDuration = `${1.5 + Math.random() * 1.5}s`;
      return piece;
    }));
    setTimeout(() => container.replaceChildren(), 3500);
  }
};

window.SummaryComponent = SummaryComponent;
