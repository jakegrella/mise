import type { FieldAccess } from 'payload'

const isSelfFieldLevel: FieldAccess = ({ req: { user }, id }) => (user ? user.id === id : false)

export default isSelfFieldLevel
