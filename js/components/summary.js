const SummaryComponent = {
  init() {
    this.newSessionBtn = document.getElementById('new-session-btn');
    this.homeBtn = document.getElementById('home-btn');
  },
  
  show(summaryData) {
    // Update stats
    // document.getElementById('summary-total-words').textContent = summaryData.wordsStudied;  // ELIMINAR ESTA LÍNEA
    
    const data = StorageManager.getData();
    const totalWords = data?.stats?.totalWordsLearned || data?.words.length || 0;
    document.getElementById('summary-total-words').textContent = totalWords;
    
    document.getElementById('summary-time').textContent = `${summaryData.duration} min`;
    document.getElementById('summary-streak').textContent = `${data.stats.currentStreak} días`;
    
    // Difficulty breakdown
    document.getElementById('summary-easy').textContent = summaryData.difficultyCounts.easy;
    document.getElementById('summary-medium').textContent = summaryData.difficultyCounts.intermediate;
    document.getElementById('summary-hard').textContent = summaryData.difficultyCounts.difficult;
    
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