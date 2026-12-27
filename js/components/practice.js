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

  init({ onComplete, onExit }) {
    this.onComplete = onComplete;
    this.words = [];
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

    this.revealBtn.addEventListener('click', () => this.reveal());
    document.querySelectorAll('.diff-btn').forEach(btn => {
      btn.addEventListener('click', () => this.rate(btn.dataset.difficulty));
    });
    document.getElementById('practice-exit-btn').addEventListener('click', () => {
      if (this.index === 0 || confirm('Las palabras que ya marcaste quedan guardadas, pero la sesión no contará para tu racha. ¿Salir?')) {
        onExit();
      }
    });
  },

  start({ words, newCount }) {
    this.words = words;
    this.newCount = newCount;
    this.index = 0;
    this.counts = { easy: 0, intermediate: 0, difficult: 0 };
    this.startTime = Date.now();
    this.showWord();
  },

  showWord() {
    const word = this.words[this.index];
    this.progressText.textContent = `${this.index + 1} de ${this.words.length}`;
    this.progressFill.style.width = `${(this.index / this.words.length) * 100}%`;
    this.wordEnglish.textContent = word.english;
    this.wordCategory.textContent = this.CATEGORIES[word.category] || word.category;
    this.wordAnswer.classList.add('hidden');
    this.difficultySection.classList.add('hidden');
    this.revealBtn.classList.remove('hidden');

    // Reinicia la animación de entrada
    this.wordCard.classList.remove('animate-slide');
    void this.wordCard.offsetWidth;
    this.wordCard.classList.add('animate-slide');
  },

  reveal() {
    const word = this.words[this.index];
    this.wordMeaning.textContent = word.spanish;
    this.wordExample.textContent = word.example;
    this.wordAnswer.classList.remove('hidden');
    this.revealBtn.classList.add('hidden');
    this.difficultySection.classList.remove('hidden');
  },

  rate(difficulty) {
    StorageManager.rateWord(this.words[this.index].id, difficulty);
    this.counts[difficulty]++;
    this.index++;
    if (this.index < this.words.length) this.showWord();
    else this.complete();
  },

  complete() {
    const session = {
      wordsStudied: this.words.length,
      newWords: this.newCount,
      seconds: Math.round((Date.now() - this.startTime) / 1000)
    };
    StorageManager.saveSession(session);
    this.onComplete({ ...session, counts: this.counts });
  }
};

window.PracticeComponent = PracticeComponent;
