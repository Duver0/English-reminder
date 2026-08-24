const SelectorComponent = {
   init(onSelect) {
     this.onSelect = onSelect;
     this.sessionBtns = document.querySelectorAll('.session-btn');
     this.mixSlider = document.getElementById('mix-slider');
     this.mixValue = document.getElementById('mix-value');
     this.mixDescription = document.getElementById('mix-description');
     this.mixSection = document.getElementById('mix-section');
     this.selectedCount = 10;
     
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
           this.onSelect(this.selectedCount);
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
   
   updateMixSlider() {
     if (!this.mixSlider) return;
     
     // Max is the minimum of selectedCount and available new words
     this.mixSlider.max = this.selectedCount;
     
     // Preserve the current slider value if it's valid, otherwise set default
     // Default to 0 new words (all review) if slider hasn't been set, 
     // or keep current value if user already selected
     const defaultValue = this.mixSlider.value ? parseInt(this.mixSlider.value) : Math.min(5, this.selectedCount);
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
     document.getElementById('streak-text').textContent = `Racha: ${data.stats.currentStreak} días`;
     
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
     this.updateMixSlider();
   },
   
   getMixSettings() {
     const newWords = parseInt(this.mixSlider ? this.mixSlider.value : 5);
     const reviewWords = this.selectedCount - newWords;
     
     return {
       totalWords: this.selectedCount,
       newWords: Math.min(newWords, this.selectedCount),
       reviewWords: reviewWords
     };
   }
 };
 window.SelectorComponent = SelectorComponent;