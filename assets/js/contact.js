/* Mom Made Rasoi · version 3 · contact page
   The site has no server, so the form checks the fields and opens the visitor's email app
   with the message ready to send to mommaderasoi@gmail.com. Nothing is stored or sent anywhere else. */
(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const err = document.getElementById('formError');
  const done = document.getElementById('formDone');
  const TO = 'mommaderasoi@gmail.com';

  const fail = (field, msg) => {
    err.textContent = msg; err.hidden = false;
    field.setAttribute('aria-invalid', 'true'); field.focus();
  };
  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); err.hidden = true; });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); err.hidden = true;
    const f = form.elements;
    const name = f.name.value.trim(), email = f.email.value.trim(), phone = f.phone.value.trim(), msg = f.message.value.trim();
    const topic = (form.querySelector('input[name="topic"]:checked') || {}).value || 'A question';
    if (!name) return fail(f.name, 'Please add your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(f.email, 'Please add a valid email address.');
    if (phone && !/^[+\d][\d\s-]{7,}$/.test(phone)) return fail(f.phone, 'Please check the phone number.');
    if (msg.length < 5) return fail(f.message, 'Please write a short message.');
    const subject = `${topic}: message from ${name}`;
    const body = `${msg}\n\nName: ${name}\nEmail: ${email}${phone ? `\nPhone: ${phone}` : ''}`;
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    done.hidden = false;
  });
})();
