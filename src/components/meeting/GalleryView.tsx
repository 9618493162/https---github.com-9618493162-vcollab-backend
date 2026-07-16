import { Participant } from '../../types'
import VideoTile from './VideoTile'

interface Props {
  localUserId: string
  localUserName: string
  localStream: MediaStream | null
  isMuted: boolean
  isVideoOff: boolean
  isHandRaised: boolean
  isScreenSharing: boolean
  participants: Participant[]
  remoteStreams: Map<string, MediaStream>
  activeSpeakerId: string | null
}

// Pick the best grid layout based on participant count
function getGridClass(count: number): string {
  if (count === 1) return 'grid-cols-1 max-w-2xl'
  if (count === 2) return 'grid-cols-2 max-w-4xl'
  if (count <= 4) return 'grid-cols-2 max-w-4xl'
  if (count <= 6) return 'grid-cols-3 max-w-5xl'
  if (count <= 9) return 'grid-cols-3 max-w-6xl'
  return 'grid-cols-4 max-w-7xl'
}

export default function GalleryView({
  localUserId,
  localUserName,
  localStream,
  isMuted,
  isVideoOff,
  isHandRaised,
  isScreenSharing,
  participants,
  remoteStreams,
  activeSpeakerId,
}: Props) {
  const totalCount = 1 + participants.length
  const gridClass = getGridClass(totalCount)

  return (
    <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
      <div className={`grid ${gridClass} gap-3 w-full`}>
        {/* Local tile */}
        <VideoTile
          userId={localUserId}
          userName={localUserName}
          stream={localStream}
          isMuted={isMuted}
          isVideoOff={isVideoOff}
          isHandRaised={isHandRaised}
          isScreenSharing={isScreenSharing}
          isActiveSpeaker={activeSpeakerId === localUserId}
          isLocal
        />

        {/* Remote tiles */}
        {participants.map((p) => (
          <VideoTile
            key={p.id}
            userId={p.userId}
            userName={p.userName}
            stream={remoteStreams.get(p.userId) ?? null}
            isMuted={p.isMuted}
            isVideoOff={p.isVideoOff}
            isHandRaised={p.isHandRaised}
            isScreenSharing={p.isScreenSharing}
            isActiveSpeaker={activeSpeakerId === p.userId}
            networkQuality={p.networkQuality}
          />
        ))}
      </div>
    </div>
  )
}
