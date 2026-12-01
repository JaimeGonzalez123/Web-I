// Modo oscuro manual.
// Tailwind aplica las clases dark: cuando <html> tiene la clase "dark"
// (lo define @custom-variant dark en style.css). El tema inicial ya lo pone
// el script del <head> para que no parpadee; aquí solo se gestiona el botón.

const CLAVE = 'tema'
const raiz = document.documentElement

function etiquetaDelBoton(oscuro) {
  return oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
}

export function iniciarTema() {
  const boton = document.getElementById('boton-tema')
  if (!boton) return

  boton.setAttribute('aria-label', etiquetaDelBoton(raiz.classList.contains('dark')))

  boton.addEventListener('click', () => {
    const oscuro = raiz.classList.toggle('dark')
    boton.setAttribute('aria-label', etiquetaDelBoton(oscuro))
    try {
      localStorage.setItem(CLAVE, oscuro ? 'oscuro' : 'claro')
    } catch {
      // Navegación privada o almacenamiento bloqueado: el tema funciona igual, solo no se recuerda
    }
  })

  // Si el usuario nunca ha elegido, seguimos el tema del sistema cuando cambie
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (evento) => {
    let elegido = null
    try {
      elegido = localStorage.getItem(CLAVE)
    } catch {}
    if (elegido) return
    raiz.classList.toggle('dark', evento.matches)
    boton.setAttribute('aria-label', etiquetaDelBoton(evento.matches))
  })
}
