"use client";

import { useEffect, useRef, useState } from "react";
import DailyIframe, {
  type DailyCall,
  type DailyEventObject,
  type DailyParticipant,
} from "@daily-co/daily-js";
import { parseTavusUtterance, type TavusSessionMode } from "@/lib/tavus-client";

let dailyCallSingleton: DailyCall | null = null;

function getOrCreateDailyCallObject() {
  const existing = dailyCallSingleton ?? DailyIframe.getCallInstance();
  if (existing) {
    dailyCallSingleton = existing;
    return existing;
  }

  dailyCallSingleton = DailyIframe.createCallObject();
  return dailyCallSingleton;
}

interface TavusVideoModalProps {
  isOpen: boolean;
  inline?: boolean;
  isLoading: boolean;
  conversationUrl: string | null;
  meetingToken?: string | null;
  error: string | null;
  mode: TavusSessionMode;
  onModeChange: (mode: TavusSessionMode) => void;
  onClose: () => void;
  onTranscript?: (role: "user" | "assistant", text: string) => void;
}

function MicrophoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2.5C8.96447 2.5 8.125 3.33947 8.125 4.375V10C8.125 11.0355 8.96447 11.875 10 11.875C11.0355 11.875 11.875 11.0355 11.875 10V4.375C11.875 3.33947 11.0355 2.5 10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M5.625 9.375V10C5.625 12.4162 7.58375 14.375 10 14.375C12.4162 14.375 14.375 12.4162 14.375 10V9.375"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M10 14.375V17.5M7.5 17.5H12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MicOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M8.125 8.125V10C8.125 11.0355 8.96447 11.875 10 11.875C10.3467 11.875 10.6714 11.7808 10.95 11.6165"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M11.875 7.5V4.375C11.875 3.33947 11.0355 2.5 10 2.5C8.96447 2.5 8.125 3.33947 8.125 4.375"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M5.625 9.375V10C5.625 12.4162 7.58375 14.375 10 14.375C10.9925 14.375 11.9077 14.0448 12.6419 13.4881"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M10 14.375V17.5M7.5 17.5H12.5M3.75 3.75L16.25 16.25"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M4.5 6.75L9 11.25L13.5 6.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CompactLoadingPanel({
  mode,
  isLoading,
  error,
}: {
  mode: TavusSessionMode;
  isLoading: boolean;
  error: string | null;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "214px",
        borderRadius: "16px",
        background:
          mode === "video"
            ? "linear-gradient(135deg, #E7DDF2 0%, #EDE7DD 52%, #E6ECFA 100%)"
            : "linear-gradient(180deg, #EEF2FD 0%, #E4EAFB 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: "18px",
          borderRadius: "14px",
          background: "rgba(255,255,255,0.24)",
          filter: "blur(24px)",
        }}
      />
      <div
        style={{
          position: "relative",
          textAlign: "center",
          fontFamily: "var(--font-inter), 'Inter', sans-serif",
          padding: "20px",
          maxWidth: "250px",
        }}
      >
        <div
          style={{
            width: "48px",
            height: "48px",
            margin: "0 auto 14px",
            borderRadius: "14px",
            background: "rgba(255,255,255,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#566493",
            fontSize: "18px",
            fontWeight: 700,
          }}
        >
          TV
        </div>
        <div
          style={{
            fontSize: "16px",
            lineHeight: "22px",
            fontWeight: 600,
            color: "#28304D",
          }}
        >
          {isLoading ? `Starting ${mode} mode...` : "Unable to launch Tavus"}
        </div>
        <div
          style={{
            marginTop: "6px",
            fontSize: "13px",
            lineHeight: "18px",
            color: "#5D6B98",
          }}
        >
          {isLoading
            ? "Connecting your microphone and live Tavus avatar."
            : error ?? "Something went wrong while creating the Tavus session."}
        </div>
      </div>
    </div>
  );
}

function AudioOnlyStage({ remoteName }: { remoteName?: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "214px",
        borderRadius: "16px",
        background: "linear-gradient(180deg, #EEF2FD 0%, #E4EAFB 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: "58%",
          aspectRatio: "1 / 1",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.42)",
          filter: "blur(10px)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "14px",
          fontFamily: "var(--font-inter), 'Inter', sans-serif",
        }}
      >
        <div
          style={{
            width: "92px",
            height: "92px",
            borderRadius: "28px",
            background:
              "linear-gradient(145deg, rgba(255,255,255,0.96), rgba(233,239,255,0.9))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#51608E",
            fontSize: "28px",
            fontWeight: 700,
          }}
        >
          TV
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: "6px",
            height: "32px",
          }}
        >
          {[14, 24, 18, 28, 16].map((height, index) => (
            <span
              key={index}
              style={{
                width: "8px",
                height: `${height}px`,
                borderRadius: "999px",
                background: "linear-gradient(180deg, #6B7ED4 0%, #8698E5 100%)",
                opacity: 0.92,
              }}
            />
          ))}
        </div>
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              margin: 0,
              fontSize: "18px",
              lineHeight: "24px",
              color: "#28304D",
              fontWeight: 600,
            }}
          >
            Audio mode is live
          </div>
          <div
            style={{
              marginTop: "6px",
              fontSize: "13px",
              lineHeight: "18px",
              color: "#5F6C96",
            }}
          >
            {remoteName
              ? `${remoteName} is listening and ready to talk.`
              : "Your Tavus assistant is ready to talk."}
          </div>
        </div>
      </div>
    </div>
  );
}

function TavusSessionControls({
  mode,
  onModeChange,
  onClose,
  micEnabled,
  micLevel,
  microphones,
  currentMicLabel,
  micState,
  onToggleMic,
  onRefreshMicrophones,
  onSelectMicrophone,
}: {
  mode: TavusSessionMode;
  onModeChange: (mode: TavusSessionMode) => void;
  onClose: () => void;
  micEnabled: boolean;
  micLevel: number;
  microphones: MediaDeviceInfo[];
  currentMicLabel: string;
  micState: "ready" | "blocked" | "empty";
  onToggleMic: () => void;
  onRefreshMicrophones: () => Promise<void>;
  onSelectMicrophone: (deviceId: string) => Promise<void>;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const visibleMicLevel = Math.min(1, Math.max(0, micLevel));

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "4px",
        fontFamily: "var(--font-inter), 'Inter', sans-serif",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            background: "rgba(195, 205, 243, 0.5)",
            padding: "2px",
            borderRadius: "999px",
          }}
        >
          {(["video", "audio"] as TavusSessionMode[]).map((value) => {
            const active = value === mode;
            return (
              <button
                key={value}
                onClick={() => onModeChange(value)}
                style={{
                  border: "none",
                  borderRadius: "999px",
                  padding: "4px 16px",
                  background: active ? "#FFFFFF" : "transparent",
                  color: active ? "#111322" : "#5D6B98",
                  boxShadow: active
                    ? "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)"
                    : "none",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "14px",
                  lineHeight: "20px",
                  fontWeight: 500,
                }}
              >
                {value === "video" ? "Video" : "Audio"}
              </button>
            );
          })}
        </div>

        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "2px",
              background: "#D7DDF7",
              borderRadius: "9999px",
              padding: "6px 8px",
            }}
          >
            <button
              onClick={onToggleMic}
              aria-label={micEnabled ? "Mute microphone" : "Unmute microphone"}
              style={{
                border: "none",
                background: "transparent",
                color: micEnabled ? "#5D6B98" : "#D34747",
                width: "20px",
                height: "20px",
                borderRadius: "9999px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              {micEnabled ? <MicrophoneIcon /> : <MicOffIcon />}
            </button>
            <button
              onClick={() => {
                void onRefreshMicrophones();
                setMenuOpen((prev) => !prev);
              }}
              aria-label="Select microphone"
              style={{
                border: "none",
                background: "transparent",
                color: "#5D6B98",
                width: "18px",
                height: "18px",
                borderRadius: "9999px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <ChevronDownIcon />
            </button>
          </div>

          {menuOpen ? (
            <div
              style={{
                position: "absolute",
                bottom: "calc(100% + 12px)",
                left: 0,
                minWidth: "240px",
                background: "#FFFFFF",
                borderRadius: "18px",
                padding: "12px",
                boxShadow: "0 18px 36px rgba(53, 63, 100, 0.16)",
                border: "1px solid rgba(207, 214, 235, 0.8)",
                zIndex: 5,
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  lineHeight: "16px",
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: "#7B87AD",
                  marginBottom: "8px",
                }}
              >
                Microphone
              </div>
              <div
                style={{
                  fontSize: "14px",
                  lineHeight: "20px",
                  color: "#5D698F",
                  marginBottom: "10px",
                }}
              >
                {micState === "blocked"
                  ? "Microphone access is blocked in your browser."
                  : currentMicLabel || "Choose an input device"}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {microphones.map((microphone) => {
                  const selected = microphone.label === currentMicLabel;
                  return (
                    <button
                      key={microphone.deviceId}
                      onClick={async () => {
                        await onSelectMicrophone(microphone.deviceId);
                        setMenuOpen(false);
                      }}
                      style={{
                        border: "none",
                        textAlign: "left",
                        borderRadius: "12px",
                        padding: "10px 12px",
                        background: selected ? "#E9EEFF" : "#F6F7FB",
                        color: selected ? "#3658D8" : "#34405F",
                        cursor: "pointer",
                        fontSize: "14px",
                        lineHeight: "20px",
                        fontWeight: selected ? 600 : 500,
                      }}
                    >
                      {microphone.label || "Unnamed microphone"}
                    </button>
                  );
                })}
                {microphones.length === 0 ? (
                  <button
                    onClick={async () => {
                      await onRefreshMicrophones();
                      setMenuOpen(false);
                    }}
                    style={{
                      border: "none",
                      textAlign: "left",
                      borderRadius: "12px",
                      padding: "10px 12px",
                      background: "#E9EEFF",
                      color: "#3658D8",
                      cursor: "pointer",
                      fontSize: "14px",
                      lineHeight: "20px",
                      fontWeight: 600,
                    }}
                  >
                    Allow microphone access
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div
          aria-hidden="true"
          style={{
            width: "34px",
            height: "8px",
            borderRadius: "999px",
            background: "rgba(195, 205, 243, 0.65)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.max(10, visibleMicLevel * 100)}%`,
              height: "100%",
              borderRadius: "999px",
              background: micEnabled ? "#4561D7" : "#D34747",
              transition: "width 120ms ease",
            }}
          />
        </div>
      </div>

      <button
        onClick={onClose}
        style={{
          border: "none",
          borderRadius: "9999px",
          background: "rgba(240, 68, 56, 0.1)",
          color: "#D92D20",
          padding: "6px 16px",
          minWidth: "80px",
          fontSize: "14px",
          lineHeight: "20px",
          fontWeight: 500,
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        End
      </button>
    </div>
  );
}

function getParticipants(callObject: DailyCall): Record<string, DailyParticipant> {
  try {
    const participants = callObject.participants();
    return participants && typeof participants === "object"
      ? (participants as unknown as Record<string, DailyParticipant>)
      : {};
  } catch {
    return {};
  }
}

function getRemoteParticipant(callObject: DailyCall) {
  return Object.values(getParticipants(callObject)).find(
    (participant) => participant && !participant.local,
  );
}

function getParticipantTrack(
  participant: DailyParticipant | undefined,
  type: "audio" | "video",
) {
  return (
    participant?.tracks[type]?.persistentTrack ??
    participant?.tracks[type]?.track ??
    undefined
  );
}

async function listMicrophones() {
  if (
    typeof navigator === "undefined" ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.enumerateDevices !== "function"
  ) {
    return [];
  }

  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter((device) => device.kind === "audioinput");
}

function TavusSessionExperience({
  conversationUrl,
  meetingToken,
  mode,
  onModeChange,
  onClose,
  onTranscript,
}: {
  conversationUrl: string;
  meetingToken?: string | null;
  mode: TavusSessionMode;
  onModeChange: (mode: TavusSessionMode) => void;
  onClose: () => void;
  onTranscript?: (role: "user" | "assistant", text: string) => void;
}) {
  const [callObject] = useState<DailyCall | null>(() =>
    typeof window === "undefined" ? null : getOrCreateDailyCallObject(),
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [meetingState, setMeetingState] = useState("new");
  const [remoteName, setRemoteName] = useState("Tavus assistant");
  const [remoteVideoTrack, setRemoteVideoTrack] = useState<MediaStreamTrack | null>(null);
  const [remoteAudioTrack, setRemoteAudioTrack] = useState<MediaStreamTrack | null>(null);
  const [micEnabled, setMicEnabled] = useState(true);
  const [micLevel, setMicLevel] = useState(0);
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [currentMicLabel, setCurrentMicLabel] = useState("");
  const [micState, setMicState] = useState<"ready" | "blocked" | "empty">("empty");

  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  const updateRemoteMedia = () => {
    if (!callObject) {
      return;
    }

    const remoteParticipant = getRemoteParticipant(callObject);
    setRemoteName(remoteParticipant?.user_name || "Tavus assistant");
    setRemoteVideoTrack(getParticipantTrack(remoteParticipant, "video") ?? null);
    setRemoteAudioTrack(getParticipantTrack(remoteParticipant, "audio") ?? null);
  };

  const refreshMicrophones = async () => {
    try {
      const devices = await listMicrophones();
      setMicrophones(devices);
      setMicState(devices.length > 0 ? "ready" : "empty");

      const activeTrack = localStreamRef.current?.getAudioTracks()[0];
      const activeLabel = activeTrack?.label || devices[0]?.label || "";
      setCurrentMicLabel(activeLabel);
    } catch {
      setMicState("blocked");
    }
  };

  const replaceMicrophone = async (deviceId?: string) => {
    if (!callObject) {
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: deviceId ? { deviceId: { exact: deviceId } } : true,
      video: false,
    });
    const audioTrack = stream.getAudioTracks()[0];

    if (!audioTrack) {
      stream.getTracks().forEach((track) => track.stop());
      throw new Error("No microphone track was created.");
    }

    await callObject.setInputDevicesAsync({
      audioSource: audioTrack,
      videoSource: false,
    });

    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = stream;
    callObject.setLocalAudio(true);
    setMicEnabled(true);
    setMicState("ready");
    setCurrentMicLabel(audioTrack.label);
    await refreshMicrophones();
  };

  useEffect(() => {
    if (!callObject) {
      return;
    }

    let cancelled = false;

    const handleMeetingChange = () => {
      if (!callObject.isDestroyed()) {
        setMeetingState(callObject.meetingState());
      }
    };

    const handleRemoteChange = () => {
      updateRemoteMedia();
    };

    const handleLocalAudioLevel = (event: DailyEventObject<"local-audio-level">) => {
      setMicLevel(event.audioLevel ?? 0);
    };

    const handleLocalParticipantUpdate = (
      event: DailyEventObject<"participant-updated">,
    ) => {
      if (event.participant?.local) {
        setMicEnabled(callObject.localAudio());
      }
      updateRemoteMedia();
    };

    const handleError = (
      event:
        | DailyEventObject<"camera-error">
        | DailyEventObject<"error">
        | DailyEventObject<"nonfatal-error">,
    ) => {
      const message =
        "errorMsg" in event && typeof event.errorMsg === "string"
          ? event.errorMsg
          : "errorMsg" in event &&
              event.errorMsg &&
              typeof event.errorMsg === "object" &&
              "errorMsg" in event.errorMsg
            ? event.errorMsg.errorMsg
            : "The live audio session hit a connection issue.";
      setJoinError(message);
    };

    const handleAppMessage = (event: DailyEventObject<"app-message">) => {
      const utterance = parseTavusUtterance(event.data);
      if (utterance && onTranscriptRef.current) {
        onTranscriptRef.current(utterance.role, utterance.text);
      }
    };

    callObject.on("app-message", handleAppMessage);
    callObject.on("joining-meeting", handleMeetingChange);
    callObject.on("joined-meeting", handleRemoteChange);
    callObject.on("left-meeting", handleMeetingChange);
    callObject.on("participant-joined", handleRemoteChange);
    callObject.on("participant-updated", handleLocalParticipantUpdate);
    callObject.on("participant-left", handleRemoteChange);
    callObject.on("track-started", handleRemoteChange);
    callObject.on("track-stopped", handleRemoteChange);
    callObject.on("local-audio-level", handleLocalAudioLevel);
    callObject.on("camera-error", handleError);
    callObject.on("error", handleError);
    callObject.on("nonfatal-error", handleError);

    void (async () => {
      await callObject.leave().catch(() => undefined);

      if (cancelled) {
        return;
      }

      try {
        setJoinError(null);
        setMeetingState("joining-meeting");
        await refreshMicrophones();

        const localStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });

        if (cancelled) {
          localStream?.getTracks().forEach((track) => track.stop());
          return;
        }

        const audioTrack = localStream?.getAudioTracks()[0];
        localStreamRef.current = localStream;
        setCurrentMicLabel(audioTrack?.label ?? "");

        await callObject.join({
          url: conversationUrl,
          ...(meetingToken ? { token: meetingToken } : {}),
          audioSource: audioTrack ?? true,
          videoSource: false,
          startAudioOff: false,
          startVideoOff: true,
          dailyConfig: {
            alwaysIncludeMicInPermissionPrompt: true,
            enableIndependentDevicePermissionPrompts: true,
          },
        });

        if (!cancelled) {
          callObject.setLocalAudio(true);
          setMicEnabled(callObject.localAudio());
          setMeetingState(callObject.meetingState());
          updateRemoteMedia();
          await callObject.startLocalAudioLevelObserver(150).catch(() => undefined);
        }
      } catch (error) {
        localStreamRef.current?.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
        setMicState("blocked");
        setJoinError(
          error instanceof Error
            ? error.message
            : "Unable to connect your microphone to Tavus.",
        );
      }
    })();

    return () => {
      cancelled = true;
      callObject.off("app-message", handleAppMessage);
      callObject.off("joining-meeting", handleMeetingChange);
      callObject.off("joined-meeting", handleRemoteChange);
      callObject.off("left-meeting", handleMeetingChange);
      callObject.off("participant-joined", handleRemoteChange);
      callObject.off("participant-updated", handleLocalParticipantUpdate);
      callObject.off("participant-left", handleRemoteChange);
      callObject.off("track-started", handleRemoteChange);
      callObject.off("track-stopped", handleRemoteChange);
      callObject.off("local-audio-level", handleLocalAudioLevel);
      callObject.off("camera-error", handleError);
      callObject.off("error", handleError);
      callObject.off("nonfatal-error", handleError);
      callObject.stopLocalAudioLevelObserver();
      void callObject.leave().catch(() => undefined);
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    };
  }, [callObject, conversationUrl, meetingToken]);

  useEffect(() => {
    if (!videoRef.current) {
      return;
    }

    videoRef.current.srcObject = remoteVideoTrack
      ? new MediaStream([remoteVideoTrack])
      : null;
  }, [remoteVideoTrack]);

  useEffect(() => {
    if (!audioRef.current) {
      return;
    }

    audioRef.current.srcObject = remoteAudioTrack
      ? new MediaStream([remoteAudioTrack])
      : null;
  }, [remoteAudioTrack]);

  if (!callObject) {
    return <CompactLoadingPanel mode={mode} isLoading={true} error={null} />;
  }

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      <div
        style={{
          height: "214px",
          minHeight: "214px",
          borderRadius: "16px",
          overflow: "hidden",
          position: "relative",
          background:
            mode === "video"
              ? "linear-gradient(145deg, #E9DEED 0%, #EEE8DF 48%, #E3E7F5 100%)"
              : "transparent",
        }}
      >
        <audio ref={audioRef} autoPlay playsInline />

        {mode === "video" && remoteVideoTrack ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              backgroundColor: "#E9E4DD",
            }}
          />
        ) : mode === "audio" ? (
          <AudioOnlyStage remoteName={remoteName} />
        ) : (
          <CompactLoadingPanel
            mode={mode}
            isLoading={!joinError && meetingState !== "error"}
            error={joinError}
          />
        )}
      </div>

      <TavusSessionControls
        mode={mode}
        onModeChange={onModeChange}
        onClose={onClose}
        micEnabled={micEnabled}
        micLevel={micLevel}
        microphones={microphones}
        currentMicLabel={currentMicLabel}
        micState={micState}
        onToggleMic={() => {
          callObject.setLocalAudio(!micEnabled);
          setMicEnabled(callObject.localAudio());
        }}
        onRefreshMicrophones={refreshMicrophones}
        onSelectMicrophone={replaceMicrophone}
      />
    </div>
  );
}

export function TavusVideoModal({
  isOpen,
  inline = false,
  isLoading,
  conversationUrl,
  meetingToken = null,
  error,
  mode,
  onModeChange,
  onClose,
  onTranscript,
}: TavusVideoModalProps) {
  if (!isOpen) {
    return null;
  }

  const content = (
    <div
      style={{
        width: inline ? "100%" : "min(920px, calc(100vw - 36px))",
        height: inline ? "auto" : "min(620px, calc(100vh - 170px))",
        borderRadius: inline ? "18px" : "34px",
        background: "#EBEEFB",
        boxShadow: inline ? "none" : "0 22px 48px rgba(72, 88, 138, 0.12)",
        border: inline ? "none" : "1px solid rgba(223, 228, 248, 0.96)",
        padding: inline ? "4px" : "10px 10px 14px",
        display: "flex",
        flexDirection: "column",
        gap: "4px",
      }}
    >
      {conversationUrl ? (
        <TavusSessionExperience
          conversationUrl={conversationUrl}
          meetingToken={meetingToken}
          mode={mode}
          onModeChange={onModeChange}
          onClose={onClose}
          onTranscript={onTranscript}
        />
      ) : (
        <>
          <CompactLoadingPanel mode={mode} isLoading={isLoading} error={error} />
          <TavusSessionControls
            mode={mode}
            onModeChange={onModeChange}
            onClose={onClose}
            micEnabled={false}
            micLevel={0}
            microphones={[]}
            currentMicLabel=""
            micState="empty"
            onToggleMic={() => undefined}
            onRefreshMicrophones={async () => undefined}
            onSelectMicrophone={async () => undefined}
          />
        </>
      )}
    </div>
  );

  if (inline) {
    return content;
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483647,
        backgroundColor: "rgba(255, 255, 255, 0.01)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "140px 18px 18px",
        pointerEvents: "auto",
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{ width: "min(920px, calc(100vw - 36px))" }}
      >
        {content}
      </div>
    </div>
  );
}
