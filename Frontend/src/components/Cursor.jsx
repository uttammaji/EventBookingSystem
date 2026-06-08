import { useEffect } from 'react'

export default function Cursor() {
    useEffect(() => {
        const cursor = document.querySelector('.custom-cursor')
        const follower = document.querySelector('.custom-cursor-follower')
        if (!cursor || !follower) return

        let mouseX = -100, mouseY = -100
        let followerX = -100, followerY = -100
        let rafId

        const onMove = (e) => {
            mouseX = e.clientX
            mouseY = e.clientY
            gsap_translate(cursor, mouseX - 6, mouseY - 6)
        }

        function gsap_translate(el, x, y) {
            el.style.left = x + 'px'
            el.style.top = y + 'px'
        }

        const animate = () => {
            followerX += (mouseX - followerX - 20) * 0.12
            followerY += (mouseY - followerY - 20) * 0.12
            follower.style.left = followerX + 'px'
            follower.style.top = followerY + 'px'
            rafId = requestAnimationFrame(animate)
        }

        const addHover = (e) => {
            cursor.classList.add('hovering')
            follower.classList.add('hovering')
        }
        const removeHover = () => {
            cursor.classList.remove('hovering')
            follower.classList.remove('hovering')
        }

        const attachHoverListeners = () => {
            document.querySelectorAll('a, button, [data-cursor-hover], input, textarea').forEach(el => {
                el.addEventListener('mouseenter', addHover)
                el.addEventListener('mouseleave', removeHover)
            })
        }

        document.addEventListener('mousemove', onMove)
        attachHoverListeners()
        rafId = requestAnimationFrame(animate)

        // Re-attach on DOM changes
        const observer = new MutationObserver(attachHoverListeners)
        observer.observe(document.body, { childList: true, subtree: true })

        return () => {
            document.removeEventListener('mousemove', onMove)
            cancelAnimationFrame(rafId)
            observer.disconnect()
        }
    }, [])

    return (
        <>
            <div className="custom-cursor" />
            <div className="custom-cursor-follower" />
        </>
    )
}