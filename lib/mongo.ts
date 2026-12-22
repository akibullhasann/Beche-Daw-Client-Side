import { MongoClient } from "mongodb"

import "./env"

// Same DB_USER / DB_PASSWORD style as api/src/config/db.ts — no duplicated URI in .env
const dbUser = process.env.DB_USER
const dbPassword = process.env.DB_PASSWORD
const clusterHost = "businessmanagement.ypdfgxh.mongodb.net"
const dbName = "bechedawDB"

if (!dbUser || !dbPassword) {
  throw new Error("DB_USER and DB_PASSWORD must be set in ../api/.env")
}

const uri = `mongodb+srv://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPassword)}@${clusterHost}/`

const globalForMongo = globalThis as typeof globalThis & {
  bechedawMongoClient?: MongoClient
}

export const mongoClient =
  globalForMongo.bechedawMongoClient ?? new MongoClient(uri)

if (process.env.NODE_ENV !== "production") {
  globalForMongo.bechedawMongoClient = mongoClient
}

export const db = mongoClient.db(dbName)
