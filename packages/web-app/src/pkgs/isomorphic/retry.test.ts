import { Prisma } from "@prisma/client"
import { shouldRetryPrismaTransaction } from "./retry"

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError("transaction failed", {
    code,
    clientVersion: Prisma.prismaVersion.client,
  })
}

describe("shouldRetryPrismaTransaction", () => {
  it("retries a deadlock or write conflict thrown by the Prisma client", () => {
    expect(shouldRetryPrismaTransaction(prismaError("P2034"), 0)).toBe(true)
  })

  it("stops retrying after the retry limit", () => {
    expect(shouldRetryPrismaTransaction(prismaError("P2034"), 3)).toBe(false)
  })

  it("does not retry other Prisma errors", () => {
    expect(shouldRetryPrismaTransaction(prismaError("P2002"), 0)).toBe(false)
  })
})
