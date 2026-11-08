import type { CollectionConfig } from 'payload'

export const Assignments: CollectionConfig = {
  slug: 'assignments',
  auth: false,
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      hasMany: false,
      required: false, // an assignment can be created without a user
    },
    {
      name: 'position',
      type: 'relationship',
      relationTo: 'positions',
      hasMany: false,
      required: true, // an assignment must have a position
    },
    {
      name: 'scope',
      type: 'relationship',
      relationTo: ['groups', 'concepts', 'locations'],
      required: true,
    },
    {
      name: 'group', // every assignment belongs to a group
      type: 'relationship',
      relationTo: 'groups',
      required: true,
      defaultValue: ({ req }) => {
        // if the user is a Mise admin, they can create assignments for any group
        if (req.user?.role === 'mise-admin') return null
        // users can only create assignments within their own group
        return req.user?.group
      },
    },
  ],
}
