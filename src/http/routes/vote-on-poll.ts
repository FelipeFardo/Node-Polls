import { randomUUID } from 'node:crypto'
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { prisma } from '../../lib/prisma.js'
import { redis } from '../../lib/redis.js'
import { voting } from '../../utils/voting-pub-sub.js'
export const voteOnPollRoute: FastifyPluginAsyncZod = async app => {
  app.post(
    '/polls/:pollId/votes',
    {
      schema: {
        params: z.object({
          pollId: z.uuid(),
        }),
        body: z.object({
          pollOptionId: z.uuid(),
        }),
      },
    },
    async (request, reply) => {
      const { pollId } = request.params
      const { pollOptionId } = request.body

      let sessionId = request.cookies.sessionId

      if (sessionId) {
        const userPreviosVoteOnPoll = await prisma.vote.findUnique({
          where: {
            sessionId_pollId: {
              sessionId,
              pollId,
            },
          },
        })

        if (
          userPreviosVoteOnPoll &&
          userPreviosVoteOnPoll.pollOptionId !== pollOptionId
        ) {
          await prisma.vote.delete({
            where: {
              id: userPreviosVoteOnPoll.id,
            },
          })

          const votes = await redis.zincrby(
            `poll:${pollId}:results`,
            -1,
            userPreviosVoteOnPoll.pollOptionId
          )

          voting.publish(pollId, {
            pollOptionId: userPreviosVoteOnPoll.pollOptionId,
            votes: Number(votes),
          })
        } else if (userPreviosVoteOnPoll) {
          return reply
            .status(400)
            .send({ message: 'You have already voted on this poll' })
        }
      }

      if (!sessionId) {
        sessionId = randomUUID()

        reply.setCookie('sessionId', sessionId, {
          path: '/',
          maxAge: 60 * 60 * 24 * 30, // 30 days
          signed: true,
          httpOnly: true,
        })
      }

      await prisma.vote.create({
        data: {
          sessionId,
          pollId,
          pollOptionId,
        },
      })

      const votes = await redis.zincrby(
        `poll:${pollId}:results`,
        1,
        pollOptionId
      )

      voting.publish(pollId, {
        pollOptionId,
        votes: Number(votes),
      })

      return reply.status(201).send()
    }
  )
}
