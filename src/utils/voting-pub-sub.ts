type Message = { pollOptionId: string; votes: number }

type Subscriber = (message: Message) => void

class VotingPubSub {
  private channels: Record<string, Subscriber[]> = {}

  subscribe(poolId: string, subscriber: Subscriber) {
    if (!this.channels[poolId]) {
      this.channels[poolId] = []
    }

    this.channels[poolId].push(subscriber)
  }

  publish(polld: string, message: Message) {
    if (!this.channels[polld]) {
      return
    }

    for (const subscriber of this.channels[polld]) {
      subscriber(message)
    }
  }
}

export const voting = new VotingPubSub()
