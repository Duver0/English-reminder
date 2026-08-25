const SummaryComponent = {
  init() {
    this.newSessionBtn = document.getElementById('new-session-btn');
    this.homeBtn = document.getElementById('home-btn');
  },
  
  show(summaryData) {
    // Show "Sesión Completada!" header
    const summaryHeader = document.getElementById('summary-header');
    if (summaryHeader) {
      summaryHeader.textContent = '¡Sesión Completada!';
      summaryHeader.className = 'summary-header-completed';
    }
    
    // Show words practiced
    document.getElementById('summary-words-practiced').textContent = `${summaryData.wordsStudied} palabras practicadas`;
    
    // Show duration
    document.getElementById('summary-time').textContent = `${summaryData.duration} min`;
    
    // Show streak from StorageManager
    const data = StorageManager.getData();
    document.getElementById('summary-streak').textContent = `${data.stats.currentStreak} días`;
    
    // Difficulty breakdown removed (no correct/incorrect answers)
    
    // Trigger confetti
    this.showConfetti();
  },
  
  showConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = '';
    
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    
    for (let i = 0; i < 50; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.top = Math.random() * 100 + '%';
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = Math.random() * 0.5 + 's';
      piece.style.animationDuration = (1 + Math.random() * 2) + 's';
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
      container.appendChild(piece);
    }
    
    setTimeout(() => container.innerHTML = '', 3000);
  }
};

window.SummaryComponent = SummaryComponent;