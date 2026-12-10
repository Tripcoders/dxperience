import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Query logging (includes PII) only in development; errors only otherwise.
    log: process.env.NODE_ENV === "development" ? ["query"] : ["error"],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db