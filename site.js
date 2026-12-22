function initPage() {
  // PAGE_INTERACTIONS_START
  const search = document.querySelector("#publication-search"), year = document.querySelector("#publication-year"), count = document.querySelector("#publication-count");
  const groups = [...document.querySelectorAll(".pub-group")];
  if (search && year && count) {
    const filter = () => {
      const q = search.value.trim().toLowerCase(), y = year.value;
      let num = 0;
      for (const group of groups) {
        let visible = 0;
        for (const item of group.querySelectorAll(".publication")) {
          const show = (!q || item.textContent.toLowerCase().includes(q)) && (!y || group.dataset.year === y);
          item.hidden = !show;
          if (show) { visible++; num++; }
        }
        group.hidden = visible === 0;
      }
      count.textContent = num ? num + (num === 1 ? " publication" : " publications") : "No matching publications";
    };
    search.addEventListener("input", filter); year.addEventListener("change", filter); filter();
  }
  const dialog = document.querySelector("#photo-dialog");
  if (dialog) {
    for (const button of document.querySelectorAll("[data-photo]")) button.addEventListener("click", () => {
      dialog.querySelector("img").src = button.dataset.photo;
      dialog.querySelector("img").alt = button.querySelector("img").alt;
      dialog.showModal();
    });
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  }
  // PAGE_INTERACTIONS_END
}

document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector(".menu-btn"), nav = document.querySelector(".nav");
  const content = document.querySelector("#page-content");
  function closeMenu() {
    if (button && nav) {
      nav.classList.remove("open");
      button.setAttribute("aria-expanded","false");
      button.textContent="Menu";
    }
  }
  if (button && nav) button.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    button.setAttribute("aria-expanded",String(open));
    button.textContent = open ? "Close" : "Menu";
  });
  initPage();

  // On GitHub Pages, load the new section into the shared content column
  // without replacing the profile, header, or footer. Normal links still
  // work if JavaScript or the network request is unavailable.
  if (!content || !/^https?:$/.test(location.protocol)) return;
  const base = new URL(".", location.href);
  const files = new Set(["index.html","research.html","publications.html","people.html","teaching.html","service.html","cv.html","contact.html"]);
  const isSitePage = url => {
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return false;
    const relative = url.pathname.slice(base.pathname.length);
    return relative === "" || files.has(relative);
  };
  let serial=0;
  async function navigate(url, push) {
    const id=++serial;
    try {
      const res=await fetch(url.href);
      if (!res.ok) throw new Error("Page could not be loaded");
      const doc=new DOMParser().parseFromString(await res.text(),"text/html");
      const section=doc.querySelector("#page-content");
      if (!section) throw new Error("Content not found");
      if (id!==serial) return;
      if (push) history.pushState({sitePage:true},"",url.href);
      content.innerHTML=section.innerHTML;
      document.title=doc.title;
      const active=doc.querySelector("#main-nav a[aria-current=page]")?.getAttribute("href");
      nav.querySelectorAll("a").forEach(a=>{
        if (a.getAttribute("href")===active) a.setAttribute("aria-current","page");
        else a.removeAttribute("aria-current");
      });
      closeMenu();
      initPage();
      if (url.hash) {
        const anchor=document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (anchor) anchor.scrollIntoView({behavior:"instant"});
        else window.scrollTo({top:0,behavior:"instant"});
      } else window.scrollTo({top:0,behavior:"instant"});
    } catch (error) {
      if (id===serial) {
        if (push) location.assign(url.href);
        else location.reload();
      }
    }
  }
  document.addEventListener("click",event=>{
    if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const a=event.target.closest("a[href]");
    if(!a || a.hasAttribute("download") || (a.target && a.target!=="_self") || a.getAttribute("href").startsWith("#")) return;
    const url=new URL(a.href,location.href);
    if(!isSitePage(url)) return;
    event.preventDefault();
    if(url.href===location.href){ closeMenu(); window.scrollTo({top:0,behavior:"instant"}); return; }
    navigate(url,true);
  });
  window.addEventListener("popstate",()=>{if(isSitePage(new URL(location.href))) navigate(new URL(location.href),false);});
});
