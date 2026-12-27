(() => {
  'use strict';
  const embedded=location.protocol==='https:', pager=CQSite.pager();
  const isClaude=location.origin==='https://claude.ai';
  const listPage=()=>CQCore.historyPage(location.href);
  let port,remoteToken,remoteURL,lock=false;
  const read=async()=>(await chrome.storage.local.get('cqBoard')).cqBoard||CQCore.initial();
  function fromLibrary(known,site){
    return new Promise(resolve=>{
      const name='cq:history:'+site;
      if(port&&port.name!==name){port.disconnect();port=null;}
      if(!port){
        port=chrome.runtime.connect({name});
        const started=port;
        started.onDisconnect.addListener(()=>{if(port===started)port=null;});
      }
      const local=port;
      const finish=value=>{
        local.onMessage.removeListener(finish);
        local.onDisconnect.removeListener(fail);
        resolve(value);
      };
      const fail=()=>finish({items:[],status:'history'});
      local.onMessage.addListener(finish);local.onDisconnect.addListener(fail);
      local.postMessage({known:known.filter(key=>key.startsWith(site+':'))});
    });
  }
  function cleanup(){
    pager.reset();
    if(port){port.disconnect();port=null;}
  }
  const source={'chatgpt.com':'ChatGPT','claude.ai':'Claude','gemini.google.com':'Gemini'}[location.hostname];
  const useLibrary=site=>site!==source||(isClaude&&!listPage());
  const current=async (c,rev)=>{
    const board=await read();
    return board.rev===rev && board.chats.some(entry=>entry.key===c.key&&entry.title===c.title);
  };
  const canRenameHere=c=>embedded&&new URL(c.url).origin===location.origin&&!!CQSite.findRow(c.key);
  async function rename(c,rev,here){
    if(!await current(c,rev))return 'unavailable';
    if(here)return CQSite.rename(c,()=>current(c,rev));
    return chrome.runtime.sendMessage({type:'cq:open-rename',key:c.key,rev});
  }
  const controller=CQMount({
    mode:embedded?'page':'standalone', source, read,canRenameHere,rename,cleanup,useLibrary,
    scan:()=>embedded?CQCore.scan(document,location.href):{current:'',items:[]},
    more:(known,site)=>useLibrary(site)?fromLibrary(known,site):pager.more(known),
    async write(rev,action){
      const result=await chrome.runtime.sendMessage({type:'cq:apply',rev,action});
      if(result?.error||!result?.board)throw Error(result?.error||'failed');
      return result.board;
    },
    watch(next){
      chrome.storage.onChanged.addListener((changes,area)=>{
        if(area==='local' && changes.cqBoard?.newValue) next(changes.cqBoard.newValue.rev);
      });
    }
  });
  if(!embedded)return;
  window.addEventListener('pagehide',cleanup);
  chrome.runtime.onMessage.addListener((message,sender,reply)=>{
    if(sender.id!==chrome.runtime.id || !message)return;
    switch(message.type){
      case 'cq:toggle':
        controller.toggle();reply({ok:true});return;
      case 'cq:ready':
        reply({ok:message.kind==='history'?CQCore.atHistory(message.site,location.href):!!CQCore.identify(location.href)});return;
      case 'cq:older':
        if(!CQCore.atHistory(message.site,location.href)||(remoteToken&&(remoteToken!==message.token||remoteURL!==location.href))){
          reply({items:[],status:'history'});return;
        }
        remoteToken=message.token;remoteURL=location.href;
        pager.more(message.known,{library:listPage()}).then(reply,()=>reply({items:[],status:'history'}));
        return true;
      case 'cq:release':
        reply({ok:!!remoteToken&&remoteToken===message.token&&remoteURL===location.href});return;
      case 'cq:perform-rename': {
        const {key,rev}=message;
        if(lock||CQCore.identify(location.href)?.key!==key){reply('unavailable');return;}
        lock=true;
        (async()=>{
          const c=(await read()).chats.find(x=>x.key===key);
          if(!c||!await current(c,rev))return 'unavailable';
          controller.status('working');
          if(!await CQSite.until(()=>CQSite.findRow(key),1400,120)){
            CQSite.reveal();
            await CQSite.until(()=>CQSite.findRow(key),3900,160);
          }
          if(CQCore.identify(location.href)?.key!==key||!canRenameHere(c))return 'unavailable';
          return await rename(c,rev,true);
        })().catch(()=>'unavailable').then(result=>{
          lock=false;controller.status(result);reply(result);
        });
        return true;
      }
    }
  });
})();
