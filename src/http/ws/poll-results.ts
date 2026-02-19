import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { type Subscriber, voting } from '../../utils/voting-pub-sub'

export const pollResults: FastifyPluginAsyncZod = async app => {
  app.get(
    '/polls/:pollId/results',
    {
      websocket: true,
      schema: {
        params: z.object({
          pollId: z.uuid(),
        }),
      },
    },
    (socket, request) => {
      const { pollId } = request.params

      const subscriber: Subscriber = message => {
        socket.send(JSON.stringify(message))
      }

      voting.subscribe(pollId, subscriber)

      socket.on('close', () => {
        voting.unsubscribe(pollId, subscriber)
      })
    }
  )
}
