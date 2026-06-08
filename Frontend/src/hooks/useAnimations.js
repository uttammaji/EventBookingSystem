import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Register GSAP ScrollTrigger plugin once
gsap.registerPlugin(ScrollTrigger)

// =============================================================================
// CUSTOM HOOKS COLLECTION
// Reusable animation and interaction hooks for the Ticketa application.
// =============================================================================

// =============================================================================
// useLenis - SMOOTH SCROLLING
// Initializes Lenis for butter-smooth scrolling with GSAP integration.
// Should be called once at the app level (e.g., in App.jsx or a layout component).
// =============================================================================

/**
 * Initializes Lenis smooth scrolling with GSAP ScrollTrigger synchronization.
 * 
 * @example
 * function App() {
 *   useLenis()
 *   return <div>...</div>
 * }
 */
export function useLenis() {
    useEffect(() => {
        // Initialize Lenis with custom configuration
        const lenis = new Lenis({
            duration: 1.2,                                        // Scroll duration in seconds
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Exponential ease-out
            orientation: 'vertical',                              // Scroll direction
            smoothWheel: true,                                    // Smooth mouse wheel scrolling
            smoothTouch: false,                                   // Disable on touch (native scroll feels better)
            wheelMultiplier: 1,                                   // Wheel sensitivity
            touchMultiplier: 2,                                   // Touch sensitivity
            infinite: false,                                      // No infinite scroll
        })

        // Sync Lenis with GSAP ScrollTrigger on each scroll event
        lenis.on('scroll', ScrollTrigger.update)

        // Animation frame loop for Lenis
        const raf = (time) => {
            lenis.raf(time)
            requestAnimationFrame(raf)
        }
        const rafId = requestAnimationFrame(raf)

        // Also sync with GSAP ticker for precise timing
        gsap.ticker.add((time) => {
            lenis.raf(time * 1000)
        })
        gsap.ticker.lagSmoothing(0)

        // Update ScrollTrigger on window resize
        const handleResize = () => {
            ScrollTrigger.refresh()
        }
        window.addEventListener('resize', handleResize)

        // Cleanup on unmount
        return () => {
            cancelAnimationFrame(rafId)
            lenis.destroy()
            gsap.ticker.remove((time) => {
                lenis.raf(time * 1000)
            })
            window.removeEventListener('resize', handleResize)
        }
    }, [])
}

// =============================================================================
// useCursor - CUSTOM CURSOR ANIMATION
// Creates a custom cursor with a smooth trailing follower dot.
// Handles hover states on interactive elements.
// 
// NOTE: This is a simplified version. For the full-featured cursor,
// use the Cursor component (components/Cursor.jsx) instead.
// =============================================================================

/**
 * Initializes a custom cursor with follower animation.
 * Attaches hover listeners to all interactive elements automatically.
 * 
 * @deprecated Consider using the Cursor component for better performance and features.
 */
export function useCursor() {
    useEffect(() => {
        const cursor = document.querySelector('.custom-cursor')
        const follower = document.querySelector('.custom-cursor-follower')

        // Exit if cursor elements don't exist
        if (!cursor || !follower) return

        // ---------------------------------------------------------------------
        // Position tracking
        // ---------------------------------------------------------------------
        let mouseX = 0
        let mouseY = 0
        let followerX = 0
        let followerY = 0
        let rafId = null
        let isHovering = false

        // ---------------------------------------------------------------------
        // Mouse move handler - main cursor follows instantly
        // ---------------------------------------------------------------------
        const handleMouseMove = (e) => {
            mouseX = e.clientX
            mouseY = e.clientY
            cursor.style.transform = `translate3d(${mouseX - 6}px, ${mouseY - 6}px, 0)`
        }

        // ---------------------------------------------------------------------
        // Animation loop - follower trails with smooth interpolation
        // ---------------------------------------------------------------------
        const animate = () => {
            // Smooth lerp toward mouse position
            const ease = 0.12
            followerX += (mouseX - followerX - 20) * ease
            followerY += (mouseY - followerY - 20) * ease

            follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0)`

            rafId = requestAnimationFrame(animate)
        }

        // ---------------------------------------------------------------------
        // Hover state handlers
        // ---------------------------------------------------------------------
        const handleMouseEnter = () => {
            isHovering = true
            cursor.classList.add('hovering')
            follower.classList.add('hovering')
        }

        const handleMouseLeave = () => {
            isHovering = false
            cursor.classList.remove('hovering')
            follower.classList.remove('hovering')
        }

        // ---------------------------------------------------------------------
        // Click feedback
        // ---------------------------------------------------------------------
        const handleMouseDown = () => {
            cursor.classList.add('clicking')
        }

        const handleMouseUp = () => {
            cursor.classList.remove('clicking')
        }

        // ---------------------------------------------------------------------
        // Window edge detection - hide cursor when leaving window
        // ---------------------------------------------------------------------
        const handleWindowLeave = () => {
            cursor.style.opacity = '0'
            follower.style.opacity = '0'
        }

        const handleWindowEnter = () => {
            cursor.style.opacity = '0.9'
            follower.style.opacity = '0.6'
        }

        // ---------------------------------------------------------------------
        // Attach event listeners
        // ---------------------------------------------------------------------
        document.addEventListener('mousemove', handleMouseMove, { passive: true })
        document.addEventListener('mousedown', handleMouseDown)
        document.addEventListener('mouseup', handleMouseUp)
        document.addEventListener('mouseleave', handleWindowLeave)
        document.addEventListener('mouseenter', handleWindowEnter)

        // Attach hover listeners to all interactive elements
        const attachHoverListeners = () => {
            const selectors = [
                'a',
                'button',
                '[data-cursor-hover]',
                'input',
                'textarea',
                'select',
                '[role="button"]',
            ]

            document.querySelectorAll(selectors.join(', ')).forEach(el => {
                el.addEventListener('mouseenter', handleMouseEnter)
                el.addEventListener('mouseleave', handleMouseLeave)
            })
        }

        attachHoverListeners()

        // Start animation loop
        rafId = requestAnimationFrame(animate)

        // ---------------------------------------------------------------------
        // Cleanup
        // ---------------------------------------------------------------------
        return () => {
            cancelAnimationFrame(rafId)

            document.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mousedown', handleMouseDown)
            document.removeEventListener('mouseup', handleMouseUp)
            document.removeEventListener('mouseleave', handleWindowLeave)
            document.removeEventListener('mouseenter', handleWindowEnter)

            // Remove hover listeners from all elements
            const selectors = [
                'a', 'button', '[data-cursor-hover]',
                'input', 'textarea', 'select', '[role="button"]',
            ]
            document.querySelectorAll(selectors.join(', ')).forEach(el => {
                el.removeEventListener('mouseenter', handleMouseEnter)
                el.removeEventListener('mouseleave', handleMouseLeave)
            })
        }
    }, [])
}

// =============================================================================
// useTextReveal - SCROLL-TRIGGERED TEXT ANIMATION
// Reveals text elements with a slide-up animation when they enter the viewport.
// =============================================================================

/**
 * Applies scroll-triggered reveal animations to child elements with [data-reveal] attribute.
 * 
 * @param {React.RefObject} ref - React ref pointing to the container element
 * @param {Object} [options={}] - Additional GSAP ScrollTrigger options
 * 
 * @example
 * const containerRef = useRef(null)
 * useTextReveal(containerRef)
 * 
 * return (
 *   <div ref={containerRef}>
 *     <h1 data-reveal>This will animate in</h1>
 *     <p data-reveal>This too, but staggered</p>
 *   </div>
 * )
 */
export function useTextReveal(ref, options = {}) {
    useEffect(() => {
        // Guard: exit if ref is not attached to a DOM element
        if (!ref.current) return

        // Find all elements with the data-reveal attribute
        const elements = ref.current.querySelectorAll('[data-reveal]')

        if (elements.length === 0) {
            console.warn('useTextReveal: No elements with [data-reveal] found')
            return
        }

        // Create scroll-triggered animations for each element
        const animations = []

        elements.forEach((el, index) => {
            const animation = gsap.fromTo(
                el,
                {
                    y: 80,
                    opacity: 0,
                },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1.2,
                    delay: options.stagger ? index * 0.1 : 0, // Optional stagger
                    ease: 'power4.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',           // Start when element top reaches 85% of viewport
                        end: 'bottom 20%',           // End when element bottom reaches 20% of viewport
                        toggleActions: 'play none none reverse', // Play forward, reverse on scroll back
                        markers: false,              // Set to true for debugging
                        ...options,                  // Spread any additional options
                    },
                }
            )

            animations.push(animation)
        })

        // Cleanup: kill all ScrollTrigger instances on unmount
        return () => {
            animations.forEach(anim => anim.kill())
            ScrollTrigger.getAll().forEach(trigger => {
                if (trigger.vars.trigger && ref.current?.contains(trigger.vars.trigger)) {
                    trigger.kill()
                }
            })
        }
    }, [ref, options])
}

// =============================================================================
// useParallax - PARALLAX SCROLL EFFECT
// Creates a smooth parallax scrolling effect on the target element.
// =============================================================================

/**
 * Applies a parallax scroll effect to the target element.
 * The element moves at a different speed than the scroll, creating depth.
 * 
 * @param {React.RefObject} ref - React ref pointing to the target element
 * @param {number} [speed=0.5] - Parallax speed (0 = no movement, 1 = moves with scroll)
 * @param {Object} [options={}] - Additional GSAP ScrollTrigger options
 * 
 * @example
 * const heroRef = useRef(null)
 * useParallax(heroRef, 0.3) // 30% speed - subtle depth effect
 * 
 * return <div ref={heroRef} className="hero">...</div>
 */
export function useParallax(ref, speed = 0.5, options = {}) {
    useEffect(() => {
        // Guard: exit if ref is not attached
        if (!ref.current) return

        // Clamp speed between 0 and 1
        const clampedSpeed = Math.max(0, Math.min(1, speed))

        // Create the parallax animation
        const animation = gsap.to(ref.current, {
            yPercent: clampedSpeed * 100, // Move by percentage of element height
            ease: 'none',                  // Linear movement for smooth parallax
            scrollTrigger: {
                trigger: ref.current,
                start: 'top bottom',       // Start when element top hits viewport bottom
                end: 'bottom top',         // End when element bottom hits viewport top
                scrub: true,               // Smooth scrubbing - ties animation to scroll position
                ...options,
            },
        })

        // Cleanup
        return () => {
            animation.kill()
            if (animation.scrollTrigger) {
                animation.scrollTrigger.kill()
            }
        }
    }, [ref, speed, options])
}

// =============================================================================
// useScrollProgress - SCROLL PROGRESS TRACKING
// Returns the current scroll progress as a percentage (0-100).
// =============================================================================

/**
 * Tracks the current scroll progress of the page.
 * 
 * @returns {React.RefObject} progressRef - Contains the current progress value
 * 
 * @example
 * const progressRef = useScrollProgress()
 * // progressRef.current contains value between 0 and 100
 */
export function useScrollProgress() {
    const progressRef = useRef(0)

    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY
            const docHeight = document.documentElement.scrollHeight - window.innerHeight
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0
            progressRef.current = Math.round(progress)
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        handleScroll() // Initial calculation

        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    return progressRef
}

// =============================================================================
// useMediaQuery - RESPONSIVE BREAKPOINT DETECTION
// Returns whether a media query matches the current viewport.
// =============================================================================

/**
 * Detects if a CSS media query matches the current viewport.
 * 
 * @param {string} query - CSS media query string (e.g., '(min-width: 768px)')
 * @returns {boolean} Whether the query matches
 * 
 * @example
 * const isDesktop = useMediaQuery('(min-width: 1024px)')
 */
export function useMediaQuery(query) {
    const [matches, setMatches] = useState(false)

    useEffect(() => {
        const mediaQuery = window.matchMedia(query)

        // Set initial value
        setMatches(mediaQuery.matches)

        // Listen for changes
        const handleChange = (e) => {
            setMatches(e.matches)
        }

        mediaQuery.addEventListener('change', handleChange)

        return () => {
            mediaQuery.removeEventListener('change', handleChange)
        }
    }, [query])

    return matches
}