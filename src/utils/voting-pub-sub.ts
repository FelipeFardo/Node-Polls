type Message = { pollOptionId: string; votes: number }

export type Subscriber = (message: Message) => void

class VotingPubSub {
  private channels: Record<string, Subscriber[]> = {}

  subscribe(poolId: string, subscriber: Subscriber) {
    if (!this.channels[poolId]) {
      this.channels[poolId] = []
    }

    this.channels[poolId].push(subscriber)
  }

  unsubscribe(pollId: string, subscriber: Subscriber) {
    if (!this.channels[pollId]) return

    this.channels[pollId] = this.channels[pollId].filter(
      sub => sub !== subscriber
    )

    if (this.channels[pollId].length === 0) {
      delete this.channels[pollId]
    }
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
