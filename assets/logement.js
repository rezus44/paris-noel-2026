/* Private accommodation notes: no network requests and no external address URLs. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const panel = $('home-js');
  if (!panel) return;
  const fields = ['adresse', 'horaires', 'acces'];
  const key = 'paris-local-logement-v2';
  const legacyKeys = ['paris-local-adresse', 'paris-local-horaires'];
  const message = text => { $('status').textContent = text; };
  const refresh = () => { $('copy-address').disabled = !$('adresse').value.trim(); };
  const hideConfirm = () => { $('clear-confirm').hidden = true; };
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      const notes = JSON.parse(stored);
      if (!notes || typeof notes !== 'object') throw Error('Invalid local notes');
      fields.forEach(id => { $(id).value = typeof notes[id] === 'string' ? notes[id] : ''; });
    } else {
      // Read older local notes without changing them until the user saves.
      $('adresse').value = localStorage.getItem(legacyKeys[0]) || '';
      $('horaires').value = localStorage.getItem(legacyKeys[1]) || '';
    }
  } catch (e) {
    message('Impossible de lire les informations locales. Vérifiez le stockage du navigateur.');
  }
  panel.hidden = false;
  refresh();
  fields.forEach(id => $(id).addEventListener('input', () => {
    hideConfirm(); refresh(); message('Modifications non enregistrées.');
  }));
  $('save').addEventListener('click', () => {
    hideConfirm();
    try {
      const notes = Object.fromEntries(fields.map(id => [id, $(id).value]));
      localStorage.setItem(key, JSON.stringify(notes));
      // Remove only the two former accommodation keys, not other local data.
      legacyKeys.forEach(k => localStorage.removeItem(k));
      message('Informations enregistrées sur cet appareil uniquement.');
    } catch (e) {
      message('Sauvegarde locale impossible. Les informations affichées ne sont pas garanties après fermeture.');
    }
  });
  $('copy-address').addEventListener('click', async () => {
    const address = $('adresse').value.trim();
    if (!address) return;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw Error('Clipboard unavailable');
      await navigator.clipboard.writeText(address);
      message('Adresse copiée dans le presse-papiers.');
    } catch (e) {
      $('adresse').focus(); $('adresse').select();
      message('Adresse sélectionnée. Utilisez la commande Copier de votre appareil.');
    }
  });
  $('clear-home').addEventListener('click', () => {
    $('clear-confirm').hidden = false;
    message('');
    $('cancel-clear').focus();
  });
  $('cancel-clear').addEventListener('click', () => { hideConfirm(); $('clear-home').focus(); });
  $('confirm-clear').addEventListener('click', () => {
    try {
      // Delete older notes first: if anything fails, don't signal success.
      legacyKeys.forEach(k => localStorage.removeItem(k));
      localStorage.removeItem(key);
      fields.forEach(id => { $(id).value = ''; });
      hideConfirm(); refresh();
      message('Informations du logement effacées de cet appareil.');
      $('adresse').focus();
    } catch (e) {
      message('Impossible d’effacer les informations locales. Réessayez ou effacez les données du site dans les réglages du navigateur.');
    }
  });
})();
