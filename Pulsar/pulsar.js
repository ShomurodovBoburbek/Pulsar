import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

const container = document.getElementById('canvas-container')

const scene = new THREE.Scene()

const camera = new THREE.PerspectiveCamera(
60,
innerWidth/innerHeight,
0.1,
4000
)

camera.position.set(0,3,14)

const renderer = new THREE.WebGLRenderer({ antialias:true })
renderer.setSize(innerWidth,innerHeight)

container.appendChild(renderer.domElement)

const controls = new OrbitControls(camera,renderer.domElement)

controls.enableDamping = true
controls.dampingFactor = 0.07

controls.rotateSpeed = 0.6
controls.zoomSpeed = 1.9

controls.enablePan = true

controls.minDistance = 2
controls.maxDistance = 140

controls.minPolarAngle = 0.2
controls.maxPolarAngle = Math.PI-0.2

controls.mouseButtons = {
LEFT: THREE.MOUSE.ROTATE,
MIDDLE: THREE.MOUSE.DOLLY,
RIGHT: THREE.MOUSE.ROTATE
}

const composer = new EffectComposer(renderer)

composer.addPass(new RenderPass(scene,camera))

composer.addPass(
 new UnrealBloomPass(
 new THREE.Vector2(innerWidth,innerHeight),
 1.8,
 0.45,
 0.07
 )
)

const pulsarGroup = new THREE.Group()
scene.add(pulsarGroup)

const core = new THREE.Mesh(
 new THREE.SphereGeometry(2.6,64,64),
 new THREE.MeshBasicMaterial({ color:0xffffff })
)

pulsarGroup.add(core)

const glow = new THREE.Mesh(
 new THREE.SphereGeometry(4.2,64,64),
 new THREE.MeshBasicMaterial({
  color:0x66ccff,
  transparent:true,
  opacity:0.09,
  blending:THREE.AdditiveBlending
 })
)

pulsarGroup.add(glow)

const beamLen = 1800

const beamGeo = new THREE.CylinderGeometry(
0.05,
1.3,
beamLen,
90,
320,
true
)

beamGeo.translate(0,beamLen/2,0)

const beamMat = new THREE.ShaderMaterial({

 uniforms:{ time:{ value:0 } },

 vertexShader:`

 varying vec2 vUv;
 uniform float time;

 void main(){

  vUv = uv;

  vec3 p = position;

  float d = p.y/${beamLen.toFixed(1)};

  float curve =
   pow(d,2.4)*22.0;

  float rope =
   sin(p.y*0.16 - time*42.0)*2.6;

  float twist =
   sin(p.y*0.05 - time*25.0)*1.5;

  float bend =
   curve +
   rope*d*4.0 +
   twist;

  p.x -= bend;
  p.z += bend*0.75;

  gl_Position =
   projectionMatrix*
   modelViewMatrix*
   vec4(p,1.0);

 }

 `,

 fragmentShader:`

 varying vec2 vUv;

 void main(){

  float fade =
   pow(1.0-vUv.y,3.4);

  float energy =
   sin(vUv.y*260.0)*0.5+0.5;

  float a =
   fade*(0.45+energy*0.55);

  gl_FragColor =
   vec4(
    0.55,
    0.82,
    1.0,
    a
   );

 }

 `,

 transparent:true,
 depthWrite:false,
 blending:THREE.AdditiveBlending,
 side:THREE.DoubleSide

})

const beam1 = new THREE.Mesh(beamGeo,beamMat)
const beam2 = new THREE.Mesh(beamGeo,beamMat)

beam2.rotation.x = Math.PI

const axis = new THREE.Group()
axis.rotation.z = Math.PI*0.35

axis.add(beam1)
axis.add(beam2)

pulsarGroup.add(axis)

const starsGeo = new THREE.BufferGeometry()

const starCount = 80000
const starPos = new Float32Array(starCount*3)

for(let i=0;i<starCount;i++){

 const r = 180 + Math.random()*2200

 const t = Math.random()*Math.PI*2

 const p = Math.acos(2*Math.random()-1)

 starPos[i*3] =
 r*Math.sin(p)*Math.cos(t)

 starPos[i*3+1] =
 r*Math.sin(p)*Math.sin(t)

 starPos[i*3+2] =
 r*Math.cos(p)

}

starsGeo.setAttribute(
'position',
new THREE.BufferAttribute(starPos,3)
)

scene.add(
 new THREE.Points(
  starsGeo,
  new THREE.PointsMaterial({
   size:0.25,
   color:0x88aaff
  })
 )
)

const clock = new THREE.Clock()

function animate(){

 requestAnimationFrame(animate)

 const t = clock.getElapsedTime()

 beamMat.uniforms.time.value = t

 pulsarGroup.rotation.y -= 0.26

 core.scale.setScalar(
 1 + Math.sin(t*20)*0.05
 )

 glow.scale.setScalar(
 1 + Math.sin(t*12)*0.03
 )

 controls.update()

 composer.render()

}

addEventListener('resize',()=>{

 camera.aspect =
 innerWidth/innerHeight

 camera.updateProjectionMatrix()

 renderer.setSize(innerWidth,innerHeight)

 composer.setSize(innerWidth,innerHeight)

})

animate()