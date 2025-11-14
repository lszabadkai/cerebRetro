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

import { Editor, createShapeId } from '@tldraw/tldraw'

/**
 * Seeds the retro board with three column frames: Start, Stop, Continue
 * Each frame is locked to prevent accidental movement and has a distinct color
 */
export function seedRetroLanes(editor: Editor) {
  const frameWidth = 400
  const frameHeight = 600
  const frameSpacing = 50
  const startX = -frameWidth - frameSpacing
  const startY = -frameHeight / 2

  // Lane configurations with distinct colors
  const lanes = [
    { name: 'Start', color: 'green', x: startX },
    { name: 'Stop', color: 'red', x: startX + frameWidth + frameSpacing },
    { name: 'Continue', color: 'blue', x: startX + (frameWidth + frameSpacing) * 2 }
  ]

  lanes.forEach((lane) => {
    // Create frame shape for each lane
    const frameId = createShapeId()

    editor.createShape({
      id: frameId,
      type: 'frame',
      x: lane.x,
      y: startY,
      props: {
        w: frameWidth,
        h: frameHeight,
        name: lane.name,
      },
      isLocked: true, // Lock frames so they can't be moved accidentally
    })

    // Create a text label for the lane
    const labelId = createShapeId()
    editor.createShape({
      id: labelId,
      type: 'text',
      x: lane.x + frameWidth / 2 - 40,
      y: startY - 40,
      props: {
        text: lane.name,
        size: 'xl',
        color: lane.color,
      },
      isLocked: true,
    })
  })

  // Center the view on the middle lane
  editor.setCamera({ x: 0, y: 0, z: 1 })
}