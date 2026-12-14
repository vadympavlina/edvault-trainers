// Only read the level definitions for trainers with a saved result.
// Use the same level IDs and completion threshold as the trainer reports.
const trainerProgress = (() => {
  const sources = {
    'mouse-trainer': ['mouse', 'mousetrainer'],
    'files-trainer': ['files', 'filestrainer'],
    'hotkeys-trainer': ['hotkeys', 'hotkeystrainer'],
    'safety-trainer': ['safety', 'safetytrainer'],
    'typing-trainer': ['typing', 'typingtrainer'],
    'color-trainer': ['coloreye', 'colortrainer'],
    'pen-trainer': ['pentrainer', 'pentrainer'],
    'uiux-trainer': ['uiux', 'uiuxtrainer'],
    'network-trainer': ['network', 'networktrainer'],
    robot: ['robot', 'robot-app']
  };
  const savedKey = id => 'edvault-' + sources[id][0];
  let revision = 0;
  async function update(el, version) {
    const id = el.dataset.progress;
    let done = 0, total = Number(el.dataset.total);
    try {
      const saved = JSON.parse(localStorage.getItem(savedKey(id)));
      if (saved?.best) {
        const typing = id === 'typing-trainer';
        const file = typing ? 'lessons' : 'levels';
        const { LEVELS } = await import('../'+sources[id][1]+'/js/'+file+'.js');
        if (revision !== version) return;
        const groups = typing ? ['uk','en'].map(k=>[LEVELS[k],saved.best[k]]) : [[LEVELS,saved.best]];
        total = 0;
        for (const [levels, best] of groups) {
          total += levels.length;
          done += levels.filter(l => best?.[l.id]?.stars >= 1).length;
        }
      }
      el.innerHTML = '<span>Пройдено '+done+' з '+total+'</span><progress max="'+total+'" value="'+done+'" aria-label="Пройдено рівнів"></progress>';
    } catch {
      el.textContent = 'Прогрес недоступний';
    }
  }
  function refresh() {
    const version = ++revision;
    document.querySelectorAll('[data-progress]').forEach(el=>update(el,version));
  }
  return { refresh, watches: key=>Object.keys(sources).some(id=>savedKey(id)===key) };
})();
