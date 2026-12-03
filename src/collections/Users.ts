import createIsAdmin from '@/access/collection/isAdmin'
import isAdminOrSelf from '@/access/collection/isAdminOrSelf'
import isAdminOrSelfFieldLevel from '@/access/field/isAdminOrSelfFieldLevel'
import isAdminFieldLevel from '@/access/field/isAdminFieldLevel'
import type { CollectionConfig } from 'payload'

const isAdminUsers = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'assignments.scope', relatedLocationField: 'assignments.scope' },
  locations: { fieldPath: 'assignments.scope' },
})

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    read: isAdminOrSelf,
    create: isAdminUsers,
    update: isAdminUsers,
    // update: isAdminOrSelf,
    delete: () => false, // users cannot be deleted, but archived and hidden
  },
  admin: {
    useAsTitle: 'fullName',
    hidden: ({ user }) =>
      // don't show collection to users with no admin grants
      user && user.adminGrants && user.adminGrants.docs && user.adminGrants.docs.length === 0,
  },
  auth: true,
  fields: [
    // Email added by default
    {
      type: 'row',
      fields: [
        {
          name: 'firstName',
          type: 'text',
          required: true,
          access: {
            create: isAdminFieldLevel,
            update: isAdminFieldLevel,
            read: isAdminOrSelfFieldLevel,
          },
        },
        {
          name: 'lastName',
          type: 'text',
          required: true,
          access: {
            create: isAdminFieldLevel,
            update: isAdminFieldLevel,
            read: isAdminOrSelfFieldLevel,
          },
        },
      ],
    },
    {
      name: 'preferredFirstName',
      type: 'text',
      access: {
        create: isAdminOrSelfFieldLevel,
        update: isAdminOrSelfFieldLevel,
        read: isAdminOrSelfFieldLevel,
      },
    },
    {
      name: 'fullName',
      type: 'text',
      admin: {
        hidden: true, // hide from manual editing
      },
      access: {
        create: isAdminOrSelfFieldLevel,
        update: isAdminOrSelfFieldLevel,
        read: isAdminOrSelfFieldLevel,
      },
      hooks: {
        beforeChange: [
          ({ siblingData }) => {
            if (siblingData.preferredFirstName || siblingData.firstName || siblingData.lastName) {
              siblingData.fullName =
                `${siblingData.preferredFirstName || siblingData.firstName || ''} ${siblingData.lastName || ''}`.trim()
            }
          },
        ],
      },
    },
    {
      name: 'group',
      type: 'relationship',
      relationTo: 'groups',
      hasMany: false, // a user can only belong to one group
      required: true, // a user must belong to a group
      access: {
        create: isAdminFieldLevel,
        update: isAdminFieldLevel,
        read: isAdminFieldLevel,
      },
    },
    {
      name: 'assignments',
      type: 'join',
      collection: 'assignments',
      on: 'user',
      access: {
        read: isAdminOrSelfFieldLevel,
      },
    },
    {
      name: 'adminGrants',
      type: 'join',
      collection: 'admin-grants',
      on: 'user',
      access: {
        read: isAdminOrSelfFieldLevel,
      },
    },
  ],
}
