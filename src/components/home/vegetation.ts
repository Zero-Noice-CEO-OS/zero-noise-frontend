import * as THREE from 'three'
import { terrainNoise } from './terrain-mesh'

type Tree = [x: number, y: number, z: number, scale: number]
const yAxis = new THREE.Vector3(0, 1, 0)

function leafCluster(seed: number) {
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const leaf = new THREE.Vector3()
  const rotation = new THREE.Euler()
  const color = new THREE.Color()
  const outline = [[-.11, 0, 0], [-.04, -.067, 0], [.14, 0, .024], [-.025, .067, 0], [0, 0, .023]]

  for (let index = 0; index < 28; index++) {
    const angle = index * 2.39996
    const random = terrainNoise(index * 1.39, 9, seed)
    const spread = Math.sqrt((index + .5) / 28) * (.67 + random * .23)
    const tilt = terrainNoise(index * .83, 23, seed + 9)
    rotation.set(tilt * 2.2 - 1.1, random * 1.2 - .6, angle)
    color.setHSL(.20 + random * .062, .39 + tilt * .15, .42 + random * .20)
    const first = positions.length / 3
    for (const [x, y, z] of outline) {
      leaf.set(x, y, z).multiplyScalar(.85 + tilt * .74).applyEuler(rotation)
      positions.push(leaf.x + Math.cos(angle) * spread, leaf.y + Math.sin(angle) * spread * .65, leaf.z + (random - .5) * .44)
      colors.push(color.r, color.g, color.b)
    }
    for (let side = 0; side < 4; side++) indices.push(first + side, first + (side + 1) % 4, first + 4)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function createVegetationMaterials() {
  const wind = { value: 0 }
  const leaves = new THREE.MeshStandardMaterial({
    vertexColors: true, side: THREE.DoubleSide, roughness: .81,
    color: '#f0eddc', emissive: '#26351b', emissiveIntensity: .34,
  })
  leaves.onBeforeCompile = (shader) => {
    shader.uniforms.znWind = wind
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float znWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float phase = instanceMatrix[3].x * .36 + instanceMatrix[3].z * .21;
          float drift = sin(znWind * .91 + phase) * .041 + sin(znWind * 1.36 + phase * .7) * .028;
          transformed.x += drift * (position.y + .63);
          transformed.z += drift * .62 * (position.y + .50);
        #endif
      `)
  }
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  depth.onBeforeCompile = leaves.onBeforeCompile
  const bark = new THREE.MeshStandardMaterial({ color: '#cebc9f', roughness: .96 })
  bark.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 barkPoint;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nbarkPoint = position;')
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 barkPoint;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float grain = atan(barkPoint.z, barkPoint.x) * 23.0;
        float seam = sin(grain + sin(barkPoint.y * 6.0 + grain * .21))
          * sin(grain * .41 + barkPoint.y * 13.0);
        diffuseColor.rgb *= .77 + .22 * seam + .09 * sin(grain * 2.7 - barkPoint.y * 38.0);
      `)
  }
  return { wind, leaves, depth, bark }
}

type VegetationMaterials = ReturnType<typeof createVegetationMaterials>

export function placeVegetation(parent: THREE.Group, trees: Tree[], seed: number, materials: VegetationMaterials, rockMaterial: THREE.Material) {
  const branchGeometry = new THREE.CylinderGeometry(0.57, 1, 1, 7)
  const leafGeometry = leafCluster(seed)
  const boulderGeometry = new THREE.IcosahedronGeometry(1, 3)
  const position = boulderGeometry.getAttribute('position')
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const bedding = Math.sin((y + x * .23 + z * .39) * 17) * .058
    const erosion = .79 + terrainNoise(x * 2.3, z * 2.7 + y * 1.3, seed) * .42 + bedding
    position.setXYZ(i, x * erosion, y * erosion, z * erosion)
  }
  boulderGeometry.computeVertexNormals()

  const wood = new THREE.InstancedMesh(branchGeometry, materials.bark, trees.length * 16)
  const canopy = new THREE.InstancedMesh(leafGeometry, materials.leaves, trees.length * 40)
  const rocks = new THREE.InstancedMesh(boulderGeometry, rockMaterial, trees.length * 4)
  const object = new THREE.Object3D()
  const woodyTint = new THREE.Color()
  const leafyTint = new THREE.Color()
  const direction = new THREE.Vector3()
  let branches = 0
  let leafPatches = 0

  wood.castShadow = wood.receiveShadow = true
  canopy.castShadow = canopy.receiveShadow = true
  canopy.customDepthMaterial = materials.depth
  rocks.castShadow = rocks.receiveShadow = true
  function stem(start: THREE.Vector3, end: THREE.Vector3, radius: number, shade: number) {
    direction.subVectors(end, start)
    object.position.copy(start).lerp(end, 0.5)
    object.quaternion.setFromUnitVectors(yAxis, direction.clone().normalize())
    object.scale.set(radius, direction.length() * 1.04, radius)
    object.updateMatrix()
    wood.setMatrixAt(branches, object.matrix)
    wood.setColorAt(branches++, woodyTint.setHSL(.088, .24, shade))
  }

  trees.forEach(([x, y, z, scale], index) => {
    const rand = (layer: number) => terrainNoise(index * 1.29 + layer * 0.97, seed * .31, seed)
    const tilt = scale * (rand(1) - .5) * .52
    const joints = [
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(x + tilt * .29, y + scale * .54, z - scale * .05),
      new THREE.Vector3(x + tilt * .54, y + scale * 1.00, z + scale * .06),
      new THREE.Vector3(x + tilt, y + scale * 1.33, z + scale * .13),
    ]
    for (let segment = 0; segment < 3; segment++) {
      stem(joints[segment], joints[segment + 1], scale * (.105 - segment * .023), .27 + rand(2 + segment) * .08)
    }
    for (let branch = 0; branch < 6; branch++) {
      const angle = branch * 2.39996 + rand(branch + 8) * .74
      const reach = scale * (.38 + rand(branch + 21) * .63) * (.77 + rand(21) * .49)
      const joint = joints[branch % 3 ? 2 : 1]
      const fork = new THREE.Vector3(joint.x + Math.cos(angle) * reach * .57, joint.y + scale * (.23 + rand(branch + 32) * .18), joint.z + Math.sin(angle) * reach * .57)
      const end = new THREE.Vector3(joint.x + Math.cos(angle) * reach, fork.y + scale * (.11 + rand(branch + 45) * .22), joint.z + Math.sin(angle) * reach)
      stem(joint, fork, scale * .047, .28)
      stem(fork, end, scale * .025, .31)
      for (let cluster = 0; cluster < 6; cluster++) {
        const spin = angle + cluster * 2.39996
        const patchScale = scale * (.38 + rand(61 + branch * 7 + cluster) * .36)
        object.position.set(end.x + Math.cos(spin) * patchScale * .48, end.y + (cluster % 3) * patchScale * .24, end.z + Math.sin(spin) * patchScale * .51)
        object.rotation.set(-.24 + rand(100 + cluster + branch) * .71, spin, -.28 + rand(126 + cluster + branch) * .56)
        object.scale.set(patchScale, patchScale * (.64 + rand(151 + cluster) * .28), patchScale)
        object.updateMatrix()
        canopy.setMatrixAt(leafPatches, object.matrix)
        canopy.setColorAt(leafPatches++, leafyTint.setHSL(.15 + rand(cluster + 180 + branch) * .11, .22 + rand(211 + cluster) * .30, .53 + rand(243 + branch + cluster) * .31))
      }
    }
    for (let rock = 0; rock < 4; rock++) {
      const angle = rock * 2.398 + rand(61) * 1.3
      const spread = scale * (.60 + rand(71 + rock) * .49)
      object.position.set(x + Math.cos(angle) * spread, y - scale * .07, z + Math.sin(angle) * spread)
      object.rotation.set(rand(73 + rock) * .7, angle, rand(78 + rock) * .47)
      object.scale.set(scale * (.28 + rand(81 + rock) * .37), scale * (.17 + rand(88 + rock) * .20), scale * (.36 + rand(96 + rock) * .29))
      object.updateMatrix()
      rocks.setMatrixAt(index * 4 + rock, object.matrix)
    }
  })
  wood.count = branches
  canopy.count = leafPatches
  wood.instanceMatrix.needsUpdate = canopy.instanceMatrix.needsUpdate = rocks.instanceMatrix.needsUpdate = true
  if (wood.instanceColor) wood.instanceColor.needsUpdate = true
  if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true
  parent.add(rocks, wood, canopy)
}
