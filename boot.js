/* يحمّل نسخة الموقع الحالية. index.html ثابت، والنسخة بتتقرا من ver.txt
   عشان أي تحديث يوصل لكل المتصفحات من غير refresh يدوي. */
(function(){
  var FALLBACK = '19';
  var done = false;

  function inject(ver){
    if(done) return;
    done = true;
    try{ localStorage.setItem('site-ver', ver); }catch(e){}
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'app.css?v=' + ver;
    document.head.appendChild(l);
    ['data.js', 'data-huruf.js'].forEach(function(src){
      var d = document.createElement('script');
      d.src = src + '?v=' + ver;
      d.async = false;
      document.head.appendChild(d);
    });
    var s = document.createElement('script');
    s.src = 'app.js?v=' + ver;
    s.async = false;
    document.head.appendChild(s);
  }

  function start(){
    try{
      fetch('ver.txt?z=' + Date.now(), {cache:'no-store'})
        .then(function(r){ return r.text(); })
        .then(function(t){
          var v = (t || '').trim().replace(/[^0-9a-z.\-]/gi, '');
          inject(v || FALLBACK);
        })
        .catch(function(){ inject(FALLBACK); });
    }catch(e){ inject(FALLBACK); }
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
