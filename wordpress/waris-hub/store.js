(() => {
  'use strict';
  const strip = document.querySelector('.wh-strip');
  if (strip) strip.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const stage = document.querySelector('.wh-stage img');
    if (!stage) return;
    event.preventDefault();
    stage.removeAttribute('srcset');
    stage.removeAttribute('sizes');
    stage.src = link.href;
    stage.alt = link.querySelector('img').alt;
    strip.querySelectorAll('a').forEach(a => a.setAttribute('aria-current', String(a === link)));
  });
  const plans = document.querySelector('.wh-plans');
  if (plans) {
    const update = () => {
      const choice = plans.querySelector(':checked')?.closest('label');
      const price = choice?.querySelector('strong')?.textContent;
      if (price) plans.querySelector('.wh-next').textContent = 'Checkout · ' + price + ' →';
    };
    plans.addEventListener('change', update);
    window.addEventListener('pageshow',update);
    update();
  }
  const proof = document.querySelector('.wh-proof input[type=file]');
  if (proof) proof.addEventListener('change', () => {
    proof.setCustomValidity(proof.files[0]?.size > 2097152 ? 'Select a slip smaller than 2 MB.' : '');
    proof.reportValidity();
  });
})();
