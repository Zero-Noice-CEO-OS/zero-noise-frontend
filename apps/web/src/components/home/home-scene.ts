import * as THREE from 'three'
import { createLandscape, createMaterials } from './architectural-landscape'
import { chapterAngles, createArchitecture, localPosition, type Chapter } from './scene-structures'
import { createSpatialPanels, sampleJourney, type Journey } from './spatial-panels'

type View = { distance: number; height: number; aim: number; eye: number }
const views: Record<Chapter, View> = {
  hero: { distance: 13.5, height: 3.52, aim: -1.8, eye: 2.78 },
  growth: { distance: 15.8, height: 5.15, aim: -1.7, eye: 1.20 },
  modules: { distance: 16.0, height: 5.70, aim: 0.10, eye: 2.15 },
  loop: { distance: 16.9, height: 6.75, aim: -0.8, eye: 1.85 },
  workflow: { distance: 15.1, height: 7.12, aim: -0.53, eye: 2.82 },
  audience: { distance: 13.5, height: 3.68, aim: -1.46, eye: 2.65 },
  cockpit: { distance: 15.25, height: 4.70, aim: -1.4, eye: 2.68 },
  pricing: { distance: 14.8, height: 4.2, aim: 0.2, eye: 2.0 },
  faq: { distance: 12.8, height: 4.15, aim: 0.4, eye: 2.28 },
  final: { distance: 15.25, height: 4.10, aim: -0.45, eye: 2.68 },
}

export function startHomeScene(canvas: HTMLCanvasElement, root: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const coarse = window.matchMedia('(pointer: coarse)')
  const compact = window.innerWidth <= 750 || coarse.matches
  const context = canvas.getContext('webgl2', { alpha: false, antialias: !compact, powerPreference: 'default' })
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false, antialias: !compact })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = !compact && !reduced.matches
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(44, 1, 0.15, 260)
  const materials = createMaterials(Math.min(compact ? 4 : 8, renderer.capabilities.getMaxAnisotropy()), true, schedule)
  const landscape = createLandscape(renderer, scene, materials, compact, !compact && !reduced.matches && renderer.extensions.has('EXT_color_buffer_float'), false)
  const architecture = createArchitecture(scene, materials, compact)
  const panels = createSpatialPanels(root, architecture)
  const pointer = new THREE.Vector2()
  const pointerTarget = new THREE.Vector2()
  const destination = new THREE.Vector3()
  const gaze = new THREE.Vector3()

  const stops = Array.from(root.querySelectorAll<HTMLElement>('[data-zn-scene]')).flatMap((anchor) => {
    const section = anchor.closest('section')
    const name = anchor.dataset.znScene as Chapter
    if (!section || !(name in chapterAngles)) return []
    const reading = section.querySelector<HTMLElement>('[data-zn-reading]')
    const lastBay = name === 'pricing' ? section.querySelector<HTMLElement>('.zn-plan-bay:last-child') : null
    const cards = Array.from(section.querySelectorAll<HTMLElement>('[data-zn-card]'))
    return [{ name, section, entry: 0, exit: 0, top: 0, size: 0, reading, cards, lastBay }]
  })
  type Stop = typeof stops[number]
  if (!stops.length) return

  let width = 0
  let height = 0
  let frame = 0
  let last = 0
  let time = 0
  let quality = compact ? 1.10 : 1.45
  let slowFrames = 0
  let dark = document.documentElement.classList.contains('dark')
  let dusk = Number(dark)
  let lost = false
  let visible = true
  let initialized = false
  let idle = 0
  let warmupTimer = 0
  let renderUntil = 0
  const allowDecks = window.scrollY < window.innerHeight
  let layoutDirty = true
  let current: Stop | undefined
  let hovered = -1
  let hasPointer = false
  let pickingAllowed = false
  let decks = false

  function schedule() {
    if (!frame && !lost && visible && !document.hidden) frame = requestAnimationFrame(renderFrame)
  }

  function animate() {
    renderUntil = performance.now() + 180
    schedule()
  }

  function warmNextChapter() {
    const next = stops.findIndex((stop) => stop === current) + 1
    const chapter = stops[next]?.name
    if (chapter) architecture.ensure(chapter)
    if (!compact && !reduced.matches) {
      materials.loadDetails()
      if (quality > 1) landscape.enableReflections()
      schedule()
    }
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality))
    renderer.setSize(width, height, false)
    camera.aspect = Math.max(0.15, width / Math.max(1, height))
    camera.fov = camera.aspect < 1 ? THREE.MathUtils.lerp(68, 45, THREE.MathUtils.clamp((camera.aspect - 0.50) / 0.65, 0, 1)) : 43
    camera.updateProjectionMatrix()
    const canProject = (initialized || window.scrollY < height) && allowDecks && !reduced.matches && !compact && width >= 900 && height >= 650
    if (!initialized || decks) decks = canProject
    if (initialized) root.toggleAttribute('data-zn-decks', decks && !lost)
    panels.setMountMode(!lost && !reduced.matches && width >= 320 && height >= 540,
      !lost && !reduced.matches && width >= 600 && height >= 620, initialized)
    layoutDirty = true
    schedule()
  }

  function measure(scrollY: number) {
    let previous = -1
    stops.forEach((stop, index) => {
      const rect = stop.section.getBoundingClientRect()
      stop.top = scrollY + rect.top
      stop.size = rect.height
      const journey = decks && stop.cards.length > 0
      const sticky = journey ? stop.section.querySelector<HTMLElement>('.zn-journey-sticky') : null
      const mounted = stop.name === 'cockpit' || stop.name === 'pricing'
      const start = journey ? stop.top : mounted ? stop.top - height * .48 : stop.top + rect.height * .45 - height * .47
      stop.entry = index === 0 ? 0 : Math.max(previous + 1, start)
      const galleryEnd = stop.lastBay?.getBoundingClientRect().bottom ?? rect.bottom
      stop.exit = sticky ? stop.entry + Math.max(0, rect.height - sticky.offsetHeight)
        : mounted ? Math.max(stop.entry, scrollY + galleryEnd - height * .42) : stop.entry
      previous = stop.exit
    })
    layoutDirty = false
  }

  function stageAtScroll(scroll: number) {
    const next = stops.findIndex((stop) => stop.entry > scroll)
    const from = next === -1 ? stops[stops.length - 1] : stops[Math.max(0, next - 1)]
    const to = next === -1 ? from : stops[next]
    const fraction = from === to ? 0 : THREE.MathUtils.clamp((scroll - from.exit) / Math.max(1, to.entry - from.exit), 0, 1)
    return { from, to, fraction }
  }

  function goToCard(stop: Stop, index: number) {
    if (!decks || !stop.cards.length || !Number.isFinite(index)) return
    const card = THREE.MathUtils.clamp(index, 0, stop.cards.length - 1)
    const target = stop.entry + (card + .5) / stop.cards.length * (stop.exit - stop.entry)
    window.scrollTo({ top: target, behavior: 'smooth' })
    schedule()
  }

  function readPointer(event: PointerEvent | MouseEvent) {
    if (width && height) pointerTarget.set(2 * event.clientX / width - 1, 1 - 2 * event.clientY / height)
  }

  function pointerMove(event: PointerEvent) {
    hasPointer = event.pointerType !== 'touch'
    if (!hasPointer) return
    readPointer(event)
    renderUntil = performance.now() + 180
    pickingAllowed = event.target instanceof Element && !event.target.closest('button, a, input, [role="tabpanel"], header, footer')
    schedule()
  }

  function pointerLeave() {
    hasPointer = pickingAllowed = false
    pointerTarget.set(0, 0)
    animate()
  }

  function click(event: MouseEvent) {
    if (!(event.target instanceof Element)) return
    const control = event.target.closest<HTMLElement>('[data-zn-jump]')
    if (control && decks) {
      const stop = stops.find(({ section }) => section.contains(control))
      if (!stop) return
      const { active } = sampleJourney(window.scrollY, stop.entry, stop.exit, stop.cards.length)
      const value = control.dataset.znJump
      goToCard(stop, value === 'previous' ? active - 1 : value === 'next' ? active + 1 : Number(value))
      return
    }
    if (!current || event.target.closest('button, a, input, [role="tabpanel"], header, footer')) return
    if (event.target.closest('section') !== current.section) return
    readPointer(event)
    if (decks && current.cards.length) {
      const hit = panels.pick(pointerTarget, camera)
      if (hit >= 0) goToCard(current, hit)
    }
    schedule()
  }

  function clearHover(stop: Stop) {
    stop.section.removeAttribute('data-zn-picking')
  }

  function renderFrame(now: number) {
    try {
      draw(now)
    } catch (error) {
      frame = 0
      lost = true
      root.removeAttribute('data-zn-webgl')
      root.removeAttribute('data-zn-direct-mount')
      root.removeAttribute('data-zn-decks')
      panels.reset()
      console.warn('The interactive homepage scene could not render.', error)
    }
  }

  function draw(now: number) {
    frame = 0
    if (lost || !width || !height || !visible || document.hidden) return
    const scroll = Math.max(0, window.scrollY)
    if (layoutDirty) measure(scroll)

    const delta = last ? Math.min((now - last) / 1000, 0.07) : 1 / 60
    last = now
    if (!reduced.matches) time += delta
    const easing = reduced.matches ? 1 : 1 - Math.exp(-delta * 7.0)
    const { from, to, fraction } = stageAtScroll(scroll)
    const blend = THREE.MathUtils.smoothstep(fraction, 0.06, 0.94)
    const active = blend < 0.5 ? from : to
    root.toggleAttribute('data-zn-direct-mount', active.name === 'cockpit' || active.name === 'pricing')

    if (active !== current) {
      if (current) clearHover(current)
      current = active
      hovered = -1
    }

    architecture.ensure(active.name)
    panels.register(active.name)
    if (to !== active && fraction > .12) architecture.ensure(to.name)
    const angle = THREE.MathUtils.lerp(chapterAngles[from.name], chapterAngles[to.name], blend)
    pointer.lerp(pointerTarget, now < renderUntil ? easing : 1)
    dusk = Number(dark)

    const sectionProgress = THREE.MathUtils.clamp((height * .73 + scroll - active.top) / Math.max(active.size, 1), 0, 1)
    const journey: Journey | null = decks && active.reading && active.cards.length
      ? { section: active.section, reading: active.reading, cards: active.cards,
        ...sampleJourney(scroll, active.entry, active.exit, active.cards.length) }
      : null
    const stage = journey?.active ?? 0

    const moving = !reduced.matches
    const arrival = THREE.MathUtils.smoothstep(fraction, .20, .98)
    if (active.name === 'modules' || to.name === 'modules') {
      architecture.rotateCampus(journey?.progress ?? 0, moving && from.name !== 'modules' ? arrival : 1)
    }
    architecture.update(angle, active.name, stage, hovered, time, delta, moving, sectionProgress)

    const fromView = views[from.name]
    const toView = views[to.name]
    const mix = (property: keyof View) => THREE.MathUtils.lerp(fromView[property], toView[property], blend)
    const mobile = width <= 640
    const tablet = width > 640 && width <= 1023
    const distance = mix('distance') + (mobile ? 2.85 : tablet ? 1.25 : 0)
    const trackDepth = distance + Math.sin(blend * Math.PI) * 1.35
    const cameraOffset = mix('aim') - (mobile ? 0.1 : 0.78)
    const parallax = moving && !coarse.matches ? 1 : 0
    const residence = journey ? THREE.MathUtils.clamp((scroll - active.entry) / Math.max(1, active.exit - active.entry), 0, 1) : 0
    const arenaArc = journey && active.name === 'loop' ? Math.sin(residence * Math.PI) * (journey.progress / Math.max(1, active.cards.length - 1) - .38) * .115 : 0
    localPosition(angle + arenaArc, cameraOffset + pointer.x * 0.42 * parallax, mix('height') + pointer.y * 0.26 * parallax, trackDepth, destination)
    localPosition(angle, mix('aim') + (mobile ? 3.10 : tablet ? 0.90 : 0.25) + pointer.x * 0.26 * parallax,
      mix('eye') + (mobile ? 0.28 : 0), -1.65, gaze)

    camera.position.copy(destination)
    camera.lookAt(gaze)
    scene.updateMatrixWorld(true)
    const framesJourney = journey && scroll >= active.entry && scroll <= active.exit
    const frameWeight = framesJourney ? 1 : active === from ? 1 - THREE.MathUtils.smoothstep(fraction, .08, .42)
      : THREE.MathUtils.smoothstep(fraction, .60, .98)
    if (journey) panels.frame(camera, width, height, active.name, journey, frameWeight)
    const mountWeight = from === to ? 1 : active === from ? 1 - THREE.MathUtils.smoothstep(fraction, .22, .5)
      : THREE.MathUtils.smoothstep(fraction, .5, .78)
    panels.frameMounted(camera, width, height, active.name, mountWeight, sectionProgress, dark)
    camera.updateMatrixWorld()
    panels.draw(camera, width, height, active.name, journey)
    panels.drawMounted(camera, width, height)
    if (hasPointer && pickingAllowed && journey) {
      const found = panels.pick(pointerTarget, camera)
      if (found !== hovered) {
        hovered = found
        active.section.toggleAttribute('data-zn-picking', found >= 0)
      }
    } else if (hovered >= 0) {
      clearHover(active)
      hovered = -1
    }

    landscape.update(camera, time, dusk)
    renderer.render(scene, camera)
    if (!initialized) {
      initialized = true
      root.setAttribute('data-zn-webgl', '')
      root.toggleAttribute('data-zn-decks', decks)
      panels.setMountMode(!reduced.matches && width >= 320 && height >= 540,
        !reduced.matches && width >= 600 && height >= 620)
      layoutDirty = true
      schedule()
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(warmNextChapter, { timeout: 1800 })
      else warmupTimer = window.setTimeout(warmNextChapter, 700)
    }
    if (moving && now < renderUntil) {
      slowFrames = delta > 0.039 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames > 22 && quality > 1) {
        quality = 1
        slowFrames = 0
        landscape.reduceReflectionResolution()
        landscape.reduceShadowResolution()
        resize()
      }
      schedule()
    }
  }

  function contextLost(event: Event) {
    event.preventDefault()
    lost = true
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    last = 0
    root.removeAttribute('data-zn-webgl')
    root.removeAttribute('data-zn-direct-mount')
    root.removeAttribute('data-zn-decks')
    panels.reset()
  }

  function contextRestored() {
    lost = false
    initialized = false
    resize()
  }

  function focusMount(event: FocusEvent) {
    if (event.target instanceof Element) {
      const mount = event.target.closest<HTMLElement>('[data-zn-mounted-content]')
      if (mount?.closest('[data-zn-mounts]') && !mount.hasAttribute('data-zn-projected')) {
        mount.closest('[data-zn-mount]')?.scrollIntoView({ block: 'center', behavior: 'instant' })
      }
    }
    schedule()
  }

  const layout = new ResizeObserver(() => { layoutDirty = true; schedule() })
  layout.observe(root)
  stops.forEach(({ section }) => layout.observe(section))
  panels.mountElements.forEach((element) => layout.observe(element))
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) last = 0
    schedule()
  })
  visibility.observe(root)
  const theme = new MutationObserver(() => {
    dark = document.documentElement.classList.contains('dark')
    animate()
  })
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  window.addEventListener('resize', resize)
  window.addEventListener('scroll', animate, { passive: true })
  document.addEventListener('visibilitychange', schedule)
  root.addEventListener('pointermove', pointerMove, { passive: true })
  root.addEventListener('pointerleave', pointerLeave)
  root.addEventListener('click', click)
  root.addEventListener('change', schedule)
  root.addEventListener('focusin', focusMount)
  reduced.addEventListener('change', resize)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', contextRestored)

  resize()

  return () => {
    if (frame) cancelAnimationFrame(frame)
    if (idle) window.cancelIdleCallback(idle)
    if (warmupTimer) clearTimeout(warmupTimer)
    layout.disconnect()
    visibility.disconnect()
    theme.disconnect()
    window.removeEventListener('resize', resize)
    window.removeEventListener('scroll', animate)
    document.removeEventListener('visibilitychange', schedule)
    root.removeEventListener('pointermove', pointerMove)
    root.removeEventListener('pointerleave', pointerLeave)
    root.removeEventListener('click', click)
    root.removeEventListener('change', schedule)
    root.removeEventListener('focusin', focusMount)
    reduced.removeEventListener('change', resize)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('webglcontextrestored', contextRestored)
    root.removeAttribute('data-zn-webgl')
    root.removeAttribute('data-zn-direct-mount')
    const geometries = new Set<THREE.BufferGeometry>()
    const sceneMaterials = new Set<THREE.Material>()
    scene.traverse((object) => {
      if (object instanceof THREE.InstancedMesh) object.dispose()
      if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
        if (object.geometry !== architecture.sharedGeometry) geometries.add(object.geometry)
        if (object === landscape.water) return
        if (Array.isArray(object.material)) object.material.forEach((material) => sceneMaterials.add(material))
        else sceneMaterials.add(object.material)
      } else if (object instanceof THREE.Sprite) {
        sceneMaterials.add(object.material)
      }
    })
    geometries.forEach((geometry) => geometry.dispose())
    sceneMaterials.forEach((material) => material.dispose())
    root.removeAttribute('data-zn-decks')
    panels.reset()
    landscape.dispose()
    renderer.dispose()
  }
}
