import * as THREE from 'three'
import { type Chapter, type Portal, type createArchitecture } from './scene-structures'

type Quad = [THREE.Vector2, THREE.Vector2, THREE.Vector2, THREE.Vector2]
type Architecture = ReturnType<typeof createArchitecture>
type MountChapter = 'cockpit' | 'pricing'
type MountedSurface = { element: HTMLElement; slot: HTMLElement; pane: Portal; bounds: DOMRect; width: number; height: number }
export type Journey = { section: HTMLElement; reading: HTMLElement; cards: HTMLElement[]; progress: number; active: number }

export function sampleJourney(scroll: number, start: number, end: number, count: number) {
  const unit = THREE.MathUtils.clamp((scroll - start) / Math.max(1, end - start), 0, 1) * count
  const progress = THREE.MathUtils.clamp(unit - .5, 0, count - 1)
  return { progress, active: Math.round(progress) }
}

function faceBounds(pane: Portal, reading = false) {
  const width = pane.width * .90
  const lower = pane.height * .055
  const upper = pane.height - pane.inset * .40
  const height = reading ? Math.min(upper - lower, width * 1.16) : upper - lower
  const halfWidth = (reading ? Math.min(width, height * 1.20) : width) / 2
  return { left: -halfWidth, right: halfWidth, bottom: (upper + lower - height) / 2, top: (upper + lower + height) / 2 }
}

const faceZ = .113

function cssProjection(quad: Quad, origin: DOMRect, width: number, height: number) {
  const [a, b, c, d] = quad.map((point) => ({ x: point.x - origin.left, y: point.y - origin.top }))
  const dx1 = b.x - c.x, dx2 = d.x - c.x, dx3 = a.x - b.x + c.x - d.x
  const dy1 = b.y - c.y, dy2 = d.y - c.y, dy3 = a.y - b.y + c.y - d.y
  const determinant = dx1 * dy2 - dx2 * dy1
  if (!Number.isFinite(determinant) || Math.abs(determinant) < 1) return null
  const g = (dx3 * dy2 - dx2 * dy3) / determinant
  const h = (dx1 * dy3 - dx3 * dy1) / determinant
  return `matrix3d(${[
    (b.x - a.x + g * b.x) / width, (b.y - a.y + g * b.y) / width, 0, g / width,
    (d.x - a.x + h * d.x) / height, (d.y - a.y + h * d.y) / height, 0, h / height,
    0, 0, 1, 0, a.x, a.y, 0, 1,
  ].join(',')})`
}

function project(pane: Portal, camera: THREE.PerspectiveCamera, width: number, height: number, reading = false): Quad | null {
  const { left, right, top, bottom } = faceBounds(pane, reading)
  const modelView = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, pane.group.matrixWorld)
  const points = [[left, top], [right, top], [right, bottom], [left, bottom]].map(([x, y]) =>
    new THREE.Vector3(x, y, faceZ).applyMatrix4(modelView))
  if (points.some((point) => point.z >= -camera.near)) return null

  const quad = points.map((point) => {
    point.applyMatrix4(camera.projectionMatrix)
    return new THREE.Vector2((point.x + 1) * width / 2, (1 - point.y) * height / 2)
  }) as Quad
  const upper = quad[1].clone().sub(quad[0])
  const diagonal = quad[2].clone().sub(quad[0])
  if (upper.cross(diagonal) < 60 || upper.lengthSq() < 160) return null
  return quad
}

function restoreCard(card: HTMLElement) {
  card.removeAttribute('data-zn-active')
  card.removeAttribute('data-zn-rendered')
  card.removeAttribute('aria-hidden')
  card.style.removeProperty('transform')
  card.style.removeProperty('z-index')
  card.inert = false
}

function updateControls({ section, cards, active }: Journey) {
  const counter = section.querySelector<HTMLElement>('[data-zn-count]')
  if (counter) counter.textContent = String(active + 1).padStart(2, '0')
  section.querySelectorAll<HTMLButtonElement>('[data-zn-jump]').forEach((button) => {
    const jump = button.dataset.znJump
    if (jump === 'previous' || jump === 'next') {
      button.disabled = jump === 'previous' ? active === 0 : active === cards.length - 1
    } else {
      const index = Number(jump)
      if (index === active) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
      button.toggleAttribute('data-zn-passed', index < active)
    }
  })
  const announcement = section.querySelector<HTMLElement>('[data-zn-announcement]')
  if (announcement) announcement.textContent = cards[active]?.querySelector('h3')?.textContent || ''
}

export function createSpatialPanels(root: HTMLElement, architecture: Architecture) {
  const candidates = Array.from(root.querySelectorAll<HTMLElement>('[data-zn-surface]'))
  const boards: { element: HTMLElement; chapter: Chapter; pane: Portal; mount: THREE.Vector3; rotation: THREE.Quaternion }[] = []
  const registered = new Set<Chapter>()
  const mountSections = Array.from(root.querySelectorAll<HTMLElement>('.zn-preview, .zn-pricing'))
  const mountElements = Array.from(root.querySelectorAll<HTMLElement>('[data-zn-mounted-content]'))
  const mounts: Record<MountChapter, MountedSurface[]> = { cockpit: [], pricing: [] }
  let mountedChapter: MountChapter | undefined
  let mountsEnabled = false
  let cockpitEnabled = false
  let mountsShown = false

  function clearMount(mount: MountedSurface) {
    if (!mount.element.hasAttribute('data-zn-projected')) return
    mount.element.removeAttribute('data-zn-projected')
    mount.element.style.removeProperty('transform')
    mount.element.style.removeProperty('z-index')
  }

  function setMountMode(enabled: boolean, cockpit = enabled, ready = true) {
    if (mountsEnabled === enabled && cockpitEnabled === cockpit && mountsShown === ready) return
    mountsEnabled = enabled
    cockpitEnabled = cockpit
    mountsShown = ready
    mountSections.forEach((section) => section.toggleAttribute('data-zn-mounts', ready && (section.id === 'preview' ? cockpit : enabled)))
    if (!cockpit) mounts.cockpit.forEach(clearMount)
    if (!enabled) {
      mounts.cockpit.forEach(clearMount)
      mounts.pricing.forEach(clearMount)
    }
  }

  function register(chapter: Chapter) {
    if (registered.has(chapter)) return
    const region = architecture.regions.get(chapter)
    if (!region) return
    registered.add(chapter)
    if (chapter === 'cockpit' || chapter === 'pricing') {
      for (const element of mountElements) {
        if (element.dataset.znMountedContent !== chapter) continue
        const slot = element.closest<HTMLElement>('[data-zn-mount]')
        const pane = chapter === 'cockpit' ? region.mainPanel : region.portals[Number(element.dataset.znBay)]
        if (!slot || !pane) continue
        pane.glass.material.side = THREE.FrontSide
        mounts[chapter].push({ element, slot, pane, bounds: new DOMRect(), width: 0, height: 0 })
      }
    }
    const element = candidates.find((candidate) => candidate.dataset.znSurface === chapter)
    const pane = region.mainPanel
    if (element && pane) {
      pane.glass.material.color.set('#28394f')
      pane.glass.material.opacity = .96
      pane.glass.material.side = THREE.FrontSide
      pane.glass.material.emissive.set('#101c32')
      pane.glass.material.emissiveIntensity = .43
      pane.edge.material.emissiveIntensity = .61
      boards.push({ element, chapter, pane, mount: pane.group.position.clone(), rotation: pane.group.quaternion.clone() })
    }
    architecture.regions.get(chapter)?.portals.forEach((pane) => {
      pane.glass.material.color.set('#2a3952')
      pane.glass.material.emissive.set('#141f36')
      pane.glass.material.emissiveIntensity = .64
      pane.glass.material.side = THREE.FrontSide
    })
  }

  const raycaster = new THREE.Raycaster()
  const cameraPosition = new THREE.Vector3()
  const center = new THREE.Vector3()
  const side = new THREE.Vector3()
  const up = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const parentRotation = new THREE.Quaternion()
  const framed = new THREE.PerspectiveCamera()
  const nextView = new THREE.PerspectiveCamera()
  const aim = new THREE.Vector3()
  let previouslyActive: Journey | null = null
  let selectedIndex = -1
  let hitCards: { pane: Portal; index: number }[] = []

  function viewOf(pane: Portal, viewport: DOMRect, camera: THREE.PerspectiveCamera,
    width: number, height: number, target: THREE.PerspectiveCamera, reading = false, tilt = 0) {
    const face = faceBounds(pane, reading)
    pane.group.getWorldQuaternion(parentRotation)
    center.set(0, (face.top + face.bottom) / 2, faceZ).applyMatrix4(pane.group.matrixWorld)
    normal.set(tilt, .10, 1).applyQuaternion(parentRotation).normalize()
    target.position.copy(center).add(normal)
    target.lookAt(center)
    side.set(1, 0, 0).applyQuaternion(target.quaternion)
    up.set(0, 1, 0).applyQuaternion(target.quaternion)

    const projectionScale = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    const depth = projectionScale * Math.min((face.right - face.left) * pane.group.scale.x / viewport.width,
      (face.top - face.bottom) * pane.group.scale.y / viewport.height)
    const x = viewport.left + viewport.width / 2 - width / 2
    const centerY = viewport.top + viewport.height / 2
    const y = centerY - height / 2
    target.position.copy(center).addScaledVector(normal, depth)
      .addScaledVector(side, -x * depth / projectionScale).addScaledVector(up, y * depth / projectionScale)
  }

  function frame(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter,
    journey: Journey | null, weight: number) {
    if (!weight) return
    if (journey) {
      const panes = architecture.regions.get(chapter)?.portals
      const index = Math.floor(journey.progress)
      const pane = panes?.[index]
      const viewport = journey.reading.getBoundingClientRect()
      if (!pane || viewport.width < 40 || viewport.height < 40) return
      viewOf(pane, viewport, camera, width, height, framed, true)
      const next = panes[index + 1]
      const phase = journey.progress - index
      if (next && phase > 0) {
        viewOf(next, viewport, camera, width, height, nextView, true)
        framed.position.lerp(nextView.position, phase)
        framed.quaternion.slerp(nextView.quaternion, phase)
        if (chapter === 'loop') framed.position.y += Math.sin(phase * Math.PI) * .66
      }
    } else {
      return
    }
    camera.position.lerp(framed.position, weight)
    camera.quaternion.slerp(framed.quaternion, weight)
  }


  function frameMounted(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter,
    weight: number, sectionProgress: number, dark: boolean) {
    const next = weight && ((chapter === 'cockpit' && cockpitEnabled) || (chapter === 'pricing' && mountsEnabled)) ? chapter : undefined
    if (mountedChapter && next !== mountedChapter) mounts[mountedChapter].forEach(clearMount)
    mountedChapter = next
    if (!next || !weight) return

    const list = mounts[next]
    for (const mount of list) {
      mount.bounds = mount.slot.getBoundingClientRect()
      mount.width = mount.element.offsetWidth
      mount.height = mount.element.offsetHeight
    }
    const readable = list.filter((mount) => mount.width > 0 && mount.height > 0)
    for (const mount of readable) {
      const face = faceBounds(mount.pane)
      mount.pane.group.scale.y = mount.height / mount.width * (face.right - face.left) / (face.top - face.bottom)
      mount.pane.group.updateWorldMatrix(true, false)
      const featured = mount.element.dataset.featured === 'true'
      mount.pane.glass.material.color.set(dark ? '#263751' : '#e2e9f2')
      mount.pane.glass.material.emissive.set(dark ? '#17253e' : '#8493b2')
      mount.pane.glass.material.emissiveIntensity = dark ? .68 : .43
      mount.pane.glass.material.opacity = .98
      mount.pane.edge.material.emissiveIntensity = featured ? 1.45 : dark ? .82 : .58
    }
    if (!readable.length) return

    const centerY = height * .51
    const centers = readable.map(({ bounds }) => bounds.top + bounds.height / 2)
    const nextIndex = centers.findIndex((center) => center > centerY)
    const leading = nextIndex < 0 ? readable.length - 1 : Math.max(0, nextIndex - 1)
    const trailing = nextIndex < 0 ? leading : nextIndex
    const blend = leading === trailing ? 0 : THREE.MathUtils.smoothstep(centerY, centers[leading], centers[trailing])

    function target(mount: MountedSurface, output: THREE.PerspectiveCamera) {
      const scale = Math.min(1, width * .90 / mount.width, height * .77 / mount.height)
      const w = mount.width * scale
      const h = mount.height * scale
      const y = mount.bounds.top + mount.bounds.height / 2
      const viewport = new DOMRect(mount.bounds.left + (mount.bounds.width - w) / 2, y - h / 2, w, h)
      viewOf(mount.pane, viewport, camera, width, height, output, false, (sectionProgress - .5) * .28)
    }
    target(readable[leading], framed)
    if (trailing !== leading) {
      target(readable[trailing], nextView)
      framed.position.lerp(nextView.position, blend)
      framed.quaternion.slerp(nextView.quaternion, blend)
    }
    camera.position.lerp(framed.position, weight)
    camera.quaternion.slerp(framed.quaternion, weight)
  }

  function drawMounted(camera: THREE.PerspectiveCamera, width: number, height: number) {
    if (!mountedChapter) return
    for (const mount of mounts[mountedChapter]) {
      if (!mount.width || !mount.height || mount.bounds.bottom < -120 || mount.bounds.top > height + 120) {
        clearMount(mount)
        continue
      }
      const quad = project(mount.pane, camera, width, height)
      const inside = quad && quad.some(({ x }) => x > 0) && quad.some(({ x }) => x < width)
        && quad.some(({ y }) => y > 0) && quad.some(({ y }) => y < height)
      const transform = inside && cssProjection(quad, mount.bounds, mount.width, mount.height)
      if (!transform) {
        clearMount(mount)
        continue
      }
      mount.element.style.transform = transform
      const depth = aim.setFromMatrixPosition(mount.pane.group.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
      mount.element.style.zIndex = String(Math.max(1, Math.round(100 + depth * 4)))
      mount.element.setAttribute('data-zn-projected', '')
    }
  }

  function drawJourney(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter, journey: Journey) {
    const reading = journey.reading.getBoundingClientRect()
    const panes = architecture.regions.get(chapter)?.portals ?? []
    if (selectedIndex !== journey.active) {
      selectedIndex = journey.active
      updateControls(journey)
    }
    journey.cards.forEach((card, index) => {
      const pane = panes[index]
      const current = index === journey.active
      const quad = pane && project(pane, camera, width, height, true)
      const transform = quad && reading.width && reading.height ? cssProjection(quad, reading, reading.width, reading.height) : null
      const visible = Boolean(transform)
      card.toggleAttribute('data-zn-active', current)
      card.toggleAttribute('data-zn-rendered', visible)
      card.setAttribute('aria-hidden', String(!current))
      card.inert = !current
      if (transform) {
        card.style.transform = transform
        const depth = aim.setFromMatrixPosition(pane.group.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
        card.style.zIndex = current ? '100' : String(Math.max(0, Math.floor(80 + depth * 2)))
        hitCards.push({ pane, index })
      } else {
        card.style.removeProperty('transform')
        card.style.removeProperty('z-index')
      }
    })
  }

  function fitDisplay(pane: Portal, mount: THREE.Vector3, camera: THREE.PerspectiveCamera,
    bounds: DOMRect, width: number, height: number) {
    const parent = pane.group.parent!
    const depth = THREE.MathUtils.clamp(-aim.copy(mount).applyMatrix4(parent.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z, 3.2, 9)
    const units = 2 * depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height
    const face = faceBounds(pane)
    side.set(1, 0, 0).applyQuaternion(camera.quaternion)
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    camera.getWorldDirection(normal)
    pane.group.scale.set(bounds.width * units / (face.right - face.left), bounds.height * units / (face.top - face.bottom), .62)
    cameraPosition.copy(camera.position).addScaledVector(normal, depth + faceZ * pane.group.scale.z)
      .addScaledVector(side, (bounds.left + bounds.width / 2 - width / 2) * units)
      .addScaledVector(up, (height / 2 - bounds.top - bounds.height / 2) * units - (face.top + face.bottom) / 2 * pane.group.scale.y)
    pane.group.position.copy(parent.worldToLocal(cameraPosition))
    pane.group.quaternion.copy(parent.getWorldQuaternion(parentRotation).invert()).multiply(camera.quaternion)
    pane.group.updateWorldMatrix(false, true)
  }

  function clearBoard(board: typeof boards[number]) {
    board.element.removeAttribute('data-zn-glass')
    board.element.style.removeProperty('transform')
    board.pane.group.position.copy(board.mount)
    board.pane.group.quaternion.copy(board.rotation)
    board.pane.group.scale.setScalar(1)
    board.pane.group.visible = false
  }

  function drawBoards(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter) {
    boards.forEach((board) => {
      const { element, pane, mount } = board
      if (board.chapter !== chapter) {
        if (pane.group.visible) clearBoard(board)
        return
      }
      const bounds = element.getBoundingClientRect()
      if (!bounds.width || !bounds.height || bounds.bottom < 0 || bounds.top > height) {
        clearBoard(board)
        return
      }
      fitDisplay(pane, mount, camera, bounds, width, height)
      const quad = project(pane, camera, width, height)
      pane.group.visible = Boolean(quad)
      element.toggleAttribute('data-zn-glass', Boolean(quad) && chapter !== 'cockpit')
    })
  }

  return {
    register,
    frame,
    frameMounted,
    drawMounted,
    setMountMode,
    mountElements,
    draw(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter, journey: Journey | null) {
      hitCards = []
      if (previouslyActive?.section !== journey?.section) {
        previouslyActive?.section.removeAttribute('data-zn-framed')
        previouslyActive?.cards.forEach(restoreCard)
        journey?.section.setAttribute('data-zn-framed', '')
        selectedIndex = -1
      }
      previouslyActive = journey
      if (journey) drawJourney(camera, width, height, chapter, journey)
      drawBoards(camera, width, height, chapter)
    },
    pick(pointer: THREE.Vector2, camera: THREE.PerspectiveCamera) {
      if (!hitCards.length) return -1
      raycaster.setFromCamera(pointer, camera)
      const match = raycaster.intersectObjects(hitCards.map(({ pane }) => pane.glass), false)[0]
      return match ? hitCards.find(({ pane }) => pane.glass === match.object)?.index ?? -1 : -1
    },
    reset() {
      setMountMode(false)
      mountedChapter = undefined
      previouslyActive?.section.removeAttribute('data-zn-framed')
      previouslyActive?.cards.forEach(restoreCard)
      previouslyActive = null
      selectedIndex = -1
      boards.forEach(clearBoard)
      hitCards = []
    },
  }
}
