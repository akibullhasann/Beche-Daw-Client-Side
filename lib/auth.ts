import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { APIError } from "better-auth/api"
import { jwt } from "better-auth/plugins"

import "./env"
import { db, mongoClient } from "./mongo"

const authUrl = process.env.BETTER_AUTH_URL?.trim() || "http://localhost:3000"

export const auth = betterAuth({
  database: mongodbAdapter(db, { client: mongoClient }),
  baseURL: authUrl,
  plugins: [
    jwt({
      jwt: {
        issuer: authUrl,
        audience: authUrl,
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
        }),
      },
    }),
  ],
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
      update: {
        // Only admins change these, through the admin routes, never the user.
        before: async (user) => {
          if ("role" in user || "sellerStatus" in user) {
            throw new APIError("FORBIDDEN", {
              message: "You cannot change your role or seller status.",
            })
          }
        },
      },
    },
  },
})
