import React, { useState, useEffect, useRef } from 'react'
import { Card, Badge, Modal, Button, Form, Row, Col } from 'react-bootstrap'
import { useDraggable } from '@dnd-kit/core'
import { BiCalendar, BiChat, BiUser, BiTime, BiSend } from 'react-icons/bi'
import { formatDistanceToNow, isBefore, addDays } from 'date-fns'
import { supabase } from '../../lib/supabaseClient'
import { Task, TeamMember, Label, Priority } from '../../types'

interface TaskCardProps {
  task: Task
  members: TeamMember[]
  labels: Label[]
  taskAssignees: Record<string, string[]>
  taskLabels: Record<string, string[]>
  isDragging?: boolean
}

const priorityVariants: Record<Priority, string> = {
  low: 'success',
  normal: 'primary',
  high: 'danger'
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  members,
  labels,
  taskAssignees,
  taskLabels,
  isDragging = false
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging: isDraggingDnD } = useDraggable({ id: task.id })
  const dragHandleRef = useRef<HTMLDivElement>(null)
  const [showDetail, setShowDetail] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')

  const style = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined

  const taskAssigneeList = (taskAssignees[task.id] || []).map(id => members.find(m => m.id === id)).filter(Boolean)
  const taskLabelList = (taskLabels[task.id] || []).map(id => labels.find(l => l.id === id)).filter(Boolean)

  const getDueDateIndicator = () => {
    if (!task.due_date) return null
    const dueDate = new Date(task.due_date)
    const now = new Date()
    if (isBefore(dueDate, now)) return { text: 'Overdue', variant: 'danger' }
    if (isBefore(dueDate, addDays(now, 2))) return { text: 'Due soon', variant: 'warning' }
    return { text: formatDistanceToNow(dueDate, { addSuffix: true }), variant: 'secondary' }
  }

  const dueDateInfo = getDueDateIndicator()

  const fetchTaskDetails = async () => {
    const { data: commentsData } = await supabase.from('comments').select('*').eq('task_id', task.id).order('created_at')
    const { data: activitiesData } = await supabase.from('activities').select('*').eq('task_id', task.id).order('created_at', { ascending: false })
    if (commentsData) setComments(commentsData)
    if (activitiesData) setActivities(activitiesData)
  }

  const handleAddComment = async () => {
    if (!newComment.trim()) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('comments').insert({ content: newComment, task_id: task.id, user_id: user.id })
    await supabase.from('activities').insert({ action: 'commented', details: { content: newComment.substring(0, 50) }, task_id: task.id, user_id: user.id })
    setNewComment('')
    fetchTaskDetails()
  }

  const handleCardClick = (e: React.MouseEvent) => {
    if (dragHandleRef.current && dragHandleRef.current.contains(e.target as Node)) return
    fetchTaskDetails()
    setShowDetail(true)
  }

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`bg-white rounded shadow-sm border ${(isDragging || isDraggingDnD) ? 'opacity-50' : ''}`}
      >
        {/* 拖拽手柄区域 */}
        <div
          ref={dragHandleRef}
          {...listeners}
          {...attributes}
          className="p-3 bg-light border-bottom d-flex justify-content-between align-items-center"
          style={{ cursor: 'grab' }}
        >
          <h6 className="mb-0 text-truncate" style={{ maxWidth: '70%' }}>{task.title}</h6>
          <Badge bg={priorityVariants[task.priority]} pill>{task.priority}</Badge>
        </div>

        {/* 点击内容区域 */}
        <div className="p-3" onClick={handleCardClick}>
          {task.description && <div className="small text-muted mb-2">{task.description}</div>}
          {taskLabelList.length > 0 && (
            <div className="mb-2 d-flex flex-wrap gap-1">
              {taskLabelList.map(label => label && (
                <Badge key={label.id} bg="light" text="dark" style={{ backgroundColor: `${label.color}20`, color: label.color }}>{label.name}</Badge>
              ))}
            </div>
          )}
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex gap-1">
              {taskAssigneeList.slice(0, 3).map(member => member && (
                 <div
                 key={member.id}
                 className="rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
                 style={{ width: 24, height: 24, backgroundColor: member.avatar_color, fontSize: 10 }}
                 title={member.name}
               >
                 {member.name.charAt(0).toUpperCase()}
               </div>
              ))}
              {taskAssigneeList.length > 3 && (
                <div className="rounded-circle bg-secondary bg-opacity-25 d-flex align-items-center justify-content-center" style={{ width: 28, height: 28, fontSize: 12 }}>
                  +{taskAssigneeList.length - 3}
                </div>
              )}
            </div>
            <div className="d-flex gap-2">
              {dueDateInfo && <Badge bg={dueDateInfo.variant} pill><BiCalendar className="me-1" size={12} />{dueDateInfo.text}</Badge>}
              {comments.length > 0 && <Badge bg="light" text="dark" pill><BiChat className="me-1" size={12} />{comments.length}</Badge>}
            </div>
          </div>
        </div>
      </div>

      {/* 详情模态框 */}
      <Modal show={showDetail} onHide={() => setShowDetail(false)} size="lg" centered>
        <Modal.Header closeButton><Modal.Title>{task.title}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Row>
            <Col md={7}>
              <h6>Comments</h6>
              <div className="mb-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {comments.map(comment => (
                  <div key={comment.id} className="bg-light p-2 rounded mb-2">
                    <div className="small">{comment.content}</div>
                    <div className="text-muted small">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</div>
                  </div>
                ))}
              </div>
              <div className="d-flex gap-2">
                <Form.Control type="text" placeholder="Write a comment..." value={newComment} onChange={e => setNewComment(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleAddComment()} />
                <Button variant="primary" size="sm" onClick={handleAddComment}><BiSend /></Button>
              </div>
            </Col>
            <Col md={5}>
              <h6>Activity Log</h6>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {activities.map(activity => (
                  <div key={activity.id} className="border-start border-2 ps-2 mb-2">
                    <div className="small">{activity.action}</div>
                    <div className="text-muted small">{formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}</div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer><Button variant="secondary" onClick={() => setShowDetail(false)}>Close</Button></Modal.Footer>
      </Modal>
    </>
  )
}