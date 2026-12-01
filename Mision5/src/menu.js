// Menú desplegable para móvil (por debajo de md la navegación se oculta).

export function iniciarMenu() {
  const boton = document.getElementById('boton-menu')
  const menu = document.getElementById('menu-movil')
  if (!boton || !menu) return

  function abrir(abierto) {
    menu.classList.toggle('hidden', !abierto)
    boton.setAttribute('aria-expanded', String(abierto))
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú')
  }

  boton.addEventListener('click', () => {
    abrir(boton.getAttribute('aria-expanded') !== 'true')
  })

  // Al elegir un enlace se cierra, y también con Escape
  menu.addEventListener('click', (evento) => {
    if (evento.target.closest('a')) abrir(false)
  })
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') abrir(false)
  })
}
