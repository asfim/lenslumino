/* Start the page we are on, restoring what the previous page handed over. */
if(PAGE==='dash'){
 try{const u=JSON.parse(ss.get('ll-ui'));if(u){role=u.role;tab=u.tab;$('#drole').value=role}}catch(e){}
 openAfterLogin=+ss.take('ll-lead')||null;
 renderDash();
}
if(PAGE==='portal'){
 if(!S.sales||S.sales.v!==2){S.sales=seedSales();save()}
 staff=authed&&ss.get('ll-staff')==='1';
 try{pAs=pauth?JSON.parse(ss.get('ll-pas')):null}catch(e){}
 const a=ss.get('ll-try')&&cliAcc(ss.take('ll-try'));
 if(a){$('#pl-code').value=a.c.code;$('#pl-phone').value=a.phone;$('#pl-pass').value=a.c.first?a.c.pw:'';toast('লগইন তথ্য বসানো হয়েছে, এখন "লগইন" চাপুন')}
 renderPortal();
}
