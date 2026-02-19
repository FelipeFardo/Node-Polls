import fastifyCookie from '@fastify/cookie'
import fastifyCors from '@fastify/cors'
import fastifySwagger from '@fastify/swagger'
import fastifyWebsocket from '@fastify/websocket'
import fastifyScalarUi from '@scalar/fastify-api-reference'
import fastify from 'fastify'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { createPollsRoute } from './routes/create-polls'
import { getPollRoute } from './routes/get-poll'
import { voteOnPollRoute } from './routes/vote-on-poll'
import { pollResults } from './ws/poll-results'

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.setSerializerCompiler(serializerCompiler)
app.setValidatorCompiler(validatorCompiler)

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Nlw Connect',
      version: '0.0.1',
    },
  },
  transform: jsonSchemaTransform,
})

app.register(fastifyScalarUi, {
  routePrefix: '/docs',
})

app.register(fastifyCors)

app.register(fastifyCookie, {
  secret: 'polls-app-nlw',
  hook: 'onRequest',
})

app.register(fastifyWebsocket)

app.register(createPollsRoute)
app.register(getPollRoute)
app.register(voteOnPollRoute)

app.register(pollResults)

app.listen({ port: 3333 }).then(() => {
  console.log('Server is running')
})
