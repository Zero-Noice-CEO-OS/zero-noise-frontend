import * as THREE from 'three'
import wallColor from '../../../public/images/architecture/concrete_wall_005-diffuse.jpg'
import wallRoughness from '../../../public/images/architecture/concrete_wall_005-rough.jpg'
import wallHeight from '../../../public/images/architecture/concrete_wall_005-displacement.jpg'
import floorColor from '../../../public/images/architecture/concrete_floor-diffuse.jpg'
import floorRoughness from '../../../public/images/architecture/concrete_floor-rough.jpg'
import floorHeight from '../../../public/images/architecture/concrete_floor-displacement.jpg'
import rockColor from '../../../public/images/architecture/rock_01-diffuse.jpg'
import rockRoughness from '../../../public/images/architecture/rock_01-rough.jpg'
import rockHeight from '../../../public/images/architecture/rock_01-displacement.jpg'

type Maps = { color: THREE.Texture; roughness: THREE.Texture; height: THREE.Texture }
type Address = { src: string }

function surfaceTexture(source: Address, color: boolean, anisotropy: number, load: (task: () => void, color: boolean) => void, onTexture?: () => void) {
  const swatch = document.createElement('canvas')
  swatch.width = swatch.height = 1
  const context = swatch.getContext('2d')
  if (context) {
    context.fillStyle = color ? '#b8b8b8' : '#828282'
    context.fillRect(0, 0, 1, 1)
  }
  const texture: THREE.Texture = new THREE.CanvasTexture(swatch)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = anisotropy
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
  load(() => {
    const image = new Image()
    image.decoding = 'async'
    image.fetchPriority = color ? 'auto' : 'low'
    image.src = source.src
    void image.decode().then(() => {
      texture.image = image
      texture.needsUpdate = true
      onTexture?.()
    }).catch(() => { /* The swatch remains usable when a texture cannot load. */ })
  }, color)
  return texture
}

export function createSurfaceLibrary(anisotropy: number, streaming = false, onTexture?: () => void) {
  const details: (() => void)[] = []
  let disposed = false
  function load(task: () => void, color: boolean) {
    if (streaming && !color) details.push(task)
    else task()
  }
  const changed = () => { if (!disposed) onTexture?.() }
  const make = (color: Address, roughness: Address, height: Address): Maps => ({
    color: surfaceTexture(color, true, anisotropy, load, changed),
    roughness: surfaceTexture(roughness, false, anisotropy, load, changed),
    height: surfaceTexture(height, false, anisotropy, load, changed),
  })
  const wall = make(wallColor, wallRoughness, wallHeight)
  const floor = make(floorColor, floorRoughness, floorHeight)
  const rock = make(rockColor, rockRoughness, rockHeight)

  function surface(maps: Maps, parameters: THREE.MeshStandardMaterialParameters, scale: number, relief: number, coverage = .76) {
    const material = new THREE.MeshStandardMaterial(parameters)
    material.onBeforeCompile = (shader) => {
      shader.uniforms.znAlbedo = { value: maps.color }
      shader.uniforms.znRoughness = { value: maps.roughness }
      shader.uniforms.znHeight = { value: maps.height }
      shader.uniforms.znScale = { value: scale }
      shader.uniforms.znRelief = { value: relief }
      shader.uniforms.znCoverage = { value: coverage }
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZnWorld;')
        .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
          vec4 znPosition = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            znPosition = instanceMatrix * znPosition;
          #endif
          vZnWorld = (modelMatrix * znPosition).xyz;
        `)
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vZnWorld;
        uniform sampler2D znAlbedo, znRoughness, znHeight;
        uniform float znScale, znRelief, znCoverage;
        vec4 znTriplanar(sampler2D tex, vec3 p, vec3 weights) {
          return texture2D(tex, p.zy) * weights.x + texture2D(tex, p.xz) * weights.y + texture2D(tex, p.xy) * weights.z;
        }
      `).replace('#include <map_fragment>', `#include <map_fragment>
        vec3 znP = vZnWorld * znScale;
        vec3 znWeights = pow(abs(normalize(cross(dFdx(vZnWorld), dFdy(vZnWorld)))), vec3(6.0));
        znWeights /= max(dot(znWeights, vec3(1.0)), .0001);
        vec3 znColor = znTriplanar(znAlbedo, znP, znWeights).rgb;
        float znWeather = .92 + .065 * sin(vZnWorld.x * .47 + sin(vZnWorld.z * .55) * 1.8) + .035 * sin(vZnWorld.y * 2.2 + vZnWorld.z * .8);
        diffuseColor.rgb *= mix(vec3(1.0), znColor, znCoverage) * znWeather;
      `).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor *= mix(.68, 1.1, znTriplanar(znRoughness, znP, znWeights).r);
      `).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float znElevation = znTriplanar(znHeight, znP, znWeights).r * znRelief;
        vec3 znX = dFdx(-vViewPosition);
        vec3 znY = dFdy(-vViewPosition);
        vec3 znR1 = cross(znY, normal);
        vec3 znR2 = cross(normal, znX);
        float znDet = dot(znX, znR1) * faceDirection;
        normal = normalize(max(abs(znDet), .000001) * normal - sign(znDet) * (dFdx(znElevation) * znR1 + dFdy(znElevation) * znR2));
      `)
    }
    return material
  }

  return {
    concrete: surface(wall, { color: '#b5b1a8', roughness: .84, metalness: .03 }, .73, .044),
    limestone: surface(floor, { color: '#d5cabc', roughness: .73, metalness: .035 }, .65, .030),
    basalt: surface(rock, { color: '#666e72', roughness: .92 }, .82, .049),
    rock: surface(rock, { color: '#b9b6a7', roughness: .97 }, .71, .087),
    terrain: surface(rock, { color: '#e2e0d9', vertexColors: true, roughness: 1 }, .34, .16, .68),
    loadDetails() { if (!disposed) details.splice(0).forEach((task) => task()) },
    dispose() {
      disposed = true
      details.length = 0
      for (const collection of [wall, floor, rock]) Object.values(collection).forEach((texture) => texture.dispose())
    },
  }
}
