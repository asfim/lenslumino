/* Start the dashboard where this tab was last left. */
applyState(S);
tab=ss.get('ll-ui')||'';
renderDash();
setInterval(pull,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});
