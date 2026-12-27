/* Extension integration suite for a clean Chromium profile. The HTTPS origins
   below are fulfilled locally. No account, cookies or live AI service is used. */
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const root=resolve(__dirname,'..');
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const waitFor=async(fn,label)=>{
  for(let n=0;n<60;n++){
    if(await fn())return;
    await new Promise(r=>setTimeout(r,90));
  }
  throw Error('Timed out: '+label);
};

function fixture(url){
  const name=url.hostname.split('.')[0],claude=name==='claude',gemini=name==='gemini';
  const base=claude?'/chat/':gemini?'/app/':'/c/';
  const title=name+' project',history=['/','/chats','/app'].includes(url.pathname);
  if(history){
    const tag=claude?'main':'nav';
    return '<!doctype html><body><'+tag+' style="overflow-y:auto;height:140px">'+
      (claude?'<table><tbody>':'')+Array.from({length:18},(_,i)=>{
        const a='<a style="display:block;height:64px" href="'+base+'entry-'+i+'">'+name+' list '+i+(claude?'<br>PRIVATE PREVIEW':'')+'</a>';
        return claude?'<tr><td>'+a+'</td></tr>':a;
      }).join('')+(claude?'</tbody></table>':'')+'</'+tag+'>'+
      '<script>const list=document.querySelector("body>*");let n=0;list.onscroll=()=>{'+
      'if(n>=2||list.scrollTop<list.scrollHeight-list.clientHeight-5)return;'+
      'const a=document.createElement("a");a.style.cssText="display:block;height:150px";a.href="'+base+'older-"+(++n);'+
      'a.textContent="'+name+' older "+n;setTimeout(()=>list.append(a),120);};</script></body>';
  }
  const menuButton='<button id="options" aria-haspopup="menu" aria-label="More options" data-testid="history-item-example-options"></button>';
  const options=gemini||claude?menuButton:'';
  const inside=gemini||claude?'':menuButton;
  const row=gemini?'gem-nav-list-item':'li';
  return '<!doctype html><html><head><title>'+name+' title</title></head><body><nav><'+row+' id="row">'+
    '<a href="'+url.pathname+'"><span id="label">'+title+'</span>'+inside+'</a>'+options+'</'+row+'>'+
    '<a href="'+url.pathname+'-other">Second chat</a></nav>'+
    '<main><article>BODY_MUST_STAY_PRIVATE</article><textarea id="composer">Never touch</textarea></main>'+
    '<div hidden role="menu" id="menu"><button role="menuitem" id="deleteChat">Delete</button>'+
    '<button role="menuitem" id="rename">Rename</button></div>'+
    '<script>const by=id=>document.getElementById(id),label=by("label"),menu=by("menu");'+
    'by("options").onclick=e=>{e.preventDefault();menu.hidden=false;};'+
    'by("deleteChat").onclick=()=>{throw Error("Wrong menu item")};'+
    'by("rename").onclick=()=>{menu.hidden=true;const field=document.createElement("input");'+
    'field.value=location.search.includes("mismatch")?"Unrelated":label.textContent;'+
    'function submit(){label.textContent=field.value;field.remove();}'+
    (gemini?'const d=document.createElement("div");d.setAttribute("role","dialog");const save=document.createElement("button");'+
      'save.textContent="Rename";save.onclick=()=>{submit();d.remove();};d.append(field,save);document.body.append(d);':
      'by("row").append(field);field.onkeydown=e=>{if(e.key==="Enter")submit();};')+
    'field.focus();};</script></body></html>';
}

(async()=>{
  const ctx=await chromium.launchPersistentContext('',{
    headless:true,channel:'chromium',locale:'en-US',viewport:{width:1280,height:900},
    args:['--host-resolver-rules=MAP * ~NOTFOUND','--disable-extensions-except='+root,'--load-extension='+root]
  });
  ctx.setDefaultTimeout(7500);
  const errors=[];
  ctx.on('page',page=>page.on('pageerror',err=>errors.push(err.message)));
  try{
    const worker=ctx.serviceWorkers()[0]||await ctx.waitForEvent('serviceworker');
    const ext=new URL(worker.url()).host;
    const getData=()=>worker.evaluate(async()=> (await chrome.storage.local.get('cqBoard')).cqBoard);
    console.log('OK: Manifest V3 service worker started');
    // Simulate upgrading the data schema in place in an unpacked installation.
    await worker.evaluate(()=>chrome.storage.local.set({cqBoard:{
      v:1,rev:42,lang:'en',theme:'dark',chats:[],folders:[{name:'Before upgrade',id:'old',q:4}]
    }}));
    // chrome.tabs.create can navigate before Playwright attaches its routing
    // handler. In the test worker only, hold the new tab blank until attached.
    // Verify the requested URL, then navigate the very same tab via our fixture.
    await worker.evaluate(()=>{
      const create=chrome.tabs.create.bind(chrome.tabs);
      globalThis.destinations=[];
      chrome.tabs.create=async options=>{
        destinations.push({url:options.url,active:options.active});
        return create({...options,url:'about:blank'});
      };
    });
    async function serve(page,url,active){
      const request=await worker.evaluate(()=>destinations.shift());
      assert.deepEqual(request,{url,active});
      await page.goto(url);
      await page.locator('#chatquads-root').waitFor({state:'attached'});
    }
    const pages=[];
    await ctx.route(/^https?:/,async route=>{
      if(!route.request().isNavigationRequest())return route.abort();
      const url=new URL(route.request().url());
      await route.fulfill({contentType:'text/html',body:fixture(url)});
    });
    for(const url of ['https://chatgpt.com/c/abc-001?foo=omit','https://claude.ai/chat/abc-002','https://gemini.google.com/u/1/app/abc-003']){
      const page=await ctx.newPage();pages.push(page);

      await page.goto(url);
      await page.locator('#chatquads-root').waitFor({state:'attached'});
      assert.equal(await page.locator('#chatquads-root').evaluate(n=>n.shadowRoot),null);
      // Closed shadow DOM: exercise the actual edge button and current chat row.
      await page.mouse.click(1250,408);
      await page.waitForFunction(()=>document.activeElement?.id==='chatquads-root');
      await page.mouse.click(155,220);
      await page.keyboard.press('Enter');
      await waitFor(async()=> (await getData())?.chats.length===pages.length,'file current chat at '+url);
      const data=await getData();
      assert.ok(!JSON.stringify(data).includes('BODY_MUST_STAY_PRIVATE'));
      assert.ok(!JSON.stringify(data).includes('foo=omit'));
      assert.equal(data.v,2);assert.equal(data.theme,'dark');assert.equal(data.folders[0].id,'old');
      assert.equal(data.rev,42+pages.length);
      assert.equal(data.chats[0].title,new URL(url).hostname.split('.')[0]+' project');
      console.log('OK: real content script and local storage on fixture',new URL(url).hostname);
    }
    const board=await ctx.newPage();
    await board.goto('chrome-extension://'+ext+'/board.html');
    await board.locator('.chat').first().waitFor();
    assert.equal(await board.locator('.chat').count(),3);
    await board.reload();
    await board.locator('.chat').first().waitFor();
    assert.equal(await board.locator('.chat').count(),3);
    const newPage=ctx.waitForEvent('page');
    await button(board,'chatgpt project').click();
    const opened=await newPage;await opened.waitForLoadState();
    assert.equal(opened.url(),'https://chatgpt.com/c/abc-001');
    await board.bringToFront();
    console.log('OK: persistent shared board and sanitized reopen');
    await board.locator('.q1 .chat-link').first().dragTo(board.locator('.q1 .chat-link').last());
    await board.getByPlaceholder('Folder name').fill('Read next');
    await button(board,'Save').click();
    await button(board,'Read next').waitFor();
    assert.equal(await board.locator('.folder .chat').count(),2);
    await board.locator('.q1 .folder-name').dragTo(board.locator('.q2 .quad-head'));
    await board.locator('.q2 .folder-name').waitFor();
    assert.equal(await board.locator('.q2 .chat').count(),2);
    await board.locator('.q2 .finish').first().click();
    await board.locator('.burst i').first().waitFor({state:'attached'});
    assert.equal(await board.locator('.burst i').count(),8);
    await board.locator('.burst').waitFor({state:'detached'});
    await button(board,'Done').click();
    await button(board,'Restore').click();
    await button(board,'Matrix').click();
    await waitFor(async()=>await board.locator('.q2 .chat').count()===2,'done/restore');
    console.log('OK: group, move, complete, restore');
    const card=board.locator('.q2 .chat').first(),label=await card.locator('.chat-link').getAttribute('aria-label');
    await card.locator('.chat-link').dragTo(board.locator('.side'));
    await board.locator('.candidate').getByText(label).waitFor();
    assert.equal((await getData()).chats.length,2);
    await board.reload();
    await board.locator('.in-title').first().waitFor();
    assert.equal(await board.locator('.in-title').count(),1);
    await board.locator('.in-title').dragTo(board.locator('.q3 .quad-head'));
    await board.locator('.q3 .chat').getByText(label).waitFor();
    assert.equal(await board.locator('.in-title').count(),0);
    await board.locator('.q3 .chat').hover();
    await board.locator('.q3 .return').click();
    await board.locator('.in-title').first().waitFor();
    await button(board,'Undo').click();
    await board.locator('.q3 .chat').getByText(label).waitFor();
    assert.equal((await getData()).inbox.length,0);
    console.log('OK: v1 upgrade, subtle completion burst, return by drag/button, reload, refile and undo');
    const failures=[];
    for(const site of ['ChatGPT','Claude','Gemini']){
      await board.bringToFront();
      const name=site.toLowerCase(),newTitle=name+' revised';
      const currentTitle=name+' project';
      const row=title=>board.locator('.chat').filter({hasText:title});
      await row(currentTitle).locator('.more').click();
      assert.equal(await board.locator('.sync-title').isChecked(),false);
      await board.getByPlaceholder('Chat title').fill(newTitle);
      await button(board,'Save').click();
      await row(newTitle).waitFor();
      assert.equal(await opened.locator('#label').innerText(),'chatgpt project');
      await row(newTitle).locator('.more').click();
      await board.locator('.sync-title').check();
      const created=ctx.waitForEvent('page');
      await button(board,'Save and sync').click();
      const target=await created;
      const url=(await getData()).chats.find(c=>c.site===site).url;
      await serve(target,url,true);
      try{
        await target.waitForFunction(t=>document.querySelector('#label')?.textContent===t,newTitle,{timeout:12500});
        await board.locator('.toast').getByText('New title visible on '+site).waitFor({state:'attached'});
      }catch(err){
        const state=await target.evaluate(()=>[location.origin,!!document.querySelector('#chatquads-root'),document.getElementById('menu')?.hidden,
          document.getElementById('label')?.textContent,document.querySelector('input')?.value]);
        const message=await board.locator('.toast').textContent();
        console.log('Rename failure',site,JSON.stringify({state,message,errors,reason:err.message}));
        failures.push(site);await target.close();continue;
      }
      assert.equal(await target.locator('#composer').inputValue(),'Never touch');
      assert.equal(await target.locator('nav a').last().innerText(),'Second chat');
      await target.close();
      console.log('OK: opt-in external rename, existing local title, untouched composer and adjacent row on fixture',site);
    }
    // A changed or unrelated input must be left untouched even if the menu looks right.
    const mismatch=await ctx.newPage();
    await mismatch.goto('https://chatgpt.com/c/mismatch?mismatch');
    for(const f of ['core','site'])await mismatch.addScriptTag({path:resolve(root,'src',f+'.js')});
    const result=await mismatch.evaluate(()=>CQSite.rename(CQCore.candidate(location.href,'Revised'),async()=>true));
    assert.equal(result,'manual');
    assert.equal(await mismatch.locator('nav input').inputValue(),'Unrelated');
    assert.equal(await mismatch.locator('#label').innerText(),'chatgpt project');
    await mismatch.close();
    console.log('OK: mismatched editor does not cause a title change');

    await board.bringToFront();
    for(const [index,site] of ['ChatGPT','Claude','Gemini'].entries()){
      const name=site.toLowerCase();
      await button(board,site).click();
      const helperReady=ctx.waitForEvent('page');
      await button(board,'Load '+site+' chats').click();
      const helper=await helperReady;
      await serve(helper,['https://chatgpt.com/','https://claude.ai/chats','https://gemini.google.com/app'][index],false);
      try{await board.getByText(name+' list 17',{exact:true}).waitFor({timeout:14000});}
      catch(err){
        console.log('History failure',site,await board.locator('.older-box').textContent(),errors);throw err;
      }
      assert.equal(await board.locator('.candidate').count(),18);
      assert.ok(!(await board.locator('.inbox-body').innerText()).includes('PRIVATE PREVIEW'));
      await board.locator('.inbox-body').hover();
      await board.mouse.wheel(0,3500);
      await board.getByText(name+' older 1',{exact:true}).waitFor();
      await button(board,'Load older chats').click();
      await board.getByText(name+' older 2',{exact:true}).waitFor();
      assert.equal(await board.locator('.candidate').count(),20);
      assert.ok(!JSON.stringify(await getData()).includes('entry-'));
      await button(board,'All').click();
      assert.equal(await board.locator('.candidate').count(),20*(index+1));
      if(index===2){
        await board.reload();
        await waitFor(()=>helper.isClosed(),'release unused background tab');
        await board.locator('.chat').first().waitFor();
        assert.equal(await board.locator('.candidate').count(),0);
      }
      console.log('OK: cross-site inbox, wheel pagination, second batch, ephemeral metadata on fixture',site);
    }
    const playground=await ctx.newPage();
    await playground.goto('chrome-extension://'+ext+'/demo.html?lang=en');
    await playground.locator('.current .in-title').dragTo(playground.locator('.q3 .quad-head'));
    await playground.locator('.q3').getByText('Draft a client proposal').waitFor();
    await button(playground,'Undo').click();
    await playground.locator('.current').waitFor();
    for(const q of [1,2,3,4]){
      await playground.locator('.current .in-title').dragTo(playground.locator('.q'+q+' .quad-head'));
      await playground.locator('.q'+q).getByText('Draft a client proposal').waitFor();
      await button(playground,'Undo').click();
      await playground.locator('.current').waitFor();
    }
    await button(playground,'Select all').click();
    await playground.locator('.q4 .assign').click();
    await waitFor(async()=>await playground.locator('.q4 .chat').count()===9,'bulk filing');
    await button(playground,'Undo').click();
    await playground.locator('.current').waitFor();
    console.log('OK: repeated drops into all four quadrants, bulk assignment and undo');
    await button(playground,'Load older chats').click();
    await playground.getByText('Book club invitation').waitFor();
    assert.equal(await playground.locator('.candidate').count(),10);
    await playground.emulateMedia({reducedMotion:'reduce'});
    await playground.locator('.q1 .finish').first().click();
    await playground.getByText('Moved to Done',{exact:true}).waitFor();
    assert.equal(await playground.locator('.burst').count(),0);
    await playground.locator('.q2 .q-tools button').last().click();
    assert.equal(await playground.locator('.quad').count(),1);
    await button(playground,'All quadrants').click();
    await button(playground,'切换为简体中文').click();
    await playground.getByText('立即处理',{exact:true}).waitFor();
    assert.equal((await getData()).chats.length,3);
    console.log('OK: inbox drag, undo, focus, bilingual labels and demo isolation');
    const embedded=await ctx.newPage();
    await embedded.goto('https://chatgpt.com/c/inline');
    await embedded.locator('#chatquads-root').waitFor({state:'attached'});
    await embedded.mouse.click(1250,408);
    await embedded.waitForFunction(()=>document.activeElement?.id==='chatquads-root');
    await embedded.mouse.click(155,220);
    await embedded.keyboard.press('Control+a');
    await embedded.keyboard.insertText('Inline example');
    await embedded.keyboard.press('Tab');
    await embedded.keyboard.press('Space');
    await embedded.keyboard.press('Enter');
    await embedded.waitForFunction(()=>document.querySelector('#label')?.textContent==='Inline example');
    await embedded.waitForFunction(()=>document.activeElement?.id==='chatquads-root');
    assert.equal((await getData()).chats[0].title,'Inline example');
    assert.equal(await embedded.locator('#composer').inputValue(),'Never touch');
    console.log('OK: overlay suspends for same-tab rename, verifies displayed title, reopens');
    assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);
  }finally{await ctx.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
