/* Разум: local enhancements, no external libraries or network requests. */
(() => {
  "use strict";
  const query = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const normalize = text => String(text ?? "").toLocaleLowerCase("ru-RU").replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const tools = query(".rz-module-tools");
  const nav = query(".rz-group-links");
  if (tools) {
    const input = query("#rz-module-query", tools), clear = query("[data-rz-clear]", tools);
    const status = query("#rz-module-status", tools), empty = query(".rz-empty", tools);
    const groups = ["n-3643-3447","n-3643-3502","n-3643-3532","n-3643-3553"].map(id => document.getElementById(id)).filter(Boolean);
    const records = groups.flatMap(group => all('button[data-open^="3793:"]', group).map(button => {
      const template = document.getElementById("overlay-" + button.dataset.open.replace(/:/g, "-"));
      button.classList.add("rz-module-match");
      return {button,group,keywords:normalize(button.textContent + " " + (template?.content?.textContent ?? "") + " " + (group.dataset.name ?? ""))};
    }));
    const visibleRows = () => records.filter(r => !r.button.hidden && !r.group.hidden).map(r => r.button);
    const refresh = () => {
      const words = normalize(input.value).split(" ").filter(Boolean);
      records.forEach(({button,keywords}) => {button.hidden = !words.every(word => keywords.includes(word));});
      groups.forEach(group => {group.hidden = !records.some(r => r.group === group && !r.button.hidden);});
      const count = visibleRows().length;
      status.textContent = words.length ? "Найдено: " + count + " из " + records.length : records.length + " модулей";
      clear.hidden = input.value.length === 0;
      empty.hidden = count > 0;
    };
    const reset = (focus = true) => {input.value = "";refresh();if(focus)input.focus();};
    if (records.length && input && clear && status && empty) {
      tools.hidden = false;
      input.addEventListener("input", refresh);
      tools.addEventListener("click", e => {if(e.target.closest("[data-rz-clear], [data-rz-reset]"))reset();});
      input.addEventListener("keydown", e => {
        const rows = visibleRows();
        if(e.key === "Escape" && input.value){e.preventDefault();reset();}
        else if(e.key === "ArrowDown" && rows.length){e.preventDefault();rows[0].focus();}
        else if(e.key === "ArrowUp" && rows.length){e.preventDefault();rows[rows.length-1].focus();}
        else if(e.key === "Enter" && rows.length && normalize(input.value)){e.preventDefault();rows[0].click();}
      });
      records.forEach(({button}) => button.addEventListener("keydown", e => {
        const rows = visibleRows(), index = rows.indexOf(button);
        if(e.key === "ArrowDown" && index < rows.length-1){e.preventDefault();rows[index+1].focus();}
        else if(e.key === "ArrowUp"){e.preventDefault();(rows[index-1] || input).focus();}
        else if(e.key === "Home" && rows.length){e.preventDefault();rows[0].focus();}
        else if(e.key === "End" && rows.length){e.preventDefault();rows[rows.length-1].focus();}
        else if(e.key === "Escape"){e.preventDefault();input.focus();}
      }));
      if(nav) nav.addEventListener("click", e => {
        const link = e.target.closest("a[href]");
        const target = link && document.getElementById(link.hash.slice(1));
        if(target?.hidden) reset(false);
      });
      refresh();
    }
  }
  if(nav) {
    const links = all("a[href]",nav);
    let pending = false;
    const updateNav = () => {
      pending = false;
      const viewport = window.innerHeight * .38;
      const candidates = links.map(link => ({link,section:document.getElementById(link.hash.slice(1))})).filter(x => x.section && !x.section.hidden);
      const active = candidates.filter(x => {const r=x.section.getBoundingClientRect();return r.top <= viewport && r.bottom > 0;}).at(-1)?.link;
      links.forEach(link => {if(link === active)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");});
    };
    const schedule = () => {if(!pending){pending=true;requestAnimationFrame(updateNav);}};
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule,{passive:true});
    query("#rz-module-query")?.addEventListener("input",schedule);
    tools?.addEventListener("click",schedule);
    schedule();
  }
  // Only animate small visual elements once they enter view; text stays visible at all times.
  if("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    const effects = [
      [".siuz-flow, #n-3786-398", "rz-flow-seen"],
      ['#n-3785-206 > [data-name^="Фаза /"]', "rz-stage-seen"],
      ["#siuz-principles .siuz-principle, #siuz-scenarios .siuz-preview", "rz-panel-seen"]
    ];
    effects.forEach(([selector,cls]) => {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if(entry.isIntersecting){entry.target.classList.add(cls);observer.unobserve(entry.target);}
      }),{threshold:.12});
      all(selector).forEach(node => observer.observe(node));
    });
  }
})();
