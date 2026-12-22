/* MY FITNESS — remove a animação de entrada do documento quando termina.
   (A animação desaparece sozinha via CSS; isto só limpa o elemento.) */
(function () {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const remove = () => { if (splash.parentNode) splash.remove(); };
  splash.addEventListener('animationend', e => { if (e.target === splash && e.animationName === 'splashOut') remove(); });
  setTimeout(remove, 3500); // garantia, caso o evento não dispare
})();
