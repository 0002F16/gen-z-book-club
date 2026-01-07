import React, { useState, useEffect, useRef } from 'react'
import { FaInstagram, FaLinkedin, FaDiscord } from 'react-icons/fa'

function SplashScreen({ onComplete }) {
  const [opacity, setOpacity] = useState(1)

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpacity(0)
      // Notify parent when fade out completes
      setTimeout(() => {
        onComplete?.()
      }, 1000) // Wait for transition to complete
    }, 1200) // 1.2 seconds

    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <div 
      className="splash-screen" 
      style={{ opacity }}
    >
      <div className="splash-text">gen z book club</div>
    </div>
  )
}

function LetterScreen({ onDismiss }) {
  const [opacity, setOpacity] = useState(1)

  const handleDismiss = () => {
    setOpacity(0)
    // Wait for fade out transition before calling onDismiss
    setTimeout(() => {
      onDismiss?.()
    }, 500) // Match transition duration
  }

  return (
    <div 
      className="letter-screen" 
      style={{ opacity }}
      onClick={handleDismiss}
    >
      <div className="letter-content">
        <img 
          src="/letter.png" 
          alt="Letter from John" 
          className="letter-image"
        />
        <button 
          className="letter-cta-button btn btn-primary btn-lg"
          onClick={(e) => {
            e.stopPropagation()
            handleDismiss()
          }}
        >
          Get Started
        </button>
      </div>
    </div>
  )
}

function SocialIcons() {
  return (
    <div className="social-icons-container">
      <a href="#" className="social-icon-link" aria-label="Instagram">
        <span className="social-icon-wrapper">
          <FaInstagram className="social-icon" />
        </span>
      </a>
      <a href="#" className="social-icon-link" aria-label="LinkedIn">
        <span className="social-icon-wrapper">
          <FaLinkedin className="social-icon" />
        </span>
      </a>
      <a href="#" className="social-icon-link" aria-label="Discord">
        <span className="social-icon-wrapper">
          <FaDiscord className="social-icon" />
        </span>
      </a>
    </div>
  )
}

function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [showLetter, setShowLetter] = useState(false)

  // Generate array of book cover paths
  const bookCovers = Array.from({ length: 10 }, (_, i) => `/book-covers/book${i + 1}.png`)
  const scrollContainerRef = useRef(null)
  const isJumpingRef = useRef(false)
  const rafIdRef = useRef(null)

  // Create duplicated arrays for infinite scroll
  // Structure: [last items] + [original items] + [first items]
  const duplicatedCovers = [...bookCovers, ...bookCovers, ...bookCovers]

  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return

    // Set initial scroll position to the start of the original (middle) section
    // Wait for layout to be ready
    const setInitialPosition = () => {
      const sectionWidth = container.scrollWidth / 3
      container.scrollLeft = sectionWidth
    }
    
    // Use requestAnimationFrame to ensure layout is complete
    requestAnimationFrame(() => {
      requestAnimationFrame(setInitialPosition)
    })

    const handleScroll = () => {
      if (isJumpingRef.current) return

      // Cancel any pending animation frame
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
      }

      rafIdRef.current = requestAnimationFrame(() => {
        const scrollLeft = container.scrollLeft
        const scrollWidth = container.scrollWidth
        const sectionWidth = scrollWidth / 3

        // If scrolled into the end duplicate (last section), jump to corresponding position in original
        if (scrollLeft >= sectionWidth * 2) {
          isJumpingRef.current = true
          // Temporarily disable smooth scrolling for instant jump
          const originalScrollBehavior = container.style.scrollBehavior
          container.style.scrollBehavior = 'auto'
          
          // Calculate the offset within the duplicate section and jump
          const offset = scrollLeft - sectionWidth * 2
          container.scrollLeft = sectionWidth + offset
          
          // Re-enable smooth scrolling on next frame
          requestAnimationFrame(() => {
            container.style.scrollBehavior = originalScrollBehavior || ''
            isJumpingRef.current = false
          })
        }
        // If scrolled into the start duplicate (first section), jump to corresponding position in original
        else if (scrollLeft < sectionWidth) {
          isJumpingRef.current = true
          // Temporarily disable smooth scrolling for instant jump
          const originalScrollBehavior = container.style.scrollBehavior
          container.style.scrollBehavior = 'auto'
          
          // Jump to the same offset position in the original section
          container.scrollLeft = sectionWidth + scrollLeft
          
          // Re-enable smooth scrolling on next frame
          requestAnimationFrame(() => {
            container.style.scrollBehavior = originalScrollBehavior || ''
            isJumpingRef.current = false
          })
        }
      })
    }

    container.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
      }
      container.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleSplashComplete = () => {
    setShowSplash(false)
    setShowLetter(true)
  }

  const handleLetterDismiss = () => {
    setShowLetter(false)
  }

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      {showLetter && <LetterScreen onDismiss={handleLetterDismiss} />}
      <div className="homepage-container">
        <label className="homepage-label">gen z book club</label>
        <div className="book-scroll-container" ref={scrollContainerRef}>
          {duplicatedCovers.map((cover, index) => (
            <img
              key={index}
              src={cover}
              alt={`Book ${(index % bookCovers.length) + 1}`}
              className="book-cover"
            />
          ))}
        </div>
        <SocialIcons />
      </div>
    </>
  )
}

export default App

