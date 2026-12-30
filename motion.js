/* Feedback only. No application data, credentials, or persistent state are read or written. */
(function(root) {
  'use strict';
  const kinds = new Set(['info','success','error']);
  function feedback(node,kind='info') {
    if (!node || !node.dataset || !kinds.has(kind)) return;
    node.dataset.motionFeedback=kind;
    node.dataset.motionPhase=node.dataset.motionPhase==='a'?'b':'a';
  }
  function reset(node) {
    if (!node?.dataset) return;
    delete node.dataset.motionFeedback;
    delete node.dataset.motionPhase;
  }
  // Observe explicit alert and status surfaces only, never input values.
  const selector='[role="alert"], #notice[role="status"], #toast[role="status"], #status[role="status"], #message[role="status"], #formMessage[role="status"], #operationMessage[role="status"], #ticketMessage[role="status"], #reportMessage[role="status"], #access-message[role="status"], .wf-status[role="status"], #wa-draft-status[role="status"]';
  function mount(doc) {
    if (!doc || !root.MutationObserver) return;
    const seen=new WeakSet();
    const observers=new WeakMap();
    const explicit=new WeakMap();
    const watch=node=>{
      if(seen.has(node))return;seen.add(node);
      const obs=new root.MutationObserver(()=>{
        if(node.hidden||!node.textContent.trim()){reset(node);return;}
        // Explicit success/error hooks take precedence. Passive notices are never called successful.
        const signature=node.dataset.motionPhase;
        if(explicit.get(node)!==signature&&signature!==undefined){explicit.set(node,signature);return;}
        const isError=node.getAttribute('role')==='alert'||node.classList.contains('error')||node.classList.contains('form-error');
        const isSuccess=node.classList.contains('success');
        feedback(node,isError?'error':isSuccess?'success':'info');explicit.set(node,node.dataset.motionPhase);
      });
      obs.observe(node,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});
      observers.set(node,obs);
    };
    doc.querySelectorAll(selector).forEach(watch);
    const lookup=node=>{
      if(node.nodeType!==1)return;
      if(node.matches(selector))watch(node);
      node.querySelectorAll(selector).forEach(watch);
    };
    const cleanup=node=>{
      if(node.nodeType!==1)return;
      for(const n of [node,...node.querySelectorAll(selector)])if(!n.isConnected&&observers.has(n)){observers.get(n).disconnect();observers.delete(n);seen.delete(n);explicit.delete(n);}
    };
    const scan=new root.MutationObserver(records=>{for(const r of records){r.removedNodes.forEach(cleanup);r.addedNodes.forEach(lookup);}});
    scan.observe(doc.body,{childList:true,subtree:true});
  }
  root.PortfolioMotion={feedback,reset,mount};
  if(typeof module==='object'&&module.exports)module.exports=root.PortfolioMotion;
  if(root.document){
    if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',()=>mount(root.document),{once:true});else mount(root.document);
  }
})(globalThis);
