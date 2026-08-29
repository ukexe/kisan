import { useState } from "react";
import { useDemo } from "../context/DemoContext";
import { deriveCurrentTask } from "./RecoveryPlan";
import { SmsConversation } from "./SmsConversation";

export function SmsSimulator({ className = "" }: { className?: string }) {
  const {
    activeCase,
    session,
    initializeDemo,
    sendMessage,
    restartConversation,
    switchLanguage,
    loading,
    error,
  } = useDemo();
  const [message, setMessage] = useState("");
  const [sendFailed, setSendFailed] = useState(false);

  const submit = async () => {
    const body = message.trim();
    if (!body || loading) {
      return;
    }
    setSendFailed(false);
    try {
      await sendMessage(body);
      setMessage("");
    } catch {
      // Keep the message so the citizen can retry without retyping it.
      setSendFailed(true);
    }
  };

  const ensureSession = async () => {
    if (!session) {
      setSendFailed(false);
      try {
        await initializeDemo("SYNTH-PMK-001", "hi-Latn");
      } catch {
        setSendFailed(true);
      }
    }
  };

  const currentTask = activeCase ? deriveCurrentTask(activeCase.tasks) : undefined;
  const currentTaskActionable =
    currentTask?.status === "OPEN" || currentTask?.status === "IN_PROGRESS";

  return (
    <div className={`sms-simulator ${className}`}>
      <SmsConversation
        session={session}
        value={message}
        busy={loading}
        error={sendFailed ? error || "The synthetic message could not be sent." : undefined}
        currentTaskTitle={currentTask?.title}
        currentTaskActionable={currentTaskActionable}
        onValueChange={(value) => {
          setMessage(value);
          setSendFailed(false);
        }}
        onSend={submit}
        onStart={ensureSession}
        onRestart={restartConversation}
        onLanguageChange={switchLanguage}
      />
    </div>
  );
}
