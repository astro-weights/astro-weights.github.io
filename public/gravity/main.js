// Scene is lazy: load after first paint, when the browser is idle.
const run = () => import('./scene.js')
'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1200 }) : setTimeout(run, 200)

// Bars grow once when their card scrolls into view (CSS does the motion; none with reduced motion).
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.3 })
document.querySelectorAll('.card:has(.bar)').forEach((c) => io.observe(c))
// Copy button on each command block.
document.querySelectorAll('.code').forEach((f) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'copy', textContent: 'Copy' })
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(f.querySelector('code').textContent); b.textContent = 'Copied' } catch { b.textContent = 'Select and copy' }
    setTimeout(() => (b.textContent = 'Copy'), 1800)
  }
  f.append(b)
})
