/**
 * Arquivo responsável pelo módulo de Histórico de Exercícios.
 * Nele estão as funções de filtragem, busca, ordenação, seleção e exibição
 * dos registros de treino realizados pelo usuário, além do cálculo de indicadores
 * resumidos e do suporte à exportação e manipulação dos dados do histórico.
 *
 * Esse módulo organiza os treinos registrados e facilita o acompanhamento da evolução do usuário.
 */
let selectedIds = new Set();

function formatExerciseDate(dateISO) {
  const dateObj = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(dateObj.getTime())) {
    return { full: dateISO, weekday: '' };
  }
  const full = dateObj.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const weekday = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', ''); // Remove '-feira' for brevity
  return { full, weekday };
}

function getIntensityClass(intensity) {
  if (intensity === 'Baixa') return 'int-baixa';
  if (intensity === 'Alta') return 'int-alta';
  return 'int-media';
}

async function loadHistorico() {
  const container = document.getElementById('historicoList');
  const response = await apiFetch('treinos.php?action=list', { method: 'GET' });

  if (!response.success) {
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-state-icon"><i class="fa-solid fa-triangle-exclamation"></i></span>
        <h3>Erro ao carregar histórico</h3>
        <p>${escapeHTML(response.message || 'Tente novamente mais tarde.')}</p>
      </div>
    `;
    return;
  }

  exercises = response.exercises || [];
  selectedIds = new Set(exercises.filter(ex => selectedIds.has(ex.id)).map(ex => ex.id));

  renderHistoricoList();
}

function renderHistoricoList() {
  const container = document.getElementById('historicoList');
  if (!container) return;

  if (exercises.length === 0) {
    document.getElementById('bulk-actions-bar').classList.add('d-none');
    container.innerHTML = `
      <div class="empty-state">
        <span class="empty-state-icon"><i class="fa-solid fa-inbox"></i></span>
        <h3>Nenhum treino registrado</h3>
        <p>Assim que você salvar sessões no app, o histórico vai aparecer aqui.</p>
      </div>
    `;
    return;
  }

  const sortedExercises = [...exercises].sort((a, b) => b.date.localeCompare(a.date));
  updateBulkActionsUI();

  container.innerHTML = sortedExercises.map((ex, index) => {
    const formatted = formatExerciseDate(ex.date);
    const safeType = escapeHTML(getExerciseTypeLabel(ex));
    const safeEquip = escapeHTML(ex.equip || 'Nenhum');
    const safeIntensity = escapeHTML(ex.intensity);
    const isChecked = selectedIds.has(ex.id);

    return `
      <div class="historico-item ${isChecked ? 'border-success' : ''}" style="display: flex; align-items: flex-start; gap: 15px;">
        <div class="pt-1">
          <input type="checkbox" class="form-check-input exercise-checkbox" 
                 ${isChecked ? 'checked' : ''} 
                 onclick="toggleSelection(${ex.id})">
        </div>
        <div class="historico-main">
          <p class="historico-date">${formatted.full} <small>${formatted.weekday}</small></p>
          <p class="historico-type">${safeType}</p>
          <div class="historico-tags">
            <span class="hist-tag"><i class="fa-regular fa-clock"></i> ${ex.duration} min</span>
            <span class="hist-tag"><i class="fa-solid fa-dumbbell"></i> ${safeEquip}</span>
            <span class="hist-tag ${getIntensityClass(ex.intensity)}"><i class="fa-solid fa-bolt"></i> ${safeIntensity}</span>
            ${Number.isFinite(ex.calories) ? `<span class="hist-tag"><i class="fa-solid fa-fire"></i> ${ex.calories} kcal</span>` : ''}
            ${ex.sessionGoal ? `<span class="hist-tag"><i class="fa-solid fa-bullseye"></i> ${escapeHTML(ex.sessionGoal)}</span>` : ''}
          </div>
          ${ex.notes ? `<p class="text-muted small mt-2 mb-0">${escapeHTML(ex.notes)}</p>` : ''}
        </div>
        <div class="historico-actions">
          <button class="btn btn-sm btn-outline-info" onclick="editarEx(${index})">Editar</button>
          <button class="btn btn-sm btn-outline-danger" onclick="removerEx(${ex.id})">Excluir</button>
        </div>
      </div>
    `;
  }).join('');
}

async function removerEx(id) {
  // Agora usamos o ID real do banco para a exclusão
  if (!confirm(`Deseja realmente excluir este registro do banco de dados?`)) return;
  
  const resultado = await apiFetch('treinos.php?action=delete', {
    method: 'POST',
    body: JSON.stringify({ id })
  });

  if (resultado.success) {
    toastr.success('Registro removido com sucesso!');
    await loadHistorico(); // Recarrega os dados atualizados do PHP
    if (typeof updateDashboardChart === 'function') updateDashboardChart();
    if (typeof carregarEstatisticas === 'function') carregarEstatisticas();
  } else {
    toastr.error(resultado.message || 'Erro ao remover registro.');
  }
}

function toggleSelection(id) {
  if (selectedIds.has(id)) {
    selectedIds.delete(id);
  } else {
    selectedIds.add(id);
  }
  updateBulkActionsUI();
  renderHistoricoList();
}

function toggleSelectAll() {
  const master = document.getElementById('masterCheckbox');
  if (master.checked) {
    exercises.forEach((ex) => selectedIds.add(ex.id));
  } else {
    selectedIds.clear();
  }
  updateBulkActionsUI();
  renderHistoricoList();
}

function updateBulkActionsUI() {
  const bar = document.getElementById('bulk-actions-bar');
  const countEl = document.getElementById('selected-count');
  const master = document.getElementById('masterCheckbox');
  
  if (exercises.length > 0) {
    bar.classList.remove('d-none');
    countEl.textContent = selectedIds.size;
    master.checked = selectedIds.size === exercises.length && exercises.length > 0;
  } else {
    bar.classList.add('d-none');
  }
}

async function removerExSelecionados() {
  if (selectedIds.size === 0) {
    toastr.warning('Selecione pelo menos um registro para excluir.');
    return;
  }

  if (!confirm(`Deseja excluir permanentemente os ${selectedIds.size} treinos selecionados?`)) return;

  const idsToDelete = [...selectedIds].filter(Boolean);
  if (idsToDelete.length === 0) {
    toastr.warning('Nenhum registro válido selecionado.');
    return;
  }

  for (const id of idsToDelete) {
    await apiFetch('treinos.php?action=delete', {
      method: 'POST',
      body: JSON.stringify({ id })
    });
  }

  selectedIds.clear();
  await loadHistorico();
  if (typeof updateDashboardChart === 'function') updateDashboardChart();
  if (typeof loadMetas === 'function') loadMetas();
  if (typeof carregarEstatisticas === 'function') carregarEstatisticas();
  toastr.success('Registros excluídos com sucesso!');
}

function editarEx(index) {
  const ex = exercises[index];
  if (!ex) return;

  document.getElementById('editExerciseIndex').value = String(index);
  document.getElementById('editDate').value = ex.date;
  document.getElementById('editType').value = getExerciseActivities(ex)[0] || ex.type;
  document.getElementById('editEquip').value = ex.equip || '';
  document.getElementById('editDuration').value = ex.duration;
  document.getElementById('editIntensity').value = ex.intensity;
  openOverlayById('editExerciseModal');
}

function fecharModalEdicao() {
  closeOverlayById('editExerciseModal');
}

async function salvarEdicaoExercicio() {
  const index = Number.parseInt(document.getElementById('editExerciseIndex').value, 10);
  if (!Number.isInteger(index) || !exercises[index]) {
    toastr.error('Registro inválido para edição');
    fecharModalEdicao();
    return;
  }

  const exercise = exercises[index];
  const payload = {
    id: exercise.id,
    date: document.getElementById('editDate').value,
    type: document.getElementById('editType').value,
    equip: document.getElementById('editEquip').value,
    duration: document.getElementById('editDuration').value,
    intensity: document.getElementById('editIntensity').value
  };
  const validation = validateExercisePayload(payload);
  if (!validation.valid) {
    toastr.error(validation.message);
    return;
  }

  const response = await apiFetch('treinos.php?action=update', {
    method: 'POST',
    body: JSON.stringify({
      id: payload.id,
      date: validation.data.date,
      type: validation.data.type,
      equip: validation.data.equip,
      duration: validation.data.duration,
      intensity: validation.data.intensity
    })
  });

  if (!response.success) {
    toastr.error(response.message || 'Erro ao atualizar registro.');
    return;
  }

  await loadHistorico();
  if (typeof updateDashboardChart === 'function') updateDashboardChart();
  if (typeof loadMetas === 'function') loadMetas();
  fecharModalEdicao();
  toastr.success('Registro atualizado com sucesso!');
}
