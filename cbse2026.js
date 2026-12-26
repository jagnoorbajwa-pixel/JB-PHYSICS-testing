
(function(){
  const root=document.getElementById('jb-cbse2026');
  if(!root || !window.CBSE2026_DATA) return;
  let type='mcq', setIndex=0, qIndex=0, selected={}, checked={}, score={};
  const $=id=>root.querySelector('#'+id);
  const sets=window.CBSE2026_DATA;
  const currentSet=()=>sets[setIndex];
  const questions=()=>currentSet().questions.filter(q=>q.type===type);
  const current=()=>questions()[qIndex];
  const key=()=>`${setIndex}-${type}-${qIndex}`;
  function render(){
    const qs=questions(), q=current();
    if(!q) return;
    root.querySelectorAll('[data-type]').forEach(b=>b.classList.toggle('active',b.dataset.type===type));
    root.querySelectorAll('[data-set]').forEach(b=>b.classList.toggle('active',Number(b.dataset.set)===setIndex));
    $('jb-qcount').textContent=`Question ${qIndex+1} of ${qs.length}`;
    $('jb-setcode').textContent=`SET ${currentSet().set} · Q.P. CODE ${currentSet().code}`;
    $('jb-progress-fill').style.width=((qIndex+1)/qs.length*100)+'%';
    $('jb-qnum').textContent=`QUESTION ${q.number}`;
    $('jb-stem').textContent=q.stem;
    $('jb-options').innerHTML='';
    q.options.forEach(opt=>{
      const b=document.createElement('button');
      b.type='button'; b.className='jb-option';
      if(selected[key()]===opt.label)b.classList.add('selected');
      if(checked[key()] && q.answer){
        if(opt.label===q.answer)b.classList.add('correct');
        else if(selected[key()]===opt.label)b.classList.add('wrong');
      }
      const letter=document.createElement('span'); letter.className='jb-option-letter'; letter.textContent=opt.label;
      const txt=document.createElement('span'); txt.className='jb-option-text'; txt.textContent=opt.text;
      b.append(letter,txt);
      b.addEventListener('click',()=>{if(checked[key()])return;selected[key()]=opt.label;render();});
      $('jb-options').appendChild(b);
    });
    const fb=$('jb-feedback'); fb.classList.remove('show'); fb.textContent='';
    if(checked[key()]){
      fb.classList.add('show');
      if(q.answer){
        fb.innerHTML=`<strong>Correct answer: ${q.answer}</strong><br>${escapeHtml(q.explanation||'')}`;
      } else {
        fb.innerHTML=`<strong>Answer requires verification.</strong><br>${escapeHtml(q.explanation||'The source text or diagram needs checking before a reliable answer can be assigned.')}`;
      }
    }
    $('jb-prev').disabled=qIndex===0;
    $('jb-next').disabled=qIndex===qs.length-1;
    $('jb-check').disabled=!selected[key()] || !!checked[key()];
    $('jb-score').textContent=`Answered: ${Object.keys(checked).filter(k=>k.startsWith(setIndex+'-'+type+'-')).length}/${qs.length}`;
    const src=$('jb-source-link'); src.href=`assets/pages/page-${q.sourcePage}.png`; src.textContent=`View original paper page ${q.sourcePage}`;
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  root.querySelectorAll('[data-type]').forEach(b=>b.addEventListener('click',()=>{type=b.dataset.type;qIndex=0;render();}));
  root.querySelectorAll('[data-set]').forEach(b=>b.addEventListener('click',()=>{setIndex=Number(b.dataset.set);qIndex=0;render();}));
  $('jb-prev').addEventListener('click',()=>{if(qIndex>0){qIndex--;render();}});
  $('jb-next').addEventListener('click',()=>{if(qIndex<questions().length-1){qIndex++;render();}});
  $('jb-check').addEventListener('click',()=>{if(!selected[key()])return;checked[key()]=true;render();});
  $('jb-reset').addEventListener('click',()=>{selected={};checked={};qIndex=0;render();});
  render();
})();
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
<script>
  (function () {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    // Match this path to the PDF file you upload in your GitHub repo
    const G10_SLIDES_URL = './slides/grade10-practice.pdf';

    const cbse10Section = document.getElementById('cbse10');
    const wrapper = document.getElementById('g10-slide-wrapper');
    const viewportEl = document.getElementById('g10-slide-viewport');
    const canvas = document.getElementById('g10-slide-canvas');
    const ctx = canvas.getContext('2d');
    const statusEl = document.getElementById('g10-slide-status');
    const prevBtn = document.getElementById('g10-prev-slide');
    const nextBtn = document.getElementById('g10-next-slide');
    const zoomOutBtn = document.getElementById('g10-zoom-out');
    const zoomInBtn = document.getElementById('g10-zoom-in');
    const zoomLabel = document.getElementById('g10-zoom-label');
    const fullscreenBtn = document.getElementById('g10-fullscreen-btn');
    const counterEl = document.getElementById('g10-slide-counter');

    if (!cbse10Section || !wrapper) return;

    let pdfDoc = null;
    let currentSlide = 1;
    let totalSlides = 0;
    let zoomLevel = 1.0;
    let rendering = false;
    let scrollLock = false;
    let loadedOnce = false;

    async function loadSlides() {
      try {
        statusEl.textContent = 'Loading Grade 10 practice slides...';
        pdfDoc = await pdfjsLib.getDocument(G10_SLIDES_URL).promise;
        totalSlides = pdfDoc.numPages;
        currentSlide = 1;

        statusEl.style.display = 'none';
        canvas.style.display = 'block';
        zoomOutBtn.disabled = false;
        zoomInBtn.disabled = false;
        await renderSlide(currentSlide);
      } catch (err) {
        statusEl.style.display = 'block';
        canvas.style.display = 'none';
        statusEl.textContent = 'Could not load PDF from: ' + G10_SLIDES_URL;
      }
    }

    async function renderSlide(num) {
      if (!pdfDoc || rendering) return;
      rendering = true;

      const page = await pdfDoc.getPage(num);
      const baseViewport = page.getViewport({ scale: 1 });
      const fitScale = Math.max(0.5, (viewportEl.clientWidth - 32) / baseViewport.width);
      const outputScale = fitScale * zoomLevel * (window.devicePixelRatio || 1);
      const viewport = page.getViewport({ scale: outputScale });

      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = (viewport.width / (window.devicePixelRatio || 1)) + 'px';
      canvas.style.height = (viewport.height / (window.devicePixelRatio || 1)) + 'px';

      await page.render({ canvasContext: ctx, viewport }).promise;
      rendering = false;

      counterEl.textContent = 'Slide ' + currentSlide + ' / ' + totalSlides;
      zoomLabel.textContent = Math.round(zoomLevel * 100) + '%';
      prevBtn.disabled = currentSlide <= 1;
      nextBtn.disabled = currentSlide >= totalSlides;
    }

    function prevSlide() {
      if (currentSlide <= 1 || rendering) return;
      currentSlide--;
      viewportEl.scrollTop = 0;
      renderSlide(currentSlide);
    }

    function nextSlide() {
      if (currentSlide >= totalSlides || rendering) return;
      currentSlide++;
      viewportEl.scrollTop = 0;
      renderSlide(currentSlide);
    }

    prevBtn.addEventListener('click', prevSlide);
    nextBtn.addEventListener('click', nextSlide);

    zoomInBtn.addEventListener('click', () => {
      if (!pdfDoc || zoomLevel >= 2.5) return;
      zoomLevel = Math.min(2.5, +(zoomLevel + 0.25).toFixed(2));
      renderSlide(currentSlide);
    });

    zoomOutBtn.addEventListener('click', () => {
      if (!pdfDoc || zoomLevel <= 0.75) return;
      zoomLevel = Math.max(0.75, +(zoomLevel - 0.25).toFixed(2));
      renderSlide(currentSlide);
    });

    viewportEl.addEventListener(
      'wheel',
      (e) => {
        if (!pdfDoc) return;
        const canScrollVertically = viewportEl.scrollHeight > viewportEl.clientHeight + 2;
        const atTop = viewportEl.scrollTop <= 0;
        const atBottom =
          viewportEl.scrollTop + viewportEl.clientHeight >= viewportEl.scrollHeight - 2;

        if (canScrollVertically && ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop))) {
          return;
        }

        e.preventDefault();
        if (scrollLock) return;
        scrollLock = true;

        if (e.deltaY > 0) nextSlide();
        else if (e.deltaY < 0) prevSlide();

        setTimeout(() => {
          scrollLock = false;
        }, 280);
      },
      { passive: false }
    );

    wrapper.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      if (!cbse10Section.classList.contains('active') || !pdfDoc) return;
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if ((e.ctrlKey || e.metaKey) && ['p', 's'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    });

    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        wrapper.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen();
      }
    });

    document.addEventListener('fullscreenchange', () => {
      fullscreenBtn.textContent =
        document.fullscreenElement === wrapper ? 'Exit Maximize' : 'Maximize';
      if (pdfDoc) setTimeout(() => renderSlide(currentSlide), 100);
    });

    function ensureSlidesLoaded() {
      if (!loadedOnce && cbse10Section.classList.contains('active')) {
        loadedOnce = true;
        loadSlides();
      }
    }

    const observer = new MutationObserver(ensureSlidesLoaded);
    observer.observe(cbse10Section, { attributes: true, attributeFilter: ['class'] });
    ensureSlidesLoaded();
  })();
</script>
