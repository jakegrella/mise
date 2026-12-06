import type { AdminGrant } from '@/payload-types'
import type { BasePayload } from 'payload'

const isUserMiseAdmin = async (
  userAdminGrants: AdminGrant[],
  payload: BasePayload,
): Promise<boolean> => {
  // get Mise group info
  const miseGroup = await payload.find({
    collection: 'groups',
    where: { handle: { equals: 'mise' } },
    depth: 0,
  })

  return userAdminGrants.some(
    (grant) => grant.scope.relationTo === 'groups' && grant.scope.value === miseGroup.docs[0]?.id,
  )
}

export default isUserMiseAdmin
