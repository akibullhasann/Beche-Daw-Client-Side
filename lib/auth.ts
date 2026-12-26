import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { jwt } from "better-auth/plugins"
import { ObjectId } from "mongodb"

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
  hooks: {
    // Same password rule as the register page. Login is not checked, so
    // existing accounts can still log in.
    before: createAuthMiddleware(async (ctx) => {
      const setsPassword = [
        "/sign-up/email",
        "/change-password",
        "/reset-password",
      ].includes(ctx.path)
      if (!setsPassword) return

      const password = ctx.body?.newPassword ?? ctx.body?.password
      if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Use at least 1 uppercase and 1 lowercase letter.",
        })
      }
    }),
  },
  databaseHooks: {
    session: {
      create: {
        // Every login makes a session, so a banned user cannot log in.
        before: async (session) => {
          const bannedUser = await db
            .collection("users")
            .findOne({ _id: new ObjectId(session.userId), isBanned: true })
          if (bannedUser) {
            throw new APIError("FORBIDDEN", {
              code: "BANNED_USER",
              message: "Your account is banned. Please contact support.",
            })
          }
        },
      },
    },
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
