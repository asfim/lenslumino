/* Start the dashboard on the current route's page (or where this tab was last left). */
applyState(S);
tab=S.initial_tab||URL_TAB[location.pathname]||ss.get('ll-ui')||'';
renderDash();
setInterval(pull,60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});
