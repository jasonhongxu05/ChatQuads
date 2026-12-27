/* Adapters for visible provider controls. No private endpoints, authentication
   data, downloads of transcripts, or writes during history discovery. */
(() => {
  'use strict';
  const M=CQCore;
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  async function until(fn,ms=1600,interval=65){
    const end=Date.now()+ms;
    do{const value=fn();if(value)return value;await sleep(interval);}while(Date.now()<end);
    return null;
  }
  const visible=n=>!!n?.isConnected && n.getClientRects().length && getComputedStyle(n).visibility!=='hidden';
  const all=(root,selector)=>Array.from(root.querySelectorAll(selector));
  const label=el=>M.trim(el.innerText||el.getAttribute('aria-label')||el.getAttribute('title'));
  const rows=()=>M.rows(document,location.href);
  const side=()=>rows().filter(r=>r.isList===M.historyPage(location.href));
  const rise=/^(open sidebar|expand sidebar|show sidebar|open menu|打开侧边栏|展开侧边栏|展开侧栏|显示侧边栏|打开侧栏|打开边栏|展开边栏|開啟側邊欄|顯示側邊欄)$/i;
  function reveal(){
    const trigger=all(document,'button[aria-label],button[data-testid="open-sidebar-button"]')
      .find(b=>visible(b)&&!b.closest('article,form,[role=dialog]')&&
        (b.dataset.testid==='open-sidebar-button'||rise.test(b.getAttribute('aria-label'))));
    if(trigger && !trigger.disabled){trigger.click();return true;}
    return false;
  }
  function scroller(entries){
    // Prefer the list surrounding the last (oldest) rows over pinned chats.
    for(const {link} of entries.slice().reverse()){
      if(!visible(link))continue;
      for(let p=link.parentElement;p&&p!==document.body;p=p.parentElement){
        if(p.clientHeight<30)continue;
        if(p.scrollHeight>p.clientHeight+1 && /(auto|scroll|overlay)/.test(getComputedStyle(p).overflowY))return p;
      }
    }
    if(M.historyPage(location.href))return document.scrollingElement;
    return null;
  }
  function nextButton(entries) {
    const scope=M.historyPage(location.href)?'main':'nav,aside,conversations-list,#history,[data-testid="sidebar-recents"]';
    const root=entries.at(-1)?.link.closest(scope);
    if(!root)return null;
    const options=all(root,'button,[role="button"]').filter(b=>visible(b)&&!b.disabled&&!b.closest('a,form,article,[role=menu]')&&
      /^(load more( chats| conversations)?|show (older|more) (chats|conversations)|older (chats|conversations)|加载更多(聊天|对话)?|显示更多(对话|聊天)|更早的(聊天|对话)|載入更多(聊天|對話)?)$/i.test(label(b)));
    return options.length===1?options[0]:null;
  }
  // One bounded loading operation per deliberate scroll or click. Index new
  // IDs as they appear, even if a virtual list recycles its earlier rows.
  function pager(){
    const positions=new Map();
    let generation=0;
    function reset(){
      generation++;
      for(const [node,top] of positions)if(node.isConnected)node.scrollTop=top;
      positions.clear();
    }
    async function more(known,{library=false}={}){
      const start=generation,path=location.pathname;
      const live=()=>generation===start&&path===location.pathname;
      const seen=new Set(known), collected=new Map();
      const collect=()=>{
        const list=side();
        for(const {chat} of list)if(!seen.has(chat.key))collected.set(chat.key,chat);
        return list;
      };
      let list=collect();
      if(!list.some(({link})=>visible(link))){
        if(!M.historyPage(location.href)&&!library)reveal();
        await until(()=>!live()||collect().some(({link})=>visible(link)),library?6500:1850,150);
        if(!live())return {items:[],status:'cancel'};
        list=collect();
      }
      if(!list.length)return {items:[],status:'hidden'};
      if(!collected.size){
        const region=scroller(list),moreButton=nextButton(list);
        if(region){
          if(!positions.has(region))positions.set(region,region.scrollTop);
          // With a spacer much taller than its rendered rows, advance one
          // viewport at a time so intermediate chats aren't skipped.
          const virtual=region.scrollHeight>Math.max(region.clientHeight*2.5,list.length*90+650);
          const step=virtual?Math.floor(region.clientHeight*.85):region.scrollHeight;
          for(let n=0;n<(virtual?8:1)&&live()&&!collected.size;n++){
            const end=region.scrollHeight-region.clientHeight;
            if(region.scrollTop>=end-2)region.scrollTop=Math.max(0,end-5);
            region.scrollTop=Math.min(end,region.scrollTop+step);
            if(virtual&&region.scrollTop<end-2){await sleep(115);collect();}
            else break;
          }
        }
        if(moreButton && live() && !collected.size && moreButton.isConnected)moreButton.click();
        if(!region&&!moreButton)return {items:[],status:'limit'};
        if(!collected.size)await until(()=>{if(!live())return true;collect();return collected.size>0;},3200,150);
      }
      if(!live())return {items:[],status:'cancel'};
      // Some sites render a batch across multiple frames.
      if(collected.size){await sleep(100);collect();}
      return {items:[...collected.values()],status:collected.size?'ready':'limit'};
    }
    return {reset,more};
  }

  // Rename only the verified chat row. Never search globally for a composer,
  // dispatch a page-wide Enter, or click a menu item by position.
  const renameText=/^(rename|rename (chat|conversation)|edit title|重命名|重新命名|重命名(聊天|对话)|修改标题|编辑标题|重新命名對話|编辑名称|penamaan semula|namakan semula)$/i;
  const saveText=/^(save|save changes|update|保存|确认|确定|儲存|確定|simpan)$/i;
  const menuSelector='[role="menu"],[role="listbox"],[data-radix-menu-content]';
  const dialogSelector='dialog[open],[role=dialog],mat-dialog-container';
  const fieldSelector='input[type="text"],input:not([type]),textarea';
  const activeNodes=selector=>all(document,selector).filter(visible);
  const fieldSafe=input=>input && visible(input) && !input.disabled && !input.readOnly &&
    !input.closest('[role=search],article,[data-message-author-role],[data-testid*="composer"],[contenteditable="true"]');
  function findRow(key){
    return rows().filter(r=>r.chat.key===key&&visible(r.link))
      .sort((a,b)=>Number(a.isList)-Number(b.isList))[0];
  }
  function scopeFor(link){
    let node=link;
    for(let n=0;node&&n<5;n++,node=node.parentElement){
      if(node.matches('nav,aside,main,ul,ol,table,[role=navigation],mat-nav-list,#history'))break;
      const ids=all(node,'a[href]').filter(a=>M.identify(a.href));
      if(ids.some(a=>a!==link))break;
      const buttons=all(node,'button,[role=button]').filter(b=>!b.disabled && (
        b.matches('[data-testid^="history-item-"][data-testid$="-options"],[data-testid="conversation-options-button"],[data-test-id="conversation-actions-menu-button"]')||
        b.getAttribute('aria-haspopup')==='menu'||/^(open conversation options|more options|more actions|chat options|conversation options|打开对话选项|更多选项|更多操作)/i.test(b.getAttribute('aria-label')||'')
      ));
      if(buttons.length===1)return {holder:node===link?link.parentElement:node,button:buttons[0]};
      if(node.matches('li,tr,gem-nav-list-item'))break;
    }
    return null;
  }
  const hover=el=>{
    for(const name of ['pointerover','pointerenter','mouseover','mouseenter']){
      const E=name.startsWith('pointer')?PointerEvent:MouseEvent;
      el.dispatchEvent(new E(name,{bubbles:!name.endsWith('enter'),pointerType:'mouse',view:window}));
    }
  };
  function renameItem(oldMenus,button) {
    const controlled=button.getAttribute('aria-controls');
    const items=new Set();
    for(const menu of activeNodes(menuSelector)){
      if(oldMenus.has(menu) || (controlled && document.getElementById(controlled) && menu.id!==controlled && !menu.closest('#'+CSS.escape(controlled))))continue;
      for(const b of all(menu,'[role=menuitem],button,[data-test-id="rename-button"]')){
        if(visible(b)&&!b.disabled&&(renameText.test(label(b))||b.dataset.testId==='rename-button'))items.add(b);
      }
    }
    return items.size===1?[...items][0]:null;
  }
  async function openEditor(row){
    const {link,chat}=row;
    link.scrollIntoView({block:'nearest',inline:'nearest'});
    hover(link);hover(link.parentElement);
    const scope=await until(()=>scopeFor(link),620);
    if(!scope||M.identify(link.href)?.key!==chat.key||!link.isConnected)return null;
    const {button,holder}=scope;
    if(button.closest('a')===link && !button.matches('button,[aria-haspopup="menu"]'))return null;
    const before=new Set(activeNodes(menuSelector));
    const dialogs=new Set(activeNodes(dialogSelector));
    const originalInputs=new Set(activeNodes(fieldSelector));
    const nextItem=()=>renameItem(before,button);
    // Radix menus may open on pointerdown; Material menus use click.
    const trigger=()=>{
      button.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'mouse',button:0,buttons:1,isPrimary:true,bubbles:true,cancelable:true}));
      button.dispatchEvent(new PointerEvent('pointerup',{pointerType:'mouse',button:0,isPrimary:true,bubbles:true,cancelable:true}));
    };
    trigger();
    let item=await until(nextItem,260);
    if(!item && button.isConnected && button.getAttribute('aria-expanded')!=='true' && !activeNodes(menuSelector).some(x=>!before.has(x))){
      button.click();
      item=await until(nextItem,1450);
    }
    if(!item || M.identify(link.href)?.key!==chat.key || !link.isConnected)return null;
    item.click();
    return until(()=>{
      const dialogsNow=activeNodes(dialogSelector).filter(d=>!dialogs.has(d));
      const areas=[holder,link,link.parentElement,...dialogsNow].filter(n=>n?.isConnected);
      const inputs=new Set();
      for(const area of areas){
        if(!area.closest(dialogSelector)&&all(area,'a[href]').some(a=>M.identify(a.href)&&M.identify(a.href).key!==chat.key))continue;
        for(const input of all(area,fieldSelector)){
          if(originalInputs.has(input)||!fieldSafe(input))continue;
          if(M.trim(input.value)===chat.title)inputs.add(input);
        }
      }
      // Some apps replace the entire anchor with a sibling inline input.
      // Only allow the unique new, focused, original-value field in that sidebar.
      const focused=document.activeElement;
      if(inputs.size===0&&focused?.matches(fieldSelector)&&fieldSafe(focused)&&!originalInputs.has(focused)
        &&focused.closest('nav,aside,#history,[data-testid="sidebar-recents"]') && M.trim(focused.value)===chat.title
        && !rows().some(r=>r.chat.key!==chat.key&&r.chat.title===chat.title))inputs.add(focused);
      return inputs.size===1?[...inputs][0]:null;
    },1800);
  }
  async function rename(chat,stillCurrent){
    const wanted=M.identify(chat.url),title=M.trim(chat.title);
    if(!wanted||wanted.key!==chat.key||!title||new URL(chat.url).origin!==location.origin)return 'unavailable';
    const path=location.pathname;
    const row=findRow(chat.key);
    if(!row)return 'unavailable';
    if(row.chat.title===title)return 'observed';
    const input=await openEditor(row);
    if(!input||!fieldSafe(input)||path!==location.pathname||!(await stillCurrent()))return 'manual';
    const dialog=input.closest(dialogSelector);
    const confirm=()=>dialog&&all(dialog,'button').filter(b=>visible(b)&&!b.disabled&&(saveText.test(label(b))||renameText.test(label(b))));
    if(input.maxLength>=0&&input.maxLength<title.length)return 'manual';
    if(!input.isConnected||M.trim(input.value)!==row.chat.title)return 'manual';
    input.focus();
    const proto=input.localName==='textarea'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto,'value').set.call(input,title);
    input.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertReplacementText',data:title}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
    await sleep(90);
    if(!input.isConnected||input.value!==title||path!==location.pathname)return 'manual';
    if(dialog){
      const buttons=confirm();
      if(buttons.length!==1)return 'manual';
      buttons[0].click();
    }else{
      if(!input.closest('nav,aside,#history,[data-testid*="sidebar"],tr,li')||input.localName!=='input')return 'manual';
      input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));
    }
    const observed=()=>!visible(input)&&findRow(chat.key)?.chat.title===title;
    if(await until(observed,2400,125)){
      await sleep(380);
      if(observed())return 'observed';
    }
    return 'manual';
  }
  globalThis.CQSite={pager,rename,findRow,reveal,until};
})();
