import { AdminGrant } from '@/payload-types'

const isAdminGrantNumber = (grant: number | AdminGrant) => typeof grant === 'number'

export default isAdminGrantNumber
