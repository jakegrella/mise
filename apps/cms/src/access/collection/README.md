# Collection-Level Access Control

This directory contains factory functions for generating collection-level access control policies that support all admin types and work with any collection.

## Overview

The new `createIsAdmin()` factory function replaces the old hardcoded `isAdmin` implementation. It's **completely generic** and works with:

- ✅ All admin types: Mise admin, group admin, concept admin, location admin
- ✅ All collections: by configuring which fields each admin scope should filter on
- ✅ Simple and complex field paths: `group`, `assignments.scope`, nested paths, etc.
- ✅ Related location lookups: concept admins can access locations related to their concepts

## Quick Start

### Basic Usage

```ts
import createIsAdmin from '@/access/collection/isAdmin'

// For a collection with a direct 'group' field
const isAdminUsers = createIsAdmin({
  groups: { fieldPath: 'group' },
})

export const Users: CollectionConfig = {
  slug: 'users',
  access: {
    create: isAdminUsers,
    update: isAdminUsers,
  },
  // ... fields
}
```

### Multiple Admin Types

```ts
// Support group, concept, and location admin scopes
const isAdminAssignments = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'scope' },
  locations: { fieldPath: 'scope' },
})

export const Assignments: CollectionConfig = {
  slug: 'assignments',
  access: {
    create: isAdminAssignments,
    update: isAdminAssignments,
  },
  // ... fields
}
```

### With Related Location Lookups

For concept admins to also access location-scoped records:

```ts
// Concept admins can access both concept-scoped AND location-scoped assignments
// (when those locations are related to the admin's concept)
const isAdminAssignments = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: {
    fieldPath: 'scope',
    relatedLocationField: 'scope', // lookup locations by concept relationship
  },
  locations: { fieldPath: 'scope' },
})
```

## How It Works

The factory function returns an access control function that:

1. **Checks for Mise admin**: If the user is a Mise admin (highest privilege), grants access to everything
2. **Filters by admin scope**: For each admin grant the user has (group, concept, location):
   - Creates a query filter that limits access to records matching that scope
   - If multiple scopes apply, combines them with `or` logic
3. **Denies by default**: If no admin grants match, denies access

### Example Query Generated

For a user with:
- Group admin on group `ABC`
- Concept admin on concept `XYZ`

The access control generates:

```js
{
  or: [
    { group: { in: ['ABC'] } },           // group admin scope
    { scope: { in: ['XYZ'] } },           // concept admin scope
  ]
}
```

This allows the user to access records where `group = 'ABC'` OR `scope = 'XYZ'`.

## Configuration Options

### `scopeConfig`

An object mapping scope types to their field configuration:

```ts
interface AdminScopeConfig {
  [scopeType: string]: {
    fieldPath: string           // Required: where to filter in the document
    relatedLocationField?: string // Optional: for concept→location relationships
  }
}
```

### Field Path Examples

- **Direct field**: `'group'` → filters on `{ group: { in: [...] } }`
- **Nested field**: `'assignments.scope'` → filters on `{ 'assignments.scope': { in: [...] } }`
- **Nested relationship ID**: `'creator.organization'` → filters on `{ 'creator.organization': { in: [...] } }`

## Admin Types Reference

The factory automatically handles these admin scope types:

| Scope Type | Meaning | Example Use |
|-----------|---------|-------------|
| `groups` | User is admin for one or more groups | Manage all users in their group(s) |
| `concepts` | User is admin for one or more concepts | Manage concept-scoped assignments |
| `locations` | User is admin for one or more locations | Manage location-scoped assignments |

**Mise Admin**: A special case; if the user has a Mise admin grant (scope type `mise`), they bypass all access control and get full access.

## Common Patterns

### Users Collection

```ts
const isAdminUsers = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'assignments.scope', relatedLocationField: 'assignments.scope' },
  locations: { fieldPath: 'assignments.scope' },
})
```

### Location-Only Resources

```ts
const isAdminLocations = createIsAdmin({
  locations: { fieldPath: 'location' },
})
```

### Group-Scoped Content

```ts
const isAdminKnowledge = createIsAdmin({
  groups: { fieldPath: 'group' },
  concepts: { fieldPath: 'scope' },
  locations: { fieldPath: 'scope' },
})
```

## Migration from Old Implementation

### Old Way (Hardcoded)

```ts
import isAdmin from '@/access/collection/isAdmin'

export const Users: CollectionConfig = {
  access: {
    create: isAdmin,  // ❌ Didn't work — expected arguments
    update: isAdmin,
  },
}
```

### New Way (Flexible Factory)

```ts
import createIsAdmin from '@/access/collection/isAdmin'

const isAdminUsers = createIsAdmin({
  groups: { fieldPath: 'group' },
})

export const Users: CollectionConfig = {
  access: {
    create: isAdminUsers,  // ✅ Works with all collections
    update: isAdminUsers,
  },
}
```

## Best Practices

1. **Define once, reuse many**: Create the access control function once at the top of your collection file, then use it in the access config.

   ```ts
   const isAdminPositions = createIsAdmin({
     groups: { fieldPath: 'group' },
   })

   export const Positions: CollectionConfig = {
     access: {
       create: isAdminPositions,
       update: isAdminPositions,
     },
     fields: [/* ... */],
   }
   ```

2. **Match your field structure**: The `fieldPath` must match the actual location of the field in your document. Check your collection schema if unsure.

3. **Use `isAdminOrSelf` for read**: Pair with `isAdminOrSelf` for read access to let users see their own records:

   ```ts
   export const Users: CollectionConfig = {
     access: {
       read: isAdminOrSelf,      // Admins see all; users see themselves
       create: isAdminUsers,     // Admins only
       update: isAdminUsers,     // Admins only
     },
   }
   ```

4. **Consider location relationships**: If concept admins should access related locations, include `relatedLocationField`:

   ```ts
   const isAdminAssignments = createIsAdmin({
     concepts: {
       fieldPath: 'scope',
       relatedLocationField: 'scope',  // Lookup locations by their concept
     },
   })
   ```

## Testing

To verify access control works correctly:

1. Create a user with group admin grant
2. Try to access/create/update records — should only see those in their group
3. Create a user with concept admin grant
4. Try to access records scoped to their concept — should work
5. Try to access records outside their scope — should be denied

## Troubleshooting

### "Access Denied" for Admins

- Check that the user has admin grants in the database
- Verify the `fieldPath` matches your actual field names
- Run a test query to see what the access control generates

### Too Much Access

- Verify you're using all the scope types the collection needs
- Check that related fields (like assignments) are properly configured
- Ensure concept-to-location relationships are set up if using `relatedLocationField`

### Missing Scope Type

- If you added a new scope type to your admin grants, add it to the factory config
- The factory only allows access for scopes you explicitly configure
