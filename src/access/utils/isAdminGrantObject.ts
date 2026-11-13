import type { AdminGrant } from '@/payload-types'

const isAdminGrantObject = (grant: number | AdminGrant) =>
  typeof grant === 'object' && !!grant && 'scope' in grant

export default isAdminGrantObject
