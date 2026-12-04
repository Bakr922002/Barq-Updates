// Android shim: stands in for the claude.ai runtime. Progress stays on the tablet;
// the "speak" exercise uses Android's own speech recognition.
(function(){
  if (!window.AndroidBridge) return;
  // first run: bring over the progress saved on the site
  try { if (!localStorage.getItem('mesmots.progress.v1') && AndroidBridge.seed) { var sd = AndroidBridge.seed(); if (sd) localStorage.setItem('mesmots.progress.v1', sd); } } catch(e){}
  var L = { final: [], partial: [], state: [] }, active = false;
  window.__dict = { emit: function(t, d){ if (t === 'state') active = d.state !== 'idle'; (L[t] || []).forEach(function(f){ try { f(d); } catch(e){} }); } };
  var dict = {
    onFinal: function(f){ L.final.push(f); }, onPartial: function(f){ L.partial.push(f); }, onState: function(f){ L.state.push(f); },
    active: function(){ return active; },
    start: function(o){ active = true; AndroidBridge.start((o && o.language) || 'fr'); return Promise.resolve(); },
    stop: function(){ AndroidBridge.stop(); return Promise.resolve(); }
  };
  window.claude = { use: function(n){ return Promise.resolve(n === 'dictation' && AndroidBridge.available() ? dict : null); } };
  // keep the status bar in step with the page's light / dark choice
  var root = document.documentElement, mq = window.matchMedia('(prefers-color-scheme: dark)');
  function tell(){ var t = root.getAttribute('data-theme'); try { AndroidBridge.setDark(t ? t === 'dark' : mq.matches); } catch(e){} }
  new MutationObserver(tell).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (mq.addEventListener) mq.addEventListener('change', tell);
  tell();
})();
