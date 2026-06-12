// ==================== BIBLIOTECA + FILTROS + FAVORITOS ====================
function loadBiblioteca() {
  // No filters, display all exercises from the global 'biblioteca' array
  let exercisesToDisplay = [...biblioteca];

  document.getElementById('exerciseCount').textContent = `Exercícios encontrados: ${exercisesToDisplay.length}`;
  const container = document.getElementById('bibliotecaList');
  if (exercisesToDisplay.length === 0) {
    container.innerHTML = `
      <div class="col-12">
        <div class="empty-state">
          <span class="empty-state-icon"><i class="fa-solid fa-magnifying-glass"></i></span>
          <h3>Nenhum exercício cadastrado</h3>
          <p>A biblioteca de exercícios está vazia.</p>
        </div>
      </div>
    `;
    return;
  }
  container.innerHTML = exercisesToDisplay.map(ex => {
    const badgeClass = ex.difficulty === 'Fácil' ? 'badge-easy' : ex.difficulty === 'Média' ? 'badge-medium' : 'badge-hard';
    const safeName = escapeHTML(ex.name);
    const safeMuscle = escapeHTML(ex.muscle);
    const safeEquip = escapeHTML(ex.equip);
    return `
    <div class="col-md-4 col-lg-3">
      <div class="exercise-card" onclick="abrirModalExercicio(${ex.id})">
        <img src="${ex.gif}" alt="${safeName}">
        <h5 class="mt-2 mb-1">${safeName}</h5>
        <div class="exercise-tags">
          <span class="badge ${badgeClass}">${ex.difficulty}</span>
          <span class="badge bg-info">${safeMuscle}</span>
          <span class="badge bg-secondary">${safeEquip}</span>
        </div>
      </div>
    </div>
  `;
  }).join('');
}

function abrirModalExercicio(id) {
  const ex = biblioteca.find(e => e.id === id);
  if (!ex) return;
  const safeName = escapeHTML(ex.name);
  const safeMuscle = escapeHTML(ex.muscle);
  const safeSecondary = escapeHTML(ex.secondary);
  const safeEquip = escapeHTML(ex.equip);
  const safeLevel = escapeHTML(ex.level);
  const safeInstructions = escapeHTML(ex.instructions);
  const safeTips = escapeHTML(ex.tips);
  // Simplificação acadêmica: removidos blocos inline mais chamativos e padronizados em classes CSS.
  document.getElementById('modalExerciseContent').innerHTML = `
    <div class="text-center mb-3">
      <img src="${ex.gif}" alt="${safeName}" class="exercise-modal-image">
    </div>
    <h3 id="exerciseModalTitle" class="mb-2">${safeName}</h3>
    <div class="mb-3">
      <span class="badge ${ex.difficulty === 'Fácil' ? 'badge-easy' : ex.difficulty === 'Média' ? 'badge-medium' : 'badge-hard'}">${ex.difficulty}</span>
      <span class="badge bg-info">${safeMuscle}</span>
      <span class="badge bg-secondary">${safeEquip}</span>
      <span class="badge bg-success">${safeLevel}</span>
    </div>
    <div class="mb-3">
      <h5>Músculo Principal</h5>
      <p>${safeMuscle}</p>
      <h5>Músculos Secundários</h5>
      <p>${safeSecondary}</p>
    </div>
    <div class="exercise-detail-panel">
      <h5>Instruções</h5>
      <p style="white-space:pre-wrap;">${safeInstructions}</p>
    </div>
    <div class="exercise-detail-panel">
      <h5>Dicas</h5>
      <p>${safeTips}</p>
    </div>
  `;
  openOverlayById('exerciseModal');
}

function fecharModalExercicio() {
  closeOverlayById('exerciseModal');
}
