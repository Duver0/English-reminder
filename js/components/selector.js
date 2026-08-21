const SelectorComponent = {
  init(onSelect) {
    this.onSelect = onSelect;
    this.sessionBtns = document.querySelectorAll('.session-btn');
    
    this.sessionBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const count = parseInt(btn.dataset.count);
        if (this.onSelect) this.onSelect(count);
      });
    });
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
  }
};

window.SelectorComponent = SelectorComponent;