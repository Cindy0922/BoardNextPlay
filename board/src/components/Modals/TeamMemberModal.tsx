import React, { useState } from 'react'
import { Modal, Form, Button, ListGroup } from 'react-bootstrap'
import { TeamMember } from '../../types'

const avatarColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7B787', '#5E5B70', '#FF8C42', '#6C5CE7', '#A8E6CF']

interface TeamMemberModalProps {
  show: boolean
  onHide: () => void
  onAddMember: (name: string, color: string) => Promise<void>
  members: TeamMember[]
}

export const TeamMemberModal: React.FC<TeamMemberModalProps> = ({ show, onHide, onAddMember, members }) => {
  const [name, setName] = useState('')
  const [selectedColor, setSelectedColor] = useState(avatarColors[0])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await onAddMember(name, selectedColor)
    setName('')
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton><Modal.Title>Team Members</Modal.Title></Modal.Header>
      <Modal.Body>
        <h6>Current Members</h6>
        <ListGroup className="mb-3">
          {members.map(m => <ListGroup.Item key={m.id} className="d-flex align-items-center"><div className="rounded-circle me-2" style={{ width: 32, height: 32, backgroundColor: m.avatar_color }}></div>{m.name}</ListGroup.Item>)}
          {members.length === 0 && <ListGroup.Item className="text-muted">No team members yet</ListGroup.Item>}
        </ListGroup>
        <hr />
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3"><Form.Label>Name</Form.Label><Form.Control type="text" value={name} onChange={e => setName(e.target.value)} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Avatar Color</Form.Label><div className="d-flex flex-wrap gap-2">{avatarColors.map(c => <div key={c} onClick={() => setSelectedColor(c)} className="rounded-circle" style={{ width: 32, height: 32, backgroundColor: c, cursor: 'pointer', border: selectedColor === c ? '2px solid #0d6efd' : 'none' }} />)}</div></Form.Group>
          <Button type="submit" variant="primary">Add Member</Button>
        </Form>
      </Modal.Body>
    </Modal>
  )
}