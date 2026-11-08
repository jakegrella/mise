import type { CollectionConfig } from 'payload'

export const AdminGrants: CollectionConfig = {
  slug: 'admin-grants',
  admin: {},
  auth: false,
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
      required: true,
    },
    {
      name: 'scope',
      type: 'relationship',
      relationTo: ['groups', 'concepts', 'locations'],
      required: true,
    },
    {
      name: 'group', // every admin grant belongs directly to a group
      type: 'relationship',
      relationTo: 'groups',
      required: true,
      defaultValue: ({ req }) => {
        // if the user is a Mise admin, they can create admin grants for any group
        if (req.user?.role === 'mise-admin') return null
        // users can only create admin grants within their own group
        return req.user?.group
      },
    },
  ],
}
