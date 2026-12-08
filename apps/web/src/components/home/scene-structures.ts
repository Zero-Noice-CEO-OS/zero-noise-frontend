import * as THREE from 'three'
import { createWaterfall, DISTRICT_RADIUS, TAU, vegetation, type WorldMaterials } from './architectural-landscape'

export type Chapter = 'hero' | 'growth' | 'modules' | 'loop' | 'workflow' | 'audience' | 'cockpit' | 'pricing' | 'faq' | 'final'

export const chapterAngles: Record<Chapter, number> = {
  hero: 0, growth: 0.40, modules: 0.96, loop: 1.73, workflow: 2.46,
  audience: 3.25, cockpit: 4.01, pricing: 4.74, faq: 5.52, final: TAU - 0.12,
}

const box = new THREE.BoxGeometry()
type Point = [number, number, number]
export type Portal = { group: THREE.Group; glass: THREE.Mesh<THREE.ExtrudeGeometry, THREE.MeshPhysicalMaterial>; edge: THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>; width: number; height: number; inset: number }

export function localPosition(angle: number, x: number, y: number, z: number, result: THREE.Vector3) {
  const radius = DISTRICT_RADIUS + z
  return result.set(Math.sin(angle) * radius + Math.cos(angle) * x, y, Math.cos(angle) * radius - Math.sin(angle) * x)
}

function block(parent: THREE.Group, material: THREE.Material, width: number, height: number, depth: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(box, material)
  mesh.scale.set(width, height, depth)
  mesh.position.set(x, y, z)
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function extruded(shape: THREE.Shape, depth: number, bevel = 0.085) {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: bevel > 0 ? 2 : 0, curveSegments: 16, steps: 1 })
}

function roundTop(width: number, height: number, radius: number) {
  const w = width / 2
  const shape = new THREE.Shape()
  shape.moveTo(-w, 0)
  shape.lineTo(-w, height - radius)
  shape.quadraticCurveTo(-w, height, -w + radius, height)
  shape.lineTo(w - radius, height)
  shape.quadraticCurveTo(w, height, w, height - radius)
  shape.lineTo(w, 0)
  shape.closePath()
  return shape
}

function curve(points: Point[], closed = false) {
  return new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), closed)
}

function lightTube(parent: THREE.Group, points: Point[], material: THREE.MeshStandardMaterial, radius = 0.032, closed = false) {
  const light = new THREE.Mesh(new THREE.TubeGeometry(curve(points, closed), Math.max(20, points.length * 4), radius, 5, closed), material)
  parent.add(light)
  return light
}

function circle(radius: number, y: number, x = 0, z = 0, segments = 48): Point[] {
  return Array.from({ length: segments }, (_, i) => {
    const a = i / segments * TAU
    return [x + radius * Math.cos(a), y, z + radius * Math.sin(a)]
  })
}

function ring(parent: THREE.Group, outer: number, inner: number, depth: number, y: number, material: THREE.Material, x = 0, z = 0) {
  const shape = new THREE.Shape().absarc(0, 0, outer, 0, TAU, false)
  shape.holes.push(new THREE.Path().absarc(0, 0, inner, 0, TAU, true))
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .028, bevelThickness: .026, bevelSegments: 2, curveSegments: 56 })
  geometry.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.receiveShadow = true
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

function plinth(parent: THREE.Group, radius: number, base: number, top: number, x: number, z: number, material: THREE.Material) {
  const height = top - base
  const bevel = Math.min(height * .22, .16)
  const profile = [[0, 0], [radius * .965, 0], [radius * .978, bevel], [radius, height - bevel],
    [radius - Math.min(.085, radius * .025), height], [0, height]]
  const geometry = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 64)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, base, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function ribbon(parent: THREE.Group, points: Point[], width: number, depth: number, materials: WorldMaterials, edge: THREE.MeshStandardMaterial) {
  const route = curve(points)
  const vertices: number[] = []
  const uv: number[] = []
  const indices: number[] = []
  const rail: [Point[], Point[]] = [[], []]
  const count = 56
  const point = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  for (let index = 0; index <= count; index++) {
    route.getPoint(index / count, point)
    route.getTangent(index / count, tangent)
    const side = new THREE.Vector2(tangent.z, -tangent.x).normalize().multiplyScalar(width / 2)
    for (const [corner, sign, low] of [[0, -1, 0], [1, 1, 0], [2, -1, depth], [3, 1, depth]]) {
      vertices.push(point.x + side.x * sign, point.y - low, point.z + side.y * sign)
      uv.push(corner % 2, index / count * 4)
    }
    if (index % 4 === 0 || index === count) {
      rail[0].push([point.x - side.x * 0.94, point.y + 0.045, point.z - side.y * 0.94])
      rail[1].push([point.x + side.x * 0.94, point.y + 0.045, point.z + side.y * 0.94])
    }
    if (index < count) {
      const v = index * 4
      indices.push(v, v + 1, v + 4, v + 1, v + 5, v + 4, v, v + 4, v + 2, v + 2, v + 4, v + 6,
        v + 1, v + 3, v + 5, v + 3, v + 7, v + 5)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const slab = new THREE.Mesh(geometry, materials.limestone)
  slab.material.side = THREE.DoubleSide
  slab.receiveShadow = true
  parent.add(slab)
  lightTube(parent, rail[0], edge, 0.027)
  lightTube(parent, rail[1], edge, 0.027)
  const seams = Math.max(0, Math.floor(route.getLength() / 1.18))
  if (seams > 1) {
    const instance = new THREE.InstancedMesh(box, materials.joint, seams - 1)
    const transform = new THREE.Object3D()
    for (let index = 1; index < seams; index++) {
      route.getPointAt(index / seams, transform.position)
      route.getTangentAt(index / seams, tangent)
      transform.position.y += .010
      transform.rotation.y = Math.atan2(tangent.x, tangent.z)
      transform.scale.set(width * .92, .007, .013)
      transform.updateMatrix()
      instance.setMatrixAt(index - 1, transform.matrix)
    }
    instance.instanceMatrix.needsUpdate = true
    parent.add(instance)
  }
  return route
}

function stoneArch(parent: THREE.Group, width: number, height: number, radius: number, wall: number, depth: number, materials: WorldMaterials) {
  const shape = roundTop(width, height, radius)
  const opening = roundTop(width - wall * 2, height - wall, Math.max(0.2, radius - wall * 0.62))
  const openingPath = new THREE.Path(opening.getPoints(24).reverse())
  // Extend the cutout below the floor so the visible silhouette reads as an open entrance.
  openingPath.curves.forEach((segment) => {
    if (segment instanceof THREE.LineCurve) {
      if (segment.v1.y === 0) segment.v1.y = 0.16
      if (segment.v2.y === 0) segment.v2.y = 0.16
    }
  })
  shape.holes.push(openingPath)
  const frame = new THREE.Group()
  const mesh = new THREE.Mesh(extruded(shape, depth, 0.065), materials.concrete)
  mesh.castShadow = mesh.receiveShadow = true
  frame.add(mesh)
  parent.add(frame)
  return frame
}

function portal(parent: THREE.Group, materials: WorldMaterials, width: number, height: number, x: number, y: number, z: number, yaw: number, tinted = false, radius?: number): Portal {
  const group = new THREE.Group()
  const topRadius = radius ?? Math.min(width * 0.44, height * 0.32)
  const silhouette = roundTop(width, height, topRadius)
  const glassMaterial = (tinted ? materials.darkGlass : materials.glass).clone()
  const glass = new THREE.Mesh(extruded(silhouette, 0.075, 0.038), glassMaterial)
  group.add(glass)
  const edge = lightTube(group, silhouette.getPoints(14).slice(0, -1).map((p): Point => [p.x, p.y, 0.11]), materials.violetLight.clone(), 0.02, true)
  group.position.set(x, y, z)
  group.rotation.y = yaw
  parent.add(group)
  return { group, glass, edge, width, height, inset: topRadius }
}

function monument(parent: THREE.Group, materials: WorldMaterials, x: number, y: number, z: number, scale: number, illuminated = false) {
  const shape = new THREE.Shape()
  const perimeter: [number, number][] = [
    [-1.56, 0], [1.68, 0], [1.44, 0.57], [-0.44, 0.57], [1.58, 2.47],
    [1.58, 3.08], [-1.67, 3.08], [-1.44, 2.47], [0.52, 2.47], [-1.56, 0.56],
  ]
  perimeter.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y))
  shape.closePath()
  const group = new THREE.Group()
  const zMesh = new THREE.Mesh(extruded(shape, 0.84, 0.105), illuminated ? materials.violetLight : materials.concrete)
  zMesh.castShadow = zMesh.receiveShadow = true
  group.add(zMesh)
  lightTube(group, [[-1.47, 0.11, 0.91], [1.54, 0.11, 0.91]], materials.warmLight, 0.028)
  lightTube(group, [[-1.43, 2.46, 0.90], [0.49, 2.46, 0.90]], materials.warmLight, 0.028)
  const diagonal = block(group, materials.warmLight, 0.043, 2.49, 0.03, 0.48, 1.46, 0.895)
  diagonal.rotation.z = -0.797
  group.scale.setScalar(scale)
  group.position.set(x, y, z)
  parent.add(group)
  return group
}

function core(parent: THREE.Group, materials: WorldMaterials, x: number, y: number, z: number) {
  plinth(parent, 1.75, y, y + 0.43, x, z, materials.concrete)
  plinth(parent, 1.3, y + 0.43, y + 0.68, x, z, materials.trim)
  lightTube(parent, circle(1.52, y + 0.44, x, z), materials.warmLight, 0.045, true)
  lightTube(parent, circle(1.67, y + 1.65, x, z), materials.violetLight, 0.022, true)
  const prism = new THREE.Mesh(new THREE.IcosahedronGeometry(1.08, 0),
    new THREE.MeshPhysicalMaterial({ color: '#b3c9ee', transparent: true, opacity: 0.35, roughness: 0.16, metalness: 0.34, clearcoat: 1, depthWrite: false }))
  prism.position.set(x, y + 1.78, z)
  parent.add(prism)
  const mark = monument(parent, materials, x, y + 1.27, z - 0.20, 0.33, true)
  return { prism, mark }
}

function pavilion(parent: THREE.Group, materials: WorldMaterials, x: number, y: number, z: number, index: number, width = 3.25, height = 3.12) {
  const group = new THREE.Group()
  group.position.set(x, y, z)
  group.rotation.y = (index - 3) * -0.10
  parent.add(group)
  plinth(group, width * 0.77, -0.52, 0.16, 0, -0.27, materials.limestone)
  const frame = stoneArch(group, width, height, height * 0.29, 0.28, 1.15, materials)
  frame.position.set(0, 0.13, -0.81)
  const finish = portal(group, materials, width * 0.82, height * 0.80, 0, 0.18, 0.26, 0, true)
  for (const offset of [-1, 1]) block(group, materials.trim, 0.035, height * 0.80, 0.05, offset * width * 0.40, height * 0.42, 0.38)
  for (const offset of [-0.55, 0.55]) {
    block(group, materials.limestone, width * 0.27, 0.12, 0.65, offset, 0.64, -0.02)
    block(group, materials.warmLight, width * 0.26, 0.029, 0.04, offset, 0.63, 0.29)
  }
  lightTube(group, [[-width * 0.52, 0.20, 0.48], [0, 0.20, 0.82], [width * 0.52, 0.20, 0.48]], materials.warmLight, 0.027)
  return finish
}

function visitor(parent: THREE.Group) {
  const figure = new THREE.Group()
  const coat = new THREE.MeshStandardMaterial({ color: '#12202c', roughness: 0.89 })
  const boots = new THREE.MeshStandardMaterial({ color: '#13171a', roughness: 0.89 })
  const skin = new THREE.MeshStandardMaterial({ color: '#73594a', roughness: 0.85 })
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.32, 4, 8), coat)
  torso.position.y = 0.95
  torso.scale.set(1, 1, 0.63)
  figure.add(torso)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), skin)
  head.position.y = 1.34
  figure.add(head)
  const arms: THREE.Group[] = []
  const legs: THREE.Group[] = []
  for (const side of [-1, 1]) {
    const arm = new THREE.Group()
    arm.position.set(side * 0.17, 1.10, 0)
    block(arm, coat, 0.074, 0.40, 0.078, side * 0.016, -0.15, 0)
    const leg = new THREE.Group()
    leg.position.set(side * 0.075, 0.73, 0)
    block(leg, boots, 0.10, 0.59, 0.10, 0, -0.28, 0)
    block(leg, boots, 0.10, 0.075, 0.175, 0, -0.59, -0.035)
    arms.push(arm)
    legs.push(leg)
    figure.add(arm, leg)
  }
  figure.scale.setScalar(0.89)
  parent.add(figure)
  return { figure, limbs: [...arms, ...legs] }
}

type Region = { group: THREE.Group; anchor: number; portals: Portal[]; mainPanel?: Portal; update: (time: number, motion: boolean, stage: number, progress: number) => void }

export type PublicLandmark = 'entrance' | 'studio' | 'lock' | 'shield' | 'library' | 'pavilion' | 'terrace' | 'gallery'

export function createPublicArchitecture(scene: THREE.Scene, materials: WorldMaterials, landmark: PublicLandmark, bearing: number) {
  const group = new THREE.Group()
  localPosition(bearing, 0, 0, 0, group.position)
  group.rotation.y = bearing
  scene.add(group)
  plinth(group, 7.1, -.65, .23, .7, -.38, materials.basalt)
  plinth(group, 6.8, .23, .40, .7, -.38, materials.limestone)
  lightTube(group, circle(6.75, .41, .7, -.38), materials.warmLight, .032, true)
  ribbon(group, [[-6, .12, 14], [-3.15, .19, 9], [3.65, .28, 6.2], [3.78, .42, 2.75], [1, .43, .64]],
    1.8, .27, materials, materials.warmLight)
  vegetation(group, [[-6.8, .05, -1.0, 2.23], [7.3, .09, -1.45, 2.1], [5.3, .38, -3, 1.85],
    [-5.55, .25, -3.5, 1.49], [7.9, -.24, 5.15, 1.33], [-6.2, -.21, 6.25, 1.67]], 41, materials)

  if (landmark === 'entrance' || landmark === 'pavilion' || landmark === 'terrace') {
    ring(group, 9.9, 7.38, .68, 5.97, materials.concrete, .48, -.75)
    lightTube(group, circle(7.6, 5.94, .48, -.75), materials.warmLight, .045, true)
    for (const x of [-7.8, 8.1]) block(group, materials.concrete, 1.12, 6.18, 2.1, x, 2.91, -1.45)
    monument(group, materials, landmark === 'entrance' ? -.2 : 1.8, .41, -2.4, landmark === 'terrace' ? 1.37 : 1.43)
  } else if (landmark === 'lock' || landmark === 'shield') {
    const x = .8
    const z = -1.55
    plinth(group, 2.46, .4, .79, x, z, materials.concrete)
    lightTube(group, circle(2.32, .8, x, z), materials.violetLight, .045, true)
    const frame = stoneArch(group, 7.3, 5.59, 1.96, .52, 1.32, materials)
    frame.position.set(x, .4, -3.9)
    if (landmark === 'lock') {
      const shackle = Array.from({ length: 21 }, (_, i): Point => {
        const angle = Math.PI * i / 20
        return [x + Math.cos(angle) * .83, 3.05 + Math.sin(angle) * 1.19, z]
      })
      lightTube(group, shackle, materials.violetLight, .105)
      const body = portal(group, materials, 2.38, 1.93, x, 1.32, z, 0, true, .18)
      lightTube(body.group, [[0, .65, .22], [0, 1.02, .22]], materials.violetLight, .087)
    } else {
      const shield = [[-1.18, 2.28], [0, 2.68], [1.18, 2.28], [1.04, 1.12], [.62, .56], [0, .12], [-.62, .56], [-1.04, 1.12]]
      const silhouette = new THREE.Shape(shield.map(([a, b]) => new THREE.Vector2(a, b)))
      silhouette.closePath()
      const face = new THREE.Mesh(extruded(silhouette, .22, .06), materials.darkGlass)
      face.position.set(x, 1.43, z)
      group.add(face)
      lightTube(group, shield.map(([a, b]): Point => [a + x, b + 1.43, z + .26]), materials.violetLight, .054, true)
      lightTube(group, [[x - .45, 2.68, z + .28], [x - .13, 2.39, z + .29], [x + .55, 3.12, z + .29]],
        materials.violetLight, .075)
    }
  } else {
    const library = landmark === 'library'
    const count = library ? 5 : 3
    for (let index = 0; index < count; index++) {
      const x = (index - (count - 1) / 2) * (library ? 2.55 : 3.26)
      const z = -1.29 - Math.abs(x) * .35
      const arch = stoneArch(group, library ? 2.12 : 2.82, 4.6 - Math.abs(x) * .08, .92, .32, 1.55, materials)
      arch.position.set(x, .42, z)
      arch.rotation.y = -x * .065
      portal(group, materials, library ? 1.42 : 1.86, 3.55, x, .5, z - .30, -x * .065, true, .32)
      lightTube(group, [[x - .87, .47, z + 1.4], [x + .87, .47, z + 1.4]], materials.violetLight, .037)
    }
  }
  return { group, sharedGeometry: box }
}

export function createArchitecture(scene: THREE.Scene, materials: WorldMaterials, compact: boolean) {
  const world = new THREE.Group()
  scene.add(world)
  const waterTimes: { value: number }[] = []
  const regions = new Map<Chapter, Region>()
  const districts: Region[] = []
  const walkway = ring(world, DISTRICT_RADIUS + 1.12, DISTRICT_RADIUS - 1.27, 0.31, -0.15, materials.limestone)
  walkway.castShadow = false
  lightTube(world, circle(DISTRICT_RADIUS + 1.03, 0.18, 0, 0, 128), materials.warmLight, 0.035, true)
  lightTube(world, circle(DISTRICT_RADIUS - 1.17, 0.18, 0, 0, 128), materials.trim, 0.024, true)

  function region(chapter: Chapter) {
    const anchor = chapterAngles[chapter]
    const group = new THREE.Group()
    localPosition(anchor, 0, 0, 0, group.position)
    group.rotation.y = anchor
    world.add(group)
    const result: Region = { group, anchor, portals: [], update: () => {} }
    regions.set(chapter, result)
    districts.push(result)
    return result
  }

  const entrance = region('hero')
  const g = entrance.group
  entrance.mainPanel = portal(g, materials, 8.4, 1.45, 0, 0.46, 6.5, 0, true, .12)
  plinth(g, 7.8, -0.55, 0.35, 2.4, -1.8, materials.basalt)
  plinth(g, 6.8, 0.35, 0.50, 2.8, -2.15, materials.limestone)
  ring(g, 11.2, 7.55, 0.87, 7.30, materials.concrete, 1.6, -2)
  ring(g, 8.11, 7.58, 0.18, 7.14, materials.trim, 1.6, -2)
  lightTube(g, circle(7.66, 7.10, 1.6, -2), materials.warmLight, 0.056, true)
  block(g, materials.basalt, 3.6, 7.45, 4.5, -7.25, 3.49, -3.9).rotation.z = -0.14
  block(g, materials.concrete, 1.4, 7.2, 3.0, 10.3, 3.55, -2.3).rotation.z = 0.18
  const mark = monument(g, materials, 3.48, 0.52, -2.06, 1.99)
  const litColumns = [-1.38, -0.62, 0.23, 1.06]
  for (const dx of litColumns) block(g, materials.warmLight, 0.038, 1.1, 0.06, 3.53 + dx, 1.01, -0.03)
  const approach = ribbon(g, [[-3.8, 0.12, 13.8], [0.15, 0.16, 10.0], [4.95, 0.24, 7.6], [5.7, 0.32, 4.9], [2.85, 0.49, 1.55]],
    2.35, 0.32, materials, materials.warmLight)
  vegetation(g, [[-7.5,0.12,3.9,1.65],[-6.3,0.04,-4.8,2.6],[9.8,0.2,1.2,2.2],[8.4,0.12,-6.1,1.95],
    [-8.2,-0.14,8.5,1.32],[10.0,-0.18,7.8,1.36],[1.2,0.4,-7.2,1.6]], 11, materials)
  const traveler = visitor(g)
  const at = new THREE.Vector3()
  const direction = new THREE.Vector3()
  entrance.update = (time, motion, _stage, progress) => {
    const position = 0.47 + progress * 0.22 + (motion ? Math.sin(time * 0.65) * 0.025 : 0)
    approach.getPoint(position, at)
    approach.getTangent(position, direction)
    traveler.figure.position.copy(at)
    traveler.figure.rotation.y = Math.atan2(-direction.x, -direction.z)
    traveler.limbs.forEach((limb, index) => { limb.rotation.x = motion ? Math.sin(time * 4.5 + index * Math.PI) * 0.23 : 0 })
    mark.visible = true
  }

  let rotateBays: ((progress: number, arrival: number) => void) | undefined
  const regionsToBuild = {
    growth() {
      const growth = region('growth')
      const promenade = growth.group
      growth.mainPanel = portal(promenade, materials, 8, 1.7, -.6, .47, 4.1, 0, true, .10)
      plinth(promenade, 5.5, -0.6, 0.18, 2.1, -0.50, materials.basalt)
      ring(promenade, 5.4, 4.7, 0.26, 0.18, materials.limestone, 2.1, -0.50)
      lightTube(promenade, circle(5.25, 0.49, 2.1, -0.50), materials.warmLight, 0.030, true)
      vegetation(promenade, [[7.0,0.3,-1.0,1.7],[-2.5,0.3,-0.55,1.35],[3.4,0.2,-4.6,1.25]], 22, materials)
      for (let index = 0; index < 5; index++) block(promenade, materials.concrete, 0.75, 0.65 + index * 0.31, 0.63, index * 0.88, (0.65 + index * 0.31) / 2 + 0.3, 0.14 - index * 0.51)
    },
    modules() {
      const campus = region('modules')
      plinth(campus.group, 3.25, -0.55, 0.30, 2.4, -1.55, materials.concrete)
      ring(campus.group, 7.82, 6.8, 0.64, 5.7, materials.concrete, 2.4, -1.55)
      lightTube(campus.group, circle(6.99, 5.67, 2.4, -1.55), materials.warmLight, 0.037, true)
      const arch = stoneArch(campus.group, 5.0, 5.45, 2.12, 0.61, 1.17, materials)
      arch.position.set(2.35, 0.32, -4.45)
      const campusCore = core(campus.group, materials, 2.24, 0.30, -1.27)
      const campusBays: Point[] = [[-5.1,0,3.6],[-3.82,0,-1.1],[1.15,0,-6.25],[5.75,0,-4.25],[8,0,0.1],[6.13,0,4.05],[-0.15,0,5.45]]
      const bays = new THREE.Group()
      bays.position.set(2.35, 0, -1.35)
      campus.group.add(bays)
      const bayAngles: number[] = []
      campusBays.forEach(([x, y, z], index) => {
        const localX = x - bays.position.x
        const localZ = z - bays.position.z
        const originalIndex = [0, 1, 6, 2, 3, 4, 5][index]
        const pane = pavilion(bays, materials, localX, y, localZ, originalIndex, originalIndex % 2 ? 3.05 : 3.44, 2.75 + (originalIndex % 3) * .36)
        const angle = Math.atan2(localX, localZ)
        bayAngles.push(index > 0 && angle > bayAngles[index - 1] ? angle - TAU : angle)
        pane.group.parent!.rotation.y = angle
        campus.portals.push(pane)
        ribbon(bays, [[Math.sin(angle) * 2.8, .13, Math.cos(angle) * 2.8],
          [localX / 2, .14, localZ / 2 + .2], [localX, .16, localZ - .18]], 1.04, .23, materials, materials.warmLight)
      })
      vegetation(campus.group, [[-5.9,0.03,-3.6,1.65],[8.2,0.1,4.4,1.53],[5.3,0.1,-7.5,1.43],[-4.2,0.1,5.7,1.2]], 21, materials)
      rotateBays = (progress, arrival) => {
        const index = Math.floor(progress)
        const yaw = THREE.MathUtils.lerp(bayAngles[index], bayAngles[index + 1] ?? bayAngles[index], progress - index)
        bays.rotation.y = (.16 - yaw) * arrival
      }
      campus.update = (time) => { campusCore.prism.rotation.y = time * 0.30; campusCore.mark.rotation.y = Math.sin(time * 0.41) * 0.23 }
    },
    loop() {
      const arena = region('loop')
      arena.mainPanel = portal(arena.group, materials, 4.3, 1.23, 2.55, 2.4, -.45, 0, true, .10)
      const centerX = 2.55
      const centerZ = -0.45
      plinth(arena.group, 3.0, -1, 0.98, centerX, centerZ, materials.concrete)
      ring(arena.group, 7.6, 4.6, 0.59, 1.48, materials.concrete, centerX, centerZ)
      ring(arena.group, 7.28, 6.91, 0.22, 2.06, materials.limestone, centerX, centerZ)
      lightTube(arena.group, circle(7.18, 2.27, centerX, centerZ), materials.warmLight, 0.045, true)
      lightTube(arena.group, circle(5.12, 2.10, centerX, centerZ), materials.violetLight, 0.048, true)
      const arenaCore = core(arena.group, materials, centerX, 0.98, centerZ)
      for (let index = 0; index < 18; index++) {
        const angle = index / 18 * TAU
        block(arena.group, materials.basalt, 0.46, 2.12, 0.58, centerX + 6.75 * Math.cos(angle), 0.53, centerZ + 6.75 * Math.sin(angle)).rotation.y = -angle
      }
      const arenaStops = [-2.52, -0.89, 0.64, 2.42]
      arenaStops.forEach((a) => arena.portals.push(portal(arena.group, materials, 2.07, 1.72,
        centerX + 6.35 * Math.cos(a), 2.16, centerZ + 6.35 * Math.sin(a), -a * 0.16, true)))
      ribbon(arena.group, [[-5.2, 0.26, 10], [-4.1, 0.62, 8.0], [-1.9, 1.4, 6.2], [1.2, 2.11, 5.25]],
        2.12, 0.48, materials, materials.warmLight)
      waterTimes.push(createWaterfall(arena.group, 1.8, 1.51, 7.01, 1.65), createWaterfall(arena.group, 5.9, 1.62, 5.95, 1.0))
      vegetation(arena.group, [[-2.65,.17,-3.2,1.55],[2,.97,-1.85,.81],[3.2,.96,.22,.7],[9.7,.18,2.1,1.1]], 38, materials)
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 8), materials.violetLight)
      arena.group.add(beacon)
      arena.update = (time, motion, stage, progress) => {
        const angle = arenaStops[Math.max(0, stage)] + (motion ? 0.42 * Math.sin(time * 1.2) + progress * TAU : 0)
        beacon.position.set(centerX + 5.12 * Math.cos(angle), 2.14, centerZ + 5.12 * Math.sin(angle))
        arenaCore.prism.rotation.y = time * 0.20
      }
    },
    workflow() {
      const journey = region('workflow')
      const terraces: Point[] = [[-5.5,0.5,6.0],[-1.5,1.1,6.0],[2.15,1.95,4.4],[5.8,2.55,2.65],
        [5.9,3.1,-1.15],[2.7,3.92,-3.65],[-0.8,4.4,-5.1],[-4.55,4.93,-6.35]]
      terraces.forEach(([x, y, z], index) => {
        const width = index % 3 === 0 ? 1.67 : 1.50
        plinth(journey.group, width, -0.7, y, x, z, materials.basalt)
        plinth(journey.group, width * 1.025, y - 0.19, y + 0.09, x, z, materials.limestone)
        lightTube(journey.group, circle(width * 0.93, y + 0.106, x, z, 24), materials.warmLight, 0.023, true)
        journey.portals.push(portal(journey.group, materials, 1.37, 1.05, x, y + 0.11, z + 0.21, 0.05, true))
        if (index < 7) {
          const [nx, ny, nz] = terraces[index + 1]
          ribbon(journey.group, [[x, y + 0.13, z], [(x + nx) / 2 + 0.14, (y + ny) / 2 + 0.12, (z + nz) / 2 + 0.41], [nx, ny + 0.13, nz]],
            1.12, 0.20, materials, materials.violetLight)
        }
        if (index === 2 || index === 5) waterTimes.push(createWaterfall(journey.group, x + 0.36, y - 0.12, z + width * 0.92, 0.78))
      })
      const destination = terraces[7]
      monument(journey.group, materials, destination[0], destination[1] + 0.08, destination[2] - 0.64, 0.40, true)
      vegetation(journey.group, [[-6.5,.50,6.1,.92],[2.7,1.95,4.0,.89],[6.5,3.1,-1.5,1.15],[-1.4,4.4,-5.1,1.08]], 73, materials)
    },
    audience() {
      const founders = region('audience')
      plinth(founders.group, 8.55, -0.73, 0.22, 2.25, -0.47, materials.basalt)
      plinth(founders.group, 5.35, 0.23, 0.60, 2.45, -0.14, materials.limestone)
      ring(founders.group, 10.0, 7.20, 0.62, 6.94, materials.concrete, 2.28, -0.35)
      lightTube(founders.group, circle(7.36, 6.87, 2.28, -0.35), materials.warmLight, 0.052, true)
      for (const side of [-1, 1]) block(founders.group, materials.concrete, 0.94, 6.95, 2.05, 2.4 + side * 7.3, 3.45, -1.17)
      lightTube(founders.group, circle(5.11, 0.615, 2.45, -0.14), materials.warmLight, 0.037, true)
      const founderStops: Point[] = [[-0.28,0.62,0.1],[2.82,0.62,-0.48],[5.91,0.62,-0.24]]
      founderStops.forEach(([x, y, z], index) => {
        const aperture = portal(founders.group, materials, 2.47 + (index === 1 ? 0.22 : 0), 4.31 + (index === 1 ? 0.24 : 0), x, y, z, (1 - index) * 0.19)
        founders.portals.push(aperture)
        // Low platforms and warm interior beams give each glass opening a readable depth.
        for (let level = 0; level < 3; level++) {
          const deck = block(founders.group, materials.limestone, 1.68 - level * 0.32, 0.11, 0.92, x - 0.07, y + 0.35 + level * 0.32, z - 0.71)
          deck.rotation.y = (index - 1) * 0.26
        }
        block(founders.group, materials.warmLight, 1.54, 0.038, 0.058, x, y + 1.45, z - 0.19)
      })
      vegetation(founders.group, [[-4.8,.12,2.7,2.03],[8.64,.12,-2.3,1.6],[-2.2,.22,-5.95,1.78],[6.3,.22,-5.8,1.4]], 67, materials)
    },
    cockpit() {
      const cockpit = region('cockpit')
      plinth(cockpit.group, 8.2, -0.43, 0.28, 2.3, -0.45, materials.basalt)
      ring(cockpit.group, 10.4, 7.63, 0.73, 7.08, materials.concrete, 2.45, -0.65)
      lightTube(cockpit.group, circle(7.70, 7.03, 2.45, -0.65), materials.warmLight, 0.046, true)
      plinth(cockpit.group, 6.5, 0.28, 0.61, 3.2, -0.95, materials.limestone)
      lightTube(cockpit.group, circle(6.24, 0.62, 3.2, -0.95), materials.violetLight, 0.055, true)
      const console = portal(cockpit.group, materials, 9.3, 5.1, 2.66, 0.91, -0.60, -0.22, true, .30)
      console.group.rotation.z = 0.045
      cockpit.mainPanel = console
      const board = block(cockpit.group, materials.trim, 9.30, 0.27, 1.01, 2.7, 0.67, -0.94)
      board.rotation.y = -0.22
      vegetation(cockpit.group, [[-6.22,.05,3.4,1.55],[9.0,.06,-3.95,2.1],[6.5,.4,-6,2.2]], 55, materials)
      cockpit.update = (time, motion) => {
        console.group.position.y = 0.91 + (motion ? Math.sin(time * 0.43) * 0.07 : 0)
      }
    },
  }
  function gallery(chapter: 'pricing' | 'faq') {
    const gallery = region(chapter)
    plinth(gallery.group, 8.4, -0.50, 0.32, 1.75, 0.12, materials.limestone)
    ring(gallery.group, 9.1, 6.72, 0.52, 5.40, materials.concrete, 2.15, -0.95)
    lightTube(gallery.group, circle(6.93, 5.35, 2.15, -0.95), materials.warmLight, 0.036, true)

    if (chapter === 'pricing') {
      const spacing = 3.05
      const center = 2.15
      const depth = (offset: number) => -2.1 + offset * offset * .037
      for (let index = 0; index <= 5; index++) {
        const offset = (index - 2.5) * spacing
        block(gallery.group, materials.concrete, .52, 5.10, .72, center + offset, 2.77, depth(offset))
      }
      for (let index = 0; index < 5; index++) {
        const offset = (index - 2) * spacing
        const x = center + offset
        const z = depth(offset) + .15
        const yaw = -offset * .034
        const seat = block(gallery.group, materials.trim, 2.5, .23, .75, x, .43, z)
        seat.rotation.y = yaw
        const rail = block(gallery.group, materials.warmLight, 2.31, .035, .06, x, .54, z + .33)
        rail.rotation.y = yaw
        const pane = portal(gallery.group, materials, 2.43, 3.37, x, .55, z, yaw, true, .13)
        pane.glass.material.roughness = .42
        pane.glass.castShadow = true
        gallery.portals.push(pane)
      }
    } else {
      for (let index = 0; index < 5; index++) {
        const angle = (index - 2) * .47
        block(gallery.group, materials.concrete, .48, 5, .67,
          2.15 + Math.sin(angle) * 7.1, 2.81, -Math.cos(angle) * 6.6)
      }
      gallery.mainPanel = portal(gallery.group, materials, 9.5, 3.2, 1.9, .38, 1.6, 0, true, .15)
    }
    vegetation(gallery.group, [[-5.2,.12,2.8,1.55],[7.7,.12,2.95,1.4],[5.88,.16,-6.3,1.7]], chapter === 'faq' ? 62 : 53, materials)
  }
  const builders = { ...regionsToBuild, pricing: () => gallery('pricing'), faq: () => gallery('faq') }
  regions.set('final', entrance)

  function ensure(chapter: Chapter) {
    if (chapter !== 'hero' && chapter !== 'final' && !regions.has(chapter)) builders[chapter]()
  }
  function update(angle: number, chapter: Chapter, selected: number, hovered: number, time: number, delta: number, motion: boolean, progress: number) {
    const focus = regions.get(chapter)
    const rate = motion ? 1 - Math.exp(-delta * 6.3) : 1
    for (const region of districts) {
      const distance = Math.abs(Math.atan2(Math.sin(region.anchor - angle), Math.cos(region.anchor - angle)))
      region.group.visible = distance < (compact ? 1.24 : 1.55)
      if (!region.group.visible) continue
      const current = focus === region
      region.portals.forEach((aperture, index) => {
        const lit = current && (index === hovered || index === selected)
        aperture.edge.material.emissiveIntensity = THREE.MathUtils.lerp(aperture.edge.material.emissiveIntensity, lit ? 1.95 : .65, rate)
        aperture.glass.material.opacity = THREE.MathUtils.lerp(aperture.glass.material.opacity, lit ? .97 : .82, rate)
      })
      region.update(time, motion, current ? selected : 0, progress)
    }
    waterTimes.forEach((uniform) => { uniform.value = time })
  }

  return { regions, ensure, update, rotateCampus: (progress: number, arrival: number) => rotateBays?.(progress, arrival), sharedGeometry: box }
}
