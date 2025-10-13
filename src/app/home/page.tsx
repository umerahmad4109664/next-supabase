'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function HomePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [todos, setTodos] = useState<any[]>([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(false)

  // ✅ Get logged-in user
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (!data.user) router.push('/login')
      else setUser(data.user)
    }
    getUser()
  }, [router])

  // ✅ Fetch user's todos
  useEffect(() => {
    if (user) fetchTodos()
  }, [user])

  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) console.error(error)
    else setTodos(data)
  }

  // ✅ Add a new todo
  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTask.trim()) return
    setLoading(true)
    const { error } = await supabase.from('todos').insert([
      {
        user_id: user.id,
        task: newTask,
      },
    ])
    setLoading(false)
    if (error) console.error(error)
    else {
      setNewTask('')
      fetchTodos()
    }
  }

  // ✅ Toggle completion
  const toggleComplete = async (id: string, is_complete: boolean) => {
    const { error } = await supabase
      .from('todos')
      .update({ is_complete: !is_complete })
      .eq('id', id)
    if (!error) fetchTodos()
  }

  // ✅ Delete a todo
  const deleteTodo = async (id: string) => {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (!error) fetchTodos()
  }

  // ✅ Logout
  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (!user) return <p className="text-center mt-10">Loading...</p>

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 flex flex-col items-center p-6">
      {/* Header */}
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6 mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Welcome, <span className="text-blue-600">{user.email}</span>
        </h1>
        <button
          onClick={handleLogout}
          className="text-sm bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
        >
          Logout
        </button>
      </div>

      {/* Todo Input */}
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6 mb-6">
        <form onSubmit={addTodo} className="flex gap-2">
          <input
            type="text"
            placeholder="Enter a new task..."
            className="flex-1 border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
          >
            {loading ? 'Adding...' : 'Add'}
          </button>
        </form>
      </div>

      {/* Todo List */}
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl p-6">
        {todos.length > 0 ? (
          <ul className="space-y-3">
            {todos.map((todo) => (
              <motion.li
                key={todo.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center border-b border-gray-200 pb-2"
              >
                <div
                  onClick={() => toggleComplete(todo.id, todo.is_complete)}
                  className={`cursor-pointer text-lg transition ${
                    todo.is_complete
                      ? 'line-through text-gray-400'
                      : 'text-gray-800 hover:text-blue-600'
                  }`}
                >
                  {todo.task}
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Delete
                </button>
              </motion.li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-gray-500">No tasks yet — start by adding one!</p>
        )}
      </div>
    </div>
  )
}
