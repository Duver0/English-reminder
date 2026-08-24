Task completed: Fixed slider in selector.js to respect available new words from localStorage.

Changes made to /home/duver-betancur/Training/English-reminder/js/components/selector.js:

1. **show() method** (lines 101-109): Added calculation of available new words:
   - `totalWordPool = 300` (total words in learning pool)
   - `studiedWords = data.words.length` (words already studied from localStorage)
   - `availableNewWords = Math.max(0, 300 - studiedWords)`
   - `this.selectedCount = Math.min(10, availableNewWords)` (caps session size to available words)

2. **updateMixSlider() method**: Already correctly uses `this.selectedCount` as slider max, which is now properly capped.

3. **getMixSettings() method**: Added `Math.min(newWords, this.selectedCount)` to ensure newWords never exceeds selection.

The slider now works as specified:
- 0/300 studied → max 10 new words selectable
- 295/300 studied → max 5 new words selectable  
- 300/300 studied → max 0 new words (cannot select new words)