import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import z from 'zod'
import { voting } from '../../utils/voting-pub-sub'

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
      voting.subscribe(pollId, message => {
        socket.send(JSON.stringify(message))
      })
    }
  )
}
