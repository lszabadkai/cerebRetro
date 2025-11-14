/*
MIT License

Copyright (c) 2024 Retro Board

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

import { useState, useEffect, useRef } from 'react'
import QRCode from 'qrcode'

interface InviteDialogProps {
  visible: boolean
  boardId: string
  onClose: () => void
}

export function InviteDialog({ visible, boardId, onClose }: InviteDialogProps) {
  const [copyFeedback, setCopyFeedback] = useState('')
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [showQR, setShowQR] = useState(false)
  const linkInputRef = useRef<HTMLInputElement>(null)

  const fullUrl = `${window.location.origin}/board/${boardId}`

  // Generate QR code when dialog opens
  useEffect(() => {
    if (visible) {
      QRCode.toDataURL(fullUrl, { width: 200, margin: 2 })
        .then(setQrCodeUrl)
        .catch(console.error)

      // Focus the link input when dialog opens
      setTimeout(() => {
        linkInputRef.current?.select()
      }, 100)
    }
  }, [visible, fullUrl])

  // Handle ESC key to close dialog
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && visible) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [visible, onClose])

  // Clear copy feedback after delay
  useEffect(() => {
    if (copyFeedback) {
      const timer = setTimeout(() => setCopyFeedback(''), 2000)
      return () => clearTimeout(timer)
    }
  }, [copyFeedback])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopyFeedback('Link copied to clipboard!')
    } catch (error) {
      // Fallback for older browsers
      linkInputRef.current?.select()
      document.execCommand('copy')
      setCopyFeedback('Link copied to clipboard!')
    }
  }

  const copySessionCode = async () => {
    try {
      await navigator.clipboard.writeText(boardId)
      setCopyFeedback('Session code copied!')
    } catch (error) {
      setCopyFeedback('Session code copied!')
    }
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!visible) return null

  return (
    <div className="invite-overlay" onClick={handleOverlayClick}>
      <div className="invite-dialog" role="dialog" aria-labelledby="invite-title" aria-modal="true">
        <header className="invite-header">
          <h2 id="invite-title">Invite to Session</h2>
          <button
            className="close-button"
            onClick={onClose}
            aria-label="Close invite dialog"
          >
            ×
          </button>
        </header>

        <div className="invite-content">
          <div className="invite-section">
            <h3>Session Link</h3>
            <p>Share this link with your team to join the session:</p>
            <div className="link-container">
              <input
                ref={linkInputRef}
                type="text"
                value={fullUrl}
                readOnly
                className="link-input"
                aria-label="Session link"
              />
              <button
                className="copy-button"
                onClick={copyToClipboard}
                aria-label="Copy link to clipboard"
              >
                Copy Link
              </button>
            </div>
          </div>

          <div className="invite-section">
            <h3>Session Code</h3>
            <p>Or share just the session code:</p>
            <div className="code-container">
              <code className="session-code">{boardId}</code>
              <button
                className="copy-button"
                onClick={copySessionCode}
                aria-label="Copy session code"
              >
                Copy Code
              </button>
            </div>
          </div>

          <div className="invite-section">
            <button
              className="qr-toggle"
              onClick={() => setShowQR(!showQR)}
              aria-expanded={showQR}
            >
              {showQR ? 'Hide QR Code' : 'Show QR Code'}
            </button>

            {showQR && qrCodeUrl && (
              <div className="qr-container">
                <img
                  src={qrCodeUrl}
                  alt="QR code for session link"
                  className="qr-code"
                />
                <p>Scan to join the session</p>
              </div>
            )}
          </div>

          {copyFeedback && (
            <div className="copy-feedback" aria-live="polite" role="status">
              {copyFeedback}
            </div>
          )}
        </div>

        <footer className="invite-footer">
          <button className="close-button-secondary" onClick={onClose}>
            Done
          </button>
        </footer>
      </div>
    </div>
  )
}