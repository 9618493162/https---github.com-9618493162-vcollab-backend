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
  onSetActiveSpeaker: (userId: string) => void
}

export default function SpeakerView({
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
  onSetActiveSpeaker,
}: Props) {
  // Determine the active speaker tile
  const activeSpeaker = activeSpeakerId
    ? participants.find((p) => p.userId === activeSpeakerId)
    : null

  const isLocalSpeaker = !activeSpeaker || activeSpeakerId === localUserId

  const speakerStream = isLocalSpeaker
    ? localStream
    : (remoteStreams.get(activeSpeaker!.userId) ?? null)

  const speakerName = isLocalSpeaker ? localUserName : activeSpeaker?.userName ?? 'Participant'
  const speakerUserId = isLocalSpeaker ? localUserId : activeSpeaker!.userId
  const speakerMuted = isLocalSpeaker ? isMuted : (activeSpeaker?.isMuted ?? false)
  const speakerVideoOff = isLocalSpeaker ? isVideoOff : (activeSpeaker?.isVideoOff ?? false)
  const speakerHandRaised = isLocalSpeaker ? isHandRaised : (activeSpeaker?.isHandRaised ?? false)
  const speakerScreenSharing = isLocalSpeaker ? isScreenSharing : (activeSpeaker?.isScreenSharing ?? false)

  // Strip = all tiles except the active speaker
  const stripParticipants = participants.filter((p) => p.userId !== activeSpeakerId)
  const showLocalInStrip = activeSpeakerId !== localUserId && activeSpeakerId !== null

  return (
    <div className="flex-1 flex flex-col p-4 gap-3 overflow-hidden">
      {/* Large speaker tile */}
      <div className="flex-1 min-h-0">
        <VideoTile
          userId={speakerUserId}
          userName={speakerName}
          stream={speakerStream}
          isMuted={speakerMuted}
          isVideoOff={speakerVideoOff}
          isHandRaised={speakerHandRaised}
          isScreenSharing={speakerScreenSharing}
          isActiveSpeaker
          isLocal={isLocalSpeaker}
          className="h-full w-full"
          large
        />
      </div>

      {/* Thumbnail strip */}
      {(stripParticipants.length > 0 || showLocalInStrip) && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {/* Local in strip when someone else is active speaker */}
          {showLocalInStrip && (
            <div
              className="flex-shrink-0 w-36 cursor-pointer"
              onClick={() => onSetActiveSpeaker(localUserId)}
            >
              <VideoTile
                userId={localUserId}
                userName={localUserName}
                stream={localStream}
                isMuted={isMuted}
                isVideoOff={isVideoOff}
                isHandRaised={isHandRaised}
                isScreenSharing={isScreenSharing}
                isLocal
              />
            </div>
          )}

          {stripParticipants.map((p) => (
            <div
              key={p.id}
              className="flex-shrink-0 w-36 cursor-pointer"
              onClick={() => onSetActiveSpeaker(p.userId)}
            >
              <VideoTile
                userId={p.userId}
                userName={p.userName}
                stream={remoteStreams.get(p.userId) ?? null}
                isMuted={p.isMuted}
                isVideoOff={p.isVideoOff}
                isHandRaised={p.isHandRaised}
                isScreenSharing={p.isScreenSharing}
                networkQuality={p.networkQuality}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
