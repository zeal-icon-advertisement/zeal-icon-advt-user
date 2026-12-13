import { useLayoutEffect, useRef, useState } from 'react'

const CARD_RATIOS = { landscape: 3 / 2, portrait: 3 / 4 }

export default function FolderGalleryImage({ src, alt, orientation }) {
  const frameRef = useRef(null)
  const [imageSize, setImageSize] = useState(null)
  const [frameSize, setFrameSize] = useState(null)
  const cardRatio = CARD_RATIOS[orientation]
  const imageRatio = imageSize ? imageSize.width / imageSize.height : null
  const ratioDifference = imageRatio ? Math.abs(imageRatio - cardRatio) / cardRatio : 0
  const canFillWithoutUpscaling = Boolean(imageSize && frameSize) &&
    imageSize.width >= frameSize.width && imageSize.height >= frameSize.height
  const useCover = imageRatio && ratioDifference <= 0.25 && canFillWithoutUpscaling

  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined

    const updateFrameSize = () => {
      const { width, height } = frame.getBoundingClientRect()
      setFrameSize({ width, height })
    }

    updateFrameSize()
    const observer = new ResizeObserver(updateFrameSize)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  function recordImageSize(event) {
    const { naturalWidth: width, naturalHeight: height } = event.currentTarget
    if (width && height) setImageSize({ width, height })
  }

  return (
    <span
      ref={frameRef}
      className={`glass-inner relative block overflow-hidden bg-soft ${
        orientation === 'landscape' ? 'aspect-3/2' : 'aspect-3/4'
      }`}
    >
      {imageRatio && !useCover ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-xl"
        />
      ) : null}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={imageSize?.width}
        height={imageSize?.height}
        onLoad={recordImageSize}
        className={
          useCover
            ? 'photo-zoom relative block size-full object-cover object-center'
            : 'photo-zoom relative block max-h-full max-w-full object-contain object-center'
        }
        style={
          useCover
            ? undefined
            : { width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }
        }
      />
    </span>
  )
}
