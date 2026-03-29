import React, { useState } from 'react'
import { Modal, Form, Button, Row, Col, Badge } from 'react-bootstrap'
import { TaskStatus, Priority, TeamMember, Label } from '../../types'

interface TaskModalProps {
  show: boolean
  onHide: () => void
  onSubmit: (task: {
    title: string
    description: string
    priority: Priority
    due_date: string | null
    status: TaskStatus
    assigneeIds: string[]
    labelIds: string[]
  }) => void
  members: TeamMember[]
  labels: Label[]
}

export const TaskModal: React.FC<TaskModalProps> = ({ show, onHide, onSubmit, members, labels }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Priority>('normal')
  const [dueDate, setDueDate] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({
      title,
      description,
      priority,
      due_date: dueDate || null,
      status,
      assigneeIds: selectedMemberIds,
      labelIds: selectedLabelIds
    })
    // 重置表单
    setTitle('')
    setDescription('')
    setPriority('normal')
    setDueDate('')
    setStatus('todo')
    setSelectedMemberIds([])
    setSelectedLabelIds([])
    onHide()
  }

  const toggleMember = (id: string) => {
    setSelectedMemberIds(prev =>
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    )
  }

  const toggleLabel = (id: string) => {
    setSelectedLabelIds(prev =>
      prev.includes(id) ? prev.filter(lid => lid !== id) : [...prev, id]
    )
  }

  return (
    <Modal show={show} onHide={onHide} centered size="lg">
      <Modal.Header closeButton><Modal.Title>Create New Task</Modal.Title></Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Title *</Form.Label>
            <Form.Control type="text" value={title} onChange={e => setTitle(e.target.value)} required />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control as="textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
          </Form.Group>
          <Row className="mb-3">
            <Col><Form.Label>Priority</Form.Label><Form.Select value={priority} onChange={e => setPriority(e.target.value as Priority)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option></Form.Select></Col>
            <Col><Form.Label>Due Date</Form.Label><Form.Control type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></Col>
          </Row>
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select value={status} onChange={e => setStatus(e.target.value as TaskStatus)}>
              <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="in_review">In Review</option><option value="done">Done</option>
            </Form.Select>
          </Form.Group>

          {/* 选择团队成员 */}
          {members.length > 0 && (
            <Form.Group className="mb-3">
              <Form.Label>Assign Team Members</Form.Label>
              <div className="d-flex flex-wrap gap-2">
                {members.map(member => (
                  <Badge
                    key={member.id}
                    pill
                    bg={selectedMemberIds.includes(member.id) ? 'primary' : 'secondary'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleMember(member.id)}
                  >
                    {member.name}
                  </Badge>
                ))}
              </div>
            </Form.Group>
          )}

          {/* 选择标签 */}
          {labels.length > 0 && (
            <Form.Group className="mb-3">
              <Form.Label>Labels</Form.Label>
              <div className="d-flex flex-wrap gap-2">
               {labels.map(label => (
                  <Badge
                    key={label.id}
                    pill
                    bg={selectedLabelIds.includes(label.id) ? 'primary' : 'secondary'}
                    style={{ cursor: 'pointer' }}
                    onClick={() => toggleLabel(label.id)}
                  >
                    {label.name}
                  </Badge>
                ))}
              </div>
            </Form.Group>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>Cancel</Button>
          <Button variant="primary" type="submit">Create Task</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}