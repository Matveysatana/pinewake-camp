// A portfolio preview. Contact data stays in this form and is never sent or persisted.
export function enableRequest({ validate, summary, reset }) {
  const area = document.querySelector('.inquiry');
  const form = area.querySelector('form');
  const success = area.querySelector('.sent');
  const fields = [...form.querySelectorAll('[data-contact]')];
  const submit = form.querySelector('[type="submit"]');
  const next = success.querySelector('button');
  const title = success.querySelector('h2');
  const submitText = submit.textContent.trim();
  function message(field) {
    const value = field.value.trim();
    if (field.type === 'email') {
      if (!value) return 'Enter an email address';
      const [local, domain] = value.split('@');
      if (
        field.validity.typeMismatch ||
        !domain ||
        !domain.includes('.') ||
        local.length > 64 ||
        local.startsWith('.') ||
        local.endsWith('.') ||
        value.includes('..') ||
        !/\.[a-z]{2,}$/i.test(domain)
      )
        return 'Check the address, for example anna@example.com';
    } else {
      if (!value) return 'Enter a name';
      if (
        !/^\p{L}[\p{L}\p{M} ’'‑-]*$/u.test(value) ||
        value.replace(/[^\p{L}]/gu, '').length < 2
      )
        return 'Enter a name using letters, for example Anna';
    }
    return '';
  }
  function check(input) {
    const hint = message(input);
    input.setAttribute('aria-invalid', String(!!hint));
    document.getElementById(
      input.getAttribute('aria-describedby'),
    ).textContent = hint;
    return !hint;
  }
  fields.forEach((field) => {
    field.onblur = () => check(field);
    field.oninput = () => {
      if (field.hasAttribute('aria-invalid')) check(field);
    };
  });
  function startOver(clear = true) {
    success.hidden = true;
    form.hidden = false;
    fields.forEach((field) => {
      field.value = field.defaultValue;
      field.removeAttribute('aria-invalid');
      document.getElementById(
        field.getAttribute('aria-describedby'),
      ).textContent = '';
    });
    if (clear) reset?.();
  }
  next.onclick = () => {
    startOver();
    form.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'start' });
  };
  area.addEventListener('edit', () => {
    if (!success.hidden) startOver(false);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (form.inert || form.hidden) return;
    if (!validate()) return;
    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    const receipt = summary();
    submit.textContent = 'Preparing preview…';
    form.inert = true;
    form.setAttribute('aria-busy', 'true');
    setTimeout(() => {
      form.inert = false;
      form.removeAttribute('aria-busy');
      submit.textContent = submitText;
      form.hidden = true;
      success.querySelector('p').textContent = receipt;
      success.hidden = false;
      fields.forEach((f) => {
        f.value = f.defaultValue;
      });
      title.focus({ preventScroll: true });
      success.scrollIntoView({ block: 'center' });
    }, 520);
  });
}

export function goToRequest(dialog) {
  dialog.close();
  const target = document.querySelector('.inquiry');
  target.dispatchEvent(new Event('edit'));
  target.querySelector('form').focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start' });
}
