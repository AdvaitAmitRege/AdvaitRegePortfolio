(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const copy = $('[data-copy-email]');
  if (copy) copy.onclick = async () => {
    const email = $('.folio-contact a[href^="mailto:"]');
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      copy.textContent = 'Email copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Selected · Copy manually';
    }
  };

  const feature = $('.spotlight');
  if (feature) {
    const shots = [
      ['court','The judge faces a soul across the desk','At the bench'],
      ['files','Three case folders spread out on the desk','Investigate'],
      ['verdict','The assessment form for remorse and motivation','Judge'],
      ['sentence','Six illustrated sentencing options','Sentence']
    ];
    const img = $('img',feature);
    const buttons = [...feature.querySelectorAll('button')];
    let sequence = 0;
    buttons.forEach((btn,i) => {
      btn.onclick = async () => {
        const ticket = ++sequence;
        if (btn.getAttribute('aria-pressed') === 'true') return;
        const [file,alt,title] = shots[i];
        const next = new Image();
        next.src = '/assets/images/BeyondGuilt/'+file+'.webp';
        try {
          await next.decode();
        } catch {
          if (ticket === sequence) $('.shot-label',feature).textContent = 'Screenshot unavailable.';
          return;
        }
        if (ticket !== sequence) return;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b===btn)));
        img.src = next.src;
        img.alt = alt;
        $('.shot-label',feature).textContent = title+'. '+alt;
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          img.getAnimations().forEach(a => a.cancel());
          img.animate([{opacity:.6, transform:'scale(1.018)'},{opacity:1,transform:'scale(1)'}],{duration:320,easing:'ease-out'});
        }
      };
    });
  }

  // Both views use the same fictional case. Only the comparison varies the tolerance.
  function assess(remorse, motive, tolerance = 1) {
    const matches = [Math.abs(remorse - 4) <= tolerance, Math.abs(motive - 3) <= tolerance];
    return {remorse:matches[0], motive:matches[1], score:Number(matches[0]) + Number(matches[1])};
  }

  function scoringStudy() {
    const el = document.createElement('section');
    el.className = 'implementation scoring-study';
    el.id = 'scoring';
    el.innerHTML = `<div class="trial-head">Rule comparison · Fictional browser case</div>
      <h2>How much room for interpretation?</h2>
      <p>The ferryman’s reference ratings are 4 for remorse and 3 for protective motivation. Try the prototype’s one-step tolerance or compare two alternatives. This leaves your judgment unchanged.</p>
      <label>Allowed difference per rating
        <select><option value="0">Exact match only</option><option value="1" selected>Within 1 · prototype rule</option><option value="2">Within 2 · hypothetical</option></select>
      </label>
      <p class="counts" role="status"></p>
      <table><caption>All 25 rating pairs · M = protective motivation</caption>
        <thead><tr><th scope="col">Remorse</th>${[0,1,2,3,4].map(m=>`<th scope="col">M${m}</th>`).join('')}</tr></thead>
        <tbody></tbody>
      </table>
      <p>Cells show the change in standing from a starting score of 2. These are calculated possibilities. How often people choose each pair would require playtesting.</p>`;
    const select = $('select',el);
    const update = () => {
      const counts = [0,0,0];
      const rows = [];
      for (let r = 4; r >= 0; r--) {
        const cells = [];
        for (let m = 0; m <= 4; m++) {
          const {score} = assess(r,m,Number(select.value));
          counts[score]++;
          cells.push(`<td class="score-${score}">${['−1','0','+1'][score]}</td>`);
        }
        rows.push(`<tr><th scope="row">${r}</th>${cells.join('')}</tr>`);
      }
      $('tbody',el).innerHTML = rows.join('');
      $('.counts',el).textContent = `${counts[2]} accurate · ${counts[1]} partial · ${counts[0]} misread`;
    };
    select.addEventListener('change',update);
    update();
    return el;
  }

  function trial() {
    const el = document.createElement('section');
    el.className = 'trial';
    el.id = 'demo';
    el.innerHTML = `
      <div class="trial-head"><span>Fictional browser case</span><span>Starting standing 2 / 3</span></div>
      <h2>The last crossing</h2>
      <p>A ferryman took the last boat out during a flood. He left three villagers behind. Did he have a choice?</p>
      <div class="record">
        <details><summary>Harbour log</summary><p>The rescue boat was rated for six. Seven people were aboard when it left. The pier collapsed a minute later.</p></details>
        <details><summary>Witness statement</summary><p>“He turned back twice. I saw him throw his own life jacket to someone on the pier.”</p></details>
        <details><summary>The ferryman’s letter</summary><p>“I still hear their voices. I know the boat would have sunk, but I keep thinking I could have found a way.”</p></details>
      </div>
      <form>
        <div class="ratings">
          <label>Remorse<select name="remorse" required><option value="">Choose an assessment</option>
            <option value="0">0 · None</option><option value="1">1 · Slight</option><option value="2">2 · Mixed</option><option value="3">3 · Strong</option><option value="4">4 · Deep</option></select></label>
          <label>Protective motivation<select name="motive" required><option value="">Choose an assessment</option>
            <option value="0">0 · Self-interest</option><option value="1">1 · Mostly self-interest</option><option value="2">2 · Mixed</option><option value="3">3 · Mostly protective</option><option value="4">4 · Protecting others</option></select></label>
        </div>
        <fieldset><legend>Choose a sentence</legend>
          <label><input required type="radio" name="sentence" value="release"> Release</label>
          <label><input type="radio" name="sentence" value="service"> Restitution</label>
          <label><input type="radio" name="sentence" value="exile"> Exile</label>
        </fieldset>
        <button type="submit">Deliver judgment →</button>
      </form>
      <div class="ruling" tabindex="-1" hidden>
        <h3></h3><p class="consequence"></p><p class="explanation"></p>
        <p>The reference scores are 4 for remorse and 3 for protective motivation. The letter shows lasting regret. The overloaded boat and rescue attempts suggest a protective motive. Each assessment can be one point off.</p>
        <button class="compare" type="button">Compare another sentence</button>
        <div class="alternatives" hidden tabindex="-1"></div>
        <button class="retry" type="button">Try another judgment</button>
      </div>
      <small>This fictional example illustrates the assessment rule in Unity v0.1.0. The five-case day is part of the design plan.</small>`;
    const form = $('form',el), result = $('.ruling',el);
    form.onsubmit = e => {
      e.preventDefault();
      const answers = new FormData(form);
      const {remorse,motive,score} = assess(Number(answers.get('remorse')), Number(answers.get('motive')));
      const responses = {
        release:'You release the ferryman. He returns to the river without a formal obligation.',
        service:'You assign restitution. The ferryman will ferry rescue crews for a year.',
        exile:'You exile the ferryman. He can never return to the river.'
      };
      $('h3',result).textContent = ['Misread','Partial','Accurate'][score]+' · Standing 2 → '+(1+score)+' / 3';
      $('.consequence',result).textContent = responses[answers.get('sentence')];
      $('.explanation',result).textContent = 'Remorse '+(remorse?'matched':'missed')+'. Motivation '+(motive?'matched':'missed')+'. '+['Friction rises to tier one.','Friction stays at zero.','Friction stays at its minimum.'][score]+' Your sentence changes the story without changing that score.';
      const compare = $('.compare',result), alternatives = $('.alternatives',result);
      const chosen = answers.get('sentence');
      const labels = {release:'Release', service:'Restitution', exile:'Exile'};
      compare.hidden = false;
      alternatives.hidden = true;
      compare.onclick = () => {
        const render = other => {
          const summary = key => `<div><strong>${labels[key]} · Standing 2/3 → ${1+score}/3</strong><p>${responses[key]}</p></div>`;
          alternatives.innerHTML = `<p>Fixed ratings · Remorse ${Number(answers.get('remorse'))}/4 · Protective motivation ${Number(answers.get('motive'))}/4</p>
            <div class="outcome-pair">${summary(chosen)}${summary(other)}</div>`;
          const remaining = Object.keys(labels).find(k=>k!==chosen && k!==other);
          const swap = document.createElement('button');
          swap.type = 'button';
          swap.textContent = 'Compare with '+labels[remaining];
          swap.onclick = () => render(remaining);
          alternatives.append(swap);
          alternatives.hidden = false;
          compare.hidden = true;
          alternatives.focus();
        };
        render(chosen === 'release' ? 'exile' : 'release');
      };
      form.hidden = true;
      result.hidden = false;
      result.focus();
    };
    $('.retry',result).onclick = () => {
      result.hidden = true;
      form.hidden = false;
      $('select',form).focus();
    };
    return el;
  }

  function routeStudy() {
    const figure = $('#sr-app [data-block-index="5"]');
    const img = figure && $('img',figure);
    if (!img) return;
    const wrap = document.createElement('div');
    wrap.className = 'route-map';
    img.width = 1568;
    img.height = 873;
    img.before(wrap);
    wrap.append(img);
    wrap.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 520 290" aria-hidden="true">
      <path d="M427 169 L337 156 334 54 310 39 254 25 231 25 209 55 211 104 180 114 180 154 143 164"/>
      <path d="M427 169 L142 164 M427 169 L340 177 337 200"/>
      <path d="M270 149a17 17 0 1 0 1 0 M324 149a17 17 0 1 0 1 0 M337 184a16 16 0 1 0 1 0"/>
    </svg>`);
    wrap.querySelectorAll('path').forEach(path => path.setAttribute('pathLength','1'));
    const tools = document.createElement('div');
    tools.className = 'map-tools';
    tools.innerHTML = '<div role="group" aria-label="Highlight a design layer"></div><p aria-live="polite"></p>';
    const info = [
      ['Original','The cyan line and red marks are the original planning notes. Choose a layer to highlight one part of the layout.'],
      ['Route','From the blue marker on the right, the route turns north and wraps around the central ruins before reaching the yellow landmark on the left.'],
      ['Sightlines','The red line points across the centre toward the landmark. Compare that short visual connection with the longer route along the perimeter.'],
      ['Obstacles','The marked points sit near the central ruins and the lower approach. They help explain why a direct line of sight and a walkable path differ.']
    ];
    info.forEach(([name,description],index) => {
      const btn = document.createElement('button');
      btn.textContent = name;
      btn.type = 'button';
      $('div',tools).append(btn);
      btn.onclick = () => {
        tools.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
        wrap.querySelectorAll('path').forEach((path,i)=>path.classList.toggle('highlight',index===i+1));
        $('p',tools).textContent = description;
      };
    });
    wrap.after(tools);
    $('button',tools).click();
    figure.id = 'map';
  }

  function enhanceCase() {
    const main = $('#sr-app');
    const hero = $('.case-study-hero');
    if (!main || !hero || $('.case-index',main)) return;
    const project = $('h1',hero).textContent.trim();
    const links = [];
    if (project==='Beyond Guilt') {
      const demo = trial();
      const gallery = $('.sr-block-carousel',main);
      gallery.after(demo);
      links.push(['demo','Try the case']);
      const tech = document.createElement('section');
      tech.id='implementation';
      tech.className='implementation';
      tech.innerHTML=`<h2>Inside the judgment system</h2>
        <p>In Unity, I keep evidence, assessment and persistent consequences separate. Select a step to see what data passes to the next one.</p>
        <details open><summary>01 · Track discoveries</summary><p>Each case stores discovered IDs. Reading the same item again leaves the discovery count unchanged, so the player can revisit evidence freely.</p></details>
        <details><summary>02 · Compare two ratings</summary><p>The assessment system maps the authored values for remorse and motivation onto a five-point scale. It counts matches within one step and returns Accurate, Partial or Misread.</p></details>
        <details><summary>03 · Save consequences</summary><p>The save state holds standing and friction. An accurate reading adds one standing point, capped at three, and lowers friction by one tier. A misread removes one point. At zero standing, friction reaches tier two.</p></details>
        <details><summary>04 · Recover between days</summary><p>At the next day boundary, friction falls one tier and standing recovers to at least two. A player can learn from a mistake without restarting the run.</p></details>`;
      $('.sr-block-stat-grid',main).after(tech);
      tech.after(scoringStudy());
      links.push(['implementation','Technical design'],['scoring','Compare rules']);
    }
    if ($('#blueprints',main)) links.push(['blueprints','Blueprint logic']);
    if (project==='Abandoned Temple') {
      routeStudy();
      const block = i => $(`[data-block-index="${i}"]`,main);
      if (block(5) && block(8)) {
        const pair = document.createElement('div');
        pair.className = 'study-pair temple-pair';
        block(5).before(pair);
        pair.append(block(5),block(8));
        block(6)?.remove();
        block(7)?.remove();
      }
      links.push(['map','Explore map']);
    }
    for (const [selector,id,title] of [['.sr-block-carousel','gallery','Screenshots'],['video','walkthrough','Walkthrough'],['.sr-content-button','document','Design document'],['.case-links','more','Related work']]) {
      const element = $(selector,main);
      if (element) { element.id = id; links.push([id,title]); }
    }
    const nav = document.createElement('nav');
    nav.className='case-index';
    nav.setAttribute('aria-label','In this case study');
    const minutes = Math.max(1,Math.ceil(main.textContent.trim().split(/\s+/).length/210));
    nav.innerHTML = '<a href="/work/">← All projects</a><span>~'+minutes+' min read</span>';
    links.forEach(([id,label]) => {
      const a = document.createElement('a');
      a.href='#'+id;
      a.textContent=label;
      nav.append(a);
    });
    hero.before(nav);

  }
  document.addEventListener('portfolio-ready',enhanceCase);
  if ($('#sr-app')) {
    const bar = document.createElement('div');
    bar.className = 'reading-progress';
    bar.setAttribute('aria-hidden','true');
    document.body.append(bar);
    const progress = () => {
      const total = document.documentElement.scrollHeight-innerHeight;
      bar.style.transform = 'scaleX('+(total>0?Math.min(1,scrollY/total):0)+')';
    };
    addEventListener('scroll',progress,{passive:true});
    addEventListener('resize',progress);
  }
})();

// Re-align fragments after the dynamically inserted projects and fonts settle.
document.addEventListener('portfolio-ready', async () => {
  const hash = location.hash;
  if (!hash || window !== top) return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  let interrupted = false;
  const controller = new AbortController();
  for (const type of ['pointerdown', 'wheel', 'keydown', 'touchstart']) {
    window.addEventListener(type, () => { interrupted = true; }, {once:true, passive:true, signal:controller.signal});
  }
  await document.fonts.ready;
  requestAnimationFrame(() => {
    controller.abort();
    if (!interrupted && hash === location.hash) target.scrollIntoView({behavior:'instant'});
  });
}, {once:true});
