import React, { useState, useEffect } from 'react'

function SplashScreen() {
  const [opacity, setOpacity] = useState(1)

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpacity(0)
    }, 1200) // 1.2 seconds

    return () => clearTimeout(timer)
  }, [])

  return (
    <div 
      className="splash-screen" 
      style={{ opacity }}
    >
      <div className="splash-text">gen z book club</div>
    </div>
  )
}

function App() {
  // Generate array of book cover paths
  const bookCovers = Array.from({ length: 10 }, (_, i) => `/book-covers/book${i + 1}.png`)

  return (
    <>
      <SplashScreen />
      <div className="homepage-container">
        <label className="homepage-label">gen z book club</label>
        <div className="book-scroll-container">
          {bookCovers.map((cover, index) => (
            <img
              key={index}
              src={cover}
              alt={`Book ${index + 1}`}
              className="book-cover"
            />
          ))}
        </div>
      </div>
    </>
  )
}

export default App

