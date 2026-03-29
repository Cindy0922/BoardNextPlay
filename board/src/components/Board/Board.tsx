import React, { useState } from 'react'
import { Row, Col, Spinner } from 'react-bootstrap'
import { DndContext, DragEndEvent, closestCorners, DragOverlay, DragStartEvent } from '@dnd-kit/core'
import { Column } from './Column'
import { TaskCard } from './TaskCard'
import { Task, TeamMember, Label, TaskStatus } from '../../types'

interface BoardProps {
  tasks: Task[]
  members: TeamMember[]
  labels: Label[]
  taskAssignees: Record<string, string[]>
  taskLabels: Record<string, string[]>
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void
  loading: boolean
}

const columns: { id: TaskStatus; title: string; variant: string }[] = [
  { id: 'todo', title: 'To Do', variant: 'secondary' },
  { id: 'in_progress', title: 'In Progress', variant: 'info' },
  { id: 'in_review', title: 'In Review', variant: 'warning' },
  { id: 'done', title: 'Done', variant: 'success' }
]

export const Board: React.FC<BoardProps> = ({
  tasks,
  members,
  labels,
  taskAssignees,
  taskLabels,
  onTaskMove,
  loading
}) => {
  const [activeId, setActiveId] = useState<string | null>(null)

  const getTasksByStatus = (status: TaskStatus) => tasks.filter(task => task.status === status)

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string)
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)
    if (!over) return
    const taskId = active.id as string
    const newStatus = over.id as TaskStatus
    const task = tasks.find(t => t.id === taskId)
    if (task && task.status !== newStatus) onTaskMove(taskId, newStatus)
  }

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    )
  }

  return (
    <DndContext collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <Row className="g-4">
        {columns.map(column => (
          <Col key={column.id} lg={3} md={6} sm={12}>
            <Column
              id={column.id}
              title={column.title}
              variant={column.variant}
              tasks={getTasksByStatus(column.id)}
              members={members}
              labels={labels}
              taskAssignees={taskAssignees}
              taskLabels={taskLabels}
            />
          </Col>
        ))}
      </Row>
      <DragOverlay>
        {activeTask && (
          <TaskCard
            task={activeTask}
            members={members}
            labels={labels}
            taskAssignees={taskAssignees}
            taskLabels={taskLabels}
            isDragging
          />
        )}
      </DragOverlay>
    </DndContext>
  )
}