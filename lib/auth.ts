import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"

import "./env"
import { db, mongoClient } from "./mongo"

export const auth = betterAuth({
  database: mongodbAdapter(db, { client: mongoClient }),
  user: {
    modelName: "users",
    fields: {
      image: "profileImage",
    },
    additionalFields: {
      // Client may request "user" or "seller"; the create hook below enforces
      // the allowlist and derives sellerStatus on the server. Admin is never
      // assignable at sign-up.
      role: {
        type: ["user", "seller"],
        required: false,
        defaultValue: "user",
        input: true,
      },
      sellerStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        input: true,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const role = user.role === "seller" ? "seller" : "user"
          return {
            data: {
              ...user,
              role,
              sellerStatus: role === "seller" ? "pending" : null,
            },
          }
        },
      },
    },
  },
})
