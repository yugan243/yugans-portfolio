import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox } from '@react-three/drei'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { createHoloMaterial, roundedPlane } from './holoMaterial'
import { makeBackTexture, makeFrontTexture } from './badgeTextures'

interface BadgeProps {
  photo: string
  wordmark: string
  name: string
  role: string
}

// Holder and card sizes (world units)
const HOLDER_W = 2.25
const HOLDER_H = 3.05
const HOLDER_D = 0.1
const CARD_W = 1.93
const CARD_H = (CARD_W * 1300) / 1000
const CARD_Y = -0.2
// The badge hangs from its clip: the group pivot sits at the clip.
const PIVOT_Y = 1.95

const TAU = Math.PI * 2

/** Shared pointer + drag state written by DOM events, read every frame. */
interface Input {
  x: number
  y: number
  inside: boolean
  dragging: boolean
  lastX: number
  lastT: number
  velocity: number
  dragDelta: number
  moved: number
  clickSpin: number
}

function Badge({ photo, wordmark, name, role, input }: BadgeProps & { input: React.RefObject<Input> }) {
  const pivot = useRef<THREE.Group>(null!)
  const { invalidate } = useThree()

  const [front, setFront] = useState<THREE.Texture | null>(null)
  const back = useMemo(() => makeBackTexture(name, role), [name, role])

  useEffect(() => {
    let alive = true
    makeFrontTexture(photo, wordmark).then((t) => {
      if (alive) {
        setFront(t)
        invalidate()
      }
    })
    return () => {
      alive = false
    }
  }, [photo, wordmark, invalidate])

  const cardGeo = useMemo(() => roundedPlane(CARD_W, CARD_H, 0.09), [])
  const glassGeo = useMemo(() => roundedPlane(HOLDER_W - 0.12, HOLDER_H - 0.12, 0.08), [])
  const slotGeo = useMemo(() => roundedPlane(0.62, 0.11, 0.05), [])

  const frontMat = useMemo(
    () => (front ? createHoloMaterial(front, 0.42, 0.0) : null),
    [front],
  )
  const backMat = useMemo(() => createHoloMaterial(back, 1.0, 0.55), [back])

  // Physics state
  const sim = useRef({
    spin: 0,
    spinVel: 0,
    tiltX: 0,
    tiltY: 0,
    // entry: drops in from above and swings into place
    dropY: 3.2,
    dropVel: 0,
    swing: 0.32,
    swingVel: 0,
    t: 0,
  })

  useFrame((state, rawDt) => {
    // Real elapsed time (capped for background tabs), integrated in small
    // sub-steps so the springs behave the same at any frame rate.
    const full = Math.min(rawDt, 0.25)
    const steps = Math.max(1, Math.ceil(full / (1 / 120)))
    const h = full / steps
    const dt = full
    const s = sim.current
    const inp = input.current!

    for (let i = 0; i < steps; i++) {
      s.t += h
      // ---- entry drop (spring) ----
      s.dropVel += (-70 * s.dropY - 11 * s.dropVel) * h
      s.dropY += s.dropVel * h
      // ---- pendulum swing around the clip (z) ----
      const idleSway = Math.sin(s.t * 0.9) * 0.025
      s.swingVel += (-14 * (s.swing - idleSway) - 1.6 * s.swingVel) * h
      s.swing += s.swingVel * h
    }

    // ---- spin (drag / click) ----
    if (inp.dragging) {
      s.spin += inp.dragDelta
      s.spinVel = inp.velocity
      inp.dragDelta = 0
    } else {
      if (inp.clickSpin) {
        s.spinVel += inp.clickSpin
        inp.clickSpin = 0
      }
      for (let i = 0; i < steps; i++) {
        s.spin += s.spinVel * h
        s.spinVel *= Math.pow(0.12, h) // friction
        if (Math.abs(s.spinVel) < 2.2) {
          // settle back to the front face
          const target = Math.round(s.spin / TAU) * TAU
          s.spinVel += (target - s.spin) * 14 * h
          s.spinVel *= Math.pow(0.02, h)
        }
      }
    }

    // ---- tilt toward the cursor ----
    const tx = inp.inside ? inp.x : 0
    const ty = inp.inside ? inp.y : 0
    const ease = 1 - Math.pow(0.004, dt)
    s.tiltY += (tx * 0.55 - s.tiltY) * ease
    s.tiltX += (-ty * 0.32 - s.tiltX) * ease

    const idleY = Math.sin(s.t * 0.45) * 0.32 - 0.12
    const idleX = Math.sin(s.t * 0.7 + 1.2) * 0.04
    const bob = Math.sin(s.t * 1.1) * 0.04

    const g = pivot.current
    g.position.y = PIVOT_Y + s.dropY + bob
    g.rotation.set(s.tiltX + idleX, s.spin + s.tiltY + idleY, s.swing)

    // drive the foil from the actual on-screen angle of the card
    const yaw = Math.sin(g.rotation.y)
    const tilt = new THREE.Vector2(yaw, g.rotation.x * 1.4 + s.swing * 0.6)
    if (frontMat) frontMat.uniforms.uTilt.value.copy(tilt)
    backMat.uniforms.uTilt.value.set(-tilt.x, tilt.y)

    state.invalidate()
  })

  return (
    <group ref={pivot}>
      {/* everything hangs below the pivot */}
      <group position={[0, -PIVOT_Y, 0]}>
        {/* Clip: metal tab passing through the slot */}
        <group position={[0, HOLDER_H / 2 + 0.22, 0]}>
          <RoundedBox args={[0.36, 0.62, 0.07]} radius={0.03} smoothness={4}>
            <meshPhysicalMaterial color="#2a2d31" metalness={0.85} roughness={0.28} clearcoat={1} />
          </RoundedBox>
          {/* rivet */}
          <mesh position={[0, 0.17, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.03, 32]} />
            <meshPhysicalMaterial color="#5a5f66" metalness={1} roughness={0.2} />
          </mesh>
          {/* hanging ring */}
          <mesh position={[0, 0.42, 0]}>
            <torusGeometry args={[0.13, 0.03, 16, 48]} />
            <meshPhysicalMaterial color="#3a3e44" metalness={1} roughness={0.25} />
          </mesh>
        </group>

        {/* Holder: smoky plastic sleeve */}
        <RoundedBox args={[HOLDER_W, HOLDER_H, HOLDER_D]} radius={0.1} smoothness={6}>
          <meshPhysicalMaterial
            color="#14161a"
            metalness={0.25}
            roughness={0.22}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.4}
          />
        </RoundedBox>

        {/* slot at the top, front and back */}
        <mesh geometry={slotGeo} position={[0, HOLDER_H / 2 - 0.2, HOLDER_D / 2 + 0.001]}>
          <meshBasicMaterial color="#050506" />
        </mesh>
        <mesh geometry={slotGeo} position={[0, HOLDER_H / 2 - 0.2, -HOLDER_D / 2 - 0.001]} rotation={[0, Math.PI, 0]}>
          <meshBasicMaterial color="#050506" />
        </mesh>

        {/* Card front */}
        {frontMat && (
          <mesh geometry={cardGeo} material={frontMat} position={[0, CARD_Y, HOLDER_D / 2 + 0.002]} />
        )}
        {/* Card back (full holographic foil) */}
        <mesh
          geometry={cardGeo}
          material={backMat}
          position={[0, CARD_Y, -HOLDER_D / 2 - 0.002]}
          rotation={[0, Math.PI, 0]}
        />

        {/* Clear plastic window: additive so only reflections show */}
        {[1, -1].map((side) => (
          <mesh
            key={side}
            geometry={glassGeo}
            position={[0, -0.02, side * (HOLDER_D / 2 + 0.012)]}
            rotation={[0, side === 1 ? 0 : Math.PI, 0]}
          >
            <meshPhysicalMaterial
              color="#000000"
              roughness={0.06}
              metalness={0}
              clearcoat={1}
              envMapIntensity={1.1}
              transparent
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Lights() {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 3, 0, 0]}>
        <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} />
        <Lightformer intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[20, 0.5, 1]} />
        <Lightformer intensity={2} rotation-y={Math.PI / 2} position={[-5, -1, -1]} scale={[20, 0.5, 1]} />
        <Lightformer intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 1, 1]} />
        <Lightformer color="#3ddc84" intensity={3} position={[-6, 4, 4]} scale={[6, 4, 1]} />
        <Lightformer color="#3b5bff" intensity={3} position={[6, 4, 4]} scale={[6, 4, 1]} />
      </group>
    </Environment>
  )
}

/** Keeps the whole badge in frame on narrow (phone / tablet) canvases. */
function CameraRig() {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    const halfTan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const fitWidth = 3.5 / (0.8 * 2 * halfTan * aspect)
    cam.position.z = Math.max(10.6, fitWidth)
    cam.updateProjectionMatrix()
  }, [camera, size])
  return null
}

export default function Badge3D(props: BadgeProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const input = useRef<Input>({
    x: 0,
    y: 0,
    inside: false,
    dragging: false,
    lastX: 0,
    lastT: 0,
    velocity: 0,
    dragDelta: 0,
    moved: 0,
    clickSpin: 0,
  })
  const [grabbing, setGrabbing] = useState(false)

  useEffect(() => {
    const el = wrap.current!
    const inp = input.current

    const toLocal = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      inp.x = ((e.clientX - r.left) / r.width) * 2 - 1
      inp.y = -(((e.clientY - r.top) / r.height) * 2 - 1)
    }
    const onEnter = () => (inp.inside = true)
    const onLeave = () => {
      if (!inp.dragging) inp.inside = false
    }
    const onMove = (e: PointerEvent) => {
      toLocal(e)
      if (inp.dragging) {
        const now = performance.now()
        const dx = e.clientX - inp.lastX
        const dt = Math.max(1, now - inp.lastT) / 1000
        const rad = dx * 0.012
        inp.dragDelta += rad
        inp.velocity = inp.velocity * 0.6 + (rad / dt) * 0.4
        inp.moved += Math.abs(dx)
        inp.lastX = e.clientX
        inp.lastT = now
      }
    }
    const onDown = (e: PointerEvent) => {
      inp.dragging = true
      inp.inside = true
      inp.lastX = e.clientX
      inp.lastT = performance.now()
      inp.velocity = 0
      inp.moved = 0
      setGrabbing(true)
    }
    const onUp = () => {
      if (!inp.dragging) return
      inp.dragging = false
      setGrabbing(false)
      if (inp.moved < 4) {
        // a click flips the badge all the way round
        inp.velocity = 0
        inp.clickSpin = 13
      }
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return (
    <div
      ref={wrap}
      className="badge-canvas"
      style={{ cursor: grabbing ? 'grabbing' : 'grab', touchAction: 'pan-y' }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 10.6], fov: 32 }}
        gl={{ antialias: true, alpha: true }}
      >
        <CameraRig />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 6]} intensity={1.2} />
        <Lights />
        <group position={[0, 0.12, 0]}>
          <Badge {...props} input={input} />
        </group>
      </Canvas>
    </div>
  )
}
