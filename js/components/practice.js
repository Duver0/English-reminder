const PracticeComponent = {
  init(onComplete) {
    this.onComplete = onComplete;
    this.currentWords = [];
    this.currentIndex = 0;
    this.results = [];
    this.startTime = null;
    this.wordsForSession = [];
    
    // DOM elements
    this.progressText = document.getElementById('progress-text');
    this.progressFill = document.getElementById('progress-fill');
    this.wordCard = document.getElementById('word-card');
    this.wordCategory = document.getElementById('word-category');
    this.wordEnglish = document.getElementById('word-english');
    this.revealBtn = document.getElementById('reveal-btn');
    this.wordMeaning = document.getElementById('word-meaning');
    this.wordExample = document.getElementById('word-example');
    this.difficultySection = document.getElementById('difficulty-section');
    
    // Event listeners
    this.revealBtn.addEventListener('click', () => this.reveal());
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => this.markDifficulty(btn.dataset.difficulty));
    });
  },
  
  start(totalWords, newWordsCount, reviewWordsCount) {
    this.currentIndex = 0;
    this.results = [];
    this.startTime = Date.now();
    
    // Select words for this session with mix
    this.wordsForSession = this.selectWords(totalWords, newWordsCount, reviewWordsCount);
    
    // Adjust totalWords to the actual number of words selected
    // (in case fewer words were available than requested)
    this.totalWords = this.wordsForSession.length;
    
    this.showCurrentWord();
  },
  
  selectWords(totalCount, newCount, reviewCount) {
    const data = StorageManager.getData();
    const now = new Date();
    const selectedIds = new Set();
    const result = [];
    
    // Helper to add words to result without duplicates
    const addWords = (words, count) => {
      for (const w of words) {
        if (result.length >= count) break;
        if (!selectedIds.has(w.id)) {
          selectedIds.add(w.id);
          result.push(w);
        }
      }
    };
    
    // 1. New words (never studied)
    const studiedIds = data && data.words ? data.words.map(w => w.wordId) : [];
    const availableNew = PREDEFINED_WORDS
      .filter(w => !studiedIds.includes(w.id))
      .sort(() => Math.random() - 0.5);
    
    addWords(availableNew, newCount);
    
    // 2. Words pending review (overdue) — must exist in PREDEFINED_WORDS
    const pendingReview = [];
    if (data && data.words) {
      data.words
        .filter(w => new Date(w.nextReview) <= now)
        .sort(() => Math.random() - 0.5)
        .forEach(w => {
          const predefined = PREDEFINED_WORDS.find(p => p.id === w.wordId);
          if (predefined && !selectedIds.has(predefined.id)) {
            pendingReview.push({ ...predefined, progress: w });
          }
        });
    }
    addWords(pendingReview, newCount + reviewCount);
    
    // 3. Fill remaining review slots with studied words not yet overdue
    if (data && data.words) {
      const studiedNotOverdue = data.words
        .filter(w => new Date(w.nextReview) > now)
        .sort(() => Math.random() - 0.5)
        .map(w => {
          const predefined = PREDEFINED_WORDS.find(p => p.id === w.wordId);
          return predefined ? { ...predefined, progress: w } : null;
        })
        .filter(Boolean);
      
      addWords(studiedNotOverdue, newCount + reviewCount);
    }
    
    // 4. If still not enough words, fill with any remaining new/available words
    if (result.length < totalCount) {
      addWords(availableNew, totalCount);
    }
    
    // 5. Last resort: fill with any PREDEFINED_WORDS not yet selected
    if (result.length < totalCount) {
      const remaining = PREDEFINED_WORDS
        .filter(w => !selectedIds.has(w.id))
        .sort(() => Math.random() - 0.5);
      addWords(remaining, totalCount);
    }
    
    // Shuffle and return up to totalCount
    return result.sort(() => Math.random() - 0.5).slice(0, totalCount);
  },
  
  showCurrentWord() {
    if (this.currentIndex >= this.wordsForSession.length || this.totalWords === 0) {
      this.complete();
      return;
    }
    
    const word = this.wordsForSession[this.currentIndex];
    
    // Update progress
    this.progressText.textContent = `${this.currentIndex + 1}/${this.totalWords}`;
    this.progressFill.style.width = `${((this.currentIndex) / this.totalWords) * 100}%`;
    
    // Show word
    this.wordCard.classList.add('animate-slide');
    this.wordEnglish.textContent = word.english;
    this.wordCategory.textContent = this.getCategoryName(word.category);
    
    // Reset reveal state
    this.wordMeaning.classList.remove('visible');
    this.wordExample.classList.remove('visible');
    this.difficultySection.classList.remove('visible');
    this.revealBtn.style.display = 'block';
    this.revealBtn.textContent = '¿Qué significa?';
    
    // Remove animation class after it plays
    setTimeout(() => this.wordCard.classList.remove('animate-slide'), 300);
  },
  
  getCategoryName(category) {
    const names = {
      greetings: 'Saludos', family: 'Familia', food: 'Comida', work: 'Trabajo',
      time: 'Tiempo', house: 'Casa', body: 'Cuerpo', clothing: 'Ropa',
      transport: 'Transporte', nature: 'Naturaleza', health: 'Salud',
      emotions: 'Emociones', technology: 'Tecnología', shopping: 'Compras',
      education: 'Educación'
    };
    return names[category] || category;
  },
  
  reveal() {
    const word = this.wordsForSession[this.currentIndex];
    
    this.wordMeaning.textContent = word.spanish;
    this.wordExample.textContent = `"${word.example}"`;
    
    this.wordMeaning.classList.add('visible', 'animate-flip');
    this.wordExample.classList.add('visible', 'animate-fade-in');
    this.difficultySection.classList.add('visible', 'animate-fade-in');
    
    this.revealBtn.style.display = 'none';
  },
  
  markDifficulty(difficulty) {
    const word = this.wordsForSession[this.currentIndex];
    
    // Save progress
    StorageManager.saveWordProgress(word.id, difficulty, word.example);
    
    // Track result
    this.results.push({
      wordId: word.id,
      english: word.english,
      spanish: word.spanish,
      difficulty: difficulty,
      category: word.category
    });
    
    // Update progress bar
    this.progressFill.style.width = `${((this.currentIndex + 1) / this.totalWords) * 100}%`;
    
    // Next word
    this.currentIndex++;
    
    setTimeout(() => this.showCurrentWord(), 100);
  },
  
  complete() {
    const duration = Math.round((Date.now() - this.startTime) / 60000); // minutes
    
    // Count difficulties
    const counts = { easy: 0, intermediate: 0, difficult: 0 };
    this.results.forEach(r => counts[r.difficulty]++);
    
    // Save session
    const sessionData = {
      wordsStudied: this.results.map(r => r.wordId),
      duration: duration,
      completed: true,
      difficultyCounts: counts
    };
    
    StorageManager.saveSession(sessionData);
    StorageManager.updateStreak();
    
    // Complete
    if (this.onComplete) {
      this.onComplete({
        wordsStudied: this.results.length,
        duration: duration,
        difficultyCounts: counts
      });
    }
  }
};

window.PracticeComponent = PracticeComponent;