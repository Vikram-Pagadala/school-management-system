/* Public sample access, NOT authentication. No real account or credential storage. */
(function(root){
  'use strict';
  const password='Admin#9999';
  function matches(email,pass,expected){return typeof email==='string'&&email.trim().toLowerCase()===expected&&pass===password;}
  function bind(form,open){
    if(!form||typeof open!=='function')return;
    const email=form.querySelector('[name=email]'),pass=form.querySelector('[name=password]'),err=form.querySelector('[role=alert]'),fill=form.querySelector('[data-sample-fill]');
    const expected=form.dataset.sampleEmail;
    if(!email||!pass||!err||!fill||!expected)return;
    fill.addEventListener('click',()=>{email.value=expected;pass.value=password;err.textContent='';err.hidden=true;form.querySelector('[type=submit]').focus();});
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!matches(email.value,pass.value,expected)){
        err.textContent='Use the shared sample account shown below.';err.hidden=false;
        root.PortfolioMotion?.feedback(err,'error');pass.focus();return;
      }
      err.textContent='';err.hidden=true;pass.value='';open();
    });
  }
  const api={matches,bind};root.SampleAccess=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(globalThis);
