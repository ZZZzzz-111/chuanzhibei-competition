<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

const containerRef = ref(null)

let renderer, scene, camera, particles, animationId
let mouseX = 0, mouseY = 0
let time = 0
let offsetX = 0, offsetY = 0

// 简化版 3D 噪声函数（基于正弦叠加，性能好）
function noise3D(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 45.543) * 43758.5453
  return (n - Math.floor(n)) * 2 - 1
}

// 平滑噪声（插值）
function smoothNoise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z)
  const fx = x - ix, fy = y - iy, fz = z - iz
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz)

  const a = noise3D(ix, iy, iz), b = noise3D(ix + 1, iy, iz)
  const c = noise3D(ix, iy + 1, iz), d = noise3D(ix + 1, iy + 1, iz)
  const e = noise3D(ix, iy, iz + 1), f = noise3D(ix + 1, iy, iz + 1)
  const g = noise3D(ix, iy + 1, iz + 1), h = noise3D(ix + 1, iy + 1, iz + 1)

  return a + (b - a) * ux + (c - a) * uy + (e - a) * uz +
    (a - b - c + d) * ux * uy + (a - b - e + f) * ux * uz +
    (a - c - e + g) * uy * uz + (-a + b + c - d + e - f - g + h) * ux * uy * uz
}

// 分形噪声（多层叠加）
function fbm(x, y, z) {
  let val = 0, amp = 0.5, freq = 1
  for (let i = 0; i < 3; i++) {
    val += amp * smoothNoise(x * freq, y * freq, z * freq)
    amp *= 0.5
    freq *= 2
  }
  return val
}

function init() {
  const container = containerRef.value
  if (!container) return

  const w = container.clientWidth
  const h = container.clientHeight
  const isMobile = w < 768
  const count = isMobile ? 500 : 1200

  // 场景
  scene = new THREE.Scene()

  // 相机
  camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000)
  camera.position.z = 30

  // 渲染器
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(w, h)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  // 粒子几何
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const randoms = new Float32Array(count)

  // 主题色 #667eea 和 #764ba2
  const color1 = new THREE.Color(0x667eea)
  const color2 = new THREE.Color(0x764ba2)

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    // 大范围云状分布，覆盖整个视口
    const theta = Math.acos(2 * Math.random() - 1)
    const phi = Math.random() * Math.PI * 2
    const r = 5 + Math.random() * 30

    positions[i3] = r * Math.sin(theta) * Math.cos(phi)
    positions[i3 + 1] = r * Math.sin(theta) * Math.sin(phi) * 0.8
    positions[i3 + 2] = r * Math.cos(theta) * 0.6

    // 颜色在两个主题色之间插值
    const t = Math.random()
    const c = new THREE.Color().lerpColors(color1, color2, t)
    colors[i3] = c.r
    colors[i3 + 1] = c.g
    colors[i3 + 2] = c.b

    sizes[i] = Math.random() * 2 + 0.5
    randoms[i] = Math.random()
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 1))

  // 自定义着色器材质
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uOffset: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    },
    vertexShader: `
      attribute float size;
      attribute float aRandom;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform vec2 uOffset;
      uniform float uPixelRatio;

      mat3 rotateY(float angle) {
        float s = sin(angle), c = cos(angle);
        return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
      }

      void main() {
        vColor = color;
        vec3 pos = position;

        // 缓慢自转
        pos = rotateY(uTime * 0.2) * pos;

        // 呼吸效果：大幅度缓慢缩放
        float breath = 1.0 + sin(uTime * 0.3) * 0.20;
        pos *= breath;

        // 大幅度噪声流动（Antigravity 风格）
        float n = sin(pos.x * 0.05 + uTime * 0.3) * cos(pos.y * 0.04 + uTime * 0.2) * 1.5;
        pos.x += n * 5.0;
        pos.y += sin(pos.x * 0.03 + uTime * 0.25 + aRandom * 6.28) * 6.0;
        pos.z += cos(pos.y * 0.025 + uTime * 0.15) * 4.0;

        // 整个粒子云跟随鼠标偏移
        pos.xy += uOffset;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

        // 透明度基于深度
        vAlpha = 0.3 + 0.7 * smoothstep(35.0, -15.0, mvPosition.z);

        gl_Position = projectionMatrix * mvPosition;

        float pointSize = size * uPixelRatio * (200.0 / -mvPosition.z);
        gl_PointSize = pointSize;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float alpha = vAlpha * smoothstep(0.5, 0.1, d);
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    vertexColors: true,
  })

  particles = new THREE.Points(geometry, material)
  scene.add(particles)

  // 连线（粒子之间的连接线）
  const lineGeometry = new THREE.BufferGeometry()
  const linePositions = new Float32Array(count * 6) // 最多 count 条线
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x667eea,
    transparent: true,
    opacity: 0.08,
  })
  const lines = new THREE.LineSegments(lineGeometry, lineMaterial)
  scene.add(lines)

  // 存储引用用于动画更新
  particles.userData.lines = lines
  particles.userData.linePositions = linePositions
  particles.userData.lineGeometry = lineGeometry
  particles.userData.count = count
}

function animate() {
  animationId = requestAnimationFrame(animate)
  time += 0.008

  if (!particles) return

  // 粒子云平滑跟随鼠标
  const targetX = mouseX * 18
  const targetY = mouseY * 12
  offsetX += (targetX - offsetX) * 0.05
  offsetY += (targetY - offsetY) * 0.05

  // 更新着色器 uniform
  particles.material.uniforms.uTime.value = time
  particles.material.uniforms.uMouse.value.set(mouseX, mouseY)
  particles.material.uniforms.uOffset.value.set(offsetX, offsetY)

  // 粒子位置更新（在 CPU 端用于连线计算）
  const pos = particles.geometry.attributes.position.array
  const count = particles.userData.count
  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    pos[i3] += fbm(pos[i3] * 0.03, pos[i3 + 1] * 0.03, time) * 0.04
    pos[i3 + 1] += fbm(pos[i3] * 0.03 + 100, pos[i3 + 1] * 0.03, time) * 0.04
    pos[i3 + 2] += fbm(pos[i3] * 0.03, pos[i3 + 1] * 0.03 + 100, time) * 0.03

    // 边界约束：超出范围则拉回
    for (let j = 0; j < 3; j++) {
      const limit = j < 2 ? 40 : 25
      if (pos[i3 + j] > limit) pos[i3 + j] -= 0.1
      if (pos[i3 + j] < -limit) pos[i3 + j] += 0.1
    }
  }
  particles.geometry.attributes.position.needsUpdate = true

  // 更新连线（连接距离较近的粒子）
  const linePos = particles.userData.linePositions
  let lineIdx = 0
  const maxDist = 8
  for (let i = 0; i < Math.min(count, 200); i++) {
    for (let j = i + 1; j < Math.min(count, 200); j++) {
      const dx = pos[i * 3] - pos[j * 3]
      const dy = pos[i * 3 + 1] - pos[j * 3 + 1]
      const dz = pos[i * 3 + 2] - pos[j * 3 + 2]
      const dist = dx * dx + dy * dy + dz * dz
      if (dist < maxDist * maxDist && lineIdx < count * 6 - 6) {
        linePos[lineIdx++] = pos[i * 3]
        linePos[lineIdx++] = pos[i * 3 + 1]
        linePos[lineIdx++] = pos[i * 3 + 2]
        linePos[lineIdx++] = pos[j * 3]
        linePos[lineIdx++] = pos[j * 3 + 1]
        linePos[lineIdx++] = pos[j * 3 + 2]
      }
    }
  }
  // 清除剩余
  for (let i = lineIdx; i < linePos.length; i++) linePos[i] = 0
  particles.userData.lineGeometry.attributes.position.needsUpdate = true

  renderer.render(scene, camera)
}

function onMouseMove(e) {
  const container = containerRef.value
  if (!container) return
  const rect = container.getBoundingClientRect()
  mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1
  mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1
}

function onResize() {
  const container = containerRef.value
  if (!container || !renderer) return
  const w = container.clientWidth
  const h = container.clientHeight
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  renderer.setSize(w, h)
}

onMounted(() => {
  init()
  animate()
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  cancelAnimationFrame(animationId)
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('resize', onResize)
  if (particles) {
    particles.geometry.dispose()
    particles.material.dispose()
    if (particles.userData.lineGeometry) particles.userData.lineGeometry.dispose()
  }
  if (renderer) {
    renderer.dispose()
    renderer.domElement.remove()
  }
})
</script>

<template>
  <div ref="containerRef" class="three-bg"></div>
</template>

<style scoped>
.three-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}
</style>
