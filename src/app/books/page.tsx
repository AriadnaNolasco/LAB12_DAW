
"use client"

import { useEffect, useState, useRef } from 'react'
import { BookOpen, Plus, Filter, Trash2 } from 'lucide-react'

type Book = any
type Author = { id: string; name: string }

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [order, setOrder] = useState<'asc' | 'desc'>('desc')

  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [total, setTotal] = useState(0)

  const debounceRef = useRef<number | null>(null)

  useEffect(() => {
    fetchAuthors()
    fetchGenres()
    fetchBooks()
  }, [])

  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    // @ts-ignore
    debounceRef.current = window.setTimeout(() => {
      setPage(1)
      fetchBooks(1)
    }, 350)
  }, [search, genre, authorId, sortBy, order])

  async function fetchAuthors() {
    try {
      const res = await fetch('/api/authors')
      const data = await res.json()
      setAuthors(Array.isArray(data) ? data : [])
    } catch (e) {
      console.error(e)
    }
  }

  async function fetchGenres() {
    try {
      const res = await fetch('/api/books')
      const data = await res.json()
      const unique = Array.from(new Set((data || []).map((b: any) => b.genre).filter(Boolean))) as string[]
      setGenres(unique)
    } catch (e) {
      console.error(e)
    }
  }

  async function fetchBooks(p = page) {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (genre) params.set('genre', genre)
      if (authorId) params.set('authorName', authors.find(a => a.id === authorId)?.name ?? '')
      params.set('page', String(p))
      params.set('limit', String(limit))
      params.set('sortBy', sortBy)
      params.set('order', order)

      const res = await fetch(`/api/books/search?${params.toString()}`)
      const json = await res.json()
      setBooks(json.data || [])
      setTotal(json.pagination?.total || 0)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    const data = Object.fromEntries(new FormData(form) as any)
    try {
      const res = await fetch('/api/books', { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } })
      if (!res.ok) {
        const err = await res.json()
        alert(err?.error || 'Error creando libro')
      } else {
        form.reset()
        await fetchBooks(1)
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar libro?')) return
    try {
      const res = await fetch(`/api/books/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const err = await res.json()
        alert(err?.error || 'Error al eliminar libro')
        return
      }
      await fetchBooks()
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-3xl font-extrabold text-indigo-800 flex items-center gap-2">
            <BookOpen size={28} /> Gestión de Libros
          </h1>
        </header>

        {/* Crear libro */}
        <section className="grid md:grid-cols-2 gap-8">
          <div className="relative bg-gradient-to-br from-indigo-700 to-indigo-800 text-white rounded-2xl shadow-lg p-8 border-2 border-indigo-400 hover:shadow-2xl transition">
            <h2 className="text-2xl font-semibold mb-5 flex items-center gap-2 relative z-10">
              <Plus size={22} /> Crear nuevo libro
            </h2>
            <form onSubmit={handleCreate} className="space-y-3 relative z-10">
              <input name="title" placeholder="Título" className="input-strong" required />
              <input name="isbn" placeholder="ISBN" className="input-strong" />
              <input name="publishedYear" placeholder="Año publicado" className="input-strong" />
              <select name="authorId" className="input-strong select-colored" required>
                <option value="">Seleccionar autor</option>
                {authors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
              <input name="genre" placeholder="Género" className="input-strong" />
              <textarea name="description" placeholder="Descripción" className="input-strong min-h-[80px]" />
              <input name="pages" placeholder="Páginas" className="input-strong" />
              <div className="flex gap-3 pt-3">
                <button className="btn-glow flex items-center justify-center gap-2 w-full font-semibold">
                  <Plus size={18} /> Crear libro
                </button>
              </div>
            </form>
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-slate-300 hover:shadow-2xl transition">
            <h2 className="text-xl font-semibold text-indigo-700 mb-4 flex items-center gap-2">
              <Filter size={20} /> Filtros de búsqueda
            </h2>
            <input placeholder="Buscar título..." className="input-light mb-3 text-black" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="input-light mb-3 text-black" value={genre} onChange={(e) => setGenre(e.target.value)}>
              <option value="">Todos los géneros</option>
              {genres.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <select className="input-light mb-3 text-black" value={authorId} onChange={(e) => setAuthorId(e.target.value)}>
              <option value="">Todos los autores</option>
              {authors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <div className="flex gap-3">
              <select className="input-light flex-1 text-black" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="createdAt">Fecha creación</option>
                <option value="title">Título</option>
                <option value="publishedYear">Año publicado</option>
              </select>
              <select className="input-light flex-1 text-black" value={order} onChange={(e) => setOrder(e.target.value as any)}>
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
          </div>
        </section>

        {/* Lista de libros */}
        <section className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <div className="text-slate-700">Total de libros: <strong>{total}</strong></div>
            <div>
              <button className="btn-outline px-3 py-1" onClick={() => { if (page > 1) { setPage(p => p - 1); fetchBooks(page - 1) } }}>Prev</button>
              <span className="mx-2 text-slate-600">Página {page}</span>
              <button className="btn-outline px-3 py-1" onClick={() => { setPage(p => p + 1); fetchBooks(page + 1) }}>Next</button>
            </div>
          </div>

          {loading ? (
            <p className="text-center text-slate-500">Cargando...</p>
          ) : (
            <ul className="space-y-4">
              {books.map((b: any) => (
                <li key={b.id} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-indigo-200 hover:shadow-md transition">
                  <div>
                    <div className="font-semibold text-slate-800">{b.title}</div>
                    <div className="text-sm text-slate-600">{b.author?.name} — {b.genre} — {b.publishedYear ?? ''}</div>
                  </div>
                  <div className="flex gap-2">
                    <a className="btn-outline text-sm" href={`/authors/${b.author?.id}`}>Autor</a>
                    <button className="btn-delete text-sm flex items-center gap-1" onClick={() => handleDelete(b.id)}>
                      <Trash2 size={14} /> Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <style jsx>{`
        .input-strong {
          @apply w-full bg-white/10 text-white placeholder-white/70 p-3 rounded-md border-2 border-white focus:border-yellow-300 focus:ring-2 focus:ring-yellow-400 focus:outline-none transition;
        }
        select.input-strong {
          color: #111;
          background-color: #fff;
        }
        option {
          color: black !important;
          background: white !important;
        }
        .input-light {
          @apply w-full border-2 border-slate-400 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400 transition;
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
        .btn-outline {
          border: 1.5px solid #6366f1;
          color: #4f46e5;
          border-radius: 0.5rem;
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
          border-radius: 0.5rem;
          padding: 0.4rem 0.7rem;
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
