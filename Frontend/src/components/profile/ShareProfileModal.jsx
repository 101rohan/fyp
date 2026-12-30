import { useEffect, useRef, useState } from 'react'
import QRCode from 'react-qr-code'

const slugifyUsername = (value) =>
  (value || 'vault-user')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'vault-user'

const drawRoundedRect = (ctx, x, y, width, height, radius) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
  ctx.lineTo(x + width, y + height - radius)
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  ctx.lineTo(x + radius, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function ShareProfileModal({ isOpen, onClose, profile }) {
  const qrContainerRef = useRef(null)
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const displayName = profile?.name || 'Vault User'
  const rawUsername = profile?.username || slugifyUsername(displayName)
  const usernameHandle = rawUsername.startsWith('@')
    ? rawUsername
    : `@${rawUsername}`
  const shareUrl = profile?.url || ''

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) {
      setCopied(false)
      setErrorMessage('')
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleCopyLink = async () => {
    if (!shareUrl) return
    setErrorMessage('')

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
      } else {
        const tempInput = document.createElement('textarea')
        tempInput.value = shareUrl
        tempInput.setAttribute('readonly', '')
        tempInput.style.position = 'fixed'
        tempInput.style.opacity = '0'
        document.body.appendChild(tempInput)
        tempInput.select()
        document.execCommand('copy')
        document.body.removeChild(tempInput)
      }

      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setErrorMessage('Could not copy link. Please copy it manually.')
    }
  }

  const handleNativeShare = async () => {
    if (!canNativeShare || !shareUrl) return
    setErrorMessage('')

    try {
      await navigator.share({
        title: `${displayName} on Vault`,
        text: `Check out ${displayName} (${usernameHandle}) on Vault`,
        url: shareUrl,
      })
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setErrorMessage('Could not open share sheet.')
      }
    }
  }

  const handleDownloadQr = () => {
    const svgElement = qrContainerRef.current?.querySelector('svg')
    if (!svgElement) {
      setErrorMessage('QR code is not ready to download yet.')
      return
    }

    setErrorMessage('')
    setDownloading(true)

    try {
      const serializer = new XMLSerializer()
      const svgMarkup = serializer.serializeToString(svgElement)
      const svgBlob = new Blob([svgMarkup], {
        type: 'image/svg+xml;charset=utf-8',
      })
      const blobUrl = URL.createObjectURL(svgBlob)

      const image = new Image()
      image.onload = () => {
        try {
          const canvasWidth = 600
          const canvasHeight = 760
          const qrBoxSize = 440
          const qrPadding = 32
          const qrBoxX = (canvasWidth - qrBoxSize) / 2
          const qrBoxY = 64

          const canvas = document.createElement('canvas')
          canvas.width = canvasWidth
          canvas.height = canvasHeight
          const ctx = canvas.getContext('2d')

          // Outer card background
          ctx.fillStyle = '#f8f8f8'
          ctx.fillRect(0, 0, canvasWidth, canvasHeight)

          // Neo-brutalist border frame
          ctx.strokeStyle = '#1a1a1a'
          ctx.lineWidth = 4
          ctx.strokeRect(20, 20, canvasWidth - 40, canvasHeight - 40)

          // QR white container with hard shadow
          ctx.fillStyle = '#1a1a1a'
          drawRoundedRect(ctx, qrBoxX + 6, qrBoxY + 6, qrBoxSize, qrBoxSize, 10)
          ctx.fill()

          ctx.fillStyle = '#ffffff'
          drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 10)
          ctx.fill()
          ctx.strokeStyle = '#1a1a1a'
          ctx.lineWidth = 3
          ctx.stroke()

          // Draw crisp QR SVG
          ctx.drawImage(
            image,
            qrBoxX + qrPadding,
            qrBoxY + qrPadding,
            qrBoxSize - qrPadding * 2,
            qrBoxSize - qrPadding * 2
          )

          // Display name
          ctx.fillStyle = '#1a1a1a'
          ctx.textAlign = 'center'
          ctx.font = '600 34px Inter, sans-serif'
          ctx.fillText(displayName, canvasWidth / 2, qrBoxY + qrBoxSize + 72)

          // Username handle
          ctx.fillStyle = '#dd5b07'
          ctx.font = '600 24px Inter, sans-serif'
          ctx.fillText(usernameHandle, canvasWidth / 2, qrBoxY + qrBoxSize + 112)

          // Subtle footer
          ctx.fillStyle = '#636363'
          ctx.font = '400 18px Inter, sans-serif'
          ctx.fillText(
            'Scan to view profile on Vault',
            canvasWidth / 2,
            qrBoxY + qrBoxSize + 158
          )

          const pngUrl = canvas.toDataURL('image/png')
          const link = document.createElement('a')
          const fileSlug = slugifyUsername(rawUsername)
          link.href = pngUrl
          link.download = `${fileSlug}-vault-qr.png`
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
        } catch {
          setErrorMessage('Failed to generate QR image.')
        } finally {
          URL.revokeObjectURL(blobUrl)
          setDownloading(false)
        }
      }

      image.onerror = () => {
        URL.revokeObjectURL(blobUrl)
        setDownloading(false)
        setErrorMessage('Failed to render QR code for download.')
      }

      image.src = blobUrl
    } catch {
      setDownloading(false)
      setErrorMessage('Could not export QR code.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Share profile"
        onClick={(event) => event.stopPropagation()}
        className="relative flex w-full max-w-[600px] min-h-[600px] flex-col justify-between rounded-[4px] border border-ink bg-surface p-8"
      >
        {/* Close button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share profile modal"
            className="btn-neo flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] bg-surface text-ink hover:bg-orange-75"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Centered content */}
        <div className="mx-auto my-auto flex w-full max-w-[440px] flex-col gap-5">
          {/* QR Code Display */}
          <div className="flex flex-col items-center">
            <div
              ref={qrContainerRef}
              className="w-full max-w-[296px] rounded-[4px] border border-ink bg-white p-5"
            >
              <QRCode
                value={shareUrl || 'https://vault.local/profile'}
                size={256}
                bgColor="#ffffff"
                fgColor="#1a1a1a"
                level="M"
                style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
              />
            </div>
            <p className="mt-4 text-center font-sans text-[13px] text-gray-200">
              Scan to view {displayName}&apos;s profile
            </p>
          </div>

          {/* Profile URL + Copy */}
          <div className="flex h-12 items-center gap-1 rounded-full border border-ink bg-white p-1 pl-4 focus-within:ring-2 focus-within:ring-orange-300">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Profile URL"
              onFocus={(event) => event.target.select()}
              className="h-full min-w-0 flex-1 truncate bg-transparent font-sans text-[13px] text-ink focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex h-full shrink-0 items-center justify-center rounded-full border border-ink bg-orange-75 px-5 font-body text-[14px] font-medium text-ink transition-colors hover:bg-orange-300/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
            >
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadQr}
              disabled={downloading}
              className="btn-neo flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-orange-300 px-5 font-body text-[15px] font-medium text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px] shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {downloading ? 'Saving...' : 'Download QR'}
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="btn-neo flex h-11 items-center justify-center gap-2 rounded-full bg-surface px-5 font-body text-[15px] font-medium text-ink"
              >
                Share
              </button>
            )}
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-[4px] border border-red-700 bg-red-50 px-3 py-2 font-sans text-[12px] text-red-700"
            >
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default ShareProfileModal
