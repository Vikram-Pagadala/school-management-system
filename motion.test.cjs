const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=__dirname;
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'),css=read('motion.css');
const keyharbor=html.includes('KeyHarbor');
test('shared motion is local, accessible and reduced-motion aware',()=>{
  assert.match(html,/href="\.\/motion\.css\?v=20261231-motion"/);
  assert.match(css,/prefers-reduced-motion:\s*reduce/);
  assert.match(css,/animation:\s*none\s*!important/);
  assert.match(css,/scroll-behavior:\s*auto/);
  assert.match(css,/motion-check/);
  assert.match(css,/motion-shake/);
  assert.match(css,/motion-slide/);
  assert.doesNotMatch(css,/https?:\/\//);
  if(keyharbor){assert.doesNotMatch(html,/motion\.js|Admin#9999/);assert.match(html,/script-src 'self'/);return;}
  const context={};vm.runInNewContext(read('motion.js'),context);
  let node={dataset:{}};const api=context.PortfolioMotion;
  api.feedback(node,'success');assert.equal(node.dataset.motionFeedback,'success');assert.equal(node.dataset.motionPhase,'a');
  api.feedback(node,'error');assert.equal(node.dataset.motionFeedback,'error');assert.equal(node.dataset.motionPhase,'b');
  api.feedback(node,'info');assert.equal(node.dataset.motionFeedback,'info');assert.equal(node.dataset.motionPhase,'a');
  api.feedback(node,'invented');assert.equal(node.dataset.motionFeedback,'info');
  api.reset(node);assert.equal(node.dataset.motionFeedback,undefined);
});
test('sample account instructions match current access code and contain no old password',()=>{
  if(keyharbor){assert.doesNotMatch(html+read('app.mjs'),/Admin#9999|Admin#3696/);assert.match(html,/unique sample passphrase/);return;}
  assert.match(html,/Admin#9999/);assert.match(read('README.md'),/Admin#9999/);assert.doesNotMatch(html+read('README.md'),/Admin#3696/);
  const files=['workspace.js','workspace.mjs','access.js','model.js','sample-access.js'].filter(p=>fs.existsSync(path.join(root,p))).map(read).join('\n');
  assert.match(files,/Admin#9999/);assert.doesNotMatch(files,/Admin#3696/);
});
if(fs.existsSync(path.join(root,'sample-access.js')))test('new sample-entry form rejects old/wrong passwords, supports fill, opens only when valid',()=>{
  const vmc={};vm.runInNewContext(read('sample-access.js'),vmc);const api=vmc.SampleAccess;
  const account=html.match(/data-sample-email="([^"]+)"/)[1];
  assert.equal(api.matches(account.toUpperCase(),'Admin#9999',account),true);
  for(const [email,pass] of [[account,'Admin#3696'],[account,'admin#9999'],['wrong@test.invalid','Admin#9999']])assert.equal(api.matches(email,pass,account),false);
  const make=()=>({value:'',hidden:true,textContent:'',focused:false,events:{},focus(){this.focused=true},addEventListener(n,f){this.events[n]=f}});
  const em=make(),pw=make(),error=make(),fill=make(),submit=make(),form=make();form.dataset={sampleEmail:account};form.querySelector=s=>({'[name=email]':em,'[name=password]':pw,'[role=alert]':error,'[data-sample-fill]':fill,'[type=submit]':submit})[s];let opened=0;api.bind(form,()=>opened++);
  em.value=account;pw.value='Admin#3696';form.events.submit({preventDefault(){}});assert.equal(opened,0);assert.equal(error.hidden,false);
  fill.events.click();assert.equal(em.value,account);assert.equal(pw.value,'Admin#9999');assert.equal(error.hidden,true);
  form.events.submit({preventDefault(){}});assert.equal(opened,1);assert.equal(pw.value,'');
});
