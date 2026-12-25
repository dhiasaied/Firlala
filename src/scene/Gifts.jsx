import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { BOXES, PAPERS, RIBBONS, byId } from '../data/options.js'
import { GIFT_SLOTS } from '../lib/profile.js'
import { reducedMotion } from '../lib/motion.js'
import { flourish, rustle, thump } from '../lib/audio.js'
import { giftPaper } from '../lib/textures.js'
import { useStore } from '../store/useStore.js'
import { bowGeometry, giftGeometry } from './geometry.js'

const materials = new Map()
const paperMaterial = (paper, pattern) => {
  const key = `${paper}/${pattern}`
  if (!materials.has(key)) {
    const map = giftPaper(byId(PAPERS, paper).color, pattern)
    materials.set(key, new THREE.MeshPhysicalMaterial({
      color: map ? '#ffffff' : byId(PAPERS, paper).color, map, roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.35,
    }))
  }
  return materials.get(key)
}
const ribbonMaterial = (ribbon) => {
  if (!materials.has(ribbon)) {
    materials.set(ribbon, new THREE.MeshPhysicalMaterial({
      color: byId(RIBBONS, ribbon).color, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3, side: THREE.DoubleSide,
    }))
  }
  return materials.get(ribbon)
}

export default function Gifts() {
  const gifts = useStore((s) => s.gifts)
  const opening = useStore((s) => s.opening)
  const shown = gifts.slice(0, GIFT_SLOTS.length)
  return (
    <>
      {shown.map((g, i) => <Gift key={g.id} gift={g} slot={GIFT_SLOTS[i]} isOpening={opening?.id === g.id} />)}
    </>
  )
}

function Gift({ gift, slot, isOpening }) {
  const { wrap, id } = gift
  const parts = giftGeometry(byId(BOXES, wrap.box))
  const paper = paperMaterial(wrap.paper, wrap.pattern)
  const ribbon = ribbonMaterial(wrap.ribbon)
  const root = useRef()
  const lid = useRef()
  const card = useRef()
  const burst = useRef({ t: -1 })
  const pointer = useRef(false)
  const tapGift = useStore((s) => s.tapGift)

  const position = [Math.cos(slot.angle) * slot.r, 0.004, -Math.sin(slot.angle) * slot.r]
  // Local +z of each gift looks away from the trunk, so it faces the camera when turned to the front.
  const yaw = slot.angle + Math.PI / 2 + slot.yaw * (isOpening ? 0.4 : 1)

  // Where the lid comes to rest: leaning against the side of its box.
  const rest = { x: parts.w / 2 + 0.1, y: parts.w * 0.42, z: 0.06, r: -1.2 }

  useEffect(() => {
    const drop = useStore.getState().dropping === id
    if (reducedMotion) return
    const g = root.current
    if (drop) {
      gsap.fromTo(g.position, { y: 4.4 }, { y: position[1], duration: 0.85, delay: 0.25, ease: 'bounce.out' })
      gsap.fromTo(g.scale, { x: 0.9, y: 1.1, z: 0.9 }, { x: 1, y: 1, z: 1, duration: 0.5, delay: 0.55, ease: 'back.out(3)' })
      useStore.setState({ dropping: null })
    } else {
      gsap.fromTo(g.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, duration: 0.6, delay: 0.1 + Math.random() * 0.25, ease: 'back.out(1.6)' })
    }
  }, [id])

  useEffect(() => {
    if (isOpening) return
    const l = lid.current
    if (gift.opened) {
      l.position.set(rest.x, rest.y, rest.z)
      l.rotation.set(0, 0, rest.r)
    } else {
      l.position.set(0, parts.lidY, 0)
      l.rotation.set(0, 0, 0)
    }
    card.current.visible = false
  }, [gift.opened, isOpening, parts])

  useEffect(() => {
    if (!isOpening) return undefined
    const l = lid.current
    const showLetter = () => useStore.setState({ letter: gift })
    if (gift.opened || reducedMotion) {
      const wait = gsap.delayedCall(reducedMotion ? 0.05 : 0.9, () => {
        useStore.getState().markOpened(id)
        showLetter()
      })
      return () => wait.kill()
    }
    const c = card.current
    const tl = gsap.timeline({ delay: 1.05 })
    tl.call(rustle)
      .to(root.current.scale, { x: 1.05, y: 0.93, z: 1.05, duration: 0.18, ease: 'power2.out' })
      .to(root.current.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'elastic.out(1.1, 0.4)' })
      .to(l.position, { y: parts.lidY + 0.62, x: 0.5, z: -0.25, duration: 0.6, ease: 'power3.out' }, 0.18)
      .to(l.rotation, { z: -0.55, x: 0.1, duration: 0.6, ease: 'power2.out' }, 0.18)
      .call(() => {
        burst.current.t = 0
        flourish()
      }, null, 0.24)
      .set(c, { visible: true }, 0.3)
      .fromTo(c.position, { y: parts.h * 0.5 }, { y: parts.h + 0.34, duration: 0.95, ease: 'back.out(1.3)' }, 0.32)
      .fromTo(c.rotation, { y: -0.7 }, { y: 0, duration: 0.95, ease: 'power2.out' }, 0.32)
      .to(l.position, { x: rest.x, z: rest.z, duration: 0.5, ease: 'power1.inOut' }, 0.78)
      .to(l.position, { y: rest.y, duration: 0.5, ease: 'power2.in' }, 0.8)
      .to(l.rotation, { z: rest.r, x: 0, duration: 0.5, ease: 'power1.in' }, 0.8)
      .call(thump, null, 1.28)
      .call(showLetter, null, 1.45)
      .call(() => useStore.getState().markOpened(id), null, 1.46)
    return () => tl.kill()
    // `gift` changes when it is marked as opened: that must not restart the sequence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpening])

  const hover = (on) => (e) => {
    e.stopPropagation()
    if (!gift.text) return
    pointer.current = on
    document.body.classList.toggle('over-gift', on)
    if (!reducedMotion) gsap.to(root.current.position, { y: position[1] + (on ? 0.07 : 0), duration: 0.35, ease: 'power3.out', overwrite: 'auto' })
  }
  useEffect(() => () => pointer.current && document.body.classList.remove('over-gift'), [])

  return (
    <group
      ref={root}
      position={position}
      rotation-y={yaw}
      onPointerOver={hover(true)}
      onPointerOut={hover(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6 || isOpening) return
        if (!tapGift(id) && !reducedMotion) gsap.fromTo(root.current.rotation, { z: 0.09 }, { z: 0, duration: 0.8, ease: 'elastic.out(1.4, 0.22)' })
      }}
    >
      <mesh geometry={parts.base} material={paper} castShadow receiveShadow />
      <mesh geometry={parts.baseBand} material={ribbon} />
      <mesh geometry={parts.tissue} visible={gift.opened || isOpening}>
        <meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
      </mesh>
      <group ref={lid}>
        <mesh geometry={parts.lid} material={paper} castShadow />
        <mesh geometry={parts.lidBand} material={ribbon} />
        <mesh geometry={bowGeometry()} material={ribbon} position-y={parts.lidH / 2} castShadow />
      </group>
      <group ref={card} visible={false}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.24, 0.006]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
        <mesh position-z={0.006}>
          <circleGeometry args={[0.045, 24]} />
          <meshStandardMaterial color="#e0314f" roughness={0.4} />
        </mesh>
      </group>
      {isOpening && <Flakes state={burst.current} y={parts.h} />}
    </group>
  )
}

const FLAKES = 54
/** Paper confetti that bursts out of a box and flutters down. */
const PAPER = ['#e0314f', '#ffc52e', '#4fb8f0', '#7ccf4a', '#ff9dbd', '#8a6cf0'].map((c) => new THREE.Color(c))
function Flakes({ state, y }) {
  const ref = useRef()
  const { seeds, o } = useMemo(() => ({
    o: new THREE.Object3D(),
    seeds: Array.from({ length: FLAKES }, () => ({
      a: Math.random() * 6.28, out: 0.25 + Math.random() * 0.85, up: 1.5 + Math.random() * 1.7, s: 0.5 + Math.random(), spin: 3 + Math.random() * 8,
    })),
  }), [])
  useLayoutEffect(() => {
    for (let i = 0; i < FLAKES; i++) ref.current.setColorAt(i, PAPER[i % PAPER.length])
  }, [])
  useFrame((_, delta) => {
    const live = state.t >= 0 && state.t < 2.6
    ref.current.visible = live
    if (!live) return
    state.t += Math.min(delta, 0.05)
    const t = state.t
    const drag = (1 - Math.exp(-2.2 * t)) / 2.2
    seeds.forEach((s, i) => {
      o.position.set(Math.cos(s.a) * s.out * drag * 2.2, Math.max(0.01, y + s.up * drag - 0.34 * t * t), Math.sin(s.a) * s.out * drag * 2.2)
      o.rotation.set(t * s.spin, s.a, t * s.spin * 0.7)
      o.scale.setScalar(s.s * Math.min(1, (2.6 - t) * 1.6))
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, FLAKES]} visible={false} frustumCulled={false}>
      <planeGeometry args={[0.06, 0.036]} />
      <meshBasicMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  )
}
