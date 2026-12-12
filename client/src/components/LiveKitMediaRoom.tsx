import { LiveKitRoom, RoomAudioRenderer, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";

type LiveKitMediaRoomProps = {
  token: string;
  serverUrl: string;
  onConnected: () => void;
  onDisconnected: () => void;
  onError: () => void;
};

export default function LiveKitMediaRoom({
  token,
  serverUrl,
  onConnected,
  onDisconnected,
  onError,
}: LiveKitMediaRoomProps) {
  return (
    <LiveKitRoom
      token={token}
      serverUrl={serverUrl}
      connect
      audio
      video
      onConnected={onConnected}
      onDisconnected={onDisconnected}
      onError={onError}
      className="h-[620px] overflow-hidden"
    >
      <VideoConference />
      <RoomAudioRenderer />
    </LiveKitRoom>
  );
}
