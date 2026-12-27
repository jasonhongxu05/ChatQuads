'use strict';
importScripts('core.js');

// One serialized writer for all three sites. Reject outdated edits instead of
// silently overwriting a newer change made in another tab.
let pending=Promise.resolve();
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if (sender.id!==chrome.runtime.id || message?.type!=='cq:apply') return;
  pending=pending.then(async()=>{
    const {cqBoard=CQCore.initial()}=await chrome.storage.local.get('cqBoard');
    const next=CQCore.apply(cqBoard,message.rev,message.action);
    await chrome.storage.local.set({cqBoard:next});
    return {board:next};
  }).then(result=>reply(result),err=>reply({error:err.message})).catch(()=>{});
  return true;
});
chrome.action.onClicked.addListener(async tab=>{
  try {
    const answer=await chrome.tabs.sendMessage(tab.id,{type:'cq:toggle'});
    if (answer?.ok) return;
  } catch { /* No content script on this page or it predates installation. */ }
  await chrome.tabs.create({url:chrome.runtime.getURL('board.html')});
});

const delay=ms=>new Promise(r=>setTimeout(r,ms));
// Ping is read-only. The actual rename request is sent at most once.
async function ready(tabId,kind,site){
  for(let attempt=0;attempt<35;attempt++){
    try{
      const r=await chrome.tabs.sendMessage(tabId,{type:'cq:ready',kind,site},{frameId:0});
      if(r?.ok)return true;
    }catch{/* the new page may still be starting */}
    await delay(250);
  }
  return false;
}
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||msg?.type!=='cq:open-rename')return;
  (async()=>{
    const {cqBoard}=await chrome.storage.local.get('cqBoard');
    const c=cqBoard?.chats?.find(x=>x.key===msg.key);
    if(!c||cqBoard.rev!==msg.rev||CQCore.identify(c.url)?.key!==msg.key)return 'unavailable';
    const tab=await chrome.tabs.create({url:CQCore.identify(c.url).url,active:true});
    if(!await ready(tab.id,'rename'))return 'unavailable';
    return await chrome.tabs.sendMessage(tab.id,{type:'cq:perform-rename',key:c.key,rev:msg.rev},{frameId:0});
  })().then(reply,()=>reply('unavailable'));
  return true;
});

// Only open the fixed history destination for the requested provider.
// Never close a tab the user selected, navigated away from, or already owned.
chrome.runtime.onConnect.addListener(port=>{
  const sender=port.sender;
  if(!port.name.startsWith('cq:history:')||sender?.id!==chrome.runtime.id||sender?.frameId!==0)return;
  const site=port.name.slice('cq:history:'.length);
  if(!Object.hasOwn(CQCore.histories,site))return;
  let helper,off=false,touched=false,pendingPage=false;
  const token=crypto.randomUUID();
  const selected=info=>{if(info.tabId===helper)touched=true;};
  chrome.tabs.onActivated.addListener(selected);
  async function release(){
    if(!helper)return;
    const id=helper;
    try{
      const guard=await chrome.tabs.sendMessage(id,{type:'cq:release',token},{frameId:0});
      const current=await chrome.tabs.get(id);
      if(guard?.ok && !current.active && !touched)await chrome.tabs.remove(id);
    }catch{/* left the history page or already closed */}
    helper=undefined;
  }
  port.onDisconnect.addListener(()=>{
    off=true;
    if(!pendingPage)release().finally(()=>chrome.tabs.onActivated.removeListener(selected));
  });
  port.onMessage.addListener(async message=>{
    if(pendingPage||off||!Array.isArray(message?.known))return;
    pendingPage=true;
    let result={items:[],status:'history'};
    try{
      if(!helper){
        const tab=await chrome.tabs.create({url:CQCore.histories[site],active:false});
        helper=tab.id;
        if(!await ready(helper,'history',site))throw Error('history');
      }
      if(!touched&&!(await chrome.tabs.get(helper)).active){
        result=await chrome.tabs.sendMessage(helper,{type:'cq:older',known:message.known,site,token},{frameId:0})||result;
      }
    }catch{/* allow the user to continue directly in the full history view */}
    finally{
      pendingPage=false;
      if(off || result.status==='history'){
        await release();
        if(off)chrome.tabs.onActivated.removeListener(selected);
      }
      if(!off)port.postMessage(result);
    }
  });
});

