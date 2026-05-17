import { onUnmounted, nextTick } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useScrollAnim() {
  const triggers = []

  function track(tw) {
    triggers.push(tw)
    return tw
  }

  // 滚动到视口时 fade + slide 入场
  function scrollReveal(selector, options = {}) {
    const {
      y = 60,
      x = 0,
      duration = 1,
      delay = 0,
      ease = 'power3.out',
      start = 'top 85%',
    } = options

    nextTick(() => {
      document.querySelectorAll(selector).forEach(el => {
        track(
          gsap.fromTo(
            el,
            { y, x, opacity: 0 },
            {
              y: 0,
              x: 0,
              opacity: 1,
              duration,
              delay,
              ease,
              scrollTrigger: {
                trigger: el,
                start,
                once: true,
              },
            }
          )
        )
      })
    })
  }

  // 多元素依次 stagger 入场
  function scrollStagger(selector, options = {}) {
    const {
      y = 50,
      x = 0,
      duration = 0.8,
      stagger = 0.15,
      ease = 'power3.out',
      start = 'top 85%',
    } = options

    nextTick(() => {
      const els = document.querySelectorAll(selector)
      if (!els.length) return
      track(
        gsap.fromTo(
          els,
          { y, x, opacity: 0 },
          {
            y: 0,
            x: 0,
            opacity: 1,
            duration,
            stagger,
            ease,
            scrollTrigger: {
              trigger: els[0].parentElement || els[0],
              start,
              once: true,
            },
          }
        )
      )
    })
  }

  // 数字从 0 滚动到目标值
  function scrollCounter(selector, target, options = {}) {
    const { duration = 2, decimals = 0, prefix = '', suffix = '' } = options

    nextTick(() => {
      const el = typeof selector === 'string' ? document.querySelector(selector) : selector
      if (!el) return
      const obj = { val: 0 }
      track(
        gsap.to(obj, {
          val: target,
          duration,
          ease: 'power2.out',
          onUpdate() {
            el.textContent = prefix + obj.val.toFixed(decimals) + suffix
          },
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        })
      )
    })
  }

  // 元素从缩放缩小 → 正常大小入场
  function scrollScale(selector, options = {}) {
    const {
      scale = 0.85,
      duration = 1,
      ease = 'power3.out',
      start = 'top 85%',
    } = options

    nextTick(() => {
      const els = document.querySelectorAll(selector)
      if (!els.length) return
      track(
        gsap.fromTo(
          els,
          { scale, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration,
            ease,
            scrollTrigger: {
              trigger: els.length === 1 ? els[0] : els[0].parentElement || els[0],
              start,
              once: true,
            },
          }
        )
      )
    })
  }

  onUnmounted(() => {
    triggers.forEach(tw => {
      if (tw.scrollTrigger) tw.scrollTrigger.kill()
      if (tw.kill) tw.kill()
    })
    triggers.length = 0
  })

  return {
    scrollReveal,
    scrollStagger,
    scrollCounter,
    scrollScale,
  }
}
