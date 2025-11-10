import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)

    const search = searchParams.get('search') ?? undefined
    const genre = searchParams.get('genre') ?? undefined
    const authorName = searchParams.get('authorName') ?? undefined

    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'))
    let limit = parseInt(searchParams.get('limit') ?? '10')
    if (isNaN(limit) || limit < 1) limit = 10
    limit = Math.min(limit, 50)

    const allowedSort = ['title', 'publishedYear', 'createdAt'] as const
    const rawSortBy = (searchParams.get('sortBy') as string) ?? 'createdAt'
    const sortBy = allowedSort.includes(rawSortBy as any) ? rawSortBy : 'createdAt'

    const order = (searchParams.get('order') ?? 'desc').toLowerCase() === 'asc' ? 'asc' : 'desc'

    const where: any = {}
    if (search) {
      where.title = { contains: search, mode: 'insensitive' }
    }
    if (genre) {
      where.genre = genre
    }
    if (authorName) {
      where.author = { name: { contains: authorName, mode: 'insensitive' } }
    }

    const total = await prisma.book.count({ where })

    const totalPages = Math.max(1, Math.ceil(total / limit))
    const skip = (page - 1) * limit

    const books = await prisma.book.findMany({
      where,
      include: {
        author: { select: { id: true, name: true } },
      },
      orderBy: { [sortBy]: order },
      skip,
      take: limit,
    })

    return NextResponse.json({
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error en búsqueda' }, { status: 500 })
  }
}
