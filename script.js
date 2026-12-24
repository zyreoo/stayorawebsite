var WEB3FORMS_KEY = '743c4f58-3eff-4f2c-b148-34009b2b40f5';

(function () {
  var isRo = document.documentElement.lang === 'ro';

  // Line under the header once the page is scrolled.
  function initHeader() {
    var bar = document.querySelector('.site-header');
    if (!bar) return;
    function update() { bar.classList.toggle('is-scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initContactForm() {
    var form = document.querySelector('.contact-form');
    if (!form) return;
    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.form-status');

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var data = new FormData(form);
      var name = String(data.get('name') || '').trim();
      var email = String(data.get('email') || '').trim();
      var message = String(data.get('message') || '').trim();

      if (!name || !email || !message) {
        status.textContent = isRo ? 'Te rugăm să completezi toate câmpurile.' : 'Please complete all fields.';
        return;
      }
      if (data.get('website')) return; // honeypot

      button.disabled = true;
      status.textContent = isRo ? 'Se trimite...' : 'Sending...';
      try {
        var body = new FormData();
        body.append('access_key', WEB3FORMS_KEY);
        body.append('subject', '[Contact] ' + name);
        body.append('from_name', 'Stayora Contact');
        body.append('name', name);
        body.append('email', email);
        body.append('message', message);
        var res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: body });
        var result = await res.json();
        if (!res.ok) throw new Error(result.message);
        form.reset();
        status.textContent = isRo ? 'Mesaj trimis. Îți răspundem în curând.' : 'Message sent. We\'ll get back to you soon.';
      } catch (err) {
        status.textContent = isRo ? 'Mesajul nu a putut fi trimis. Încearcă din nou.' : 'Could not send message. Please try again.';
      } finally {
        button.disabled = false;
      }
    });
  }

  initHeader();
  initContactForm();
})();
