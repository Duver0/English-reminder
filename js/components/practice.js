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
  
  start(totalWords, newWordsCount, reviewWordsCount, preSelectedWords) {
    this.currentIndex = 0;
    this.results = [];
    this.startTime = Date.now();
    
    // Use pre-selected words if provided (from selector's Anki-style selection)
    if (preSelectedWords && preSelectedWords.length > 0) {
      this.wordsForSession = preSelectedWords;
      this.totalWords = this.wordsForSession.length;
      
      // Count actual new words: words from PREDEFINED_WORDS not previously stored in localStorage
      const data = StorageManager.getData();
      const studiedIds = data && data.words ? data.words.map(w => w.wordId) : [];
      this.newWordsCount = this.wordsForSession.filter(w => !studiedIds.includes(w.id)).length;
    } else {
      // Select words for this session with mix (original logic)
      const selectResult = this.selectWords(totalWords, newWordsCount, reviewWordsCount);
      this.wordsForSession = selectResult.words;
      this.newWordsCount = selectResult.newWordsCount;
    }
    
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
    
    // Track new words: only words from availableNew (PREDEFINED_WORDS not previously studied)
    // that are added in Step 1 and Step 4 count as "new". Steps 2-5 add existing words/repetitions.
    let newWordsCount = 0;
    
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
    
    // 1. New words (never studied) — from availableNew (PREDEFINED_WORDS not in data.words)
    const studiedIds = data && data.words ? data.words.map(w => w.wordId) : [];
    const availableNew = PREDEFINED_WORDS
      .filter(w => !studiedIds.includes(w.id))
      .sort(() => Math.random() - 0.5);
    
    // Step 1: Add new words from availableNew
    const beforeStep1 = result.length;
    addWords(availableNew, newCount);
    const step1NewWords = result.length - beforeStep1; // how many from availableNew were added
    newWordsCount += step1NewWords;
    
    // 2. Words pending review (overdue) — must exist in PREDEFINED_WORDS
    //     These are from data.words existing records, NOT new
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
    //     These are from data.words existing records, NOT new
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
    
    // Step 4: If still not enough words, fill with remaining words
    //     When newCount > 0: add from availableNew (only words not added in Step 1 count as new)
    //     When newCount = 0: fill with studied words from data.words not yet selected (NOT new)
    if (result.length < totalCount) {
      if (newCount > 0) {
        // Add from availableNew - only words not added in Step 1 count as new
        const beforeStep4 = result.length;
        addWords(availableNew, totalCount);
        const step4NewWords = result.length - beforeStep4;
        newWordsCount += step4NewWords;
      } else {
        // When newCount = 0, fill with studied words from data.words that haven't been selected
        // These are repetitions/existing, NOT new words
        if (data && data.words) {
          const studiedNotSelected = data.words
            .filter(w => !selectedIds.has(w.wordId))
            .sort(() => Math.random() - 0.5)
            .map(w => {
              const predefined = PREDEFINED_WORDS.find(p => p.id === w.wordId);
              return predefined ? { ...predefined, progress: w } : null;
            })
            .filter(Boolean);

          const beforeStep4 = result.length;
          addWords(studiedNotSelected, totalCount);
          // These are studied words, not new, so don't increment newWordsCount
        } else {
          // Fall back to Step 5 approach: any PREDEFINED_WORDS not yet selected
          const remaining = PREDEFINED_WORDS
            .filter(w => !selectedIds.has(w.id))
            .sort(() => Math.random() - 0.5);

          const beforeStep4 = result.length;
          addWords(remaining, totalCount);
          // These are existing words, not new, so don't increment newWordsCount
        }
      }
    }
    
    // Step 5: Last resort - only when allowing new words
    if (result.length < totalCount && newCount > 0) {
      const remaining = PREDEFINED_WORDS
        .filter(w => !selectedIds.has(w.id))
        .sort(() => Math.random() - 0.5);
      addWords(remaining, totalCount);
    }
    
    // Shuffle and return up to totalCount
    const shuffled = result.sort(() => Math.random() - 0.5).slice(0, totalCount);

    // Count actual new words: words from PREDEFINED_WORDS not previously stored in localStorage
    // This ensures newWordsCount accurately reflects truly new words, regardless of
    // how the selection algorithm distributed them across Steps 1-5
    const studiedIds = data && data.words ? data.words.map(w => w.wordId) : [];
    const actualNewWords = result.filter(w => !studiedIds.includes(w.id)).length;
    newWordsCount = actualNewWords;

    return { words: shuffled, newWordsCount };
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
    
    // Save progress (only word id, english/spanish looked up from PREDEFINED_WORDS)
    StorageManager.saveWordProgress(word.id);
    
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
      wordsStudied: this.results.length,
      duration: duration,
      completed: true,
      difficultyCounts: counts,
      newWordsCount: this.newWordsCount
    };
    
    StorageManager.saveSession(sessionData, this.newWordsCount);
    StorageManager.updateStreak();
    
    // Complete
    if (this.onComplete) {
      this.onComplete({
        wordsStudied: this.newWordsCount,
        totalWords: this.totalWords,
        duration: duration,
        difficultyCounts: counts
      });
    }
  }
};