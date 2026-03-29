import React from 'react'
import { Card, Badge } from 'react-bootstrap'
import { useDroppable } from '@dnd-kit/core'
import { TaskCard } from './TaskCard'
import { Task, TeamMember, Label, TaskStatus } from '../../types'

interface ColumnProps {
  id: TaskStatus
  title: string
  variant: string
  tasks: Task[]
  members: TeamMember[]
  labels: Label[]
  taskAssignees: Record<string, string[]>
  taskLabels: Record<string, string[]>
}

export const Column: React.FC<ColumnProps> = ({
  id,
  title,
  variant,
  tasks,
  members,
  labels,
  taskAssignees,
  taskLabels
}) => {
  const { setNodeRef } = useDroppable({ id })

  return (
    <Card className="h-100 shadow-sm border-0">
      <Card.Header className={`bg-${variant} bg-opacity-25 fw-semibold d-flex justify-content-between align-items-center`}>
        {title}
        <Badge bg={variant} pill>{tasks.length}</Badge>
      </Card.Header>
      <Card.Body
        ref={setNodeRef}
        style={{ minHeight: '500px', maxHeight: 'calc(100vh - 280px)', overflowY: 'auto' }}
        className="p-3"
      >
        <div className="d-flex flex-column gap-3">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              members={members}
              labels={labels}
              taskAssignees={taskAssignees}
              taskLabels={taskLabels}
            />
          ))}
          {tasks.length === 0 && (
            <div className="text-center text-muted py-4 small">No tasks yet</div>
          )}
        </div>
      </Card.Body>
    </Card>
  )
}