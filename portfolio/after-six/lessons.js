(function () {
    try {
      var root = document.getElementById('sixMoreRoot');
      if (!root || view!=='h') return;

      // 1. Section 1: Teacher feedback toggle buttons
      var tipButtons = root.querySelectorAll('.sixMore-tipBtn');
      tipButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var expanded = btn.getAttribute('aria-expanded') === 'true';
          var panelId = btn.getAttribute('aria-controls');
          var panel = panelId ? document.getElementById(panelId) : null;
          btn.setAttribute('aria-expanded', String(!expanded));
          if (panel) {
            panel.hidden = expanded;
          }
        });
      });

      // 2. Section 2: Pair dialogue topic tabs
      var tabs = root.querySelectorAll('.sixMore-tab');
      var panels = root.querySelectorAll('.sixMore-pairBoard');
      tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          var targetId = tab.getAttribute('aria-controls');
          tabs.forEach(function (t) {
            t.setAttribute('aria-selected', String(t === tab));
          });
          panels.forEach(function (p) {
            p.hidden = p.id !== targetId;
            if(!p.hidden)p.classList.add('is-visible');
          });
        });
      });

      tabs.forEach(function(tab,i){
        tab.addEventListener('keydown',function(event){
          const keys=['ArrowLeft','ArrowRight','Home','End'];
          if(!keys.includes(event.key)) return;
          event.preventDefault();
          const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(i+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
          tabs[next].focus();tabs[next].click();
        });
      });
      // 3. Progressive scroll reveal
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced && 'IntersectionObserver' in window) {
        root.classList.add('sixMore--js');
        var revealItems = root.querySelectorAll('.sixMore-reveal');
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });

        revealItems.forEach(function (el) {
          observer.observe(el);
        });
      }
    } catch (e) {
      // Fail-safe: ensure all content remains visible
      var fallbackRoot = document.getElementById('sixMoreRoot');
      if (fallbackRoot) fallbackRoot.classList.remove('sixMore--js');
    }
  })();
