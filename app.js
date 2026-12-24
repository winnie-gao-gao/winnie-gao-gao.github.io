(() => {
 const $ = (sel, node=document) => node.querySelector(sel)
 const all = (sel,node=document) => Array.from(node.querySelectorAll(sel))
 const root=document.documentElement, theme=$('.theme'), meta=$('meta[name=theme-color]')
 function showTheme() {
    const night=root.dataset.theme==='night'
    const label=night?theme.dataset.day:theme.dataset.night
    theme.setAttribute('aria-label',label)
    theme.title=label
    meta.content=night?'#0b1528':'#fbfaf6'
 }
 theme.addEventListener('click',()=>{
    root.dataset.theme=root.dataset.theme==='night'?'day':'night'
    try { localStorage.setItem('jin-theme',root.dataset.theme) }catch{}
    showTheme()
 })
 showTheme()
 const rows=all('.news-list li'), more=$('#all-news')
 if(more){
   const toggleNews=expanded=>{
      more.setAttribute('aria-expanded',String(expanded))
      more.textContent=expanded?more.dataset.less:more.dataset.more
      rows.slice(3).forEach(a=>a.hidden=!expanded)
   }
   toggleNews(false)
   more.addEventListener('click',()=>toggleNews(more.getAttribute('aria-expanded')!=='true'))
 }
 all('button.summary').forEach(btn=>btn.addEventListener('click',()=>{
   const detail=document.getElementById(btn.getAttribute('aria-controls'))
   detail.hidden=!detail.hidden
   btn.setAttribute('aria-expanded',String(!detail.hidden))
 }))
 const nav=$('#nav'), menu=$('#menu'), lang=$('.lang'), items=all('a',nav)
 const sections=items.map(link => $(link.hash))
 const localePath=lang.getAttribute('href')
 let current=0, pending=false
 function closeMenu() {
   nav.classList.remove('shown')
   menu.setAttribute('aria-expanded','false')
 }
 menu.addEventListener('click',()=>{
   const open=nav.classList.toggle('shown')
   menu.setAttribute('aria-expanded',String(open))
 })
 document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()})
 document.addEventListener('focusin',e=>{if(!$('.top').contains(e.target))closeMenu()})
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&nav.classList.contains('shown')){closeMenu();menu.focus()}
 })
 function locate(){
   pending=false
   const y=$('.top').getBoundingClientRect().height + Math.min(140,innerHeight*.19)
   let i=0
   sections.forEach((s,j)=>{if(s.getBoundingClientRect().top<=y)i=j})
   if(Math.round(window.scrollY+innerHeight)>=document.documentElement.scrollHeight-3){
      const chosen=items.findIndex(a=>a.hash===location.hash)
      i=chosen>=0&&sections[chosen].getBoundingClientRect().top>=0 ? chosen:sections.length-1
   }
   current=i
   items.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
   lang.setAttribute('href',localePath+(current?items[current].hash:''))
 }
 function onScroll(){if(!pending){pending=true;requestAnimationFrame(locate)}}
 addEventListener('scroll',onScroll,{passive:true})
 addEventListener('hashchange',onScroll)
 addEventListener('resize',()=>{onScroll();if(innerWidth>940)closeMenu()})
 addEventListener('load',locate)
 locate()
 const data=JSON.parse($('#citation-data').textContent)
 const dlg=$('#citation'), box=$('#entry'), label=$('#copy-entry span'), announce=$('#announce'), tabs=all('[data-mode]',dlg)
 let work,format='apa',timer,dialogTimer
 function setFormat(mode){
   clearTimeout(dialogTimer)
   format=mode
   tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
   box.classList.toggle('mono',mode==='bib')
   box.textContent=work[mode]
   box.scrollTop=0
   label.textContent=mode==='apa'?data.copy:data.bib
   announce.textContent=''
 }
 tabs.forEach(b=>b.addEventListener('click',()=>setFormat(b.dataset.mode)))
 all('.cite').forEach(b=>b.addEventListener('click',()=>{
   work=data.works[Number(b.dataset.index)]
   $('#bib').href=work.key+'.bib'
   setFormat('apa')
   dlg.showModal()
   tabs[0].focus({preventScroll:true})
 }))
 $('#close').addEventListener('click',()=>dlg.close())
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
 async function copy(text){
   try {await navigator.clipboard.writeText(text);return true}
   catch{}
   const tmp=document.createElement('textarea')
   tmp.value=text
   tmp.style='position:fixed;left:-9999px;top:0;opacity:0'
   const active=document.activeElement
   ;(dlg.open?dlg:document.body).appendChild(tmp)
   tmp.focus();tmp.select()
   let ok=false
   try{ok=document.execCommand('copy')}catch{}
   tmp.remove();active?.focus({preventScroll:true})
   return ok
 }
 $('#copy-entry').addEventListener('click',async()=>{
   const mode=format
   const ok=await copy(box.textContent)
   if(!ok){announce.textContent=data.fail;window.getSelection().selectAllChildren(box);return}
   label.textContent=data.copied
   clearTimeout(dialogTimer)
   dialogTimer=setTimeout(()=>{if(format===mode)label.textContent=mode==='apa'?data.copy:data.bib},1800)
 })
 $('#copy-mail').addEventListener('click',async()=>{
    const ok=await copy(data.email)
    const notice=$('#notice')
    if(!ok)window.getSelection().selectAllChildren($('.email-row a span'))
    notice.textContent=ok?data.mail:data.email
    notice.classList.add('shown')
    clearTimeout(timer)
    timer=setTimeout(()=>{notice.classList.remove('shown')},2300)
 })
})()
