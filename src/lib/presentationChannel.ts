import type { SlideImage } from './pdf'

export type AudienceSnapshot = { type: 'snapshot'; sequence: number; page: number; totalPages: number; image: SlideImage }
type ChannelMessage = AudienceSnapshot | { type: 'ready' } | { type: 'navigate'; direction: -1 | 1 } | { type: 'ended' }

export class PresentationChannel {
  private channel: BroadcastChannel
  private sequence = 0
  private onMessage: (message: ChannelMessage) => void
  constructor(sessionId: string, onMessage: (message: ChannelMessage) => void) {
    this.onMessage = onMessage
    this.channel = new BroadcastChannel(`smart-presenter:${sessionId}`)
    this.channel.onmessage = (event: MessageEvent<ChannelMessage>) => this.onMessage(event.data)
  }
  publish({ page, totalPages, image }: Omit<AudienceSnapshot, 'type' | 'sequence'>) { this.channel.postMessage({ type: 'snapshot', sequence: ++this.sequence, page, totalPages, image } satisfies AudienceSnapshot) }
  ready() { this.channel.postMessage({ type: 'ready' } satisfies ChannelMessage) }
  navigate(direction: -1 | 1) { this.channel.postMessage({ type: 'navigate', direction } satisfies ChannelMessage) }
  end() { this.channel.postMessage({ type: 'ended' } satisfies ChannelMessage) }
  close() { this.channel.close() }
}
