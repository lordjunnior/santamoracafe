(() => {
  const logo = document.querySelector('.brand');
  if (logo) {
    let blinkTimeout;
    const blink = () => {
      window.clearTimeout(blinkTimeout);
      logo.classList.add('is-blinking');
      blinkTimeout = window.setTimeout(() => logo.classList.remove('is-blinking'), 170);
    };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.setInterval(() => {
        blink();
        if (Math.random() > 0.72) window.setTimeout(blink, 280);
      }, 4000);
    }
    logo.addEventListener('mouseenter', blink);
    logo.addEventListener('focus', blink);
  }

  const form = document.querySelector('#quote-form');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const [year, month, day] = String(values.get('event-date')).split('-');
    const message = [
      'Olá, Santamora! Quero solicitar uma proposta de coffee break/evento.',
      '',
      `Empresa: ${values.get('company')}`,
      `Tipo de evento: ${values.get('event-type')}`,
      `Quantidade de pessoas: ${values.get('guests')}`,
      `Data: ${day}/${month}/${year}`,
      '',
      'Vim pelo site e gostaria de conversar sobre opções.'
    ].join('\n');
    window.open(`https://wa.me/5547996423875?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  });

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
