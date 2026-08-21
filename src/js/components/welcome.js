const WelcomeComponent = {
  init(onComplete) {
    this.onComplete = onComplete;
    this.nameInput = document.getElementById('name-input');
    this.startBtn = document.getElementById('start-btn');
    
    this.nameInput.addEventListener('input', () => this.validate());
    this.startBtn.addEventListener('click', () => this.submit());
    this.nameInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !this.startBtn.disabled) this.submit();
    });
  },
  
  validate() {
    const name = this.nameInput.value.trim();
    this.startBtn.disabled = name.length < 2;
  },
  
  submit() {
    const name = this.nameInput.value.trim();
    if (name.length < 2) return;
    
    // Initialize user data
    const data = StorageManager.initializeData(name);
    StorageManager.saveData(data);
    
    if (this.onComplete) this.onComplete(name);
  }
};

window.WelcomeComponent = WelcomeComponent;