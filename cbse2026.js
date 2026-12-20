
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
