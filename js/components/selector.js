const SelectorComponent = {
   init(onSelect) {
      this.onSelect = onSelect;
      this.sessionBtns = document.querySelectorAll('.session-btn');
      this.mixSlider = document.getElementById('mix-slider');
      this.mixValue = document.getElementById('mix-value');
      this.mixDescription = document.getElementById('mix-description');
      this.mixSection = document.getElementById('mix-section');
      this.selectedCount = 10;
      this.selectedWords = [];
      
      this.sessionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          // Remove active from all
          this.sessionBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          
          this.selectedCount = parseInt(btn.dataset.count);
          this.updateMixSlider();
        });
      });
      
      if (this.mixSlider) {
        this.mixSlider.addEventListener('input', () => this.updateMixDisplay());
      }
      
      // Start session button
      this.startBtn = document.getElementById('start-session-btn');
      if (this.startBtn) {
        this.startBtn.addEventListener('click', () => {
          if (this.onSelect) {
            const data = StorageManager.getData();
            const mixSliderValue = this.mixSlider ? parseInt(this.mixSlider.value) : 5;
            const predefinedWords = window.PREDEFINED_WORDS || [];
            const localStorageWords = data ? data.words : [];
            
            // Call StorageManager.selectWordsForSession when the session starts
            // This uses the Anki-style selection algorithm to pick words
            const selectedWords = StorageManager.selectWordsForSession(
              this.selectedCount,
              mixSliderValue,
              localStorageWords,
              predefinedWords
            );
            
            this.selectedWords = selectedWords;
            
            // Get mix settings (which also selects words via the algorithm)
            const mixSettings = this.getMixSettings();
            
            // Pass the selected words and mix settings to the practice component
            this.onSelect({
              words: selectedWords,
              mixSettings: mixSettings
            });
          }
        });
      }
      
      // Set default active
      if (this.sessionBtns.length > 0) {
        this.sessionBtns[0].classList.add('active');
      }
      
      // Settings button
      const settingsBtn = document.getElementById('settings-btn');
      if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
          if (window.App) {
            window.App.showScreen('settings');
          }
        });
      }
    },
    
    updateMixSlider(availableNewWords) {
      if (!this.mixSlider) return;
      
      // Max is the minimum of selectedCount and available new words
      this.mixSlider.max = Math.min(this.selectedCount, availableNewWords);
      
      // Preserve the current slider value if it's valid, otherwise set default
      // Default to 0 new words (all review) if slider hasn't been set, 
      // or keep current value if user already selected
      const defaultValue = this.mixSlider.value ? parseInt(this.mixSlider.value) : Math.min(5, this.mixSlider.max);
      this.mixSlider.value = defaultValue;
      
      this.updateMixDisplay();
    },
    
    updateMixDisplay() {
      const newCount = parseInt(this.mixSlider.value);
      const reviewCount = this.selectedCount - newCount;
      
      this.mixValue.textContent = newCount;
      
      if (newCount === 0) {
        this.mixDescription.textContent = `${reviewCount} repeticiones`;
      } else if (reviewCount === 0) {
        this.mixDescription.textContent = `${newCount} palabras nuevas`;
      } else {
        this.mixDescription.textContent = `${reviewCount} repeticiones + ${newCount} nuevas`;
      }
    },
    
    show() {
      const data = StorageManager.getData();
      if (!data) return;
      
      // Update greeting
      document.getElementById('greeting').textContent = `Hola, ${data.user.name}`;
      
      // Update streak
      document.getElementById('streak-text').textContent = `Racha: ${data.stats.currentStreak} days`;
      
      // Calculate and show debts
      const debts = StorageManager.calculateDebts();
      const debtAlert = document.getElementById('debt-alert');
      
      if (debts > 0) {
        debtAlert.classList.add('visible');
        document.getElementById('debt-text').textContent = `Tienes ${debts} sesión(es) pendiente(s)`;
      } else {
        debtAlert.classList.remove('visible');
      }
      
      // Calculate available new words (words not yet studied)
      // Total word pool is 300 words. New words = total - studied words.
      const totalWordPool = 300;
      const studiedWords = data.words ? data.words.length : 0;
      const availableNewWords = Math.max(0, totalWordPool - studiedWords);
      
      // Limit selectedCount to available new words
      this.selectedCount = Math.min(10, availableNewWords);
      this.updateMixSlider(availableNewWords);
    },
    
    getMixSettings() {
      const data = StorageManager.getData();
      const totalWordPool = 300;
      const studiedWords = data ? (data.words ? data.words.length : 0) : 0;
      const availableNewWords = Math.max(0, totalWordPool - studiedWords);
      
      const newWords = parseInt(this.mixSlider ? this.mixSlider.value : 5);
      const validatedNewWords = Math.min(newWords, availableNewWords, this.selectedCount);
      const reviewWords = this.selectedCount - validatedNewWords;
      
      // Call StorageManager.selectWordsForSession to get actual word objects
      // using the Anki-style selection algorithm
      const predefinedWords = window.PREDEFINED_WORDS || [];
      const localStorageWords = data ? data.words : [];
      const selectedWords = StorageManager.selectWordsForSession(
        this.selectedCount,
        validatedNewWords,
        localStorageWords,
        predefinedWords
      );
      
      return {
        totalWords: this.selectedCount,
        newWords: validatedNewWords,
        reviewWords: reviewWords,
        selectedWords: selectedWords
      };
    }
   };
   
   window.SelectorComponent = SelectorComponent;