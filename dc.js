/* Desenha o site a partir dos modelos: <template id="tpl"> no computador e <template id="tpl-cel"> no celular. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(o) { Object.assign(this.state, o); DC.render(); }
  }
  const get = (expr, sc) => {
    const e = expr.trim();
    if (e === 'true') return true;
    if (e === 'false') return false;
    return e.split('.').reduce((v, k) => (v == null ? undefined : v[k]), sc);
  };
  const interp = (str, sc) => {
    const one = str.match(/^\s*\{\{([^}]+)\}\}\s*$/);
    if (one) return get(one[1], sc);
    return str.replace(/\{\{([^}]+)\}\}/g, (_, e) => { const v = get(e, sc); return v == null ? '' : v; });
  };
  function build(node, sc, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.textContent, sc))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-for') {
      const list = interp(node.getAttribute('list'), sc) || [];
      const as = node.getAttribute('as');
      list.forEach((it) => { const s = Object.assign(Object.create(sc), { [as]: it }); node.childNodes.forEach((c) => build(c, s, out)); });
      return;
    }
    if (tag === 'sc-if') { if (interp(node.getAttribute('value'), sc)) node.childNodes.forEach((c) => build(c, sc, out)); return; }
    const el = document.createElementNS(node.namespaceURI, tag);
    for (const a of node.attributes) {
      if (a.name.toLowerCase() === 'onclick') {
        const fn = interp(a.value, sc);
        if (typeof fn === 'function') el.addEventListener('click', (ev) => fn(ev));
        continue;
      }
      if (a.name.indexOf('hint-') === 0) continue;
      el.setAttribute(a.name, interp(a.value, sc));
    }
    if (tag === 'a' && /^https?:/.test(el.getAttribute('href') || '')) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener'); }
    node.childNodes.forEach((c) => build(c, sc, el));
    out.appendChild(el);
  }
  let comp = null;
  const celular = window.matchMedia('(max-width: 759px)');
  const DC = {
    DCLogic: DCLogic,
    render() {
      const app = document.getElementById('app');
      const tpl = document.getElementById(celular.matches ? 'tpl-cel' : 'tpl').content;
      const frag = document.createDocumentFragment();
      const vals = comp.renderVals();
      tpl.childNodes.forEach((c) => build(c, vals, frag));
      app.replaceChildren(frag);
    },
    mount(C) {
      comp = new C({});
      DC.render();
      celular.addEventListener('change', () => DC.render());
      setTimeout(() => document.documentElement.classList.add('pronto'), 1800);
    }
  };
  window.DC = DC;
  window.DCLogic = DCLogic;
})();
