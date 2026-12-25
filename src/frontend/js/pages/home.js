export const homeMarkup = t => `
<section class="hero section-wrap" aria-labelledby="home-title">
  <div class="hero-content">
    <p class="trust-label">${t('home.awareness')}</p>
    <h1 id="home-title">${t('home.pause')}<br><em>${t('home.control')}</em></h1>
    <p>${t('home.intro')}</p>
    <div class="hero-actions"><a class="button primary large" href="#/checker">${t('home.check')} <span aria-hidden="true">↗</span></a><a class="button ghost large" href="#/assistant">${t('home.help')}</a></div>
  </div>
  <aside class="signal-card" aria-label="${t('home.exampleLabel')}">
    <div class="signal-card-top"><span>${t('home.exampleMessageLabel')}</span></div>
    <blockquote>${t('home.example')}</blockquote>
    <div class="detected-signal"><span aria-hidden="true">01</span><div><strong>${t('home.urgency')}</strong><small>${t('home.urgencyDesc')}</small></div></div>
    <div class="detected-signal"><span aria-hidden="true">02</span><div><strong>${t('home.consequence')}</strong><small>${t('home.consequenceDesc')}</small></div></div>
    <div class="card-safe-action">${t('home.safeAction')}</div>
  </aside>
</section>
<section class="light-band news-band" aria-labelledby="alerts-title">
  <div class="section-wrap awareness-grid"><div><p class="eyebrow dark">${t('home.awareness')}</p><h2 id="alerts-title">${t('home.awarenessTitle')}</h2></div><p>${t('home.awarenessDesc')}</p></div>
  <div class="section-wrap news-grid">
    <article><h3>${t('home.bankTitle')}</h3><p>${t('home.bankDesc')}</p><a href="#/learn">${t('home.learnLink')} ↗</a></article>
    <article><h3>${t('home.codesTitle')}</h3><p>${t('home.codesDesc')}</p><a href="#/learn">${t('home.learnLink')} ↗</a></article>
    <article><h3>${t('home.deliveryTitle')}</h3><p>${t('home.deliveryDesc')}</p><a href="#/learn">${t('home.learnLink')} ↗</a></article>
  </div>
</section>
<section class="section-wrap home-process" aria-labelledby="schemes-title">
  <div class="section-heading split scheme-heading"><div><p class="eyebrow">${t('home.schemesLabel')}</p><h2 id="schemes-title">${t('home.schemesTitle')}</h2></div><p>${t('home.schemesDesc')}</p></div>
  <div class="scheme-preview"><a href="#/learn"><span>${t('home.impersonation')}</span><strong>${t('home.fakeCalls')}</strong><small>${t('home.fakeCallsDesc')}</small></a><a href="#/learn"><span>${t('home.phishing')}</span><strong>${t('home.links')}</strong><small>${t('home.linksDesc')}</small></a><a href="#/learn"><span>${t('home.social')}</span><strong>${t('home.pressure')}</strong><small>${t('home.pressureDesc')}</small></a></div>
  <div class="section-heading split"><div><p class="eyebrow">${t('home.processLabel')}</p><h2>${t('home.processTitle')}<br>${t('home.processSubtitle')}</h2></div><p>${t('home.processDesc')}</p></div>
  <div class="process-list"><article><span>01</span><div><h3>${t('home.stepOne')}</h3><p>${t('home.stepOneDesc')}</p></div></article><article><span>02</span><div><h3>${t('home.stepTwo')}</h3><p>${t('home.stepTwoDesc')}</p></div></article><article><span>03</span><div><h3>${t('home.stepThree')}</h3><p>${t('home.stepThreeDesc')}</p></div></article></div>
  <div class="home-cta"><div><p class="eyebrow">${t('home.ctaLabel')}</p><h2>${t('home.ctaTitle')}</h2></div><a class="button blush large" href="#/assistant">${t('home.ctaButton')} ↗</a></div>
</section>`;
