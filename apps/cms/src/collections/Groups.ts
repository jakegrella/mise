// import isAdmin from '@/access/collection/isAdmin'
// import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import isMiseAdmin from '@/access/collection/isMiseAdmin'
import isGroupAdmin from '@/access/collection/isGroupAdmin'
import type { CollectionConfig } from 'payload'

// TODO rename context to something better
export const Groups: CollectionConfig = {
  slug: 'groups',
  access: {
    read: async (accessArgs) =>
      (await isMiseAdmin(accessArgs)) || (await isGroupAdmin(accessArgs, 'id')),
    // isGroupConceptAdmin ||
    // isGroupLocationAdmin ||
    // isGroupUser
    // read: isAdminOrSelf(),
    create: isMiseAdmin,
    // update: isAdmin,
    delete: () => false, // TODO
  },
  admin: {
    useAsTitle: 'name',
    hidden: ({ user }) =>
      // don't show collection to users with no admin grants
      user && user.adminGrants && user.adminGrants.docs && user.adminGrants.docs.length === 0,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: false, // two companies could have the same name
    },
    {
      name: 'handle',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'users',
      type: 'join',
      collection: 'users',
      on: 'group',
    },
    {
      name: 'concepts',
      type: 'join',
      collection: 'concepts',
      on: 'group',
    },
    {
      name: 'assignments',
      type: 'join',
      collection: 'assignments',
      on: 'group',
    },
    {
      name: 'adminGrants',
      type: 'join',
      collection: 'admin-grants',
      on: 'group',
    },
  ],
}
