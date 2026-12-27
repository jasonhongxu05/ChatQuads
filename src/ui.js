(() => {
  'use strict';
  const M=CQCore,{paths,quadrants,errors}=CQAssets;
  function el(tag,cls='',...nodes) {
    const x=document.createElement(tag);
    if (cls) x.className=cls;
    for(const n of nodes.flat()) if(n!==null && n!==false && n!==undefined) x.append(n);
    return x;
  }
  function svgPath(path,size=18,fill=false) {
    const ns='http://www.w3.org/2000/svg', s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
    s.setAttribute('width',size);s.setAttribute('height',size);s.setAttribute('viewBox','0 0 24 24');
    s.setAttribute('aria-hidden','true');p.setAttribute('d',path);p.setAttribute('stroke-linecap','round');
    p.setAttribute('stroke-linejoin','round');p.setAttribute('fill',fill?'currentColor':'none');
    p.setAttribute('stroke',fill?'none':'currentColor');p.setAttribute('stroke-width',path===paths.more?'3.4':'1.8');
    s.append(p); return s;
  }
  const icon=(name,size)=>svgPath(paths[name],size);
  const logo=()=>el('span','mark',el('i'),el('i'),el('i'),el('i'));
  function provider(site) {
    const mark=el('span','provider '+site);mark.title=site;mark.setAttribute('aria-label',site);
    if(site==='Gemini') mark.append(svgPath('M12 0Q13.6 10.4 24 12 13.6 13.6 12 24 10.4 13.6 0 12 10.4 10.4 12 0Z',18,true));
    if(site==='Claude') mark.append(svgPath('M12 2v20M2 12h20M3.34 7l17.32 10M7 3.34l10 17.32M3.34 17l17.32-10M7 20.66l10-17.32',18));
    if(site==='ChatGPT'){
      const s=svgPath('M12 7.5 16 10v4l-4 2.5L8 14v-4Z',18);
      for(let k=0;k<6;k++){
        const p=s.firstChild.cloneNode();p.setAttribute('d','M8 10V7a5 5 0 0 1 9.6-1.9');
        p.setAttribute('transform','rotate('+60*k+' 12 12)');s.append(p);
      }
      mark.append(s);
    }
    return mark;
  }
  function label(x,s){x.setAttribute('aria-label',s);x.title=s;return x;}
  function btn(cls,title,fn,...nodes) {
    const b=label(el('button',cls,...(nodes.length?nodes:[title])),title);
    b.type='button';b.addEventListener('click',e=>{e.stopPropagation();fn(e);});return b;
  }
  const ib=(name,title,fn,cls='')=>btn('icon '+cls,title,fn,icon(name,17));
  function input(text,placeholder,max=180) {
    const x=el('input','input');x.type='text';x.value=text||'';x.maxLength=max;
    x.placeholder=placeholder;x.autocomplete='off';x.setAttribute('aria-label',placeholder);return x;
  }
  function select(choices,value,update){
    const x=el('select','input');
    for(const [id,name] of choices) x.add(new Option(name,id));
    x.value=String(value);x.onchange=()=>update?.(x.value);return x;
  }
  function mount(env){
    const embedded=env.mode==='page', demo=env.mode==='demo';
    const host=el('div');host.id='chatquads-root';
    const root=host.attachShadow({mode:embedded?'closed':'open'});
    const sheet=new CSSStyleSheet(); sheet.replaceSync(CQStyle); root.adoptedStyleSheets=[sheet];
    const surface=el(embedded?'dialog':'main','surface'+(embedded?' overlay':' standalone'));
    const shell=el('div','shell'),modal=el('dialog','modal'),toast=el('div','toast');
    toast.setAttribute('role','status');toast.hidden=true;
    const panel=el('div','panel');surface.append(shell,toast,modal);root.append(surface);
    let data=M.initial(),live={current:'',items:[]},lang=navigator.language.startsWith('zh')?'zh':'en',focus=0,view='board',filter='',query='';
    let selection=new Set(),closed=new Set(),drag=null,busy=false,dirty=false,loaded=false;
    let clock,search,errorLine,undo,modalRev,latest=0;
    const t=(zh,en)=>lang==='zh'?zh:en;
    const qName=q=>quadrants[q][lang==='zh'?1:3], qDesc=q=>quadrants[q][lang==='zh'?2:4];
    const folderBy=id=>data.folders.find(f=>f.id===id), chatBy=key=>data.chats.find(c=>c.key===key);
    const available=()=>M.available(data,live.items);
    let moreState='idle',session=0,suspended=false,bannerClock;
    const connected=new Set();
    const sourceSite=()=>demo?'demo':filter||env.source;
    const scrollEnabled=()=>sourceSite()&&(demo||sourceSite()===env.source||connected.has(sourceSite()));
    const banner=el('div','native-status');
    banner.setAttribute('role','status');banner.hidden=true;root.append(banner);
    const chosen=()=>available().filter(c=>selection.has(c.key));
    const match=(c,all=false)=> (!filter || c.site===filter) && (all||!query||M.norm([c.title,c.note,c.site,folderBy(c.folder)?.name||''].join(' ')).includes(M.norm(query)));
    const message=code=>t(...(Object.hasOwn(errors,code)?errors[code]:errors.failed));
    const launcher=btn('launcher','ChatQuads · 四象限',()=>toggle(),logo(),el('span','launch-name','ChatQuads'));
    if(embedded)root.append(launcher);
    document.documentElement.append(host);
    const pref=matchMedia('(prefers-color-scheme: dark)');
    function setTheme(){
      const dark=data.theme==='auto'?pref.matches:data.theme==='dark';
      surface.classList.toggle('dark',dark);launcher.classList.toggle('dark',dark);
    }
    pref.addEventListener('change',setTheme);setTheme();
    function notify(msg,canUndo=false){
      clearTimeout(clock);toast.replaceChildren(el('span','',msg));
      if(canUndo && undo)toast.append(btn('undo',t('撤销','Undo'),()=>{
        if(undo&&data.rev===undo.rev+1)save({type:'undo',board:undo},t('已撤销','Undone'),false);
        else notify(message('stale'));
      }));
      toast.hidden=false;clock=setTimeout(()=>{toast.hidden=true;},canUndo?5500:3200);
    }
    function syncMessage(result,site){
      if(result==='working')return t('正在 '+site+' 核对并修改标题…','Checking the title on '+site+'…');
      if(result==='observed')return t('已在 '+site+' 看到新标题','New title visible on '+site);
      return t('本地已保存。未能确认 '+site+' 的标题，请在原网页核对。','Saved locally. Check the title on '+site+' to finish.');
    }
    function status(result){
      clearTimeout(bannerClock);
      banner.textContent='ChatQuads · '+syncMessage(result,env.source);
      banner.hidden=false;
      bannerClock=setTimeout(()=>{banner.hidden=true;},result==='working'?18000:5500);
    }
    async function syncTitle(c){
      // A modal dialog would make the site's own menus and inputs inert.
      const here=env.canRenameHere(c);
      const reopen=here && embedded && surface.open;
      let result;
      if(reopen){suspended=true;surface.close();status('working');}
      else notify(syncMessage('working',c.site));
      try{result=await env.rename(c,data.rev,here);}catch{result='unavailable';}
      if(reopen){
        suspended=false;banner.hidden=true;
        if(result!=='observed'){
          resetSession();status(result);return;
        }
        surface.showModal();
        const row=[...panel.querySelectorAll('.chat')].find(n=>n.chatKey===c.key);
        (row?.querySelector('.chat-link')||search).focus({preventScroll:true});
      }
      if(result==='observed'){
        live.items=live.items.map(item=>item.key===c.key?{...item,title:c.title}:item);
      }
      notify(syncMessage(result,c.site));
    }
    function celebrate(at){
      if(!at||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      const burst=el('span','burst'),box=surface.getBoundingClientRect();
      burst.setAttribute('aria-hidden','true');
      burst.style.left=(at.x-box.x+at.width/2)+'px';
      burst.style.top=(at.y-box.y+at.height/2)+'px';
      surface.append(burst);
      for(let i=0;i<8;i++){
        const bit=el('i'),a=i*Math.PI/4,r=i%2?25:35;
        bit.style.background=['#55c6ab','#efac51','#a491eb','#ff8b7f'][i%4];
        burst.append(bit);
        const x=r*Math.cos(a),y=r*Math.sin(a);
        bit.animate([{transform:'scale(.4)',opacity:0},
          {transform:'translate('+x*.5+'px,'+(y*.5-8)+'px)',opacity:1,offset:.25},
          {transform:'translate('+x+'px,'+(y+4)+'px) rotate(135deg) scale(.5)',opacity:0}],
          {duration:480+i*9,easing:'ease-out'});
      }
      setTimeout(()=>burst.remove(),580);
    }
    function apply(raw){
      data=M.sanitize(raw);
      lang=data.lang==='auto'?(navigator.language.startsWith('zh')?'zh':'en'):data.lang;
      surface.lang=lang==='zh'?'zh-CN':'en';
      surface.setAttribute('aria-label',t('ChatQuads 对话四象限','ChatQuads priority board'));
      setTheme();
    }
    async function save(action,msg,canUndo=true,{syncKey,burst}={}) {
      if(busy)return;
      busy=true;
      try {
        if(modal.open && modalRev!==data.rev)throw Error('stale');
        const previous=data, next=await env.write(data.rev,action);
        undo=canUndo?previous:null;
        apply(next);
        if(modal.open)modal.close();
        if(['put','folder','undo','merge','inbox'].includes(action.type)){
          if(action.type==='inbox')focus=0;
          query='';filter='';view='board';
          if(focus && action.q)focus=action.q;
          if(action.folder)closed.delete(action.folder);
        }
        selection.clear();paint();
        if(action.type==='inbox')panel.querySelector('.inbox-body').scrollTop=0;
        if(burst)celebrate(burst);
        if(syncKey)await syncTitle(chatBy(syncKey));
        else if(msg)notify(typeof msg==='function'?msg():msg,canUndo);
      }catch(e){
        if(e.message==='stale'){if(modal.open)modal.close();await refresh(false);}
        if(modal.open)errorLine.textContent=message(e.message);
        else notify(message(e.message));
      }finally{
        busy=false;
        if(dirty || data.rev<latest){dirty=false;refresh(false);}
      }
    }
    async function refresh(rescan=true) {
      try{
        const s=await env.read();
        if(busy){dirty=true;return;}
        // The storage event for our own edit can precede the worker response.
        // Replacing the same rows twice would drop focus after a site rename.
        if(!rescan&&loaded&&s.rev<=data.rev)return;
        if(rescan){
          const scan=env.scan();
          live={current:scan.current,items:mergeLive(live.items,scan.items)};
          if(moreState!=='loading')moreState='idle';
        }
        if(!loaded || s.rev>=data.rev)apply(s);
        loaded=true;paint();
      }catch{
        shell.replaceChildren(el('div','empty',t('读取失败，请刷新网页。原有数据未改动。','Could not read the board. Reload the page. Existing data is unchanged.')));
      }
    }
    function resetSession(){
      session++;moreState='idle';connected.clear();env.cleanup?.();
      live={current:'',items:[]};shell.replaceChildren();panel.replaceChildren();selection.clear();resetDrag();
    }
    function toggle(){
      if(!embedded||suspended)return;
      if(surface.open){if(modal.open)modal.close();surface.close();return;}
      query='';filter='';view='board';selection.clear();focus=0;toast.hidden=true;
      surface.showModal();refresh();
    }
    if(embedded){
      surface.addEventListener('click',e=>{if(e.target===surface)toggle();});
      surface.addEventListener('close',e=>{if(e.target===surface&&!suspended&&!surface.open)resetSession();});
    }else refresh();
    env.watch?.(rev=>{
      latest=Math.max(latest,rev);
      if((embedded && !surface.open)||data.rev>=rev||busy)return;
      refresh(false);
    });
    for(const name of ['keydown','keypress','keyup','input','paste','copy','cut','pointerdown','dragstart','drop','click'])
      surface.addEventListener(name,e=>e.stopPropagation());
    surface.addEventListener('keydown',e=>{
      if(modal.open)return;
      if(e.key==='Escape'&&(query||selection.size||focus||view!=='board')){
        e.preventDefault();query='';selection.clear();focus=0;view='board';paint();
      } else if(e.key==='/'&&!['INPUT','SELECT'].includes(e.target.tagName)){
        e.preventDefault();search?.focus();
      }
    });
    function popup(title,children,submit,ok,extra) {
      if(modal.open)modal.close();
      modalRev=data.rev;toast.hidden=true;
      const cancel=()=>modal.close();
      const head=el('div','pop-head',el('h2','',title),ib('x',t('关闭','Close'),cancel));
      errorLine=el('div','error');errorLine.setAttribute('role','alert');
      const form=el('form','form',head,...children,errorLine);
      const foot=el('div','foot',extra,el('span','grow'),btn('btn',t('取消','Cancel'),cancel));
      if(submit){
        const yes=el('button','btn primary',ok||t('保存','Save'));yes.type='submit';foot.append(yes);
        form.append(foot);
      }
      form.onsubmit=e=>{e.preventDefault();if(submit)submit();};
      modal.replaceChildren(form);modal.setAttribute('aria-label',title);modal.showModal();
      const first=form.querySelector('input:not([type=file]),select');
      if(first){first.focus();if(first.tagName==='INPUT')first.select();}
    }
    modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
    const field=(name,x)=>el('label','field',el('span','fieldname',name),x);
    function quadSelect(q,fn){
      return select([1,2,3,4].map(i=>[i,qName(i)+' · '+qDesc(i)]),q,s=>fn(Number(s)));
    }
    function editFolder(q,f=null){
      const name=input(f?.name,t('例如，研究资料','e.g. Research'),48);
      const fields=[field(t('名称','Name'),name),field(t('所属象限','Quadrant'),quadSelect(q,x=>q=x))];
      const remove=f?btn('danger',t('解散文件夹','Dissolve folder'),()=>popup(t('解散这个文件夹？','Dissolve folder?'),
        [el('p','help',t('里面的对话会留在原象限。','All chats stay in their current quadrant.'))],
        ()=>save({type:'unfolder',id:f.id},t('已解散文件夹','Folder dissolved')),t('解散','Dissolve'))):null;
      popup(f?t('编辑文件夹','Edit folder'):t('新建文件夹','New folder'),fields,
        ()=>save({type:'folder',id:f?.id,name:name.value,q},t('文件夹已保存','Folder saved')),null,remove);
    }
    function edit(items=[],q=focus||1,fid='',pair=false){
      const single=items.length===1?items[0]:null;
      const existing=single&&chatBy(single.key);
      const stored=existing||(single&&data.inbox.find(c=>c.key===single.key));
      const title=input(single?.title,t('输入对话标题','Chat title'));
      const url=input(single?.url,t('粘贴浏览器地址栏里的对话网址','Paste the URL from the address bar'),4096);
      const note=input(single?.note,t('下一步要做什么？选填','Next step, optional'),240);
      const name=input('',t('文件夹名称','Folder name'),48);
      const row=el('div','fields'), newField=field(t('新文件夹','New folder'),name);
      let target=pair?'!':fid;
      const targets=()=>{
        const menu=select([['',t('直接放进象限','No folder')],...data.folders.filter(f=>f.q===q).map(f=>[f.id,f.name]),['!',t('＋ 新建文件夹','＋ New folder')]],target,x=>{
          target=x;newField.hidden=x!=='!';if(!newField.hidden)name.focus();
        });
        row.replaceChildren(field(t('象限','Quadrant'),quadSelect(q,x=>{q=x;target=pair?'!':'';targets();})),field(t('文件夹','Folder'),menu));
        newField.hidden=target!=='!';
      };
      targets();
      const fields=[];
      if(!items.length)fields.push(field(t('对话网址','Chat URL'),url));
      const sync=el('input','sync-title');sync.type='checkbox';
      if(items.length<2){
        fields.push(field(t('标题','Title'),title));
        if(single&&env.rename){
          const opt=t('同步修改 '+single.site+' 原标题','Also rename on '+single.site);
          const tip=env.canRenameHere(single)?t('会通过本页的改名菜单操作','Uses this page’s rename menu'):
            t('会打开原对话，在该网站尝试改名','Opens the original chat to try the change');
          fields.push(el('label','sync-option',sync,el('span','',opt,el('small','',tip))));
        }
        fields.push(field(t('下一步','Next step'),note));
      }
      else fields.push(el('div','summary',items.map(c=>el('div','summary-row',provider(c.site),el('span','truncate',c.title)))));
      fields.push(row,newField);
      if(!items.length)url.oninput=()=>{
        const info=M.identify(url.value.trim()),dup=info&&chatBy(info.key);
        errorLine.textContent=dup?t('看板已有这条对话，请打开它的编辑菜单调整。','Already saved. Edit the existing chat on your board.'):'';
      };
      const remove=stored?btn('danger',t('从看板移除','Remove'),()=>{
        popup(t('从看板移除？','Remove from board?'),[el('p','help',t('只移除这里的链接，原平台对话会保留。','This removes only the shortcut. The original chat stays on its platform.'))],
          ()=>save({type:'remove',key:stored.key},t('已移除链接','Shortcut removed')),t('移除','Remove'));
      }):null;
      const header=pair?t('把对话合成文件夹','Group chats in a folder'):existing?t('编辑对话','Edit chat'):items.length>1?t('整理所选对话','File selected chats'):t('添加对话','Add chat');
      popup(header,fields,()=>{
        if(target==='!'&&!name.value.trim()){errorLine.textContent=message('needName');return;}
        if(!items.length){
          const info=M.identify(url.value.trim());
          if(!info){errorLine.textContent=message('invalidURL');return;}
          if(chatBy(info.key)){url.oninput();return;}
        }
        const batch=items.length>1?items:[{url:url.value.trim(),title:title.value,note:note.value}];
        save({type:'put',items:batch,q,folder:target==='!'?'':target,newFolder:target==='!'?name.value:''},t('已保存到「'+qName(q)+'」','Saved to '+qName(q)),!sync.checked,{syncKey:sync.checked?single.key:null});
      },existing?.done?t('恢复到看板','Restore to board'):null,remove);
      const submit=modal.querySelector('button[type=submit]'),local=submit.textContent;
      sync.onchange=()=>{submit.textContent=sync.checked?t('保存并同步','Save and sync'):local;};
      if(pair)name.focus();
    }

    function settings(){
      const fields=[];
      const theme=select([['auto',t('跟随系统','System')],['light',t('浅色','Light')],['dark',t('深色','Dark')]],data.theme);
      const language=select([['auto',t('跟随浏览器','Browser')],['zh','简体中文'],['en','English']],data.lang);
      fields.push(el('div','fields',field(t('语言','Language'),language),field(t('外观','Appearance'),theme)));
      const help=t('对话可在待整理和象限之间来回拖动。两条对话叠放可合成文件夹。向下滚动待整理可加载更早的对话。','Drag chats between your inbox and quadrants. Drop one on another to group them. Scroll down the inbox for older chats.');
      fields.push(el('p','help',help));
      const privacy=demo?t('演示使用虚构对话，刷新后重置。','Fictional demo chats. Reload to reset.'):t('看板和退回的对话保存在本机，同一浏览器个人资料内的账号共用。备份为明文。加载 Claude 历史或跨站记录会临时打开后台标签页。仅在勾选同步时尝试修改网站标题。','Filed and returned links stay in this profile, shared across accounts. Keep plain-text backups private. Claude history and cross-site loading use a temporary tab. Site renaming is opt-in.');
      fields.push(el('p','help',privacy));
      if(!demo){
        const picker=el('input');picker.type='file';picker.accept='.json,application/json';picker.hidden=true;
        picker.onchange=async()=>{
          const file=picker.files[0];if(!file)return;picker.value='';
          try{
            if(file.size>8500000)throw Error('limit');
            const parsed=M.sanitize(JSON.parse(await file.text()));
            const existing=new Set([...data.chats,...data.inbox].map(c=>c.key));
            const count=[...parsed.chats,...parsed.inbox].filter(c=>!existing.has(c.key)).length;
            popup(t('合并备份','Merge backup'),[el('p','help',t('新增 '+count+' 条对话。同名文件夹将合并，重复对话保留本地版本。','Add '+count+' chats. Matching folders merge. Local chats take precedence.'))],
              ()=>save({type:'merge',board:parsed},t('备份已合并','Backup merged')),t('合并','Merge'));
          }catch(e){errorLine.textContent=message(e.message==='limit'?'limit':'invalid');}
        };
        fields.push(el('div','backups',btn('btn',t('导出备份','Export'),()=>{
          const blob=new Blob([JSON.stringify(data)],{type:'application/json'}),a=el('a');
          a.href=URL.createObjectURL(blob);a.download='ChatQuads-'+new Date().toISOString().slice(0,10)+'.json';
          modal.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        },icon('download',16),t('导出备份','Export')),btn('btn',t('导入备份','Import'),()=>picker.click(),icon('upload',16),t('导入备份','Import')),picker));
      }
      popup(t('设置与使用说明','Settings & help'),fields,()=>save({type:'prefs',theme:theme.value,lang:language.value},()=>t('设置已保存','Preferences saved'),false));
    }
    function resetDrag(){
      drag=null;surface.classList.remove('dragging');
      for(const x of root.querySelectorAll('.over,.faded'))x.classList.remove('over','faded');
    }
    function draggable(node,build){
      node.draggable=true;
      const handle=node.querySelector('.in-title,.chat-link,.folder-name');
      if(handle)handle.draggable=true;
      node.ondragstart=e=>{
        e.stopPropagation();drag=build();e.dataTransfer.effectAllowed='move';
        // No chat URLs or labels are written to the page's drag payload.
        e.dataTransfer.setData('text/plain','ChatQuads');
        surface.classList.add('dragging');requestAnimationFrame(()=>{if(drag)node.classList.add('faded');});
      };
      node.ondragend=resetDrag;
    }
    function dropZone(node,canDrop,commit){
      node.addEventListener('dragover',e=>{
        if(!drag||!canDrop(drag))return;
        e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';
        for(const x of root.querySelectorAll('.over'))if(x!==node)x.classList.remove('over');
        node.classList.add('over');
      });
      node.addEventListener('dragleave',e=>{if(!node.contains(e.relatedTarget))node.classList.remove('over');});
      node.addEventListener('drop',e=>{
        if(!drag||!canDrop(drag))return;
        e.preventDefault();e.stopPropagation();
        const payload=drag;resetDrag();commit(payload);
      });
    }
    function move(payload,q,folder=''){
      if(payload.f){
        if(payload.f.q!==q)save({type:'folder',name:payload.f.name,id:payload.f.id,q},t('已移动文件夹','Folder moved'));
        return;
      }
      if(payload.items?.length)save({type:'put',items:payload.items,q,folder},t('已放入「'+(folderBy(folder)?.name||qName(q))+'」','Moved to '+(folderBy(folder)?.name||qName(q))));
    }
    function launch(c){
      if(demo && c.key.includes(':cq-sample-')){
        popup(c.title,[el('p','help',t('这是一条虚构对话。在扩展中点这里，会在新标签页打开 '+c.site+' 的原对话。','This is a sample. In the extension this opens the conversation in '+c.site+'.'))]);
        return;
      }
      const info=M.identify(c.url);
      if(info)window.open(info.url,'_blank','noopener,noreferrer');
    }
    function sendBack(c){
      save({type:'inbox',key:c.key},t('已移回待整理','Moved to inbox'));
    }
    function chatRow(c){
      const row=el('div','chat');row.chatKey=c.key;
      const text=el('div','copy',el('span','truncate',c.title),c.note&&el('span','truncate note',c.note));
      const link=btn('chat-link',c.title,()=>launch(c),provider(c.site),text);
      link.title=c.site+' · '+c.title+(c.note?' — '+c.note:'');
      const done=c.done?t('恢复','Restore'):t('标为完成','Mark done');
      row.append(link,ib('inbox',t('移回待整理','Move to inbox'),()=>sendBack(c),'return'),
        ib(c.done?'undo':'check',done,e=>save({type:'done',key:c.key,value:!c.done},c.done?t('已恢复','Restored'):t('已移到「已完成」','Moved to Done'),true,
          {burst:!c.done&&e.currentTarget.getBoundingClientRect()}),'finish'),
        ib('more',t('编辑或移动','Edit or move'),()=>edit([c],c.q,c.folder),'more'));
      draggable(row,()=>({items:[c]}));
      if(!c.done)dropZone(row,d=>d.items,d=>{
        if(d.items.some(x=>x.key===c.key)) return;
        if(c.folder)move(d,c.q,c.folder);
        else edit([c,...d.items],c.q,'',true);
      });
      return row;
    }
    function folderRow(f,children,count){
      const isClosed=closed.has(f.id)&&!query&&!filter, box=el('section','folder'+(isClosed?' collapsed':''));
      const button=btn('folder-name',f.name,()=>{if(closed.has(f.id))closed.delete(f.id);else closed.add(f.id);paintPanel();},
        icon('down',14),icon('folder',18),el('span','truncate',f.name),el('small','count',String(children.length)));
      button.setAttribute('aria-expanded',String(!isClosed));if(query||filter)button.disabled=true;
      const bar=el('div','folder-head',button,ib('more',t('编辑文件夹','Edit folder'),()=>editFolder(f.q,f)));
      draggable(bar,()=>({f}));box.append(bar);
      if(!isClosed){
        const inner=el('div','folder-children',children.map(chatRow));
        if(!count)inner.append(el('p','smallhint',t('把对话拖到这里','Drop a chat here')));
        box.append(inner);
      }
      dropZone(box,d=>d.items,d=>move(d,f.q,f.id));
      return box;
    }
    function quadrant(q,all){
      const cards=all.filter(c=>c.q===q),folders=data.folders.filter(f=>f.q===q);
      const column=el('section','quad q'+q);
      const title=el('div','quad-heading',el('span','q-icon',icon(quadrants[q][0],20)),
        el('div','q-head',el('div','q-line',el('h2','',qName(q)),el('small','count',String(cards.length))),el('span','subtitle',qDesc(q))));
      const toggleFocus=()=>{focus=focus?0:q;selection.clear();paint();};
      const controls=el('div','q-tools',ib('addFolder',t('新建文件夹','New folder'),()=>editFolder(q)),
        ib(focus?'grid':'focus',focus?t('显示四象限','Show all quadrants'):t('只看这个象限','Focus quadrant'),toggleFocus));
      const head=el('div','quad-head',title,controls), list=el('div','list');
      if(selection.size)head.append(btn('assign',t('移到这里','Move here'),()=>move({items:chosen()},q)));
      column.append(head,list);
      for(const f of folders){
        const inside=cards.filter(c=>c.folder===f.id);
        if((query||filter)&&!inside.length&&(!query||!M.norm(f.name).includes(M.norm(query))||filter))continue;
        list.append(folderRow(f,inside,inside.length));
      }
      for(const c of cards.filter(x=>!x.folder))list.append(chatRow(c));
      if(!list.childElementCount){
        if(query||filter)list.append(el('div','empty',t('没有匹配的对话','No matches')));
        else list.append(btn('drop-empty',t('添加对话','Add chat'),()=>{
          const batch=chosen(),active=available().find(c=>c.key===live.current);
          edit(batch.length?batch:active?[active]:[],q);
        },icon('plus',16),t('拖到这里，或点击添加','Drop here or click to add')));
      }
      dropZone(column,()=>true,d=>move(d,q));
      return column;
    }
    function inboxRow(c,isCurrent=false){
      const selected=selection.has(c.key);
      const check=btn('choose'+(selected?' selected':''),t('选择','Select')+' '+c.title,()=>{
        if(selected)selection.delete(c.key);else selection.add(c.key);paintPanel();
      },selected?icon('check',13):'');
      check.setAttribute('aria-pressed',String(selected));
      const title=btn('in-title',c.title,()=>edit([c],focus||1),provider(c.site),el('span','truncate',c.title));
      const row=el('div','candidate'+(selected?' picked':'')+(isCurrent?' current':''),check,title,
        ib('plus',t('归类','File chat'),()=>edit([c],focus||1),'file'));
      draggable(row,()=>({items:selected?chosen():[c]}));
      return row;
    }
    function mergeLive(items,newItems){
      const byId=new Map(items.map(c=>[c.key,c]));
      for(const item of newItems){
        const chat=M.candidate(item.url,item.title);
        if(chat&&chat.key===item.key)byId.set(chat.key,chat);
      }
      return [...byId.values()];
    }
    function moreControls(){
      const loading=moreState==='loading',idle=moreState==='idle';
      const site=sourceSite();
      const text=loading?t('正在加载…','Loading…'):!idle?t('再试一次','Try again'):scrollEnabled()?
        t('加载更早的对话','Load older chats'):t('加载 '+site+' 对话','Load '+site+' chats');
      const button=btn('older',text,loadOlder,icon(loading?'reload':'down',14),text);
      button.disabled=loading;
      const box=el('div','older-box',button);
      box.setAttribute('role','status');
      let hint;
      if(moreState==='hidden')hint=t('请先登录并展开网站侧栏。','Sign in and expand the site sidebar.');
      else if(moreState==='history'){
        hint=t('请登录 '+site+'，在该网页打开 ChatQuads。','Sign in and open ChatQuads on '+site+'.');
        if(M.histories[site])box.append(btn('text',t('打开 '+site,'Open '+site),()=>window.open(M.histories[site],'_blank','noopener,noreferrer')));
      }else if(!idle&&!loading){
        hint=site==='ChatGPT'?t('侧栏暂时没有更多。可在原网页按 Ctrl+K 搜索旧对话。','No more from the sidebar. Try Ctrl+K on ChatGPT.'):
          t('网站暂时没有提供更多对话。','No more chats available right now.');
      }else if(env.useLibrary?.(site))hint=t('通过 '+site+' 的临时后台标签页加载。','Uses a temporary '+site+' tab in the background.');
      if(hint)box.append(el('p','',hint));
      return box;
    }
    async function loadOlder(){
      if(!env.more||moreState==='loading'||drag||busy||modal.open)return;
      const id=session,site=sourceSite();
      if(!site)return;
      connected.add(site);
      moreState='loading';
      panel.querySelector('.older-box')?.replaceWith(moreControls());
      let result;
      try{
        result=await env.more(live.items.map(c=>c.key),site);
      }catch{result={items:[],status:env.useLibrary?.(site)?'history':'hidden'};}
      if(id!==session)return;
      live.items=mergeLive(live.items,result.items);
      moreState=site!==sourceSite()||['ready','cancel'].includes(result.status)?'idle':result.status;
      // Never destroy a live drag operation when a delayed page arrives.
      if(drag){surface.addEventListener('dragend',()=>{if(id===session)paintPanel();},{once:true});}
      else paintPanel(true);
    }
    function inbox(){
      const items=available().filter(c=>match(c)), pinned=new Set(data.inbox.map(c=>c.key));
      const returned=items.filter(c=>pinned.has(c.key));
      const cur=items.find(c=>c.key===live.current&&!pinned.has(c.key));
      const other=items.filter(c=>c!==cur&&!pinned.has(c.key));
      const side=el('aside','side');
      dropZone(side,d=>d.items?.length===1&&chatBy(d.items[0].key),d=>sendBack(d.items[0]));
      const head=el('div','side-head',icon('inbox',19),el('h2','',t('待整理','Inbox')),el('span','count',String(items.length)),el('span','grow'));
      if(embedded||demo)head.append(ib('reload',t('重新读取已加载的侧栏','Read loaded sidebar again'),()=>{selection.clear();refresh();notify(t('已刷新待整理列表','Inbox refreshed'));}));
      side.append(head);
      const body=el('div','inbox-body');
      const all=items.every(c=>selection.has(c.key));
      const toggleAll=btn('text',all?t('取消全选','Clear'):t('全选','Select all'),()=>{
        selection=all?new Set():new Set(items.map(c=>c.key));paintPanel();
      });
      if(returned.length)body.append(el('div','in-label',t('已移回','Returned'),el('span','grow'),toggleAll),...returned.map(c=>inboxRow(c)));
      if(cur)body.append(el('div','in-label',t('当前对话','Current chat')),inboxRow(cur,true));
      if(other.length)body.append(el('div','in-label',t('侧栏对话','Sidebar chats'),el('span','grow'),
        returned.length?null:toggleAll),...other.map(c=>inboxRow(c)));
      if(!items.length)body.append(el('p','help side-help',query||filter?t('没有匹配的对话','No matching chats'):embedded||demo?
        t('打开一条已有对话，或展开网站侧栏后点刷新。也可以直接粘贴对话网址。','Open a saved chat, or expand the site sidebar and refresh. You can also paste a chat link.'):
        t('选择右上角的平台，再点「加载」读取该网站的历史。也可直接添加链接。','Choose a provider above and load its history, or add a link here.')));
      if(env.more&&sourceSite()){
        body.append(moreControls());
        const nearEnd=()=>body.scrollHeight-body.clientHeight-body.scrollTop<94;
        let last=0;
        // Repainting can restore scrollTop. Only user movement should request a page.
        body.remember=()=>{last=body.scrollTop;};
        body.addEventListener('scroll',()=>{
          const down=body.scrollTop>last;last=body.scrollTop;
          if(down&&nearEnd()&&scrollEnabled()&&moreState==='idle')loadOlder();
        },{passive:true});
        body.addEventListener('wheel',e=>{
          if(e.deltaY>0&&nearEnd()&&scrollEnabled()&&moreState==='idle')loadOlder();
        },{passive:true});
      }
      side.append(body);
      if(selection.size){
        side.append(el('div','bulk',btn('btn primary',t('整理所选 ','File selected ')+selection.size,()=>edit(chosen(),focus||1)),ib('x',t('取消选择','Clear selection'),()=>{selection.clear();paintPanel();})));
      }else side.append(el('div','hint',icon('info',16),el('span','',t('可从象限拖回这里。向下滚动加载更多，或选右上角的平台读取其他网站。','Drag chats back here. Scroll for older chats or choose another site above.'))));
      return side;
    }



    function paintPanel(keep=false){
      const positions=new Map([...panel.querySelectorAll('.list,.inbox-body')].map((x,i)=>[i,x.scrollTop]));
      const matching=data.chats.filter(c=>match(c)), active=matching.filter(c=>!c.done), done=matching.filter(c=>c.done);
      const switchTo=next=>{view=next;focus=0;selection.clear();paintPanel();};
      const navigation=el('div','tabs');
      if(focus){
        navigation.append(btn('tab active',t('返回四象限','All quadrants'),()=>switchTo('board'),icon('grid',16),t('返回四象限','All quadrants')));
      }else{
        navigation.append(btn('tab'+(view==='board'?' active':''),t('四象限','Matrix'),()=>switchTo('board'),icon('grid',16),t('四象限','Matrix'),el('span','number',String(active.length))),
        btn('tab'+(view==='done'?' active':''),t('已完成','Done'),()=>switchTo('done'),icon('checked',16),t('已完成','Done'),el('span','number',String(done.length))));
      }
      const filters=el('div','filters');
      for(const site of ['','ChatGPT','Claude','Gemini']){
        const b=btn('filter'+(site===filter?' active':''),site||t('全部','All'),()=>{filter=site;if(moreState!=='loading')moreState='idle';selection.clear();paintPanel();panel.querySelector('.inbox-body')?.scrollTo(0,0);},
          site?provider(site):null,el('span','',site||t('全部','All')));
        b.setAttribute('aria-pressed',String(filter===site));filters.append(b);
      }
      const toolbar=el('div','toolbar',navigation,filters);
      const main=el('div','work',toolbar);
      if(view==='done'){
        const list=el('div','completed list',done.map(chatRow));
        if(!done.length)list.append(el('div','empty',t('这里还没有已完成的对话。','No completed chats here yet.')));
        main.append(list);
      }else main.append(el('div','matrix'+(focus?' focusing':''),(focus?[focus]:[1,2,3,4]).map(q=>quadrant(q,active))));
      panel.classList.toggle('wide',!!focus||view==='done');
      panel.replaceChildren(...(focus||view==='done'?[main]:[inbox(),main]));
      if(!query||keep)panel.querySelectorAll('.list,.inbox-body').forEach((x,i)=>{x.scrollTop=positions.get(i)||0;x.remember?.();});
    }
    function paint(){
      const brand=el('div','brand',logo(),el('strong','','ChatQuads'));
      if(demo)brand.append(el('span','demo',t('演示','Demo')));
      search=input(query,t('搜索对话、文件夹、下一步','Search chats, folders, next steps'));
      search.type='search';search.oninput=()=>{query=search.value.trim();selection.clear();paintPanel();};
      const finder=el('label','finder',icon('search',17),search,el('kbd','','/'));
      const language=btn('icon language',t('Switch to English','切换为简体中文'),()=>save({type:'prefs',lang:t('en','zh')},null,false),t('EN','中'));
      const paste=btn('btn primary paste',t('添加链接','Add link'),()=>edit(),icon('plus',17),el('span','',t('添加链接','Add link')));
      const head=el('header','header',brand,finder,el('div','head-tools',language,
        ib('settings',t('设置与使用说明','Settings & help'),settings),paste,embedded?ib('x',t('关闭','Close'),toggle,'close'):null));
      const footer=el('footer','status',icon('shield',14),el('span','',demo?t('虚构示例 · 刷新后重置','Sample chats · Reload to reset'):t('仅保存在此浏览器','Stored in this browser only')),el('span','grow'));
      if(demo)footer.append(btn('text',t('重置演示','Reset demo'),()=>location.reload()));
      else footer.append(el('span','',t('原对话保留在各自平台','Original chats stay on their platforms')));
      footer.append(el('span','version','v0.2.0'));
      shell.replaceChildren(head,panel,footer);paintPanel();
    }
    return {toggle,status};
  }
  globalThis.CQMount=mount;
})();

