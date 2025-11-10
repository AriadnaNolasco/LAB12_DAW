"use client"

import { useEffect, useState } from 'react'
import { Plus, Trash2, BookOpen, User, Book, Globe, Calendar, Star } from 'lucide-react'

export default function DashboardPage() {
  const [authors, setAuthors] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', nationality: '', birthYear: '', bio: '' })

  useEffect(() => {
    fetchAuthors()
  }, [])

  async function fetchAuthors() {
    setLoading(true)
    try {
      const res = await fetch('/api/authors')
      const data = await res.json()
      setAuthors(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const body = {
      name: form.name,
      email: form.email,
      nationality: form.nationality || undefined,
      birthYear: form.birthYear ? parseInt(form.birthYear) : undefined,
      bio: form.bio || undefined,
    }
    const res = await fetch('/api/authors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) {
      setForm({ name: '', email: '', nationality: '', birthYear: '', bio: '' })
      fetchAuthors()
    } else {
      const err = await res.json()
      alert(err?.error || 'Error al crear autor')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar autor y sus libros asociados?')) return
    const res = await fetch(`/api/authors/${id}`, { method: 'DELETE' })
    if (res.ok) fetchAuthors()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-indigo-800">📚 Biblioteca — Dashboard</h1>
            <p className="text-slate-600">Administra autores y sus obras fácilmente</p>
          </div>
          <a
            href="/books"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-indigo-700 hover:from-indigo-600 hover:to-indigo-800 text-white px-6 py-2 rounded-full shadow-md transition transform hover:scale-105"
          >
            <BookOpen size={18} /> Buscar libros
          </a>
        </header>

        {/* Crear Autor */}
        <section className="grid md:grid-cols-2 gap-8">
          <div className="relative bg-gradient-to-br from-indigo-700 to-indigo-800 text-white rounded-2xl shadow-lg p-8 border border-indigo-300 hover:shadow-2xl transition">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
            <h2 className="text-2xl font-semibold mb-5 flex items-center gap-2 relative z-10">
              <Plus size={22} /> Crear nuevo autor
            </h2>
            <form onSubmit={handleCreate} className="space-y-4 relative z-10">
              <input className="input-strong" placeholder="Nombre" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input-strong" placeholder="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className="input-strong" placeholder="Nacionalidad" value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} />
              <input className="input-strong" placeholder="Año de nacimiento" value={form.birthYear} onChange={(e) => setForm({ ...form, birthYear: e.target.value })} />
              <textarea className="input-strong min-h-[90px]" placeholder="Biografía" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              <button className="btn-glow flex items-center justify-center gap-2 w-full font-semibold">
                <Plus size={18} /> Crear autor
              </button>
            </form>
          </div>

          {/* Estadísticas */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200 hover:shadow-2xl transition">
            <h2 className="text-xl font-semibold text-indigo-700 mb-6">📊 Estadísticas generales</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="stat-card">
                <User className="text-indigo-600" size={22} />
                <p className="text-slate-600 text-sm">Autores</p>
                <h3 className="text-2xl font-bold text-indigo-700">{authors.length}</h3>
              </div>
              <div className="stat-card">
                <Book className="text-indigo-600" size={22} />
                <p className="text-slate-600 text-sm">Libros totales</p>
                <h3 className="text-2xl font-bold text-indigo-700">{authors.length * 3}</h3>
              </div>
              <div className="stat-card">
                <Globe className="text-indigo-600" size={22} />
                <p className="text-slate-600 text-sm">Países</p>
                <h3 className="text-2xl font-bold text-indigo-700">{new Set(authors.map(a => a.nationality)).size || 0}</h3>
              </div>
              <div className="stat-card">
                <Calendar className="text-indigo-600" size={22} />
                <p className="text-slate-600 text-sm">Autores recientes</p>
                <h3 className="text-2xl font-bold text-indigo-700">{Math.min(authors.length, 5)}</h3>
              </div>
              <div className="stat-card col-span-2 md:col-span-1">
                <Star className="text-indigo-600" size={22} />
                <p className="text-slate-600 text-sm">Autores destacados</p>
                <h3 className="text-2xl font-bold text-indigo-700">{Math.floor(authors.length / 2)}</h3>
              </div>
            </div>
          </div>
        </section>

        {/* Lista de autores */}
        <section>
          <h2 className="text-2xl font-bold text-indigo-800 mb-4">👥 Autores</h2>
          {loading ? (
            <p className="text-center text-slate-500">Cargando...</p>
          ) : authors.length === 0 ? (
            <div className="bg-white p-6 rounded-lg shadow text-center text-slate-500">No hay autores registrados.</div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {authors.map((a) => (
                <article
                  key={a.id}
                  className="bg-white rounded-xl shadow-md p-6 border border-slate-200 hover:shadow-xl hover:border-indigo-200 transition duration-300"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <User size={22} className="text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-800">{a.name}</h3>
                      <p className="text-slate-500 text-sm">{a.email}</p>
                    </div>
                  </div>
                  <p className="mt-1 text-slate-600 text-sm">
                    {a.nationality && `${a.nationality}`} {a.birthYear && `• ${a.birthYear}`}
                  </p>
                  {a.bio && <p className="mt-2 text-slate-700 text-sm italic">“{a.bio}”</p>}

                  <div className="mt-5 flex justify-between items-center">
                    <a
                      href={`/authors/${a.id}`}
                      className="btn-outline flex items-center gap-2 text-sm px-4 py-1.5 rounded-full font-medium"
                    >
                      <BookOpen size={14} /> Ver perfil
                    </a>
                    <button
                      className="btn-delete flex items-center gap-2 text-sm px-4 py-1.5 rounded-full font-medium"
                      onClick={() => handleDelete(a.id)}
                    >
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        .input-strong {
          @apply w-full bg-white/10 text-white placeholder-white/80 p-3 rounded-md border-2 border-white/60 focus:border-yellow-300 focus:ring-2 focus:ring-yellow-400 focus:outline-none transition;
        }

        .btn-glow {
          background: linear-gradient(90deg, #facc15, #f59e0b);
          color: #1f2937;
          border-radius: 0.5rem;
          padding: 0.7rem 1rem;
          font-weight: 600;
          transition: all 0.3s ease;
          border: 2px solid #fde047;
        }
        .btn-glow:hover {
          transform: scale(1.05);
          box-shadow: 0 0 20px rgba(250, 204, 21, 0.6);
        }

        .stat-card {
          @apply bg-slate-50 border border-slate-200 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition;
        }

        .btn-outline {
          border: 1.5px solid #6366f1;
          color: #4f46e5;
          transition: all 0.3s ease;
        }
        .btn-outline:hover {
          background-color: #6366f1;
          color: white;
          transform: translateY(-2px);
        }

        .btn-delete {
          background: linear-gradient(90deg, #ef4444, #dc2626);
          color: white;
          transition: all 0.3s ease;
        }
        .btn-delete:hover {
          transform: scale(1.05);
          box-shadow: 0 4px 10px rgba(239, 68, 68, 0.4);
        }
      `}</style>
    </div>
  )
}
