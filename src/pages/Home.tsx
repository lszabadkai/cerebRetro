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

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { nanoid } from 'nanoid'

export function Home() {
  const [sessionCode, setSessionCode] = useState('')
  const navigate = useNavigate()

  const createSession = () => {
    const boardId = nanoid(10) // 10-character session ID
    navigate(`/board/${boardId}`)
  }

  const joinSession = (e: React.FormEvent) => {
    e.preventDefault()
    if (sessionCode.trim()) {
      navigate(`/board/${sessionCode.trim()}`)
    }
  }

  return (
    <div className="home">
      <div className="home-container">
        <header className="home-header">
          <h1>Retro Board</h1>
          <p>Collaborative retrospective sessions with real-time sync</p>
        </header>

        <div className="home-actions">
          <div className="action-card">
            <h2>Start a new session</h2>
            <p>Create a new collaborative retrospective board and invite your team.</p>
            <button
              className="primary-button"
              onClick={createSession}
              aria-label="Create a new retro session"
            >
              Create Session
            </button>
          </div>

          <div className="divider">
            <span>or</span>
          </div>

          <div className="action-card">
            <h2>Join existing session</h2>
            <p>Enter a session code to join an ongoing retrospective.</p>
            <form onSubmit={joinSession} className="join-form">
              <input
                type="text"
                placeholder="Enter session code"
                value={sessionCode}
                onChange={(e) => setSessionCode(e.target.value)}
                className="session-input"
                aria-label="Session code"
                autoComplete="off"
              />
              <button
                type="submit"
                className="primary-button"
                disabled={!sessionCode.trim()}
                aria-label="Join retro session"
              >
                Join Session
              </button>
            </form>
          </div>
        </div>

        <footer className="home-footer">
          <p>
            <strong>How it works:</strong> Sessions are peer-to-peer with real-time collaboration.
            Share the session link with your team to get started.
          </p>
        </footer>
      </div>
    </div>
  )
}