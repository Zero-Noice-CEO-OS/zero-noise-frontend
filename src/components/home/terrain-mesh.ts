import * as THREE from 'three'

export function terrainNoise(x: number, y: number, seed: number) {
  const hash = (a: number, b: number) => {
    let value = Math.imul(a + seed * 17, 374761393) + Math.imul(b - seed * 11, 668265263)
    value = Math.imul(value ^ value >>> 13, 1274126177)
    return ((value ^ value >>> 16) >>> 0) / 4294967295
  }
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const sx = THREE.MathUtils.smoothstep(x - ix, 0, 1)
  const sy = THREE.MathUtils.smoothstep(y - iy, 0, 1)
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(hash(ix, iy), hash(ix + 1, iy), sx),
    THREE.MathUtils.lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), sx), sy,
  )
}

function geography(x: number, z: number, seed: number) {
  const shear = terrainNoise(x * 0.048, z * 0.049, seed + 9) - 0.5
  const spine = 1 - Math.abs(terrainNoise(x * 0.091 + shear * 2.4, z * 0.11, seed + 12) * 2 - 1)
  const escarpment = terrainNoise(x * 0.19, z * 0.136 + shear * 3.4, seed + 3)
  const grikes = 1 - Math.abs(terrainNoise(x * .64 + z * .26 + shear * 3.0, z * .32 - x * .17, seed + 2) * 2 - 1)
  const brokenGround = terrainNoise(x * 1.52, z * 1.07, seed + 7)
  return { shear, spine, escarpment, grikes, brokenGround }
}

export function mountainRange(radius: number, span: number, seed: number, height: number, compact: boolean, material: THREE.Material) {
  const length = compact ? 240 : radius > 90 ? 368 : 512
  const depth = compact ? 24 : radius > 90 ? 30 : 48
  const columns = length + 1
  const positions = new Float32Array(columns * (depth + 1) * 3)
  const colors = new Float32Array(positions.length)
  const uv = new Float32Array(columns * (depth + 1) * 2)
  const indices: number[] = []
  const limestone = new THREE.Color(radius > 75 ? '#a3aab6' : '#9a9c97')
  const lowerRock = new THREE.Color(radius > 75 ? '#637484' : '#536058')
  const paleStone = new THREE.Color('#bbc0ba')
  const moss = new THREE.Color('#747d59')
  const color = new THREE.Color()

  for (let col = 0; col <= length; col++) {
    const angle = col / length * Math.PI * 2
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    const base = geography(radius * sin, radius * cos, seed)
    for (let row = 0; row <= depth; row++) {
      const t = row / depth
      const shore = (base.shear * 0.8 + (base.escarpment - 0.5) * 0.18) * span
      const distance = radius + (t - 0.52) * span + shore * Math.sin(t * Math.PI)
      const x = distance * sin
      const z = distance * cos
      const detail = geography(x, z, seed)
      const crest = .43 + .16 * base.shear + .14 * base.escarpment
      const slope = t < crest ? t / crest : (1 - t) / (1 - crest)
      const profile = Math.pow(slope, t < crest ? .79 + base.shear * .22 : 1.38)
      const summit = .22 + Math.pow(base.spine, 3.6) * .57 + base.escarpment * .40
      const gullies = THREE.MathUtils.smoothstep(detail.grikes, .60, .96)
      const erosion = (detail.brokenGround - .5) * .047 - gullies * .21 * (1 - Math.pow(slope, 7))
      const bench = Math.sin((profile * 13 + base.shear * 4) * Math.PI) * .014 * slope
      const y = -1.05 + Math.max(0, summit + erosion + bench + (detail.escarpment - .5) * .31) * height * profile
      const vertex = row * columns + col
      positions.set([x, y, z], vertex * 3)
      uv.set([col / length * 28, t * 4], vertex * 2)
      const rock = THREE.MathUtils.smoothstep(y / height + detail.grikes * 0.16, 0.16, 0.65)
      color.copy(lowerRock).lerp(limestone, rock)
      color.lerp(moss, (1 - rock) * (detail.brokenGround * .28 + gullies * .37))
      color.lerp(paleStone, THREE.MathUtils.smoothstep(y / height, 0.58, 0.94) * detail.escarpment * 0.38)
      color.multiplyScalar(0.76 + detail.grikes * 0.25 + detail.brokenGround * 0.19)
      colors.set([color.r, color.g, color.b], vertex * 3)
      if (row < depth && col < length) {
        const a = vertex
        const b = a + 1
        const c = a + columns
        const d = c + 1
        if ((row + col) % 2) indices.push(a, c, b, b, c, d)
        else indices.push(a, c, d, a, d, b)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const normals = geometry.getAttribute('normal')
  for (let row = 0; row <= depth; row++) {
    const left = row * columns
    const right = left + length
    const seam = new THREE.Vector3(normals.getX(left) + normals.getX(right), normals.getY(left) + normals.getY(right), normals.getZ(left) + normals.getZ(right)).normalize()
    normals.setXYZ(left, seam.x, seam.y, seam.z)
    normals.setXYZ(right, seam.x, seam.y, seam.z)
  }
  const mesh = new THREE.Mesh(geometry, material)
  mesh.receiveShadow = true
  return mesh
}
