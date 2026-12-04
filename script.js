(function () {
  'use strict';

  var STORAGE_KEY = 'kosinaja_penghuni_kontrak_v1';

  function setupMobileMenu() {
    var toggleBtn = document.getElementById('menu-toggle');
    var mobileMenu = document.getElementById('mobile-menu');
    if (!toggleBtn || !mobileMenu) return;

    function closeMenu(returnFocus) {
      mobileMenu.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      if (returnFocus) {
        toggleBtn.focus();
      }
    }

    toggleBtn.addEventListener('click', function () {
      var isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      mobileMenu.hidden = isOpen;
      toggleBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu(true);
      }
    });
  }

  function setupContractChecklist() {
    var boxes = document.querySelectorAll('.contract-checkbox');
    var countEl = document.getElementById('contract-count');
    var noteEl = document.getElementById('contract-note');
    var panelEl = document.getElementById('contract-status-panel');
    var resetBtn = document.getElementById('reset-contract-btn');

    if (!boxes.length) return;

    function loadSaved() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) {
        return {};
      }
    }

    function saveState(state) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        // Ignore storage restrictions
      }
    }

    function update() {
      var total = boxes.length;
      var checked = 0;
      var state = {};

      boxes.forEach(function (box) {
        var key = box.getAttribute('data-key');
        var item = box.closest('.contract-item');
        state[key] = box.checked;
        if (box.checked) checked += 1;
        if (item) item.classList.toggle('is-checked', box.checked);
      });

      if (countEl) countEl.textContent = checked + ' dari ' + total + ' komponen sudah dicek';
      if (resetBtn) resetBtn.disabled = checked === 0;
      if (panelEl) panelEl.classList.toggle('is-complete', checked === total);

      if (noteEl) {
        if (checked === 0) {
          noteEl.textContent = 'Belum ada komponen kontrak yang dicentang.';
        } else if (checked < total) {
          noteEl.textContent = 'Pastikan ' + (total - checked) + ' komponen lainnya tertulis jelas sebelum menandatangani kontrak.';
        } else {
          noteEl.textContent = 'Semua komponen utama kontrak sudah diperiksa. Simpan salinannya sebelum masuk kamar.';
        }
      }

      saveState(state);
    }

    var saved = loadSaved();
    boxes.forEach(function (box) {
      var key = box.getAttribute('data-key');
      if (saved && saved[key] === true) {
        box.checked = true;
      }
      box.addEventListener('change', update);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        boxes.forEach(function (box) {
          box.checked = false;
        });
        update();
      });
    }

    update();
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMobileMenu();
    setupContractChecklist();
  });
})();
