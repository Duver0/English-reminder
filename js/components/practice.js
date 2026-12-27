const PracticeComponent = {
  CATEGORIES: {
    greetings: 'Saludos', family: 'Familia', food: 'Comida', work: 'Trabajo',
    time: 'Tiempo', house: 'Casa', body: 'Cuerpo', clothing: 'Ropa',
    transport: 'Transporte', nature: 'Naturaleza', health: 'Salud',
    emotions: 'Emociones', technology: 'Tecnología', shopping: 'Compras',
    education: 'Educación', contractions: 'Contracciones', prepositions: 'Preposiciones',
    conjunctions: 'Conjunciones', pronouns: 'Pronombres', verbs: 'Verbos',
    nouns: 'Sustantivos', adjectives: 'Adjetivos', adverbs: 'Adverbios'
  },

  // Una palabra difícil vuelve a salir después de estas otras
  REPEAT_AFTER: 3,

  init({ onComplete, onRated, onExit }) {
    Object.assign(this, { onComplete, onRated });
    this.queue = [];
    this.progressText = document.getElementById('progress-text');
    this.progressFill = document.getElementById('progress-fill');
    this.wordCard = document.getElementById('word-card');
    this.wordCategory = document.getElementById('word-category');
    this.wordEnglish = document.getElementById('word-english');
    this.wordAnswer = document.getElementById('word-answer');
    this.wordMeaning = document.getElementById('word-meaning');
    this.wordExample = document.getElementById('word-example');
    this.revealBtn = document.getElementById('reveal-btn');
    this.difficultySection = document.getElementById('difficulty-section');
    this.timer = document.getElementById('pomodoro-timer');

    this.revealBtn.addEventListener('click', () => this.reveal());
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => this.rate(btn.dataset.difficulty));
    });
    document.getElementById('practice-exit-btn').addEventListener('click', () => {
      if (this.rated.size === 0 || confirm('Las palabras que ya marcaste quedan guardadas, pero la sesión no contará para tu racha. ¿Salir?')) {
        this.queue = [];
        onExit();
      }
    });
  },

  start({ words, newIds }) {
    this.queue = [...words];
    this.total = words.length;
    this.newIds = new Set(newIds);
    this.rated = new Set();
    this.counts = { easy: 0, intermediate: 0, difficult: 0 };
    this.startTime = Date.now();
    this.showWord();
  },

  hasPendingWords() {
    return this.queue.length > 0;
  },

  tick() {
    this.timer.textContent = Pomodoro.isBreakDue() ? 'Descanso listo' : Pomodoro.timeLeft();
  },

  showWord() {
    const word = this.queue[0];
    const learned = this.total - this.queue.length;
    let kind = 'Repaso';
    if (this.rated.has(word.id)) kind = 'Otra vez';
    else if (this.newIds.has(word.id)) kind = 'Nueva';

    this.progressText.textContent = `${learned} de ${this.total}`;
    this.progressFill.style.width = `${(learned / this.total) * 100}%`;
    this.wordEnglish.textContent = word.english;
    this.wordCategory.textContent = `${kind} · ${this.CATEGORIES[word.category] || word.category}`;
    this.wordAnswer.classList.add('hidden');
    this.difficultySection.classList.add('hidden');
    this.revealBtn.classList.remove('hidden');
    this.tick();

    // Reinicia la animación de entrada
    this.wordCard.classList.remove('animate-slide');
    void this.wordCard.offsetWidth;
    this.wordCard.classList.add('animate-slide');
  },

  reveal() {
    const word = this.queue[0];
    this.wordMeaning.textContent = word.spanish;
    this.wordExample.textContent = word.example;
    this.wordAnswer.classList.remove('hidden');
    this.revealBtn.classList.add('hidden');
    this.difficultySection.classList.remove('hidden');
  },

  rate(difficulty) {
    const word = this.queue.shift();
    // La primera respuesta decide cuándo vuelve la palabra en otra sesión;
    // las repeticiones de esta sesión son para terminar de aprenderla
    if (!this.rated.has(word.id)) {
      this.rated.add(word.id);
      this.counts[difficulty]++;
      StorageManager.rateWord(word.id, difficulty);
    }
    if (difficulty === 'difficult') this.queue.splice(this.REPEAT_AFTER, 0, word);

    if (this.queue.length === 0) {
      this.complete();
      return;
    }
    this.showWord();
    this.onRated();
  },

  complete() {
    const session = {
      wordsStudied: this.total,
      newWords: this.newIds.size,
      seconds: Math.round((Date.now() - this.startTime) / 1000)
    };
    StorageManager.saveSession(session);
    this.onComplete({ ...session, counts: this.counts });
  }
};

window.PracticeComponent = PracticeComponent;
