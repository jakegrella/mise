Mise is an app that helps businesses keep their documents organized and their workforce informed.

# Technology

- [Payload CMS](https://payloadcms.com)
- PostgresSQL
- Vercel

## Quick start

This project is deployed via Vercel.

## Quick Start - local setup

To spin up this template locally, follow these steps:

### Clone

After you click the `Deploy` button above, you'll want to have standalone copy of this repo on your machine. If you've already cloned this repo, skip to [Development](#development).

### Development

1. First [clone the repo](#clone) if you have not done so already
2. `cd my-project && cp .env.example .env` to copy the example environment variables. You'll need to add the `DATABASE_URL` to your `.env`.
3. `pnpm install && pnpm dev` to install dependencies and start the dev server
4. open `http://localhost:3000` to open the app in your browser

That's it! Changes made in `./src` will be reflected in your app. Follow the on-screen instructions to login and create your first admin user. Then check out [Production](#production) once you're ready to build and serve your app, and [Deployment](#deployment) when you're ready to go live.

## How it works

The Payload config is tailored specifically to the needs of most websites. It is pre-configured in the following ways:

### Collections

- #### [Users](src/collections/Users.ts) (Authentication)

  Users are auth-enabled collections that have access to the admin panel.

  For additional help, see the Payload [Authentication](https://payloadcms.com/docs/authentication/overview#authentication-overview) docs.

- #### [Groups](src/collections/Groups.ts)

  Groups are business units that manage multiple Concepts under unified leadership.

- #### [Concepts](src/collections/Concepts.ts)

  Concepts are individual business units owned by a Group.

- #### [Locations](src/collections/Locations.ts)

  Locations are the physical properties where a Concept serves patrons.

- #### Plan Templates

  Plan Templates are templates used to create User Plans. This type was created to help organize employee onboarding, but a Plan Template can be created for any work that needs a structure to combine and track a User’s progress in reviewing Knowledge Documents. Plan Templates define their own targeting: each has a scope (Group, Concept, or Location), an optional Position filter, linked Knowledge Documents, and a trigger (auto-apply on new Assignment or manual opt-in). Admins will only be able to create Plan Templates within the scope that they have access.

- #### [Assignments](src/collections/AdminGrants.ts)

  An Assignment supplies the facts to match against Plan Templates: the User, the Position, and the scope (Group, Concept, or Location). When a new Assignment is created, Mise finds every auto-apply Plan Template whose scope contains matching criteria. A User Plan is then generated from each match, with items being merged and deduped. An Assignment can be created without defining a User, which would be the case when there is an opening to be filled. A User can have multiple Assignments.

  #### [Admin Grants](src/collections//AdminGrants.ts)

  An Admin Grant is very similar to an Assignment in that it related a User to a Group, Concept, or Location. However, where an Assignment declares what a person does for a business, an Admin Grant determines what access a User has within Muse. An Admin Grant can be scoped to a Group, Concept, or Location, and that will allow the User to view, create, and update other Users with an Assignment scoped to the Group, Concept, or Location that their Admin Grant is scoped to, as well as Users with related Assignments. For example, a User with a Concept-scoped Admin Grant would be considered a Concept Admin and can interact with any User that has an Assignment related to that same Concept or related to a Location that is related to the Concept.

  #### [Knowledge Documents](src/collections/KnowledgeDocuments.ts)

  Knowledge Documents are the units of information that a Group is using Mise to manage and share with their employees. They are linked to an organization at the Group level instead of the Concept level so that the Knowledge Document does not need to be recreated for each Concept.

  Users with an Admin Grant can create and edit Knowledge Documents with the same scope level as their Admin Grant (Group, Concept, or Location). A user with a higher scoped Admin Grant can “scope down” the Knowledge Document they create, meaning a User with a Group-scoped Admin Grant can give their new Knowledge Document a Location scope.

  Knowledge Documents will also have an “intended audience” field which can be filled with multiple Departments and/or Positions. This will help distribute the Knowledge Document in Plan Templates/User Plans, like for onboarding.

  Knowledge Documents exist in one of two states: published or unpublished. If a Knowledge Document is in an unpublished state, it will only be displayed to Users with a Group Admin or Concept Admin User Role.

  There is a flag on Knowledge Documents to state if it is for management only, which will make it visible only to users who have an Assignment linked to a Position that is considered management.

- #### [Positions](src/collections/Positions.ts)

  A Position is the name of the job function that a User holds within a Group. A Position is directly related to an Assignment. Positions are created by (Group, Concept, or Location) admins, not by Mise. A User can hold more than one Position. Positions will have a name property, as well as a property to signify if a Group considers this Position as part of the management chain. Positions could be Cook, Busier, or Server, for example.

- #### [Departments](src/collections//Departments.ts)

  Departments are labels on a Position. A Position can be linked to multiple Departments.

- #### [Media](src/collections/Media.ts)

  This is the uploads enabled collection. It features pre-configured sizes, focal point and manual resizing to help you manage your pictures.

See the [Collections](https://payloadcms.com/docs/configuration/collections) docs for more information.
