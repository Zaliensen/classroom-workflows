import React from 'react'

export default function CameraDirector({ camera = 'wide', children }) {
  return (
    <div className={`cartoon-camera cartoon-camera--${camera}`}>
      {children}
    </div>
  )
}
