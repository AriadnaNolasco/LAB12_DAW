"use client"

import { useEffect, useState } from 'react'
import { BookOpen, Trash2, User } from 'lucide-react'

type Book = any

export default function AuthorClient({ id }: { id: string }) {
    const [author, setAuthor] = useState<any>(null)
    const [stats, setStats] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [id])

    async function fetchData() {
        setLoading(true)
        try {
            const [aRes, sRes] = await Promise.all([
                fetch(`/api/authors/${id}`),
                fetch(`/api/authors/${id}/stats`),
            ])
            const aJson = await aRes.json()
            const sJson = await sRes.json()
            setAuthor(aJson)
            setStats(sJson)
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    async function handleDeleteBook(bookId: string) {
        if (!confirm('¿Eliminar libro?')) return
        try {
            const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' })
            if (!res.ok) alert('Error al eliminar libro')
            else fetchData()
        } catch (e) {
            console.error(e)
        }
    }

    if (loading) return <div className="p-6 text-center text-indigo-700 font-medium">Cargando datos del autor...</div>

    if (!author || author.error) return <div className="p-6 text-center text-red-600 font-semibold">Autor no encontrado</div>

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Tarjeta principal del autor */}
                <section className="bg-gradient-to-br from-indigo-700 to-indigo-800 text-white rounded-2xl shadow-xl p-8 border-2 border-indigo-400">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="bg-white/20 p-4 rounded-full shadow-lg">
                                <User size={36} />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold">{author.name}</h1>
                                <p className="text-indigo-100">{author.email}</p>
                            </div>
                        </div>
                        <p className="italic text-indigo-200 text-sm md:text-base">{author.bio || 'Sin biografía registrada'}</p>
                    </div>
                    <div className="mt-4 text-indigo-100 text-sm">
                        {author.nationality && <span className="mr-2">🌎 {author.nationality}</span>}
                        {author.birthYear && <span>🎂 Nacido en {author.birthYear}</span>}
                    </div>
                </section>

                {/* Estadísticas */}
                <section>
                    <h2 className="text-2xl font-bold text-indigo-800 mb-4 flex items-center gap-2">
                        <BookOpen size={22} /> Estadísticas del autor
                    </h2>

                    {stats && !stats.error ? (
                        <div className="bg-white rounded-2xl border-2 border-gray-300 shadow-lg p-8 text-black">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total libros</h3>
                                    <p className="text-xl font-semibold text-gray-900 mt-1">{stats.totalBooks ?? 0}</p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Promedio de páginas</h3>
                                    <p className="text-xl font-semibold text-gray-900 mt-1">{stats.averagePages ?? '—'}</p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Géneros</h3>
                                    <p className="text-base font-semibold text-gray-900 mt-1">{stats.genres?.join(', ') || '—'}</p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Primer libro</h3>
                                    <p className="text-base font-semibold text-gray-900 mt-1">
                                        {stats.firstBook ? `${stats.firstBook.title} (${stats.firstBook.year ?? '—'})` : '—'}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Último libro</h3>
                                    <p className="text-base font-semibold text-gray-900 mt-1">
                                        {stats.latestBook ? `${stats.latestBook.title} (${stats.latestBook.year ?? '—'})` : '—'}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Libro más largo</h3>
                                    <p className="text-base font-semibold text-gray-900 mt-1">
                                        {stats.longestBook ? `${stats.longestBook.title} (${stats.longestBook.pages} pág.)` : '—'}
                                    </p>
                                </div>

                                <div>
                                    <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">Libro más corto</h3>
                                    <p className="text-base font-semibold text-gray-900 mt-1">
                                        {stats.shortestBook ? `${stats.shortestBook.title} (${stats.shortestBook.pages} pág.)` : '—'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-slate-700 font-medium">No hay estadísticas disponibles.</p>
                    )}
                </section>

                {/* Lista de libros */}
                <section>
                    <h2 className="text-2xl font-bold text-indigo-800 mb-4">📚 Libros del autor</h2>
                    {author.books?.length ? (
                        <ul className="grid md:grid-cols-2 gap-4">
                            {author.books.map((b: Book) => (
                                <li
                                    key={b.id}
                                    className="bg-white border-2 border-slate-300 rounded-xl p-5 shadow-md hover:shadow-xl hover:border-indigo-300 transition"
                                >
                                    <div className="flex flex-col h-full justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-800">{b.title}</h3>
                                            <p className="text-sm text-slate-600 mt-1">{b.genre} — {b.publishedYear}</p>
                                        </div>
                                        <div className="mt-3 flex justify-end">
                                            <button
                                                className="btn-delete flex items-center gap-1 text-sm px-4 py-1.5 rounded-full"
                                                onClick={() => handleDeleteBook(b.id)}
                                            >
                                                <Trash2 size={14} /> Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-slate-600">Este autor aún no tiene libros registrados.</p>
                    )}
                </section>
            </div>

            <style jsx>{`
        .stat-card {
          @apply bg-white rounded-xl border-2 border-slate-300 shadow-sm p-4 transition hover:border-indigo-300 hover:shadow-lg;
        }
        .stat-card h3 {
          @apply text-sm text-slate-500 font-medium;
        }
        .stat-card p {
          @apply text-lg font-semibold text-slate-800 mt-1;
        }
        .btn-delete {
          background: linear-gradient(90deg, #ef4444, #dc2626);
          color: white;
          border-radius: 0.5rem;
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
