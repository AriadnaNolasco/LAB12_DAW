import AuthorClient from './AuthorClient.tsx'

export default async function AuthorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <AuthorClient id={id} />
}
