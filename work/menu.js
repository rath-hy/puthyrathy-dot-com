/* =========================================================
   Back button for the pages under Work.
   Work is the part of the site that goes to employers, so these pages link
   back to Work only, never to the rest of the site.
   Include it from any project page with a relative path:
     <script src="../menu.js"></script>
   The link resolves relative to this file, so it works at any depth.
   ========================================================= */
(() => {
  const work = new URL('./', document.currentScript.src);

  const style = document.createElement('style');
  style.textContent = `
    .dm-toggle {
      position: fixed;
      top: 16px;
      right: 16px;
      z-index: 9999;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(20, 20, 20, 0.72);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      border: 1px solid #2a2a2a;
      border-radius: 8px;
      color: #F5F0E8;
      font-size: 1.1rem;
      line-height: 1;
      text-decoration: none;
    }
    .dm-toggle:hover { border-color: #D4AF7A; color: #D4AF7A; text-decoration: none; }
  `;
  document.head.appendChild(style);

  const back = document.createElement('a');
  back.className = 'dm-toggle';
  back.href = work.href;
  back.title = 'Back to Work';
  back.setAttribute('aria-label', 'Back to Work');
  back.textContent = '←';
  document.body.append(back);
})();
