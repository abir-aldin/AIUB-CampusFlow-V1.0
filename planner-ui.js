/* Planner stepper UI only. The scheduling engine in app.js is intentionally untouched. */
(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const planner = byId('plannerPage');
  if (!planner) return;

  let activeStep = 1;
  const panels = [...planner.querySelectorAll('[data-step-panel]')];
  const stepButtons = [...planner.querySelectorAll('[data-planner-step]')];
  const setup = byId('setup');
  const results = byId('resultCard');
  const stepCount = byId('plannerStepCount');

  function available(step) {
    if (step === 1) return true;
    if (setup && setup.classList.contains('hidden')) return false;
    if (step === 5) return !!results && !results.classList.contains('hidden');
    return true;
  }

  function showStep(step, options = {}) {
    const next = Math.max(1, Math.min(5, Number(step) || 1));
    if (!available(next)) return;

    activeStep = next;
    panels.forEach(panel => {
      const isActive = Number(panel.dataset.stepPanel) === activeStep;
      panel.classList.toggle('hidden', !isActive);
      panel.setAttribute('aria-hidden', String(!isActive));
    });

    stepButtons.forEach(button => {
      const number = Number(button.dataset.plannerStep);
      const current = number === activeStep;
      button.classList.toggle('active', current);
      button.classList.toggle('completed', number < activeStep && available(number));
      if (current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.disabled = !available(number);
    });

    if (stepCount) stepCount.textContent = `Step ${activeStep} of 5`;

    if (options.scroll !== false) {
      const top = planner.querySelector('.planner-stepper');
      if (top) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  stepButtons.forEach(button => {
    button.addEventListener('click', () => showStep(Number(button.dataset.plannerStep)));
  });

  planner.querySelectorAll('[data-step-next]').forEach(button => {
    button.addEventListener('click', () => showStep(Number(button.dataset.stepNext)));
  });

  planner.querySelectorAll('[data-step-back]').forEach(button => {
    button.addEventListener('click', () => showStep(Number(button.dataset.stepBack)));
  });

  const backToCourses = byId('backToCourses');
  if (backToCourses) backToCourses.addEventListener('click', () => showStep(4));

  if (setup) {
    const uploadObserver = new MutationObserver(() => {
      if (!setup.classList.contains('hidden') && activeStep === 1) showStep(2, { scroll: false });
      stepButtons.forEach(button => button.disabled = !available(Number(button.dataset.plannerStep)));
    });
    uploadObserver.observe(setup, { attributes: true, attributeFilter: ['class'] });
  }

  if (results) {
    const resultObserver = new MutationObserver(() => {
      if (!results.classList.contains('hidden')) {
        stepButtons.forEach(button => button.disabled = !available(Number(button.dataset.plannerStep)));
        showStep(5, { scroll: false });
      } else {
        stepButtons.forEach(button => button.disabled = !available(Number(button.dataset.plannerStep)));
        if (activeStep === 5 && setup && !setup.classList.contains('hidden')) {
          showStep(2, { scroll: false });
        }
      }
    });
    resultObserver.observe(results, { attributes: true, attributeFilter: ['class'] });
  }

  // Keep step navigation in sync when the planner page is revisited.
  stepButtons.forEach(button => button.disabled = !available(Number(button.dataset.plannerStep)));
  showStep(1, { scroll: false });
})();
