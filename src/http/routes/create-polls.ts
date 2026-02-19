import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { prisma } from '../../lib/prisma.js'

export const createPollsRoute: FastifyPluginAsyncZod = async app => {
  app.post(
    '/polls',
    {
      schema: {
        body: z.object({
          title: z.string().max(255),
          options: z.array(z.string().max(255)),
        }),
      },
    },
    async (request, reply) => {
      const { title, options } = request.body

      const poll = await prisma.poll.create({
        data: {
          title,
          options: {
            createMany: {
              data: options.map(option => {
                return { title: option }
              }),
            },
          },
        },
      })

      return reply.status(201).send({ pollId: poll.id })
    }
  )
}
