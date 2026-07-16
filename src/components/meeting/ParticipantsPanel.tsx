import { XMarkIcon, MicrophoneIcon, VideoCameraIcon } from '@heroicons/react/24/solid'
import {
  MicrophoneIcon as MicOffIcon,
  VideoCameraSlashIcon,
} from '@heroicons/react/24/outline'

interface Participant {
  id: string
  userId: string
  userName: string
  isMuted: boolean
  isVideoOff: boolean
  isHost?: boolean
}

interface ParticipantsPanelProps {
  participants: Participant[]
  onClose: () => void
}

export default function ParticipantsPanel({
  participants,
  onClose,
}: ParticipantsPanelProps) {
  return (
    <div className="w-full h-full md:w-80 bg-gray-800 flex flex-col border-l border-gray-700">
      {/* Header - Mobile Optimized */}
      <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-gray-700 flex items-center justify-between flex-shrink-0">
        <div>
          <h3 className="text-white font-semibold text-lg">Participants</h3>
          <p className="text-gray-400 text-sm">{participants.length} in meeting</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition p-1 rounded-md hover:bg-gray-700"
          aria-label="Close participants"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Participants List - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-2 sm:px-6 sm:py-4 min-h-0">
        <div className="space-y-2 sm:space-y-3">
          {participants.map((participant) => (
            <div
              key={participant.id}
              className="flex items-center justify-between p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition touch-manipulation"
            >
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                {/* Avatar */}
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-semibold text-xs sm:text-sm">
                    {participant.userName.charAt(0).toUpperCase()}
                  </span>
                </div>

                {/* Name and Status */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <p className="text-white font-medium text-sm truncate">
                      {participant.userName}
                    </p>
                    {participant.isHost && (
                      <span className="text-xs bg-blue-600 px-2 py-0.5 rounded-full text-white font-medium flex-shrink-0">
                        Host
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-xs truncate">
                    {participant.isMuted && participant.isVideoOff
                      ? 'Audio and video off'
                      : participant.isMuted
                      ? 'Microphone off'
                      : participant.isVideoOff
                      ? 'Camera off'
                      : 'Active'}
                  </p>
                </div>
              </div>

              {/* Status Icons */}
              <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                <div
                  className={`p-1.5 sm:p-2 rounded-full ${
                    participant.isMuted
                      ? 'bg-red-600/20 text-red-400'
                      : 'bg-gray-600 text-gray-300'
                  }`}
                  title={participant.isMuted ? 'Muted' : 'Unmuted'}
                >
                  {participant.isMuted ? (
                    <MicOffIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  ) : (
                    <MicrophoneIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  )}
                </div>
                <div
                  className={`p-1.5 sm:p-2 rounded-full ${
                    participant.isVideoOff
                      ? 'bg-red-600/20 text-red-400'
                      : 'bg-gray-600 text-gray-300'
                  }`}
                  title={participant.isVideoOff ? 'Video off' : 'Video on'}
                >
                  {participant.isVideoOff ? (
                    <VideoCameraSlashIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  ) : (
                    <VideoCameraIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-gray-700 flex-shrink-0">
        <p className="text-gray-400 text-xs text-center">
          Participants can see and hear each other
        </p>
      </div>
    </div>
  )
}
