import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { prisma } from '../../lib/prisma.js'
import { redis } from '../../lib/redis.js'

export const getPollRoute: FastifyPluginAsyncZod = async app => {
  app.get(
    '/polls/:pollId',
    {
      schema: {
        params: z.object({
          pollId: z.uuid(),
        }),
      },
    },
    async (request, reply) => {
      const { pollId } = request.params

      const poll = await prisma.poll.findUnique({
        where: {
          id: pollId,
        },
        include: {
          options: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      })

      if (!poll) {
        return reply.status(404).send({ error: 'Poll not found' })
      }

      const result = await redis.zrange(
        `poll:${pollId}:results`,
        0,
        -1,
        'WITHSCORES'
      )

      const votes = result.reduce(
        (obj, line, index) => {
          if (index % 2 === 0) {
            const score = result[index + 1]
            Object.assign(obj, { [line]: Number(score) })
          }
          return obj
        },
        {} as Record<string, number>
      )

      return reply.send({
        poll: {
          id: poll.id,
          title: poll.title,
          options: poll.options.map(option => {
            return {
              id: option.id,
              title: option.title,
              votes: votes[option.id] ?? 0,
            }
          }),
        },
      })
    }
  )
}
