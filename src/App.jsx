import React, { useState, useEffect, useRef, useCallback } from 'react'
import { FaInstagram, FaLinkedin, FaDiscord } from 'react-icons/fa'

function SplashScreen({ onComplete, isReady, onFadeStart }) {
  const [opacity, setOpacity] = useState(1)

  useEffect(() => {
    // Only start fade-out when image is ready
    if (!isReady) return

    const timer = setTimeout(() => {
      // Notify parent that fade is starting (so letter can appear immediately)
      onFadeStart?.()
      setOpacity(0)
      // Notify parent when fade out completes
      setTimeout(() => {
        onComplete?.()
      }, 1000) // Wait for transition to complete
    }, 1200) // 1.2 seconds

    return () => clearTimeout(timer)
  }, [onComplete, isReady, onFadeStart])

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
          get started
        </button>
      </div>
    </div>
  )
}

function SocialIcons() {
  return (
    <div className="social-icons-container">
      <a href="https://www.instagram.com/genz_bookclub/" className="social-icon-link" aria-label="Instagram">
        <span className="social-icon-wrapper">
          <FaInstagram className="social-icon" />
        </span>
      </a>
      <a href="https://www.linkedin.com/company/105647864/" className="social-icon-link" aria-label="LinkedIn">
        <span className="social-icon-wrapper">
          <FaLinkedin className="social-icon" />
        </span>
      </a>
      <a href="https://discord.gg/Av6aSrAEFR" className="social-icon-link" aria-label="Discord">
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
  const [showHomepage, setShowHomepage] = useState(false)
  const [isLetterLoaded, setIsLetterLoaded] = useState(false)
  const [showIdleBooks, setShowIdleBooks] = useState(false)
  const [idleBooks, setIdleBooks] = useState([])
  const idleTimerRef = useRef(null)
  const lastMouseMoveRef = useRef(Date.now())
  const booksShowingRef = useRef(false)
  const mousePositionRef = useRef({ x: 0, y: 0 })
  const booksJustShownRef = useRef(false)

  // Shelf order. Sizes are playful, not real: Atomic Habits (20) is "average", 30 is as tall as the screen allows
  const books = [
    ['book1.png', 19], // The Vegetarian
    ['book2.png', 15], // The Kite Runner
    ['book3.png', 25], // Picking Daisies on Sundays (padded image)
    ['book4.png', 30], // Infinite Jest, comically huge
    ['book12.jpg', 21], // Kalahating Bahaghari
    ['book5.png', 20], // Atomic Habits
    ['book13.jpg', 22], // Hue City
    ['book6.png', 17], // The Hunger Games box set
    ['book7.png', 24], // Some People Need Killing
    ['book8.png', 16], // The Order of Serpents
    ['book14.jpg', 23], // Water Moon
    ['book9.png', 13], // Priest
    ['book10.png', 14], // Photocard (padded image, so it looks about 10)
    ['book11.png', 28], // White Nights
  ]
  const bookCovers = books.map(([file]) => `/book-covers/${file}`)
  const bookHeights = books.map(([, height]) => height)
  // Generate array of book GIF paths
  const bookGifs = ['book-1.gif', 'book-2.gif', 'book-3.gif', 'book-4.gif', 'book-5.gif', 'book-6.gif', 'book-7.gif', 'book-8.gif', 'book-9.gif', 'book-11.gif']
  const scrollContainerRef = useRef(null)
  const isJumpingRef = useRef(false)
  const rafIdRef = useRef(null)

  // Preload letter image
  useEffect(() => {
    const letterImage = new Image()
    
    letterImage.onload = () => {
      setIsLetterLoaded(true)
    }
    
    letterImage.onerror = () => {
      // Even if image fails to load, allow splash to complete
      setIsLetterLoaded(true)
    }
    
    letterImage.src = '/letter.png'
  }, [])

  // Function to show idle books (for testing)
  const triggerIdleBooks = useCallback(() => {
    const mouseX = mousePositionRef.current.x
    const mouseY = mousePositionRef.current.y
    const safeZone = 50 // Don't place books within 50px of cursor (reduced since books are smaller)
    
    const newBooks = []
    let bookIdCounter = 0
    
    // Create 4-9 copies of each GIF
    bookGifs.forEach((gif) => {
      const copies = Math.floor(Math.random() * 6) + 4 // Random between 4-9
      
      for (let i = 0; i < copies; i++) {
        let x, y
        let attempts = 0
        // Try to place book away from cursor
        do {
          x = Math.random() * (window.innerWidth - 60) // 60px is the new book width
          y = Math.random() * (window.innerHeight - 60)
          attempts++
        } while (
          attempts < 10 && 
          Math.abs(x - mouseX) < safeZone && 
          Math.abs(y - mouseY) < safeZone
        )
        
        newBooks.push({
          id: bookIdCounter++,
          src: `/book-gifs/${gif}`,
          x,
          y,
          visible: true,
          animationDelay: Math.random() * 3 // Random delay between 0-3 seconds
        })
      }
    })
    
    setIdleBooks(newBooks)
    setShowIdleBooks(true)
    booksShowingRef.current = true
    booksJustShownRef.current = true
    // Allow hover after a short delay
    setTimeout(() => {
      booksJustShownRef.current = false
    }, 500)
  }, [bookGifs])

  // Idle book GIFs feature - show books after 30 seconds of no mouse movement
  useEffect(() => {
    if (!showHomepage) return

    const handleMouseMove = (e) => {
      // Track mouse position
      mousePositionRef.current = { x: e.clientX, y: e.clientY }
      
      // Don't reset timer if books are currently showing (let them stay visible)
      if (booksShowingRef.current) return
      
      lastMouseMoveRef.current = Date.now()
      
      // Clear existing timer
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current)
      }

      // Set new timer for 30 seconds
      idleTimerRef.current = setTimeout(() => {
        triggerIdleBooks()
      }, 30000) // 30 seconds
    }

    // Initial timer setup (only if books aren't showing)
    if (!booksShowingRef.current) {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current)
      }
      idleTimerRef.current = setTimeout(() => {
        triggerIdleBooks()
      }, 30000)
    }

    window.addEventListener('mousemove', handleMouseMove)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current)
      }
    }
  }, [showHomepage, triggerIdleBooks])

  // Handle book hover - make them disappear
  const handleBookHover = (bookId) => {
    // Prevent immediate hover after books appear
    if (booksJustShownRef.current) return
    
    setIdleBooks(prev => {
      const updated = prev.map(book => 
        book.id === bookId ? { ...book, visible: false } : book
      )
      // Check if all books are hidden
      const allHidden = updated.every(book => !book.visible)
      if (allHidden) {
        setShowIdleBooks(false)
        booksShowingRef.current = false
        // Reset timer for next appearance
        if (idleTimerRef.current) {
          clearTimeout(idleTimerRef.current)
        }
        idleTimerRef.current = setTimeout(() => {
          triggerIdleBooks()
        }, 30000)
      }
      return updated
    })
  }

  // Keyboard shortcut to test idle books (press 'B' key)
  useEffect(() => {
    if (!showHomepage) return

    const handleKeyPress = (e) => {
      // Press 'B' key to trigger books (for testing)
      if (e.key === 'b' || e.key === 'B') {
        triggerIdleBooks()
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [showHomepage, triggerIdleBooks])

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

  // Convert vertical scroll to horizontal scroll
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container || !showHomepage) return

    let scrollVelocity = 0
    let isScrolling = false
    let rafId = null

    const smoothScroll = () => {
      if (Math.abs(scrollVelocity) > 0.1) {
        container.scrollLeft += scrollVelocity
        scrollVelocity *= 0.85 // Deceleration for smooth momentum
        rafId = requestAnimationFrame(smoothScroll)
        // Trigger the scroll handler to handle infinite scroll logic
        container.dispatchEvent(new Event('scroll'))
      } else {
        isScrolling = false
        scrollVelocity = 0
      }
    }

    const handleWheel = (e) => {
      // Only handle vertical scrolling (deltaY)
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        // Prevent default vertical scrolling
        e.preventDefault()
        
        // Convert vertical scroll to horizontal scroll with acceleration
        const scrollSpeed = 0.2 // momentum adds up to about 1.3x the wheel distance
        scrollVelocity += e.deltaY * scrollSpeed
        
        // Start smooth scrolling animation if not already running
        if (!isScrolling) {
          isScrolling = true
          rafId = requestAnimationFrame(smoothScroll)
        }
      }
    }

    // Touch: swipe up/down moves the shelf too; sideways swipes stay native (touch-action: pan-x)
    let lastX = 0
    let lastY = 0
    const handleTouchStart = (e) => {
      lastX = e.touches[0].clientX
      lastY = e.touches[0].clientY
      scrollVelocity = 0
    }
    const handleTouchMove = (e) => {
      const { clientX, clientY } = e.touches[0]
      const dx = lastX - clientX
      const dy = lastY - clientY
      lastX = clientX
      lastY = clientY
      if (Math.abs(dy) > Math.abs(dx)) {
        container.scrollLeft += dy * 1.5
      }
    }

    // Add wheel event listener to the window so it works anywhere on the page
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: true })

    return () => {
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      if (rafId) {
        cancelAnimationFrame(rafId)
      }
    }
  }, [showHomepage])

  const handleSplashFadeStart = () => {
    // Show letter screen immediately when splash starts fading
    setShowLetter(true)
  }

  const handleSplashComplete = () => {
    setShowSplash(false)
  }

  const handleLetterDismiss = () => {
    setShowLetter(false)
    // Start homepage fade-in immediately
    setShowHomepage(true)
  }

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleSplashComplete} onFadeStart={handleSplashFadeStart} isReady={isLetterLoaded} />}
      {showLetter && <LetterScreen onDismiss={handleLetterDismiss} />}
      <div className={`homepage-container ${showHomepage ? 'homepage-visible' : ''}`}>
        <label className="homepage-label">gen z book club</label>
        <div className="book-scroll-container" ref={scrollContainerRef}>
          {duplicatedCovers.map((cover, index) => (
            <img
              key={index}
              src={cover}
              alt={`Book ${(index % bookCovers.length) + 1}`}
              className="book-cover"
              style={{ '--book-height': bookHeights[index % bookCovers.length] }}
            />
          ))}
        </div>
        <SocialIcons />
        
        {/* Idle book GIFs */}
        {showIdleBooks && (
          <div className="idle-books-container">
            {idleBooks.map((book) => (
              book.visible && (
                <img
                  key={book.id}
                  src={book.src}
                  alt="Floating book"
                  className="idle-book-gif"
                  style={{
                    left: `${book.x}px`,
                    top: `${book.y}px`,
                    animationDelay: `${book.animationDelay || 0}s`,
                  }}
                  onMouseEnter={() => handleBookHover(book.id)}
                />
              )
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default App

