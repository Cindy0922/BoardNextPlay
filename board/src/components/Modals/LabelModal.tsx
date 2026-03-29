import React, { useState } from 'react'
import { Modal, Form, Button, Badge } from 'react-bootstrap'
import { Label } from '../../types'

const labelColors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7B787', '#5E5B70', '#FF8C42', '#6C5CE7', '#A8E6CF']

interface LabelModalProps {
  show: boolean
  onHide: () => void
  onAddLabel: (name: string, color: string) => Promise<void>
  labels: Label[]
}

export const LabelModal: React.FC<LabelModalProps> = ({ show, onHide, onAddLabel, labels }) => {
  const [name, setName] = useState('')
  const [selectedColor, setSelectedColor] = useState(labelColors[0])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await onAddLabel(name, selectedColor)
    setName('')
  }

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton><Modal.Title>Labels</Modal.Title></Modal.Header>
      <Modal.Body>
        <h6>Existing Labels</h6>
        <div className="mb-3 d-flex flex-wrap gap-2">
          {labels.map(l => <Badge key={l.id} pill bg="light" text="dark" style={{ backgroundColor: `${l.color}20`, color: l.color }}>{l.name}</Badge>)}
          {labels.length === 0 && <div className="text-muted">No labels yet</div>}
        </div>
        <hr />
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3"><Form.Label>Label Name</Form.Label><Form.Control type="text" value={name} onChange={e => setName(e.target.value)} required /></Form.Group>
          <Form.Group className="mb-3"><Form.Label>Color</Form.Label><div className="d-flex flex-wrap gap-2">{labelColors.map(c => <div key={c} onClick={() => setSelectedColor(c)} className="rounded-circle" style={{ width: 32, height: 32, backgroundColor: c, cursor: 'pointer', border: selectedColor === c ? '2px solid #0d6efd' : 'none' }} />)}</div></Form.Group>
          <Button type="submit" variant="primary">Create Label</Button>
        </Form>
      </Modal.Body>
    </Modal>
  )
}