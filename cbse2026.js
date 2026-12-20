(() => {
  const data = window.JB_CBSE_2026 || [];
  const root = document.getElementById('jb26-practice');
  if (!root || !data.length) return;
  let kind = 'mcq', setNo = 1, index = 0;
  const filtered = () => (data.find(s => s.set === setNo)?.questions || []).filter(q => q.type === kind);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function render() {
    const set = data.find(s => s.set === setNo);
    const qs = filtered();
    if (!qs.length) { root.innerHTML = '<p>No questions found for this selection.</p>'; return; }
    index = Math.max(0, Math.min(index, qs.length - 1));
    const q = qs[index];
    const page = `assets/pages/page-${String(q.page).padStart(2,'0')}.jpg`;
    root.innerHTML = `
      <div class="jb26-toolbar"><label>Paper set <select id="jb26-set">${data.map(s=>`<option value="${s.set}" ${s.set===setNo?'selected':''}>Set ${s.set} · ${esc(s.code)}</option>`).join('')}</select></label><span class="jb26-progress">Question ${index+1} of ${qs.length}</span></div>
      <div class="jb26-meta">SET ${setNo} · ${esc(set.code)} · QUESTION ${String(q.number).padStart(2,'0')}</div>
      <div class="jb26-question">${esc(q.text)}</div>
      <div class="jb26-options">${q.options.map(o=>`<label class="jb26-option"><input type="radio" name="jb26-answer" value="${o.label}"><span><b>(${o.label})</b> ${esc(o.text)}</span></label>`).join('')}</div>
      <div class="jb26-actions"><button type="button" class="jb26-btn alt" id="jb26-clear">Clear selection</button><span class="jb26-progress">Source page ${q.page} / 12</span></div>
      <div class="jb26-feedback" id="jb26-feedback" aria-live="polite">Choose an option. The uploaded PDF contains no answer key or worked solutions.</div>
      <details class="jb26-page"><summary>View original PDF page (for diagrams and exact notation)</summary><img src="${page}" alt="Original uploaded CBSE Physics question paper page ${q.page}" loading="lazy"></details>
      <div class="jb26-nav"><button type="button" class="jb26-btn alt" id="jb26-prev" ${index===0?'disabled':''}>← Previous</button><button type="button" class="jb26-btn" id="jb26-next" ${index===qs.length-1?'disabled':''}>Next →</button></div>`;
    root.querySelector('#jb26-set').addEventListener('change', e=>{setNo=Number(e.target.value);index=0;render();});
    root.querySelector('#jb26-clear').addEventListener('click',()=>{root.querySelectorAll('input[name="jb26-answer"]').forEach(x=>x.checked=false);root.querySelector('#jb26-feedback').textContent='Selection cleared. The source PDF does not include an answer key.';});
    root.querySelector('#jb26-prev').addEventListener('click',()=>{index--;render();});
    root.querySelector('#jb26-next').addEventListener('click',()=>{index++;render();});
  }
  document.querySelectorAll('.jb26-tab').forEach(btn=>btn.addEventListener('click',()=>{
    kind=btn.dataset.kind; index=0;
    document.querySelectorAll('.jb26-tab').forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});
    render();
  }));
  render();
})();
