import React from 'react'
import { Row, Col, Card } from 'react-bootstrap'
import { BiCheckCircle, BiTime, BiErrorCircle, BiListUl } from 'react-icons/bi'

import { Task } from '../../types'

interface StatsHeaderProps {
  tasks: Task[]
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ tasks }) => {
  const total = tasks.length
  const completed = tasks.filter(t => t.status === 'done').length
  const overdue = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date()).length
  const inProgress = tasks.filter(t => t.status === 'in_progress').length

  const stats = [
    { label: 'Total Tasks', value: total, icon: BiListUl, color: 'primary' },
    { label: 'Completed', value: completed, icon: BiCheckCircle, color: 'success' },
    { label: 'In Progress', value: inProgress, icon: BiTime, color: 'warning' },
    { label: 'Overdue', value: overdue, icon: BiErrorCircle, color: 'danger' }
  ]

  return (
    <Row className="g-3 mb-4">
      {stats.map(stat => (
        <Col key={stat.label} sm={6} lg={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small">{stat.label}</div>
                <div className="fs-2 fw-bold">{stat.value}</div>
              </div>
              <div className={`bg-${stat.color} bg-opacity-10 p-3 rounded-circle`}>
                <stat.icon size={24} className={`text-${stat.color}`} />
              </div>
            </Card.Body>
          </Card>
        </Col>
      ))}
    </Row>
  )
}