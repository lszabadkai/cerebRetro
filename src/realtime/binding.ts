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

import * as Y from 'yjs'
import {
  Editor,
  Store,
  TLRecord,
} from '@tldraw/tldraw'

/**
 * Binds a tldraw store to a Yjs document for real-time collaboration
 * This creates a two-way sync between the tldraw store and a shared Yjs map
 */
export class YjsTLStoreBinding {
  private store: Store<TLRecord>
  private yDoc: Y.Doc
  private yRecords: Y.Map<TLRecord>
  private isDestroyed = false
  private unsubscribeStore?: () => void
  private isApplyingYjsChanges = false

  constructor(store: Store<TLRecord>, yDoc: Y.Doc) {
    this.store = store
    this.yDoc = yDoc
    this.yRecords = yDoc.getMap('tlstore')

    this.setupBinding()
  }

  private setupBinding() {
    // Load existing Yjs content into tldraw store
    this.loadFromYjs()

    // Listen to tldraw store changes and sync to Yjs
    this.unsubscribeStore = this.store.listen(
      ({ changes }) => {
        if (this.isDestroyed || this.isApplyingYjsChanges) return

        console.log('Store changes:', changes)

        // Batch changes in a Yjs transaction
        this.yDoc.transact(() => {
          // Handle record additions and updates
          for (const record of Object.values(changes.added)) {
            console.log('Adding to Yjs:', record.id)
            this.yRecords.set(record.id, record)
          }

          for (const [, record] of Object.values(changes.updated)) {
            console.log('Updating in Yjs:', record.id)
            this.yRecords.set(record.id, record)
          }

          // Handle record deletions
          for (const record of Object.values(changes.removed)) {
            console.log('Removing from Yjs:', record.id)
            this.yRecords.delete(record.id)
          }
        }, 'tldraw-store-update')
      },
      { source: 'user', scope: 'all' }
    )

    // Listen to Yjs changes and sync to tldraw store
    const handleYjsChange = (event: Y.YMapEvent<TLRecord>) => {
      if (this.isDestroyed) return

      console.log('Yjs changes:', event.changes.keys)

      const toAdd: TLRecord[] = []
      const toRemove: string[] = []

      // Process Yjs changes
      event.changes.keys.forEach((change, key) => {
        if (change.action === 'add' || change.action === 'update') {
          const record = this.yRecords.get(key)
          if (record) {
            console.log('Yjs -> Store: adding/updating', key)
            toAdd.push(record)
          }
        } else if (change.action === 'delete') {
          console.log('Yjs -> Store: deleting', key)
          toRemove.push(key)
        }
      })

      // Apply changes to tldraw store
      if (toAdd.length > 0 || toRemove.length > 0) {
        this.isApplyingYjsChanges = true
        try {
          this.store.mergeRemoteChanges(() => {
            if (toAdd.length > 0) {
              console.log('Putting records:', toAdd.length)
              this.store.put(toAdd)
            }
            if (toRemove.length > 0) {
              console.log('Removing records:', toRemove.length)
              this.store.remove(toRemove as any)
            }
          })
        } finally {
          this.isApplyingYjsChanges = false
        }
      }
    }

    this.yRecords.observe(handleYjsChange)
  }

  private loadFromYjs() {
    // Load all existing records from Yjs into the tldraw store
    const records: TLRecord[] = []
    this.yRecords.forEach((record) => {
      records.push(record)
    })

    console.log('Loading from Yjs:', records.length, 'records')

    if (records.length > 0) {
      this.isApplyingYjsChanges = true
      try {
        this.store.mergeRemoteChanges(() => {
          this.store.put(records)
        })
      } finally {
        this.isApplyingYjsChanges = false
      }
    }
  }

  /**
   * Check if the shared document is empty (no records)
   */
  isEmpty(): boolean {
    return this.yRecords.size === 0
  }

  /**
   * Get the number of records in the shared document
   */
  size(): number {
    return this.yRecords.size
  }

  /**
   * Clean up the binding and stop syncing
   */
  destroy() {
    if (this.isDestroyed) return

    console.log('Destroying Yjs binding')
    this.isDestroyed = true

    if (this.unsubscribeStore) {
      this.unsubscribeStore()
    }

    // Note: We don't unobserve here as it's handled by Yjs cleanup
  }
}

/**
 * Helper function to create and setup a Yjs binding for a tldraw editor
 */
export function createYjsBinding(editor: Editor, yDoc: Y.Doc): YjsTLStoreBinding {
  console.log('Creating Yjs binding')
  return new YjsTLStoreBinding(editor.store, yDoc)
}