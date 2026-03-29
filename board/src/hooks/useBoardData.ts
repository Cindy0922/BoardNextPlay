import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Task, TeamMember, Label, TaskStatus } from '../types'

export const useBoardData = () => {
  const [tasks, setTasks] = useState<Task[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [labels, setLabels] = useState<Label[]>([])
  const [taskAssignees, setTaskAssignees] = useState<Record<string, string[]>>({})
  const [taskLabels, setTaskLabels] = useState<Record<string, string[]>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAllData()
    
    const tasksSubscription = supabase
      .channel('tasks_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchAllData()
      })
      .subscribe()

    return () => {
      tasksSubscription.unsubscribe()
    }
  }, [])

  const fetchAllData = async () => {
    setLoading(true)
    await Promise.all([
      fetchTasks(),
      fetchMembers(),
      fetchLabels(),
      fetchTaskAssignees(),
      fetchTaskLabels()
    ])
    setLoading(false)
  }

  const fetchTasks = async () => {
    const { data } = await supabase.from('tasks').select('*').order('created_at', { ascending: false })
    if (data) setTasks(data)
  }

  const fetchMembers = async () => {
    const { data } = await supabase.from('team_members').select('*')
    if (data) setMembers(data)
  }

  const fetchLabels = async () => {
    const { data } = await supabase.from('labels').select('*')
    if (data) setLabels(data)
  }

  const fetchTaskAssignees = async () => {
    const { data } = await supabase.from('task_assignees').select('*')
    if (data) {
      const assigneesMap: Record<string, string[]> = {}
      data.forEach(item => {
        if (!assigneesMap[item.task_id]) assigneesMap[item.task_id] = []
        assigneesMap[item.task_id].push(item.member_id)
      })
      setTaskAssignees(assigneesMap)
    }
  }

  const fetchTaskLabels = async () => {
    const { data } = await supabase.from('task_labels').select('*')
    if (data) {
      const labelsMap: Record<string, string[]> = {}
      data.forEach(item => {
        if (!labelsMap[item.task_id]) labelsMap[item.task_id] = []
        labelsMap[item.task_id].push(item.label_id)
      })
      setTaskLabels(labelsMap)
    }
  }

  const createTask = async (task: Omit<Task, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null
    
    const { data, error } = await supabase.from('tasks').insert({
      ...task,
      user_id: user.id
    }).select().single()
    
    if (error) throw error
    await logActivity(data.id, 'created', { title: data.title })
    return data
  }

  const updateTaskStatus = async (taskId: string, newStatus: TaskStatus) => {
    const oldTask = tasks.find(t => t.id === taskId)
    const { error } = await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId)
    if (!error && oldTask) {
      await logActivity(taskId, 'status_changed', { from: oldTask.status, to: newStatus })
      fetchTasks()
    }
  }

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    const { error } = await supabase.from('tasks').update(updates).eq('id', taskId)
    if (!error) {
      await logActivity(taskId, 'updated', updates)
      fetchTasks()
    }
  }

  const deleteTask = async (taskId: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', taskId)
    if (!error) {
      await logActivity(taskId, 'deleted', {})
      fetchTasks()
    }
  }

  const addComment = async (taskId: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    const { error } = await supabase.from('comments').insert({
      content,
      task_id: taskId,
      user_id: user.id
    })
    if (!error) {
      await logActivity(taskId, 'commented', { content: content.substring(0, 50) })
    }
  }

  const logActivity = async (taskId: string, action: string, details: any) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    await supabase.from('activities').insert({
      action,
      details,
      task_id: taskId,
      user_id: user.id
    })
  }

  const addTeamMember = async (name: string, avatarColor: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    const { data } = await supabase.from('team_members').insert({
      name,
      avatar_color: avatarColor,
      user_id: user.id
    }).select().single()
    
    if (data) {
      setMembers([...members, data])
      return data
    }
  }

  const addLabel = async (name: string, color: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    
    const { data } = await supabase.from('labels').insert({
      name,
      color,
      user_id: user.id
    }).select().single()
    
    if (data) {
      setLabels([...labels, data])
      return data
    }
  }

  const assignMemberToTask = async (taskId: string, memberId: string) => {
    await supabase.from('task_assignees').insert({ task_id: taskId, member_id: memberId })
    await logActivity(taskId, 'member_assigned', { member_id: memberId })
    fetchTaskAssignees()
  }

  const removeMemberFromTask = async (taskId: string, memberId: string) => {
    await supabase.from('task_assignees').delete().match({ task_id: taskId, member_id: memberId })
    await logActivity(taskId, 'member_removed', { member_id: memberId })
    fetchTaskAssignees()
  }

  const addLabelToTask = async (taskId: string, labelId: string) => {
    await supabase.from('task_labels').insert({ task_id: taskId, label_id: labelId })
    await logActivity(taskId, 'label_added', { label_id: labelId })
    fetchTaskLabels()
  }

  const removeLabelFromTask = async (taskId: string, labelId: string) => {
    await supabase.from('task_labels').delete().match({ task_id: taskId, label_id: labelId })
    await logActivity(taskId, 'label_removed', { label_id: labelId })
    fetchTaskLabels()
  }

  return {
    tasks,
    members,
    labels,
    taskAssignees,
    taskLabels,
    loading,
    createTask,
    updateTaskStatus,
    updateTask,
    deleteTask,
    addComment,
    addTeamMember,
    addLabel,
    assignMemberToTask,  
    removeMemberFromTask,
    addLabelToTask,      
    removeLabelFromTask,
    fetchAllData
  }
}