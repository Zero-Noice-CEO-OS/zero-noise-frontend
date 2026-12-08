import * as THREE from 'three'
import { type Chapter, type Portal, type createArchitecture } from './scene-structures'

type Quad = [THREE.Vector2, THREE.Vector2, THREE.Vector2, THREE.Vector2]
type Architecture = ReturnType<typeof createArchitecture>
export type Journey = { section: HTMLElement; reading: HTMLElement; cards: HTMLElement[]; progress: number; active: number }

export function sampleJourney(scroll: number, start: number, end: number, count: number) {
  const unit = THREE.MathUtils.clamp((scroll - start) / Math.max(1, end - start), 0, 1) * count
  const index = Math.min(count - 1, Math.floor(unit))
  const progress = Math.min(count - 1, index + THREE.MathUtils.smoothstep(unit - index, .57, 1))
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
  const boardCounts = new Map<Chapter, number>()
  const boards = Array.from(root.querySelectorAll<HTMLElement>('[data-zn-surface]')).flatMap((element) => {
    const chapter = element.dataset.znSurface as Chapter
    const region = architecture.regions.get(chapter)
    const index = boardCounts.get(chapter) ?? 0
    boardCounts.set(chapter, index + 1)
    const pane = chapter === 'pricing' ? region?.portals[index] : region?.mainPanel
    if (!pane) return []
    pane.glass.material.color.set('#28394f')
    pane.glass.material.opacity = .96
    pane.glass.material.side = THREE.FrontSide
    pane.glass.material.emissive.set('#101c32')
    pane.glass.material.emissiveIntensity = .43
    pane.edge.material.emissiveIntensity = .61
    return [{ element, chapter, pane, mount: pane.group.position.clone(), rotation: pane.group.quaternion.clone() }]
  })
  for (const chapter of ['modules', 'loop', 'workflow', 'audience'] as const) {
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
    width: number, height: number, target: THREE.PerspectiveCamera, reading = false) {
    const face = faceBounds(pane, reading)
    pane.group.getWorldQuaternion(parentRotation)
    center.set(0, (face.top + face.bottom) / 2, faceZ).applyMatrix4(pane.group.matrixWorld)
    normal.set(0, .10, 1).applyQuaternion(parentRotation).normalize()
    target.position.copy(center).add(normal)
    target.lookAt(center)
    side.set(1, 0, 0).applyQuaternion(target.quaternion)
    up.set(0, 1, 0).applyQuaternion(target.quaternion)

    const projectionScale = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))
    const depth = projectionScale * Math.min((face.right - face.left) * pane.group.scale.x / viewport.width,
      (face.top - face.bottom) * pane.group.scale.y / viewport.height)
    const x = viewport.left + viewport.width / 2 - width / 2
    const centerY = viewport.top + viewport.height / 2
    const y = (reading ? THREE.MathUtils.clamp(centerY, height * .24, height * .79) : centerY) - height / 2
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
      const board = boards.find(({ chapter }) => chapter === 'cockpit')
      if (chapter !== 'cockpit' || !board) return
      if (board.element.style.transform) board.element.style.removeProperty('transform')
      const bounds = board.element.getBoundingClientRect()
      if (bounds.width < 40 || bounds.height < 40) return
      const face = faceBounds(board.pane)
      board.pane.group.position.copy(board.mount)
      board.pane.group.quaternion.copy(board.rotation)
      board.pane.group.scale.setScalar(1)
      // The same console opens vertically for the stacked dashboard on narrow screens.
      board.pane.group.scale.y = THREE.MathUtils.clamp(bounds.height / bounds.width *
        (face.right - face.left) / (face.top - face.bottom), .8, 2.4)
      board.pane.group.updateWorldMatrix(true, false)
      viewOf(board.pane, bounds, camera, width, height, framed)
    }
    camera.position.lerp(framed.position, weight)
    camera.quaternion.slerp(framed.quaternion, weight)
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
      const visible = Boolean(quad && reading.width && reading.height)
      card.toggleAttribute('data-zn-active', current)
      card.toggleAttribute('data-zn-rendered', visible)
      card.setAttribute('aria-hidden', String(!current || !visible))
      card.inert = !current || !visible
      if (quad && visible) {
        card.style.transform = cssProjection(quad, reading, reading.width, reading.height)
        const depth = aim.setFromMatrixPosition(pane.group.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z
        card.style.zIndex = current ? '100' : String(Math.max(0, Math.floor(80 + depth * 2)))
        hitCards.push({ pane, index })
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

  function drawBoards(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter, moving: boolean) {
    boards.forEach((board) => {
      const { element, pane, mount } = board
      if (board.chapter !== chapter) {
        if (pane.group.visible) clearBoard(board)
        return
      }
      if (element.style.transform) element.style.removeProperty('transform')
      const bounds = element.getBoundingClientRect()
      if (!bounds.width || !bounds.height || bounds.bottom < 0 || bounds.top > height) {
        clearBoard(board)
        return
      }
      const fixedConsole = chapter === 'cockpit' && moving
      if (!fixedConsole) fitDisplay(pane, mount, camera, bounds, width, height)
      const quad = project(pane, camera, width, height)
      pane.group.visible = Boolean(quad)
      element.toggleAttribute('data-zn-glass', Boolean(quad))
      if (quad && fixedConsole) element.style.transform = cssProjection(quad, bounds, bounds.width, bounds.height)
    })
  }

  return {
    frame,
    draw(camera: THREE.PerspectiveCamera, width: number, height: number, chapter: Chapter, journey: Journey | null, moving: boolean) {
      hitCards = []
      if (previouslyActive?.section !== journey?.section) {
        previouslyActive?.cards.forEach(restoreCard)
        selectedIndex = -1
      }
      previouslyActive = journey
      if (journey) drawJourney(camera, width, height, chapter, journey)
      drawBoards(camera, width, height, chapter, moving)
    },
    pick(pointer: THREE.Vector2, camera: THREE.PerspectiveCamera) {
      if (!hitCards.length) return -1
      raycaster.setFromCamera(pointer, camera)
      const match = raycaster.intersectObjects(hitCards.map(({ pane }) => pane.glass), false)[0]
      return match ? hitCards.find(({ pane }) => pane.glass === match.object)?.index ?? -1 : -1
    },
    reset() {
      previouslyActive?.cards.forEach(restoreCard)
      previouslyActive = null
      selectedIndex = -1
      boards.forEach(clearBoard)
      hitCards = []
    },
  }
}
