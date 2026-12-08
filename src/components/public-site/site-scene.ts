import * as THREE from 'three'
import { createLandscape, createMaterials } from '../home/architectural-landscape'
import { createPublicArchitecture, localPosition, type PublicLandmark } from '../home/scene-structures'

export type SceneLocation = {
  landmark: PublicLandmark
  bearing: number
  layout: 'entry' | 'center' | 'public'
}

export function startSiteScene(canvas: HTMLCanvasElement, location: SceneLocation) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!context) return
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let compact = window.matchMedia('(max-width: 760px)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, antialias: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  renderer.shadowMap.enabled = !compact
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, .15, 320)
  const materials = createMaterials(Math.min(4, renderer.capabilities.getMaxAnisotropy()))
  const landscape = createLandscape(renderer, scene, materials, compact, renderer.extensions.has('EXT_color_buffer_float'))
  const architecture = createPublicArchitecture(scene, materials, location.landmark, location.bearing)
  const look = new THREE.Vector3()
  const current = { step: 0, dark: false }
  let stage = 0
  let dusk = Number(document.documentElement.classList.contains('dark'))
  let time = 0
  let last = 0
  let frame = 0
  let visible = true
  let lost = false
  let slowFrames = 0
  let pixelLimit = 1.25

  function schedule() {
    if (!frame && visible && !lost && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function draw(now: number) {
    frame = 0
    const delta = last ? Math.min((now - last) / 1000, .07) : 1 / 60
    last = now
    const moving = !motion.matches
    if (moving) time += delta
    const ease = moving ? 1 - Math.exp(-delta * 4.5) : 1
    stage = THREE.MathUtils.lerp(stage, current.step, ease)
    dusk = THREE.MathUtils.lerp(dusk, Number(current.dark), ease)
    const progressAngle = location.bearing + stage * .11
    const drift = moving ? Math.sin(time * .23) * .24 : 0
    const composition = compact ? 0 : location.layout === 'entry' ? 3.55 : location.layout === 'public' ? -3.25 : -.65
    const depth = (compact ? 17 : location.layout === 'public' ? 15.2 : 18.0) - Math.min(stage, 3) * .40
    localPosition(progressAngle, composition + drift, 3.85 + stage * .19, depth, camera.position)
    localPosition(location.bearing, composition * .91, 2.48 + stage * .18, -1.7, look)
    camera.lookAt(look)
    camera.updateMatrixWorld()
    landscape.update(camera, time, dusk)
    renderer.render(scene, camera)
    canvas.dataset.ready = ''
    if (moving) {
      slowFrames = delta > .046 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames > 18 && pixelLimit > 1) {
        pixelLimit = 1
        landscape.reduceReflectionResolution()
        landscape.reduceShadowResolution()
        resize()
      }
      schedule()
    }
  }

  function resize() {
    if (!canvas.clientWidth || !canvas.clientHeight) return
    compact = window.matchMedia('(max-width: 760px)').matches
    renderer.shadowMap.enabled = !compact
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1 : pixelLimit))
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    camera.aspect = canvas.clientWidth / canvas.clientHeight
    camera.fov = camera.aspect < 1 ? 59 : 43
    camera.updateProjectionMatrix()
    schedule()
  }

  function lostContext(event: Event) {
    event.preventDefault()
    lost = true
    cancelAnimationFrame(frame)
    frame = 0
    delete canvas.dataset.ready
  }

  function restoredContext() {
    lost = false
    schedule()
  }

  const size = new ResizeObserver(resize)
  size.observe(canvas)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) last = 0
    schedule()
  })
  observer.observe(canvas)
  canvas.addEventListener('webglcontextlost', lostContext)
  canvas.addEventListener('webglcontextrestored', restoredContext)
  document.addEventListener('visibilitychange', schedule)
  motion.addEventListener('change', schedule)
  resize()

  return {
    update(dark: boolean, step: number) {
      current.dark = dark
      current.step = step
      schedule()
    },
    dispose() {
      cancelAnimationFrame(frame)
      size.disconnect()
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', lostContext)
      canvas.removeEventListener('webglcontextrestored', restoredContext)
      document.removeEventListener('visibilitychange', schedule)
      motion.removeEventListener('change', schedule)
      delete canvas.dataset.ready
      const geometries = new Set<THREE.BufferGeometry>()
      const surfaces = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.InstancedMesh) object.dispose()
        if (!(object instanceof THREE.Mesh)) return
        if (object.geometry !== architecture.sharedGeometry) geometries.add(object.geometry)
        if (object !== landscape.water) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) surfaces.add(material)
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      surfaces.forEach((surface) => surface.dispose())
      landscape.dispose()
      renderer.dispose()
    },
  }
}
