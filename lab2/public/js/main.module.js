export function initPageLoadTime() {
  const loadTimeSeconds = performance.now() / 1000;
  const formatted = loadTimeSeconds.toFixed(3);

  const span = document.getElementById('page-load-time-value');
  if (span) span.textContent = formatted;
}

export function initActiveMenu() {
  const currentPath = window.location.pathname.replace(/\/+$/, '');
  const links = document.querySelectorAll('nav a');

  links.forEach(link => {
    const linkPath = link.pathname.replace(/\/+$/, '');
    if (linkPath === currentPath) {
      link.classList.add('active');
    }
  });
}

export function initMain() {
  initPageLoadTime();
  initActiveMenu();
}
