import type { FieldAccess } from 'payload'
import isAdminFieldLevel from './isAdminFieldLevel'
import isSelfFieldLevel from './isSelfFieldLevel'

const isAdminOrSelfFieldLevel: FieldAccess = async (accessArgs): Promise<boolean> => {
  const adminResult = await isAdminFieldLevel(accessArgs)
  if (adminResult) return adminResult

  const selfResult = await isSelfFieldLevel(accessArgs)
  if (selfResult) return selfResult

  return false
}

export default isAdminOrSelfFieldLevel
