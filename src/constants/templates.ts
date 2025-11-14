import { Template } from '../types'

export const TEMPLATES: Template[] = [
  {
    id: 'start-stop-continue',
    name: 'Start, Stop, Continue',
    description: 'Identify actions to start, stop, and continue',
    columns: [
      {
        id: 'start',
        title: 'Start Doing',
        color: '#10b981', // green-500
        order: 0
      },
      {
        id: 'stop',
        title: 'Stop Doing',
        color: '#ef4444', // red-500
        order: 1
      },
      {
        id: 'continue',
        title: 'Continue Doing',
        color: '#3b82f6', // blue-500
        order: 2
      }
    ]
  },
  {
    id: 'what-went-well',
    name: 'What Went Well / Needs Improvement / Action Items',
    description: 'Structured feedback for continuous improvement',
    columns: [
      {
        id: 'went-well',
        title: 'What Went Well',
        color: '#f59e0b', // yellow-500
        order: 0
      },
      {
        id: 'needs-improvement',
        title: 'What Needs Improvement',
        color: '#f97316', // orange-500
        order: 1
      },
      {
        id: 'action-items',
        title: 'Action Items',
        color: '#8b5cf6', // purple-500
        order: 2
      }
    ]
  },
  {
    id: 'four-ls',
    name: '4Ls: Liked, Learned, Lacked, Longed For',
    description: 'Deep reflection with four key areas',
    columns: [
      {
        id: 'liked',
        title: 'Liked',
        color: '#3b82f6', // blue-500
        order: 0
      },
      {
        id: 'learned',
        title: 'Learned',
        color: '#10b981', // green-500
        order: 1
      },
      {
        id: 'lacked',
        title: 'Lacked',
        color: '#ef4444', // red-500
        order: 2
      },
      {
        id: 'longed-for',
        title: 'Longed For',
        color: '#f59e0b', // yellow-500
        order: 3
      }
    ]
  },
  {
    id: 'blank',
    name: 'Blank Board',
    description: 'Start with a customizable blank slate',
    columns: [
      {
        id: 'column-1',
        title: 'Column 1',
        color: '#6b7280', // gray-500
        order: 0
      },
      {
        id: 'column-2',
        title: 'Column 2',
        color: '#6b7280', // gray-500
        order: 1
      },
      {
        id: 'column-3',
        title: 'Column 3',
        color: '#6b7280', // gray-500
        order: 2
      }
    ]
  }
]

export const getTemplateById = (id: string): Template | undefined => {
  return TEMPLATES.find(template => template.id === id)
}

export const getDefaultTemplate = (): Template => {
  return TEMPLATES[0] // Start, Stop, Continue
}