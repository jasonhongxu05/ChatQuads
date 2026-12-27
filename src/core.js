/* Pure data model shared by the extension, offline playground and tests. */
(() => {
  'use strict';
  const providers = {
    'chatgpt.com': ['ChatGPT', /^\/(?:g\/[a-z0-9_-]+\/)?c\/([a-z0-9_-]+)\/?$/i],
    'claude.ai': ['Claude', /^\/chat\/([a-z0-9_-]+)\/?$/i],
    'gemini.google.com': ['Gemini', /^\/(?:u\/\d+\/)?(?:app|gem\/[a-z0-9_-]+)\/([a-z0-9_-]+)\/?$/i]
  };
  // A platform + immutable chat ID is the identity, even under a project path.
  function identify(input) {
    if (typeof input !== 'string' || input.length > 4096) return null;
    try {
      const u = new URL(input);
      if (u.protocol !== 'https:' || u.username || u.password || u.port || !Object.hasOwn(providers,u.hostname)) return null;
      const [site,pattern] = providers[u.hostname];
      const match = pattern.exec(u.pathname);
      if (!match || /^(new|library|settings|gems|saved|history|activity|home)$/i.test(match[1])) return null;
      return {site, key: site + ':' + match[1], url:u.origin + u.pathname.replace(/\/$/,'')};
    } catch { return null; }
  }
  const trim = (v,n=180) => typeof v==='string' ? v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n) : '';
  const initial = () => ({v:2,rev:0,theme:'auto',lang:'auto',folders:[],chats:[],inbox:[]});
  const check = (condition,code='invalid') => { if (!condition) throw new Error(code); };
  const validQ = q => [1,2,3,4].includes(q);
  const uid = () => crypto.randomUUID();
  const norm = s => s.normalize('NFKC').toLowerCase();
  function sanitize(data) {
    check(data && [1,2].includes(data.v) && Array.isArray(data.chats) && Array.isArray(data.folders));
    const inbox=data.v===1?[]:data.inbox;
    check(Array.isArray(inbox));
    check(data.chats.length+inbox.length<=5000 && data.folders.length<=1000, 'limit');
    const out = initial(), ids=new Map(), keys=new Set(), names=new Set();
    if (['auto','zh','en'].includes(data.lang)) out.lang=data.lang;
    if (['auto','light','dark'].includes(data.theme)) out.theme=data.theme;
    out.rev=Number.isSafeInteger(data.rev) && data.rev>=0 ? data.rev : 0;
    for (const f of data.folders) {
      check(f && validQ(f.q) && typeof f.id==='string' && /^[\w-]{1,64}$/.test(f.id) && !ids.has(f.id));
      const name=trim(f.name,48), label=f.q+':'+norm(name);
      check(name);
      check(!names.has(label),'duplicateFolder');
      ids.set(f.id,f.q); names.add(label);
      out.folders.push({id:f.id,q:f.q,name});
    }
    for (const c of data.chats) {
      const meta=identify(c?.url), title=trim(c?.title), folder=c?.folder??'';
      check(meta && title && validQ(c.q) && (folder==='' || ids.get(folder)===c.q) && !keys.has(meta.key));
      check(c.done===undefined || typeof c.done==='boolean');
      keys.add(meta.key);
      out.chats.push({...meta,title,note:trim(c.note,240),q:c.q,folder,done:c.done===true});
    }
    for(const item of inbox) {
      const meta=identify(item?.url), title=trim(item?.title);
      check(meta && title && !keys.has(meta.key));
      keys.add(meta.key);
      out.inbox.push({...meta,title,note:trim(item.note,240)});
    }
    return out;
  }
  function folder(board,{id,name,q}) {
    check(validQ(q));
    const f = id ? board.folders.find(x=>x.id===id) : {id:uid()};
    check(f,'stale');
    if (!id) board.folders.unshift(f);
    f.name=trim(name,48); f.q=q;
    check(f.name,'needName');
    for (const c of board.chats) if (c.folder===f.id) c.q=q;
    return f.id;
  }
  function put(board,items,q,target='',newFolder='') {
    check(validQ(q) && items?.length);
    if (trim(newFolder,48)) target=folder(board,{name:newFolder,q});
    check(!target || board.folders.some(f=>f.id===target && f.q===q),'stale');
    const original=new Map([...board.chats,...board.inbox].map(c=>[c.key,c]));
    const changed=new Map();
    for (const item of items) {
      const info=identify(item.url);
      check(info,'invalidURL');
      const old=original.get(info.key);
      const title=trim(item.title??old?.title);
      check(title,'needTitle');
      changed.set(info.key,{...info,title,note:trim(item.note??old?.note,240),q,folder:target,done:false});
    }
    board.inbox=board.inbox.filter(c=>!changed.has(c.key));
    board.chats=[...changed.values(), ...board.chats.filter(c=>!changed.has(c.key))];
    return target;
  }
  // Merge by quadrant + normalized folder name, keeping the local copy of a chat.
  function merge(board,input) {
    const source=sanitize(input), remap=new Map([['','']]), keys=new Set([...board.chats,...board.inbox].map(c=>c.key));
    const labels=new Map(board.folders.map(f=>[f.q+':'+norm(f.name),f.id]));
    for (const f of source.folders) {
      const id=labels.get(f.q+':'+norm(f.name)) || folder(board,{name:f.name,q:f.q});
      remap.set(f.id,id);
    }
    for (const c of source.inbox) if (!keys.has(c.key)) board.inbox.push(c);
    for (const c of source.chats) if (!keys.has(c.key)) board.chats.push({...c,folder:remap.get(c.folder)});
  }
  function change(state,a) {
    const next=sanitize(state);
    switch (a.type) {
      case 'put': put(next,a.items,a.q,a.folder,a.newFolder); break;
      case 'folder': folder(next,a); break;
      case 'unfolder':
        next.folders=next.folders.filter(f=>f.id!==a.id);
        for (const c of next.chats) if (c.folder===a.id) c.folder='';
        break;
      case 'done': {
        const c=next.chats.find(x=>x.key===a.key);
        check(c,'stale'); c.done=!!a.value; break;
      }
      case 'inbox': {
        const index=next.chats.findIndex(c=>c.key===a.key);
        check(index>=0,'stale');
        const [{url,title,note}]=next.chats.splice(index,1);
        next.inbox.unshift({...identify(url),title,note});
        break;
      }
      case 'remove':
        next.chats=next.chats.filter(c=>c.key!==a.key);
        next.inbox=next.inbox.filter(c=>c.key!==a.key);
        break;
      case 'prefs':
        if (a.lang) next.lang=a.lang;
        if (a.theme) next.theme=a.theme;
        break;
      case 'merge': merge(next,a.board); break;
      case 'undo': return sanitize({...a.board,rev:state.rev+1});
      default: throw new Error('invalid');
    }
    next.rev++;
    return sanitize(next);
  }
  function apply(state,rev,action) {
    check(state.rev===rev,'stale');
    const board=change(state,action);
    check(new TextEncoder().encode(JSON.stringify(board)).length <= 8000000, 'limit');
    return board;
  }
  function candidate(url,title) {
    const info=identify(url);
    if (!info) return null;
    const clean=trim(title).replace(/^(?:ChatGPT|ChatGPT Plus|Claude|Google Gemini|Gemini)\s+[-–—|·]\s+/i,'')
      .replace(/\s+[-–—|·]\s+(?:ChatGPT|Claude|Google Gemini|Gemini)$/i,'');
    return {...info,title:clean||info.site};
  }
  // Sidebar entries plus Claude's official full-history list. Do not read
  // message turns, link previews, timestamps or the rest of the table row.
  function historyPage(url) {
    const u=new URL(url);
    return u.origin==='https://claude.ai' && /^\/(chats|recents)\/?$/.test(u.pathname);
  }
  function rows(doc,locationURL) {
    const here=new URL(locationURL), library=historyPage(here);
    const selectors=['nav','aside','[role="navigation"]','mat-sidenav','[data-testid*="sidebar"]',
      'side-navigation-content','#sidebar','#history','conversations-list','[data-testid^="history-item-"]'];
    const query=selectors.map(s=>s+' a[href]').concat(['a[data-testid^="history-item-"][href]']);
    if(library)query.push('main table a[href]','main [role="region"] a[href*="/chat/"]','main a[href^="/chat/"]');
    const out=[];
    for(const link of doc.querySelectorAll(query.join(','))){
      if(!link.href || link.closest('article,[data-message-author-role],[contenteditable="true"],[role="dialog"]')) continue;
      let u;
      try { u=new URL(link.href,here); } catch { continue; }
      if(u.origin!==here.origin || !identify(u.href))continue;
      const isList=library && !!link.closest('main') && !link.closest('nav,aside');
      const titleNode=link.querySelector?.('[data-testid="conversation-title"],.conversation-title,.chat-title,[dir="auto"].truncate');
      const raw=titleNode?.innerText || link.innerText || link.getAttribute('aria-label') || link.title || '';
      const title=raw.split(/\r?\n/).map(s=>s.trim()).find(Boolean);
      if(!title)continue;
      const chat=candidate(u.href,title);
      if(chat)out.push({link,chat,isList});
    }
    return out;
  }
  // Source metadata is ephemeral. A user-returned title/note wins over
  // sidebar metadata, and a filed (including done) ID cannot reappear.
  function available(board,items) {
    const seen=new Set(board.chats.map(c=>c.key)), result=[];
    for(const c of [...board.inbox,...items]){
      if(!seen.has(c.key)){result.push(c);seen.add(c.key);}
    }
    return result;
  }
  function scan(doc,locationURL) {
    const result=new Map(), current=candidate(locationURL,doc.title);
    if(current) result.set(current.key,current);
    for(const {chat:c} of rows(doc,locationURL)) {
      if(!result.has(c.key) || result.get(c.key).title===c.site || (c.key===current?.key && c.title!==c.site))result.set(c.key,c);
    }
    return {current:current?.key||'',items:[...result.values()]};
  }
  const histories=Object.freeze({ChatGPT:'https://chatgpt.com/',Claude:'https://claude.ai/chats',Gemini:'https://gemini.google.com/app'});
  function atHistory(site,url){
    if(!Object.hasOwn(histories,site))return false;
    const u=new URL(url);
    if(site==='Claude')return historyPage(u.href);
    if(u.origin!==new URL(histories[site]).origin)return false;
    return site==='Gemini'?/^\/(?:u\/\d+\/)?app\/?$/.test(u.pathname):u.pathname==='/';
  }
  const api=Object.freeze({histories,atHistory,initial,identify,candidate,sanitize,change,apply,scan,rows,historyPage,available,trim,norm});
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else globalThis.CQCore=api;
})();
