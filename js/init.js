﻿// responsável pela inicialização da aplicação
toastr.options = { positionClass: 'toast-bottom-right', timeOut: 2500, preventDuplicates: true, closeButton: true };

// Verifica se o usuário estava logado e restaura a sessão
async function initializeApp() {
  applyTheme(getInitialTheme(), false);
  configureDateLimits();
  setupAuthForms();
  setupOverlayAccessibility();
  setupMobileSidebarCloseBehavior();
  setupNovoRegistroEnhancements();
  applySidebarStateForViewport();

  const data = await loadFromStorage();
  if (data.success) {
    localStorage.setItem('exerciseHub_currentUser', JSON.stringify(currentUser));
    enterApp();
  } else {
    currentUser = null;
    localStorage.removeItem('exerciseHub_currentUser');
    resetNovoRegistroForm();
  }
}

// Inicializa o app quando a página carrega
document.addEventListener('DOMContentLoaded', () => {
  initializeApp().catch(err => console.error('Erro ao inicializar o app:', err));
});
