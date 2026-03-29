import React from 'react'
import { Row, Col, Form, InputGroup, Button, Badge } from 'react-bootstrap'
import { BiSearch, BiFilter, BiX } from 'react-icons/bi'

import { Priority, Label } from '../../types'

interface FilterBarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  filterPriority: Priority | 'all'
  onPriorityChange: (priority: Priority | 'all') => void
  filterLabels: string[]
  onLabelsChange: (labels: string[]) => void
  labels: Label[]
}

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  filterPriority,
  onPriorityChange,
  filterLabels,
  onLabelsChange,
  labels
}) => {
  const priorities: (Priority | 'all')[] = ['all', 'low', 'normal', 'high']

  const toggleLabel = (labelId: string) => {
    if (filterLabels.includes(labelId)) onLabelsChange(filterLabels.filter(id => id !== labelId))
    else onLabelsChange([...filterLabels, labelId])
  }

  return (
    <div className="bg-white p-3 rounded shadow-sm mb-4">
      <Row className="align-items-end g-2">
        <Col md={5}>
          <InputGroup>
            <InputGroup.Text><BiSearch /></InputGroup.Text>
            <Form.Control type="text" placeholder="Search tasks..." value={searchQuery} onChange={e => onSearchChange(e.target.value)} />
          </InputGroup>
        </Col>
        <Col md={3}>
          <Form.Select value={filterPriority} onChange={e => onPriorityChange(e.target.value as Priority | 'all')}>
            {priorities.map(p => <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </Form.Select>
        </Col>
        
      </Row>
    </div>
  )
}