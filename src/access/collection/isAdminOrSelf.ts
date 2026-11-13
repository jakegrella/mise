import type { Access, Where } from 'payload'
import isAdmin from './isAdmin'
import isSelf from './isSelf'

const isAdminOrSelf: Access = async (accessArgs): Promise<boolean | Where> => {
  const adminResult = await isAdmin(accessArgs)
  if (adminResult) return adminResult

  const selfResult = await isSelf(accessArgs)
  if (selfResult) return selfResult

  return false
}

export default isAdminOrSelf
