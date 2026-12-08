import * as THREE from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { createSurfaceLibrary } from './surface-materials'
import { mountainRange } from './terrain-mesh'
import { createVegetationMaterials, placeVegetation } from './vegetation'

export const TAU = Math.PI * 2
export const DISTRICT_RADIUS = 43

export function createMaterials(anisotropy: number, streaming = false, onTexture?: () => void) {
  const surfaces = createSurfaceLibrary(anisotropy, streaming, onTexture)
  const foliage = createVegetationMaterials()
  const trim = new THREE.MeshPhysicalMaterial({ color: '#6f777d', roughness: .38, metalness: .83, anisotropy: .43, clearcoat: .21 })
  const joint = new THREE.MeshStandardMaterial({ color: '#454541', roughness: .96 })
  const warmLight = new THREE.MeshStandardMaterial({ color: '#fedab2', emissive: '#f0813e', emissiveIntensity: 1.72, roughness: .39 })
  const violetLight = new THREE.MeshStandardMaterial({ color: '#cfcbf1', emissive: '#8875e9', emissiveIntensity: 1.27, roughness: .40 })
  const glass = new THREE.MeshPhysicalMaterial({ color: '#a3b6bf', metalness: .13, roughness: .22, clearcoat: .62,
    clearcoatRoughness: .13, ior: 1.48, envMapIntensity: 1.38, transparent: true, opacity: .37, depthWrite: false, side: THREE.DoubleSide })
  const darkGlass = new THREE.MeshPhysicalMaterial({ color: '#394b5c', metalness: .21, roughness: .30, clearcoat: .71,
    clearcoatRoughness: .14, ior: 1.48, envMapIntensity: .96, transparent: true, opacity: .63, depthWrite: false, side: THREE.DoubleSide })
  return { ...surfaces, foliage, trim, joint, warmLight, violetLight, glass, darkGlass }
}

export type WorldMaterials = ReturnType<typeof createMaterials>

export function vegetation(parent: THREE.Group, trees: [number, number, number, number][], seed: number, materials: WorldMaterials) {
  placeVegetation(parent, trees, seed, materials.foliage, materials.rock)
}

const skyVertex = `
  varying vec3 vWorld;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`

const skyFragment = `
  varying vec3 vWorld;
  uniform float uDusk, uTime;
  float n(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),
                   fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),f.x),
               mix(fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),
                   fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5),f.x),f.y);
  }
  float clouds(vec2 p) {
    return n(p)*.57+n(p*2.03)*.23+n(p*4.05)*.11+n(p*8.09)*.06+n(p*16.17)*.03;
  }
  void main() {
    vec3 d = normalize(vWorld-cameraPosition);
    float horizon = max(d.y,0.0);
    vec3 sun = normalize(mix(vec3(.53,.49,-.66),vec3(.52,.16,-.84),uDusk));
    float facing = max(dot(d,sun),0.0);
    vec3 upper = mix(vec3(.24,.49,.74),vec3(.055,.13,.29),uDusk);
    vec3 lower = mix(vec3(.72,.81,.91),vec3(.48,.48,.59),uDusk);
    vec3 color = mix(lower,upper,smoothstep(-.065,.54,d.y));
    color += vec3(1.0,.48,.21)*pow(facing,9.0)*mix(.31,.63,uDusk);
    vec2 p = d.xz / max(.09, d.y + .16) * 2.3 + vec2(uTime*.011,-uTime*.006);
    float cover = clouds(p*.63 + vec2(clouds(p*.48), clouds(p*.40 + 6.3)));
    float cloud = smoothstep(.47,.69,cover);
    float bands = smoothstep(.015,.15,d.y)*(1.0-.63*smoothstep(.37,.94,horizon));
    float cloudShade = smoothstep(-.08,.21,cover - clouds((p+sun.xz*.24)*.63));
    vec3 cloudColor = mix(vec3(.56,.62,.72),vec3(.30,.34,.45),uDusk);
    vec3 cloudLight = mix(vec3(1.04,1.01,.96),vec3(.84,.68,.61),uDusk);
    color = mix(color,mix(cloudColor,cloudLight,cloudShade)+vec3(.25,.14,.06)*pow(facing,4.0),cloud*bands*.90);
    color += vec3(1.0,.80,.56)*smoothstep(.9984,.9995,facing)*1.75;
    color = mix(color,lower*.63,smoothstep(.02,.20,-d.y));
    gl_FragColor = vec4(color,1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const waterfallVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const waterfallFragment = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    vec2 uv = vUv;
    float strands = .53 + .20*sin(uv.x*178.0+sin(uv.y*11.0)*.9)+.19*sin(uv.x*287.0);
    float travel = pow(clamp(1.0-uv.y,0.0,1.0),.66);
    float flow = .62+.25*cos(travel*75.0 - uTime*9.0 + 7.0*sin(uv.x*9.0));
    float edge = smoothstep(0.0,.15,uv.x)*(1.0-smoothstep(.83,1.0,uv.x));
    float fade = smoothstep(0.0,.085,uv.y);
    vec3 stream = mix(vec3(.19,.36,.45),vec3(.89,.95,1.0),clamp(strands*flow+travel*.15,0.0,1.0));
    gl_FragColor = vec4(stream, edge*fade*(.27+strands*.64));
    #include <colorspace_fragment>
  }
`

export function createWaterfall(parent: THREE.Group, x: number, top: number, z: number, width: number) {
  const height = top + 0.34
  const material = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 } }, vertexShader: waterfallVertex, fragmentShader: waterfallFragment,
    transparent: true, side: THREE.DoubleSide, depthWrite: false })
  for (let layer = 0; layer < 2; layer++) {
    const sheet = new THREE.PlaneGeometry(width * (1 + .12 * layer), height, 15, 16)
    const position = sheet.getAttribute('position')
    for (let index = 0; index < position.count; index++) {
      const u = position.getX(index) / width
      const fall = .5 - position.getY(index) / height
      position.setX(index, position.getX(index) * (.90 + .22 * fall * fall))
      position.setZ(index, .14 * (1 - Math.exp(-fall * 15)) + .20 * fall ** 4 - u * u * .13 + .017 * Math.sin(u * 27 + layer))
    }
    const mesh = new THREE.Mesh(sheet, material)
    mesh.position.set(x, (top - 0.34) / 2, z + layer * 0.075)
    mesh.rotation.y = (layer - .5) * .10
    parent.add(mesh)
  }
  return material.uniforms.uTime
}

function reflectiveWater(mobile: boolean, lightPass = false) {
  const vertexShader = `
    uniform mat4 textureMatrix;
    varying vec4 mirrorUv;
    varying vec3 vWorld;
    void main() {
      mirrorUv = textureMatrix * vec4(position,1.0);
      vWorld = (modelMatrix * vec4(position,1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorld,1.0);
    }
  `
  const fragmentShader = `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float uTime, uDusk;
    varying vec4 mirrorUv;
    varying vec3 vWorld;
    void main() {
      vec3 direction = normalize(cameraPosition-vWorld);
      vec2 world = vWorld.xz;
      float phaseA = dot(world, vec2(.61,.26))*6.2 + uTime*.78;
      float phaseB = dot(world, vec2(-.31,.78))*4.7 - uTime*.65;
      float phaseC = dot(world, vec2(.71,-.15))*11.6 + uTime*1.18;
      float swell = sin(dot(world, vec2(.21,.49)) + uTime*.46);
      vec2 wave = vec2(cos(phaseA+swell),sin(phaseB+swell*.64)) + vec2(sin(phaseC),cos(phaseC))*.28;
      float distance = length(cameraPosition-vWorld);
      float close = 1.0-smoothstep(4.0,84.0,distance);
      vec2 sampleUv = clamp(mirrorUv.xy/mirrorUv.w + wave*.0050*close, .005, .995);
      vec2 blur = vec2(.0022,.0029)*(1.0 + distance*.012);
      vec3 reflected = texture2D(tDiffuse, sampleUv).rgb*.38
        + (texture2D(tDiffuse,sampleUv+blur).rgb+texture2D(tDiffuse,sampleUv-blur).rgb
        +texture2D(tDiffuse,sampleUv+vec2(blur.x,-blur.y)).rgb+texture2D(tDiffuse,sampleUv+vec2(-blur.x,blur.y)).rgb)*.155;
      vec3 normal = normalize(vec3(wave.x*.040*close,1.0,wave.y*.035*close));
      float reflectance = .042 + .83*pow(1.0-clamp(dot(normal,direction),0.0,1.0), 4.0);
      float radius = length(world);
      float bank = abs(radius - (28.8 + sin(atan(world.x, world.y)*9.0)*.71));
      float shallows = max(1.0-smoothstep(.6,4.8,abs(radius-43.0)), 1.0-smoothstep(.1,2.7,bank));
      vec3 deep = mix(vec3(.075,.155,.19),vec3(.019,.047,.075),uDusk);
      vec3 shallow = mix(vec3(.23,.33,.30),vec3(.073,.124,.143),uDusk);
      vec3 base = mix(deep,shallow,shallows*.64);
      vec3 sun = normalize(mix(vec3(.54,.46,-.69),vec3(.58,.22,-.81),uDusk));
      float glint = pow(max(dot(reflect(-sun,normal),direction),0.0),115.0) * (.60 + .18*sin(phaseC));
      float edge = (1.0-smoothstep(.0,.42,min(abs(abs(radius-43.0)-1.1),bank))) * (.021 + .015*sin(phaseA+swell));
      vec3 water = mix(base,reflected*.95,reflectance) + glint*vec3(.73,.46,.25) + edge*vec3(.39,.52,.50);
      gl_FragColor = vec4(water,1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `
  return new Reflector(new THREE.PlaneGeometry(370, 370), {
    textureWidth: mobile ? 256 : lightPass ? 512 : 640, textureHeight: mobile ? 192 : lightPass ? 288 : 384, clipBias: 0.0013, multisample: 0,
    shader: { uniforms: { color: { value: new THREE.Color('#67839b') }, tDiffuse: { value: null }, textureMatrix: { value: new THREE.Matrix4() },
      uTime: { value: 0 }, uDusk: { value: 0 } }, vertexShader, fragmentShader },
  })
}

export function createLandscape(renderer: THREE.WebGLRenderer, scene: THREE.Scene, materials: WorldMaterials, compact: boolean, reflections: boolean, environmentProbes = true) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(205, 32, 18), new THREE.ShaderMaterial({
    vertexShader: skyVertex, fragmentShader: skyFragment, side: THREE.BackSide, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uDusk: { value: 0 } },
  }))
  sky.renderOrder = -100
  scene.add(sky)
  scene.add(mountainRange(24.5, 11.3, 31, 7.0, compact, materials.terrain),
    mountainRange(81, 25, 97, 18.7, compact, materials.terrain),
    mountainRange(118, 32, 52, 26, compact, materials.terrain))

  let daylight: THREE.WebGLRenderTarget | null = null
  let blueHour: THREE.WebGLRenderTarget | null = null
  if (reflections && environmentProbes) {
    const probe = new THREE.Scene()
    probe.add(sky.clone())
    const generator = new THREE.PMREMGenerator(renderer)
    sky.material.uniforms.uDusk.value = .22
    daylight = generator.fromScene(probe, .022, .20, 260)
    sky.material.uniforms.uDusk.value = .93
    blueHour = generator.fromScene(probe, .022, .20, 260)
    generator.dispose()
    sky.material.uniforms.uDusk.value = 0
  }
  scene.environment = daylight?.texture ?? null

  const reflector = reflections ? reflectiveWater(compact, !environmentProbes) : null
  const stillWater = reflector && environmentProbes ? null : new THREE.Mesh(
    new THREE.PlaneGeometry(370, 370),
    new THREE.MeshPhysicalMaterial({ color: '#526d87', roughness: 0.29, metalness: 0.38, clearcoat: 0.8 }),
  )
  const water = reflector ?? stillWater!
  for (const surface of [reflector, stillWater]) {
    if (!surface) continue
    surface.rotation.x = -Math.PI / 2
    surface.position.y = -0.31
    scene.add(surface)
  }
  if (reflector && stillWater) reflector.visible = false

  const key = new THREE.DirectionalLight('#ffc589', 3.8)
  key.castShadow = true
  key.shadow.mapSize.setScalar(environmentProbes ? (compact ? 768 : 1536) : (compact ? 512 : 1024))
  key.shadow.radius = 2.9
  key.shadow.camera.left = key.shadow.camera.bottom = -20
  key.shadow.camera.right = key.shadow.camera.top = 20
  key.shadow.camera.near = 2
  key.shadow.camera.far = 100
  key.shadow.normalBias = 0.047
  key.shadow.bias = -0.0001
  const fill = new THREE.HemisphereLight('#bfd4ed', '#666759', .94)
  const cool = new THREE.DirectionalLight('#a9bcee', .46)
  cool.position.set(-30, 11, 24)
  scene.add(key, fill, cool, key.target)
  const fog = new THREE.FogExp2('#8c9bae', 0.014)
  scene.fog = fog

  const dayFog = new THREE.Color('#abb9c9')
  const nightFog = new THREE.Color('#657b99')
  const dayStone = new THREE.Color('#b5ada5')
  const duskStone = new THREE.Color('#8292a9')
  const dayGround = new THREE.Color('#8b837a')
  const duskGround = new THREE.Color('#4c6074')
  const sunlight = new THREE.Color('#fff0d4')
  const duskLight = new THREE.Color('#ffc181')
  const waterDay = new THREE.Color('#527f98')
  const waterDusk = new THREE.Color('#293e5b')
  const target = new THREE.Vector3()
  const sunOffset = new THREE.Vector3()
  const waterUniforms = reflector?.material instanceof THREE.ShaderMaterial ? reflector.material.uniforms : null

  return {
    update(camera: THREE.PerspectiveCamera, time: number, dusk: number) {
      sky.material.uniforms.uTime.value = time
      sky.material.uniforms.uDusk.value = dusk
      materials.foliage.wind.value = time
      scene.environment = (dusk > .50 ? blueHour?.texture : daylight?.texture) ?? null
      scene.environmentIntensity = THREE.MathUtils.lerp(.74, .44, dusk)
      fog.density = THREE.MathUtils.lerp(.0115, .015, dusk)
      materials.warmLight.emissiveIntensity = THREE.MathUtils.lerp(1.3, 2.25, dusk)
      materials.violetLight.emissiveIntensity = THREE.MathUtils.lerp(.63, 1.35, dusk)
      if (waterUniforms) {
        waterUniforms.uTime.value = time
        waterUniforms.uDusk.value = dusk
      }
      stillWater?.material.color.copy(waterDay).lerp(waterDusk, dusk)
      fog.color.copy(dayFog).lerp(nightFog, dusk)
      materials.concrete.color.copy(dayStone).lerp(duskStone, dusk)
      fill.intensity = THREE.MathUtils.lerp(.95, .54, dusk)
      fill.groundColor.copy(dayGround).lerp(duskGround, dusk)
      key.color.copy(sunlight).lerp(duskLight, dusk)
      camera.getWorldDirection(target)
      key.target.position.copy(camera.position).addScaledVector(target, 12)
      key.target.position.y = 0
      key.position.copy(key.target.position).add(sunOffset.set(28, 26 - dusk * 17, -35 - dusk * 10))
      key.intensity = THREE.MathUtils.lerp(3.28, 2.45, dusk)
    },
    dispose() {
      reflector?.dispose()
      stillWater?.material.dispose()
      key.shadow.dispose()
      daylight?.dispose()
      blueHour?.dispose()
      materials.foliage.depth.dispose()
      materials.dispose()
    },
    enableReflections() {
      if (reflector && stillWater) {
        stillWater.visible = false
        reflector.visible = true
      }
    },
    reduceReflectionResolution() {
      reflector?.getRenderTarget().setSize(compact ? 192 : 384, compact ? 144 : 256)
    },
    reduceShadowResolution() {
      key.shadow.map?.dispose()
      key.shadow.map = null
      key.shadow.mapSize.setScalar(compact ? 512 : 864)
    },
    water,
  }
}
