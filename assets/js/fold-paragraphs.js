/**
 * 自动折叠 H2#自由补充 下面超过3行的 Axx: 开头的 p 标签
 */
export function initParagraphFolder() {
  // tab 页的标题 id 被 tab 短代码加了 v1-/v2- 前缀（见 layouts/_shortcodes/tab.html），
  // 与 university-spec.js 一致：先允许可选版本前缀，再匹配 自由补充。
  const headings = Array.from(document.querySelectorAll("h2[id]")).filter((h2) =>
    /^(v[12]-)?自由补充/.test(h2.id),
  );
  if (!headings.length) return;

  // 标题之后是单个 <ul>，里面的回答在 <li> 中（一个 <li> 可能含多个 <p>，视为同一个回答）
  const groups = [];
  headings.forEach((heading) => {
    let nextEl = heading.nextElementSibling;
    while (nextEl && nextEl.tagName !== "H2") {
      if (nextEl.tagName === "UL") {
        nextEl.querySelectorAll(":scope > li").forEach((li) => {
          // 跳过已被 <details> 折叠的重复回答分组，只处理直接回答的 p
          if (li.querySelector("details")) return;
          const ps = Array.from(li.querySelectorAll(":scope > p"));
          if (ps.length && /^A\d+[:：]/.test(ps[0].textContent.trim())) {
            groups.push(ps);
          }
        });
      }
      nextEl = nextEl.nextElementSibling;
    }
  });

  const makeBtn = (onToggle) => {
    const btn = document.createElement("span");
    btn.className = "fold-toggle-btn";
    btn.innerHTML =
      '<span class="fold-toggle-label">展开全文</span><span class="icon icon-arrow-left fold-toggle-icon" aria-hidden="true"></span>';
    btn.addEventListener("click", onToggle);
    return btn;
  };

  // 在添加 line-clamp 前测量自然高度。不能使用 scrollHeight，
  // 因为 id-link 的绝对定位提示框会污染这个值。
  const isLongerThanThreeLines = (el) => {
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) return false;
    return el.getBoundingClientRect().height > lineHeight * 3 + 0.5;
  };

  const foldables = [];
  groups.forEach((ps) => {
    // 1. 单段回答处理
    if (ps.length === 1) {
      const p = ps[0];
      p.classList.add("foldable-p");
      foldables.push({ el: p, li: p.parentElement, single: true });
      return;
    }

    // 2. 多段回答处理
    const li = ps[0].parentElement;
    if (!li) return;

    // 创建包裹容器，先保持自然高度用于判断
    const wrap = document.createElement("div");
    wrap.className = "fold-wrap";
    ps.forEach((p) => wrap.appendChild(p));
    li.prepend(wrap);
    foldables.push({ el: wrap, li, single: false });
  });

  foldables
    .filter((t) => isLongerThanThreeLines(t.el))
    .forEach((t) => {
      t.el.classList.add("is-clamped");
      const btn = makeBtn(() => {
        const isClamped = t.el.classList.toggle("is-clamped");
        btn.classList.toggle("is-expanded", !isClamped);
        btn.querySelector(".fold-toggle-label").textContent = isClamped
          ? "展开全文"
          : "收起全文";
      });
      if (t.single) t.el.after(btn);
      else t.li.append(btn);
    });
}
