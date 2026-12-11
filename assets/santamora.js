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

  const desireTrack = document.querySelector('.desire-track');
  const desireGroup = desireTrack?.querySelector('.desire-group');
  if (desireTrack && desireGroup) {
    desireGroup.querySelectorAll('[data-desire-item]').forEach((link) => {
      const item = link.dataset.desireItem;
      const message = `Olá, Santamora! Vi a vitrine do site e quero pedir ${item}. Pode me informar os sabores disponíveis, valores e como retirar?`;
      link.href = `https://wa.me/5547996423875?text=${encodeURIComponent(message)}`;
    });
    const duplicate = desireGroup.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    duplicate.querySelectorAll('a').forEach((link) => link.setAttribute('tabindex', '-1'));
    desireTrack.append(duplicate);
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

  const formatDate = (value) => {
    if (!value) return 'A definir';
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  };

  const valueOf = (selector) => document.querySelector(selector)?.value.trim() || '';
  const checkedValue = (name) => document.querySelector(`[name="${name}"]:checked`)?.value || '';
  const getQuickItems = () => [...document.querySelectorAll('.quick-item')]
    .map((item) => ({ name: item.dataset.product, quantity: Number(item.querySelector('[data-quantity]').value) }))
    .filter((item) => item.quantity > 0);

  const getBoxItems = () => [...document.querySelectorAll('.flavor-row')]
    .map((row) => ({ name: row.dataset.flavor, quantity: Number(row.querySelector('[data-box-quantity]').value) }))
    .filter((item) => item.quantity > 0);

  const currentOrder = () => {
    if (activeOrder === 'rapido') {
      const items = getQuickItems();
      const count = items.reduce((sum, item) => sum + item.quantity, 0); return { title: count ? `${count} ${count === 1 ? 'item' : 'itens'} na seleção` : 'Escolha seus doces e cafés', items: items.map((item) => `${item.quantity} × ${item.name}`) };
    }
    if (activeOrder === 'caixa') {
      const size = document.querySelector('[name="box-size"]:checked')?.value || '';
      const items = getBoxItems();
      const note = valueOf('#gift-note');
      const total = items.reduce((sum, item) => sum + item.quantity, 0);
      const itemsSummary = items.map((item) => `${item.quantity} × ${item.name}`);
      itemsSummary.unshift(size ? `Caixa para ${size} unidades · ${total} selecionadas` : 'Escolha uma caixa de 4, 6 ou 12 unidades');
      if (note) itemsSummary.push(`Cartão: ${note}`);
      return { title: size ? `Caixa presente · ${size} unidades` : 'Monte sua caixa presente', items: itemsSummary };
    }
    if (activeOrder === 'empresa') {
      const guests = document.querySelector('#company-guests').value;
      const company = valueOf('#company-name');
      const city = valueOf('#company-city');
      const format = document.querySelector('[name="service-format"]:checked')?.value || '';
      const amount = Number(guests) >= 300 ? '300+' : guests;
      const date = valueOf('#company-event-date');
      return { title: `Coffee break · ${amount} pessoas`, items: [company && `Empresa: ${company}`, format && `Formato: ${format}`, city && `Cidade: ${city}`, date && `Data: ${formatDate(date)}`].filter(Boolean) };
    }
    const type = checkedValue('celebration-type');
    const guests = valueOf('#celebration-guests');
    const date = valueOf('#celebration-date');
    const services = [...document.querySelectorAll('[name="celebration-service"]:checked')].map((item) => item.value);
    return { title: type ? `${type} · proposta sob medida` : 'Planeje sua celebração', items: [guests && `${guests} convidados`, date && `Data: ${formatDate(date)}`, ...services].filter(Boolean) };
  };

  const updateSummary = () => {
    if (!summary) return;
    const order = currentOrder();
    const desiredDate = valueOf('#order-desired-date');
    const observation = valueOf('#order-observation');
    const heading = summary.querySelector('[data-summary-detail]');
    const list = summary.querySelector('[data-order-items]');
    if (heading) heading.textContent = order.title;
    if (!list) return;
    list.replaceChildren();
    const lines = [...order.items];
    if (desiredDate) lines.push(`Data desejada: ${formatDate(desiredDate)}`);
    if (observation) lines.push(`Observação: ${observation}`);
    if (!lines.length) lines.push('Escolha uma aba e comece a montar.');
    lines.forEach((line) => {
      const item = document.createElement('li');
      item.textContent = line;
      if (line === 'Escolha uma aba e comece a montar.') item.className = 'receipt-empty';
      list.append(item);
    });
    document.querySelectorAll('.quick-item').forEach((item) => item.classList.toggle('is-selected', Number(item.querySelector('[data-quantity]')?.value) > 0));
    document.querySelectorAll('.flavor-row').forEach((row) => row.classList.toggle('is-selected', Number(row.querySelector('[data-box-quantity]')?.value) > 0));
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
    const output = document.querySelector('#company-guests-output');
    if (output) output.textContent = Number(companyGuests.value) >= 300 ? '300+ pessoas' : `${companyGuests.value} pessoas`;
    updateSummary();
  });

  orderPanels.forEach((panel) => {
    panel.addEventListener('input', updateSummary);
    panel.addEventListener('change', updateSummary);
  });
  document.querySelector('#order-desired-date')?.addEventListener('input', updateSummary);
  document.querySelector('#order-observation')?.addEventListener('input', updateSummary);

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
      lines.push(`Evento: ${checkedValue('celebration-type') || 'A definir'}`, `Convidados: ${valueOf('#celebration-guests') || 'A definir'}`, `Data: ${formatDate(valueOf('#celebration-date'))}`, `Tenho interesse em: ${services.length ? services.join(', ') : 'Quero conhecer as opções'}`, '', 'Podem me ajudar a planejar uma proposta para essa data?');
    }
    const desiredDate = valueOf('#order-desired-date');
    const observation = valueOf('#order-observation');
    if (desiredDate) lines.push(`Data desejada: ${formatDate(desiredDate)}`);
    if (observation) lines.push(`Observação: ${observation}`);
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
