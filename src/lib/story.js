import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { POSES, STORY, channels, reducedMotion, rig, table } from './motion.js'

gsap.registerPlugin(ScrollTrigger)

/** Every chapter has its own lamp level and its own solid room colour. */
const ROOMS = {
  hero: { mood: 0, room: '#86d2f5' },
  glaze: { mood: 0, room: '#ffb3cb' },
  gift: { mood: 0, room: '#ffbe8a' },
  drum: { mood: 0.2, room: '#b9a5f5' },
  night: { mood: 1, room: '#2c2b73' },
}
/** When each shot is reached, matched to the scroll positions where the chapters are centred on screen. */
const STOPS = [0, 0.91, 2, 3.09, 4]
const shot = (name) => ({ ...POSES[name], mood: ROOMS[name].mood, ...channels(ROOMS[name].room) })

/** The home page: scrolling scrubs a timeline of camera shots, and the rig follows it while nothing else needs it. */
export const story = {
  shot: shot('hero'),
  follow: false,
  lenis: null,

  /** Glides from wherever the camera is to the current shot, then follows the scroll again. */
  join() {
    story.follow = false
    const from = { ...rig }
    const mix = { t: 0 }
    gsap.killTweensOf(rig)
    story.joining?.kill()
    story.joining = gsap.to(mix, {
      t: 1,
      duration: reducedMotion ? 0.01 : 1.3,
      ease: 'power3.inOut',
      onUpdate: () => { for (const k in story.shot) rig[k] = from[k] + (story.shot[k] - from[k]) * mix.t },
      onComplete: () => { story.follow = true },
    })
  },

  mount(root) {
    const timeline = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
    timeline.set(story.shot, shot(STORY[0]), 0)
    STORY.slice(1).forEach((name, i) => timeline.to(story.shot, { ...shot(name), duration: STOPS[i + 1] - STOPS[i] }, STOPS[i]))
    const trigger = ScrollTrigger.create({ trigger: root, start: 'top top', end: 'bottom bottom', animation: timeline, scrub: true })

    const reveals = gsap.context(() => {
      if (reducedMotion) return
      gsap.utils.toArray('.chapter-text').forEach((el) => {
        gsap.from(el, {
          y: 60, autoAlpha: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top bottom-=24', toggleActions: 'play none none reverse' },
        })
      })
    }, root)

    if (!reducedMotion) {
      story.lenis = new Lenis({ lerp: 0.1 })
      story.lenis.on('scroll', ScrollTrigger.update)
    }
    const tick = (time) => {
      story.lenis?.raf(time * 1000)
      if (story.follow) Object.assign(rig, story.shot)
      // In the gift chapter the table settles with the gifts to the front.
      table.aim = Math.round(timeline.time()) === STORY.indexOf('gift') ? 0 : null
    }
    gsap.ticker.add(tick)

    return () => {
      gsap.ticker.remove(tick)
      story.lenis?.destroy()
      story.lenis = null
      story.joining?.kill()
      story.follow = false
      table.aim = null
      reveals.revert()
      trigger.kill()
      timeline.kill()
      Object.assign(story.shot, shot('hero'))
    }
  },
}
