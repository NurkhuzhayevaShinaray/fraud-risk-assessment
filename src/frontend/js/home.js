// Home shell adapted from the original Figma Make layout, not a replacement UX concept.
// These examples are educational fixtures, not sourced or current news.
export const homeMarkup = `
<section class="hero section-wrap" aria-labelledby="home-title">
  <div class="hero-content">
    <p class="trust-label">Fraud awareness</p>
    <h1 id="home-title">Pause. Check.<br><em>Stay in control.</em></h1>
    <p>Alay-Aq is being developed to help you review suspicious texts and voice messages, understand warning signs, and choose a safer next step.</p>
    <div class="hero-actions"><a class="button primary large" href="#/checker">Check a message <span aria-hidden="true">↗</span></a><a class="button ghost large" href="#/assistant">I need help now</a></div>
    <p class="privacy-note">Development preview · No messages or recordings are submitted in this version.</p>
  </div>
  <aside class="signal-card" aria-label="Illustrative suspicious message">
    <div class="signal-card-top"><span>Example message</span><span class="status-pill caution">Illustration</span></div>
    <blockquote>“Act in the next 30 minutes or your account will be closed.”</blockquote>
    <div class="detected-signal"><span aria-hidden="true">01</span><div><strong>Urgency</strong><small>Pressure can be used to reduce careful thinking.</small></div></div>
    <div class="detected-signal"><span aria-hidden="true">02</span><div><strong>Threatening consequence</strong><small>Verify the claim through an official channel.</small></div></div>
    <div class="card-safe-action">Do not use links in suspicious messages.</div>
  </aside>
</section>
<section class="light-band news-band" aria-labelledby="alerts-title">
  <div class="section-wrap awareness-grid"><div><p class="eyebrow dark">Fraud awareness &amp; alerts</p><h2 id="alerts-title">Know what people are being asked to believe.</h2></div><p>Illustrative educational examples, not live news. Verified alerts, publication dates and source links will be added in the news implementation task.</p></div>
  <div class="section-wrap news-grid">
    <article><div class="news-meta">Illustrative example</div><h3>Callers posing as bank security employees</h3><p>Someone may ask you to move money to a supposedly safe account. Contact your bank independently.</p><a href="#/learn">Explore fraud library ↗</a></article>
    <article><div class="news-meta">Illustrative example</div><h3>Requests for verification codes</h3><p>One-time codes can grant access to an account. Do not share them with a caller or message sender.</p><a href="#/learn">Explore fraud library ↗</a></article>
    <article><div class="news-meta">Illustrative example</div><h3>Unexpected delivery payment messages</h3><p>Fake parcel notices may request a small payment. Check tracking on the courier's official website.</p><a href="#/learn">Explore fraud library ↗</a></article>
  </div>
</section>
<section class="section-wrap home-process" aria-labelledby="schemes-title">
  <div class="section-heading split scheme-heading"><div><p class="eyebrow">Common fraud schemes</p><h2 id="schemes-title">Learn the warning signs before the pressure begins.</h2></div><p>Explore typical approaches, warning signs and prevention advice in the planned Fraud Library.</p></div>
  <div class="scheme-preview"><a href="#/learn"><span>Impersonation</span><strong>Fake bank calls</strong><small>Someone pretends to represent a trusted institution.</small></a><a href="#/learn"><span>Phishing</span><strong>Suspicious links</strong><small>Messages direct you to imitation websites.</small></a><a href="#/learn"><span>Social engineering</span><strong>Pressure to act</strong><small>Artificial urgency discourages independent verification.</small></a></div>
  <div class="section-heading split"><div><p class="eyebrow">How it works</p><h2>A calm second opinion,<br>in three clear steps.</h2></div><p>The planned workflow supports judgment rather than replacing it.</p></div>
  <div class="process-list"><article><span>01</span><div><h3>Add the content</h3><p>Paste a suspicious message or select a recording.</p></div></article><article><span>02</span><div><h3>Review the signals</h3><p>Read the indicators returned by the analysis service.</p></div></article><article><span>03</span><div><h3>Choose a safe response</h3><p>Follow practical guidance matched to your situation.</p></div></article></div>
  <div class="home-cta"><div><p class="eyebrow">Not sure what to do next?</p><h2>Start with what happened.</h2></div><a class="button blush large" href="#/assistant">Open Safety Assistant ↗</a></div>
</section>`;
