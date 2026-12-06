import type { Access, Where } from 'payload'

const isSelf: Access = async ({ req: { user } }): Promise<boolean | Where> => {
  if (!user) return false
  return { id: { equals: user.id } }
}

export default isSelf
