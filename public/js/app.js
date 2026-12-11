(function () {
  'use strict';

  // ---- Buka / tutup sidebar (mobile) ----
  document.querySelectorAll('[data-toggle-nav]').forEach((el) => {
    el.addEventListener('click', () => document.body.classList.toggle('nav-open'));
  });

  // ---- Tutup pesan flash ----
  document.querySelectorAll('[data-dismiss]').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.alert').remove());
  });

  // ---- Tampilkan / sembunyikan password ----
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.querySelector(btn.dataset.togglePassword);
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Sembunyikan' : 'Tampilkan';
    });
  });

  // ---- Dialog konfirmasi hapus ----
  const dialog = document.getElementById('confirmDialog');
  if (!dialog) return;

  document.querySelectorAll('form[data-confirm]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      document.getElementById('confirmTitle').textContent = form.dataset.confirmTitle || 'Hapus data?';
      document.getElementById('confirmText').textContent = form.dataset.confirm;
      dialog.returnValue = '';
      dialog.showModal();

      dialog.addEventListener(
        'close',
        () => {
          if (dialog.returnValue === 'ok') form.submit();
        },
        { once: true }
      );
    });
  });
})();
