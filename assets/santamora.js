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

  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  const setMobileMenu = (open) => {
    if (!navToggle || !mobileMenu) return;
    mobileMenu.hidden = !open;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  navToggle?.addEventListener('click', () => setMobileMenu(mobileMenu.hidden));
  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMobileMenu(false);
  });
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (mobileMenu && !mobileMenu.hidden && !event.target.closest('.mobile-menu, .nav-toggle')) {
      setMobileMenu(false);
    }
  });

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

  const orderTabs = [...document.querySelectorAll('[data-order-tab]')];
  const orderPanels = [...document.querySelectorAll('[data-order-panel]')];
  const summary = document.querySelector('#order-summary');
  let activeOrder = 'rapido';
  let companyGuestsTouched = false;

  const formatDate = (value) => {
    if (!value) return 'A definir';
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  };

  const valueOf = (selector) => document.querySelector(selector)?.value.trim() || '';
  const getQuickItems = () => [...document.querySelectorAll('.quick-item')]
    .map((item) => ({ name: item.dataset.product, quantity: Number(item.querySelector('[data-quantity]').value) }))
    .filter((item) => item.quantity > 0);

  const getBoxItems = () => [...document.querySelectorAll('.flavor-row')]
    .map((row) => ({ name: row.dataset.flavor, quantity: Number(row.querySelector('[data-box-quantity]').value) }))
    .filter((item) => item.quantity > 0);

  const currentOrder = () => {
    if (activeOrder === 'rapido') {
      const items = getQuickItems();
      const count = items.reduce((sum, item) => sum + item.quantity, 0); return { ready: items.length > 0, title: count === 1 ? "1 item selecionado" : count + " itens selecionados", detail: items.map((item) => `${item.quantity}× ${item.name}`).join(' · ') };
    }
    if (activeOrder === 'caixa') {
      const size = document.querySelector('[name="box-size"]:checked')?.value || '';
      const items = getBoxItems();
      const note = valueOf('#gift-note');
      const total = items.reduce((sum, item) => sum + item.quantity, 0);
      const ready = Boolean(size || items.length || note);
      const detail = size ? (total === Number(size) ? `Caixa completa · ${total} unidades` : total ? `${total} de ${size} unidades · faltam ${Number(size) - total}` : `Escolha até ${size} doces`) : `${total} unidade${total === 1 ? '' : 's'} escolhida${total === 1 ? '' : 's'} · escolha o tamanho`;
      return { ready, title: size ? `Caixa com ${size} unidades` : 'Sua caixa presenteável', detail: `${detail}${note ? ' · cartão personalizado' : ''}` };
    }
    if (activeOrder === 'empresa') {
      const guests = document.querySelector('#company-guests').value;
      const company = valueOf('#company-name');
      const city = valueOf('#company-city');
      const date = valueOf('#company-event-date');
      const format = document.querySelector('[name="service-format"]:checked')?.value || '';
      const ready = Boolean(companyGuestsTouched || company || city || date || format);
      const amount = Number(guests) >= 300 ? '300+' : guests;
      return { ready, title: `Orçamento: coffee break para ${amount} pessoas`, detail: [company, city, format].filter(Boolean).join(' · ') || 'Informe os detalhes do encontro no WhatsApp' };
    }
    const type = valueOf('#celebration-type');
    const guests = valueOf('#celebration-guests');
    const date = valueOf('#celebration-date');
    const services = [...document.querySelectorAll('[name="celebration-service"]:checked')].map((item) => item.value);
    const ready = Boolean(type || guests || date || services.length);
    return { ready, title: type ? `Orçamento: ${type.toLowerCase()}` : 'Planejamento de festa', detail: [guests ? `${guests} convidados` : '', services.join(', ')].filter(Boolean).join(' · ') || 'Conte o que está imaginando para sua festa' };
  };

  const updateSummary = () => {
    if (!summary) return;
    const order = currentOrder();
    summary.hidden = !order.ready;
    if (!order.ready) return;
    summary.querySelector('[data-summary-title]').textContent = order.title;
    summary.querySelector('[data-summary-detail]').textContent = order.detail;
  };

  const updateBoxCapacity = () => {
    const size = Number(document.querySelector('[name="box-size"]:checked')?.value || 0);
    let remaining = size;
    const rows = [...document.querySelectorAll('.flavor-row')];
    rows.forEach((row) => {
      const output = row.querySelector('[data-box-quantity]');
      const quantity = Number(output.value);
      const allowed = Math.min(quantity, remaining);
      output.value = String(allowed);
      remaining -= allowed;
      row.querySelector('[data-box-change="-1"]').disabled = allowed === 0;
      row.querySelector('[data-box-change="1"]').disabled = !size || remaining === 0;
    });
    const count = size - remaining;
    rows.forEach((row) => { row.querySelector('[data-box-change="1"]').disabled = !size || count >= size; });
    const hint = document.querySelector('[data-box-count]');
    if (hint) hint.textContent = size ? `${count} de ${size} unidades escolhidas${count === size ? ' · caixa completa' : ` · faltam ${size - count}`}` : 'Selecione o tamanho da caixa para começar.';
    updateSummary();
  };

  orderTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      activeOrder = tab.dataset.orderTab;
      orderTabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
      });
      orderPanels.forEach((panel) => {
        const selected = panel.dataset.orderPanel === activeOrder;
        panel.hidden = !selected;
        panel.classList.toggle('is-active', selected);
      });
      updateSummary();
    });
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? orderTabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + orderTabs.length) % orderTabs.length;
      orderTabs[next].focus();
      orderTabs[next].click();
    });
  });

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-order-open], .product-image');
    if (!link) return;
    const imageLabel = link.getAttribute('aria-label') || '';
    const orderType = link.dataset.orderOpen || (imageLabel.includes('doces finos') ? 'festa' : imageLabel.includes('caixa') ? 'caixa' : 'rapido');
    const destination = orderTabs.find((tab) => tab.dataset.orderTab === orderType);
    destination?.click();
    const orderItem = link.dataset.orderItem || (imageLabel.includes('bolos e tortas') ? 'Bolos inteiros' : imageLabel.includes('croissants e salgados') ? 'Croissants & salgados' : imageLabel.includes('chocolate') ? 'Doces finos & brigadeiros' : imageLabel.includes('cafés especiais') ? 'Bebidas' : '');
    if (orderItem) {
      const item = [...document.querySelectorAll('.quick-item')].find((row) => row.dataset.product === orderItem);
      if (item) {
        const output = item.querySelector('[data-quantity]');
        output.value = String(Number(output.value) + 1);
        item.querySelector('[data-quantity-change="-1"]').disabled = false;
      }
    }
    const orderService = link.dataset.orderService || (imageLabel.includes('doces finos') ? 'Mesa de doces finos' : '');
    if (orderService) {
      const option = [...document.querySelectorAll('[name="celebration-service"]')].find((input) => input.value === orderService);
      if (option) option.checked = true;
    }
    updateSummary();
  });

  document.querySelectorAll('[data-quantity-change]').forEach((button) => {
    button.addEventListener('click', () => {
      const control = button.closest('.quantity-control');
      const output = control.querySelector('[data-quantity]');
      output.value = String(Math.max(0, Number(output.value) + Number(button.dataset.quantityChange)));
      control.querySelector('[data-quantity-change="-1"]').disabled = Number(output.value) === 0;
      updateSummary();
    });
    if (button.dataset.quantityChange === '-1') button.disabled = true;
  });

  document.querySelectorAll('[name="box-size"]').forEach((input) => input.addEventListener('change', updateBoxCapacity));
  document.querySelectorAll('[data-box-change]').forEach((button) => {
    button.addEventListener('click', () => {
      const row = button.closest('.flavor-row');
      const output = row.querySelector('[data-box-quantity]');
      const capacity = Number(document.querySelector('[name="box-size"]:checked')?.value || 0);
      const total = getBoxItems().reduce((sum, item) => sum + item.quantity, 0);
      const change = Number(button.dataset.boxChange);
      if (change > 0 && (!capacity || total >= capacity)) return;
      output.value = String(Math.max(0, Number(output.value) + change));
      updateBoxCapacity();
    });
  });
  updateBoxCapacity();

  const companyGuests = document.querySelector('#company-guests');
  companyGuests?.addEventListener('input', () => {
    companyGuestsTouched = true;
    const output = document.querySelector('#company-guests-output');
    if (output) output.textContent = Number(companyGuests.value) >= 300 ? '300+ pessoas' : `${companyGuests.value} pessoas`;
    updateSummary();
  });

  orderPanels.forEach((panel) => {
    panel.addEventListener('input', updateSummary);
    panel.addEventListener('change', updateSummary);
  });

  const buildOrderMessage = () => {
    const lines = ['Olá, Santamora! Vim pelo site e quero conversar sobre um pedido.', ''];
    if (activeOrder === 'rapido') {
      lines[0] = 'Olá, Santamora! Quero consultar disponibilidade e fazer um pedido de doces e cafés.';
      lines.push('Meu pedido:');
      getQuickItems().forEach((item) => lines.push(`• ${item.quantity} × ${item.name}`));
      lines.push('', 'Pode me informar os sabores disponíveis, valores e como retirar?');
    } else if (activeOrder === 'caixa') {
      const size = document.querySelector('[name="box-size"]:checked')?.value || 'A definir';
      const items = getBoxItems();
      lines[0] = 'Olá, Santamora! Quero montar uma caixa presenteável personalizada.';
      lines.push(`Tamanho: ${size} unidades`, 'Sabores e quantidades:');
      if (items.length) items.forEach((item) => lines.push(`• ${item.quantity} × ${item.name}`));
      else lines.push('• Ainda vou escolher os sabores');
      const total = items.reduce((sum, item) => sum + item.quantity, 0);
      if (size !== 'A definir') lines.push(`Composição: ${total} de ${size} unidades${total < Number(size) ? ` — faltam ${Number(size) - total} para completar` : ' — caixa completa'}`);
      lines.push(`Mensagem para o cartão: ${valueOf('#gift-note') || 'Sem mensagem por enquanto'}`, '', 'Podem me ajudar a fechar a composição e consultar o valor?');
    } else if (activeOrder === 'empresa') {
      const amount = Number(companyGuests?.value || 40) >= 300 ? '300 ou mais' : companyGuests?.value || 'A definir';
      const service = document.querySelector('[name="service-format"]:checked')?.value || 'A definir';
      lines[0] = 'Olá, Santamora! Quero solicitar uma proposta de coffee break para a minha empresa.';
      lines.push(`Empresa: ${valueOf('#company-name') || 'A informar'}`, `Pessoas: ${amount}`, `Formato: ${service}`, `Cidade em SC: ${valueOf('#company-city') || 'A informar'}`, `Data: ${formatDate(valueOf('#company-event-date'))}`, '', 'Gostaria de receber opções e valores para este evento.');
    } else {
      const services = [...document.querySelectorAll('[name="celebration-service"]:checked')].map((item) => item.value);
      lines[0] = 'Olá, Santamora! Quero conversar sobre doces e bolo para uma celebração.';
      lines.push(`Evento: ${valueOf('#celebration-type') || 'A definir'}`, `Convidados: ${valueOf('#celebration-guests') || 'A definir'}`, `Data: ${formatDate(valueOf('#celebration-date'))}`, `Tenho interesse em: ${services.length ? services.join(', ') : 'Quero conhecer as opções'}`, '', 'Podem me ajudar a planejar uma proposta para essa data?');
    }
    return lines.join('\n');
  };

  summary?.querySelector('[data-order-submit]')?.addEventListener('click', () => {
    const url = `https://wa.me/5547996423875?text=${encodeURIComponent(buildOrderMessage())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  updateSummary();

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
