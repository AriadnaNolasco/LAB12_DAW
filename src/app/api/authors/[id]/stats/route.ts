import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const author = await prisma.author.findUnique({ where: { id } })
    if (!author) {
      return NextResponse.json({ error: 'Autor no encontrado' }, { status: 404 })
    }

    const totalBooks = await prisma.book.count({ where: { authorId: id } })

    // First and latest by publishedYear (fallback to createdAt)
    const firstByYear = await prisma.book.findFirst({
      where: { authorId: id, publishedYear: { not: null } },
      orderBy: { publishedYear: 'asc' },
      select: { title: true, publishedYear: true },
    })

    const latestByYear = await prisma.book.findFirst({
      where: { authorId: id, publishedYear: { not: null } },
      orderBy: { publishedYear: 'desc' },
      select: { title: true, publishedYear: true },
    })

    // Fallbacks if no publishedYear available
    const firstBook = firstByYear ?? (await prisma.book.findFirst({ where: { authorId: id }, orderBy: { createdAt: 'asc' }, select: { title: true, publishedYear: true, createdAt: true } }))
    const latestBook = latestByYear ?? (await prisma.book.findFirst({ where: { authorId: id }, orderBy: { createdAt: 'desc' }, select: { title: true, publishedYear: true, createdAt: true } }))

    const pagesAgg = await prisma.book.aggregate({
      where: { authorId: id, pages: { not: null } },
      _avg: { pages: true },
      _min: { pages: true },
      _max: { pages: true },
    })

    const genresRows = await prisma.book.findMany({
      where: { authorId: id, NOT: { genre: null } },
      distinct: ['genre'],
      select: { genre: true },
    })

    const genres = genresRows.map((g) => g.genre).filter(Boolean)

    const longest = await prisma.book.findFirst({ where: { authorId: id, pages: { not: null } }, orderBy: { pages: 'desc' }, select: { title: true, pages: true } })
    const shortest = await prisma.book.findFirst({ where: { authorId: id, pages: { not: null } }, orderBy: { pages: 'asc' }, select: { title: true, pages: true } })

    return NextResponse.json({
      authorId: id,
      authorName: author.name,
      totalBooks,
      firstBook: firstBook
        ? { title: firstBook.title, year: firstBook.publishedYear ?? null }
        : null,
      latestBook: latestBook
        ? { title: latestBook.title, year: latestBook.publishedYear ?? null }
        : null,
      averagePages: pagesAgg._avg.pages ? Math.round(pagesAgg._avg.pages) : null,
      genres,
      longestBook: longest ?? null,
      shortestBook: shortest ?? null,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener estadísticas' }, { status: 500 })
  }
}
