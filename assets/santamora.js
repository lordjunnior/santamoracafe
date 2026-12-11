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
    const duplicate = desireGroup.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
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
    const rawDate = String(values.get('event-date') || '');
    const formattedEventDate = rawDate.includes('-') ? rawDate.split('-').reverse().join('/') : (rawDate || 'A definir');
    const message = [
      'Olá, Santamora! Quero solicitar uma proposta de coffee break/evento.',
      '',
      `Empresa: ${values.get('company')}`,
      `Tipo de evento: ${values.get('event-type')}`,
      `Quantidade de pessoas: ${values.get('guests')}`,
      `Data: ${formattedEventDate}`,
      '',
      'Vim pelo site e gostaria de conversar sobre opções.'
    ].join('\n');
    window.open(`https://wa.me/5547996433875?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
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
      const quickItems = getQuickItems();
      lines[0] = 'Olá, Santamora! Quero consultar disponibilidade e fazer um pedido de doces e cafés.';
      lines.push('Meu pedido:');
      if (quickItems.length) quickItems.forEach((item) => lines.push(`• ${item.quantity} × ${item.name}`));
      else lines.push('• Quero conhecer as opções disponíveis hoje na vitrine');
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
    const url = `https://wa.me/5547996433875?text=${encodeURIComponent(buildOrderMessage())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  updateSummary();

  // Concierge Santamora: Status ao vivo (fuso Brasília), Relógio do Desejo e Mapa Inteligente SC
  const updateConciergeClock = () => {
    const statusPill = document.querySelector('[data-live-status]');
    const statusText = document.querySelector('[data-live-status-text]');
    const desireKicker = document.querySelector('[data-desire-kicker]');
    const desireText = document.querySelector('[data-desire-text]');
    if (!statusPill || !statusText) return;

    let weekday = 'Mon';
    let hour = 14;
    let minute = 0;
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      }).formatToParts(new Date());
      weekday = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
      hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 14) % 24;
      minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    } catch {
      const now = new Date();
      weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
      hour = now.getHours();
      minute = now.getMinutes();
    }

    const isSunday = weekday === 'Sun';
    const totalMinutes = hour * 60 + minute;
    const isOpen = !isSunday && totalMinutes >= 9 * 60 && totalMinutes < 19 * 60;
    const closingSoon = isOpen && totalMinutes >= 18 * 60;

    statusPill.classList.toggle('is-closed', !isOpen);
    if (isOpen) {
      statusText.textContent = closingSoon
        ? 'Aberta agora · última hora do café fresquinho (até 19h)'
        : 'Aberta agora · café passado na hora até 19h';
    } else if (isSunday || (weekday === 'Sat' && totalMinutes >= 19 * 60)) {
      statusText.textContent = 'Abre segunda às 9h · encomendas ativas no WhatsApp';
    } else if (totalMinutes < 9 * 60) {
      statusText.textContent = 'Abre hoje às 9h · fornada preparando o seu café';
    } else {
      statusText.textContent = 'Abre amanhã às 9h · encomendas ativas no WhatsApp';
    }

    if (desireKicker && desireText) {
      if (!isSunday && hour >= 6 && hour < 12) {
        desireKicker.textContent = 'RITUAL DA MANHÃ • FORNADA & ESPRESSO';
        desireText.textContent = 'Comece o dia com croissant folhado dourado, pão de queijo quentinho e café passado na hora — ou programe o coffee break da sua equipe.';
      } else if (!isSunday && hour >= 12 && hour < 19) {
        desireKicker.textContent = 'PAUSA DA TARDE • VITRINE COMPLETA';
        desireText.textContent = 'A melhor hora para uma fatia generosa de bolo artesanal, um mocaccino cremoso ou para retirar sua caixa presenteável sem fila.';
      } else {
        desireKicker.textContent = 'PLANEJE SEU PRÓXIMO ENCONTRO • CAFÉ & EVENTOS SC';
        desireText.textContent = 'Deixe sua encomenda engatilhada para retirar na casa ou solicite uma proposta de coffee break e doces finos para sua cidade em SC.';
      }
    }
  };
  updateConciergeClock();

  const copyBtn = document.querySelector('[data-copy-address]');
  copyBtn?.addEventListener('click', async () => {
    const address = copyBtn.getAttribute('data-copy-address') || 'Rua Antônio Zimmermann, 137 - Centro, Guaramirim - SC';
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = address;
      document.body.append(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
    copyBtn.textContent = 'Endereço copiado ✓';
    copyBtn.classList.add('is-copied');
    window.setTimeout(() => {
      copyBtn.textContent = 'Copiar endereço';
      copyBtn.classList.remove('is-copied');
    }, 2400);
  });

  const cityRoutes = {
    centro: {
      name: 'Guaramirim',
      badge: 'Centro · ~2 min',
      originQuery: '',
      path: 'M232 148 C264 148, 286 124, 310 98',
      originXY: [232, 148],
      arc: 'M298 148 Q242 132 192 146',
      visitCopy: 'No coração do Centro, com estacionamento tranquilo na porta para sua pausa ou retirada expressa.',
      eventCopy: 'Atendimento local completo para empresas, clínicas, escritórios e celebrações com entrega pontual.'
    },
    jaragua: {
      name: 'Jaraguá do Sul',
      badge: 'Jaraguá do Sul · ~12 min',
      originQuery: 'Jaraguá do Sul, SC',
      path: 'M46 228 C126 194, 214 176, 310 98',
      originXY: [46, 228],
      arc: 'M298 148 Q242 132 192 146',
      visitCopy: 'Apenas ~12 min via BR-280: um pulo rápido para buscar seu bolo favorito ou tomar um café especial.',
      eventCopy: 'Rota diária para Jaraguá do Sul: coffee breaks corporativos, kits individuais e mesas de festa.'
    },
    schroeder: {
      name: 'Schroeder',
      badge: 'Schroeder · ~15 min',
      originQuery: 'Schroeder, SC',
      path: 'M158 26 C158 76, 232 98, 310 98',
      originXY: [158, 26],
      arc: 'M298 148 Q256 96 218 76',
      visitCopy: 'Cerca de ~15 min de trajeto leve até o Centro — ideal para adoçar a tarde ou retirar encomendas.',
      eventCopy: 'Atendemos Schroeder e Corupá com bolos sob encomenda, doces finos e coffee breaks empresariais.'
    },
    massaranduba: {
      name: 'Massaranduba',
      badge: 'Massaranduba · ~18 min',
      originQuery: 'Massaranduba, SC',
      path: 'M310 246 C310 198, 310 146, 310 98',
      originXY: [310, 246],
      arc: 'M298 148 Q266 198 228 224',
      visitCopy: 'Acesso direto em ~18 min para conhecer nossa vitrine fresca ou retirar caixas presenteáveis.',
      eventCopy: 'Cobertura completa para eventos corporativos, aniversários e casamentos em Massaranduba.'
    },
    joinville: {
      name: 'Joinville',
      badge: 'Joinville · ~35 min',
      originQuery: 'Joinville, SC',
      path: 'M582 64 C496 96, 408 98, 310 98',
      originXY: [582, 64],
      arc: 'M298 148 Q364 102 426 78',
      visitCopy: 'Acesso rápido (~35 min via BR-101 / BR-280) para uma experiência de confeitaria artesanal que vale o passeio.',
      eventCopy: 'Atendimento B2B e social em Joinville: coffee breaks com nota fiscal, kits personalizados e casamentos.'
    },
    blumenau: {
      name: 'Blumenau e Litoral SC',
      badge: 'Vale & Litoral · ~55 min',
      originQuery: 'Blumenau, SC',
      path: 'M556 226 C468 194, 390 152, 310 98',
      originXY: [556, 226],
      arc: 'M298 148 Q378 214 456 244',
      visitCopy: 'Na rota entre o Vale e o Litoral Norte (~55 min) — parada deliciosa para café coado e doces feitos à mão.',
      eventCopy: 'Projetos sob medida para casamentos, confraternizações e eventos no Vale Europeu e Litoral Norte de SC.'
    }
  };

  let activeMapMode = 'visita';
  let activeCityKey = 'centro';
  let embedActive = false;

  const mapTabs = [...document.querySelectorAll('[data-map-tab]')];
  const mapViews = [...document.querySelectorAll('[data-map-view]')];
  const embedToggle = document.querySelector('[data-toggle-google-embed]');
  const cityChips = [...document.querySelectorAll('[data-city-chip]')];
  const scNodes = [...document.querySelectorAll('[data-sc-node]')];
  const routeLine = document.querySelector('#smart-route-line');
  const routeHalo = document.querySelector('#smart-route-halo');
  const originGroup = document.querySelector('#smart-origin-group');
  const regionalArc = document.querySelector('#regional-active-arc');
  const mapBadge = document.querySelector('[data-map-badge]');
  const regionalBadge = document.querySelector('[data-regional-badge]');
  const chipsPrompt = document.querySelector('[data-chips-prompt]');
  const routeInsight = document.querySelector('[data-route-insight]');
  const routeQuickCta = document.querySelector('[data-route-quick-cta]');
  const mainMapsBtn = document.querySelector('[data-route-maps]');

  const renderConciergeMap = () => {
    const city = cityRoutes[activeCityKey] || cityRoutes.centro;
    const dest = encodeURIComponent('Rua Antônio Zimmermann, 137, Guaramirim, SC');
    const mapsUrl = city.originQuery
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(city.originQuery)}&destination=${dest}`
      : `https://www.google.com/maps/dir/?api=1&destination=${dest}`;

    if (mainMapsBtn) mainMapsBtn.href = mapsUrl;

    cityChips.forEach((chip) => chip.classList.toggle('is-active', chip.dataset.cityChip === activeCityKey));
    scNodes.forEach((node) => node.classList.toggle('is-active', node.dataset.scNode === activeCityKey || (activeCityKey === 'centro' && node.dataset.scNode === 'jaragua')));

    if (routeLine) routeLine.setAttribute('d', city.path);
    if (routeHalo) routeHalo.setAttribute('d', city.path);
    if (originGroup) originGroup.setAttribute('transform', `translate(${city.originXY[0]},${city.originXY[1]})`);
    if (regionalArc) regionalArc.setAttribute('d', city.arc);
    if (mapBadge) mapBadge.innerHTML = `📍 Origem: <strong>${city.badge}</strong>`;
    if (regionalBadge) regionalBadge.innerHTML = `✦ Rota SC: <strong>${city.name}</strong>`;

    mapTabs.forEach((tab) => {
      const selected = tab.dataset.mapTab === activeMapMode;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });

    if (embedToggle) {
      embedToggle.hidden = activeMapMode !== 'visita';
      embedToggle.setAttribute('aria-pressed', String(embedActive));
      embedToggle.textContent = embedActive ? 'Voltar ao mapa editorial ↺' : 'Google Maps ao vivo ⊞';
    }

    const visibleView = activeMapMode === 'eventos' ? 'eventos' : (embedActive ? 'embed' : 'visita');
    mapViews.forEach((view) => {
      const show = view.dataset.mapView === visibleView;
      view.hidden = !show;
      view.classList.toggle('is-active', show);
      if (show && visibleView === 'embed') {
        const iframe = view.querySelector('iframe[data-src]');
        if (iframe && !iframe.getAttribute('src')) iframe.setAttribute('src', iframe.dataset.src);
      }
    });

    if (activeMapMode === 'visita') {
      if (chipsPrompt) chipsPrompt.textContent = 'DE ONDE VOCÊ VEM? VEJA O TEMPO E TRACE SUA ROTA:';
      if (routeInsight) routeInsight.textContent = city.visitCopy;
      if (routeQuickCta) {
        routeQuickCta.href = mapsUrl;
        routeQuickCta.target = '_blank';
        routeQuickCta.rel = 'noopener noreferrer';
        routeQuickCta.innerHTML = city.originQuery ? `Rota de ${city.name.split(' ')[0]} <span>↗</span>` : 'Abrir rota <span>↗</span>';
      }
    } else {
      if (chipsPrompt) chipsPrompt.textContent = 'SELECIONE A CIDADE DO SEU EVENTO OU EMPRESA EM SC:';
      if (routeInsight) routeInsight.textContent = city.eventCopy;
      if (routeQuickCta) {
        routeQuickCta.href = '#orcador';
        routeQuickCta.removeAttribute('target');
        routeQuickCta.removeAttribute('rel');
        routeQuickCta.innerHTML = `Cotar em ${city.name.split(' ')[0]} <span>↗</span>`;
      }
    }
  };

  mapTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeMapMode = tab.dataset.mapTab;
      if (activeMapMode === 'eventos' && activeCityKey === 'centro') activeCityKey = 'jaragua';
      renderConciergeMap();
    });
  });

  embedToggle?.addEventListener('click', () => {
    embedActive = !embedActive;
    renderConciergeMap();
  });

  cityChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeCityKey = chip.dataset.cityChip;
      renderConciergeMap();
    });
  });

  scNodes.forEach((node) => {
    node.addEventListener('click', () => {
      activeCityKey = node.dataset.scNode;
      renderConciergeMap();
    });
  });

  routeQuickCta?.addEventListener('click', (event) => {
    if (activeMapMode !== 'eventos') return;
    event.preventDefault();
    const city = cityRoutes[activeCityKey] || cityRoutes.jaragua;
    const companyTab = orderTabs.find((tab) => tab.dataset.orderTab === 'empresa');
    companyTab?.click();
    const cityInput = document.querySelector('#company-city');
    if (cityInput) {
      cityInput.value = city.name;
      cityInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    document.querySelector('#orcador')?.scrollIntoView({ behavior: 'smooth' });
  });

  renderConciergeMap();

  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();
})();
