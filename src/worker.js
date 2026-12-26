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
