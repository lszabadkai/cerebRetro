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
import { UserSettings } from '../realtime/yjs'

const USER_COLORS = [
  { name: 'Blue', value: '#3742fa' },
  { name: 'Green', value: '#26de81' },
  { name: 'Red', value: '#ff6b6b' },
  { name: 'Orange', value: '#ff9f43' },
  { name: 'Purple', value: '#a55eea' },
  { name: 'Yellow', value: '#ffd93d' },
  { name: 'Light Blue', value: '#70a1ff' },
  { name: 'Pink', value: '#ff6b9d' }
]

interface SettingsDialogProps {
  visible: boolean
  settings: UserSettings
  onSave: (settings: UserSettings) => void
  onClose: () => void
}

export function SettingsDialog({ visible, settings, onSave, onClose }: SettingsDialogProps) {
  const [name, setName] = useState(settings.name)
  const [color, setColor] = useState(settings.color)
  const [theme, setTheme] = useState(settings.theme)
  const nameInputRef = useRef<HTMLInputElement>(null)

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (visible) {
      setName(settings.name)
      setColor(settings.color)
      setTheme(settings.theme)

      // Focus the name input when dialog opens
      setTimeout(() => {
        nameInputRef.current?.focus()
      }, 100)
    }
  }, [visible, settings])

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

  const handleSave = () => {
    const trimmedName = name.trim()
    if (!trimmedName) {
      alert('Please enter a name')
      return
    }

    const newSettings: UserSettings = {
      name: trimmedName,
      color,
      theme
    }

    onSave(newSettings)
    onClose()
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  if (!visible) return null

  return (
    <div className="settings-overlay" onClick={handleOverlayClick}>
      <div className="settings-dialog" role="dialog" aria-labelledby="settings-title" aria-modal="true">
        <header className="settings-header">
          <h2 id="settings-title">User Settings</h2>
          <button
            className="close-button"
            onClick={onClose}
            aria-label="Close settings"
          >
            ×
          </button>
        </header>

        <div className="settings-content">
          <div className="setting-group">
            <label htmlFor="user-name">Display Name</label>
            <input
              ref={nameInputRef}
              id="user-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              maxLength={50}
              className="settings-input"
            />
          </div>

          <div className="setting-group">
            <label>User Color</label>
            <div className="color-grid">
              {USER_COLORS.map((colorOption) => (
                <button
                  key={colorOption.value}
                  className={`color-option ${color === colorOption.value ? 'selected' : ''}`}
                  style={{ backgroundColor: colorOption.value }}
                  onClick={() => setColor(colorOption.value)}
                  aria-label={`Select ${colorOption.name} color`}
                  title={colorOption.name}
                />
              ))}
            </div>
          </div>

          <div className="setting-group">
            <label htmlFor="theme-select">Theme</label>
            <select
              id="theme-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value as UserSettings['theme'])}
              className="settings-select"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </div>

        <footer className="settings-footer">
          <button className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button className="save-button" onClick={handleSave}>
            Save Changes
          </button>
        </footer>
      </div>
    </div>
  )
}