// Scene is lazy: load after first paint, when the browser is idle.
const run = () => import('./scene.js')
'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1200 }) : setTimeout(run, 200)
