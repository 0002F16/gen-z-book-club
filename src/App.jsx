import React from 'react'

function App() {
  // Generate array of book cover paths
  const bookCovers = Array.from({ length: 10 }, (_, i) => `/book-covers/book${i + 1}.png`)

  return (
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
  )
}

export default App

