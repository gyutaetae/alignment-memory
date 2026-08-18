import { type FormEvent, useState } from "react";

import type { Handshake, Override } from "../shared/types/api";
import { useHandshake, useOverride } from "./api";
import styles from "./AlignmentFeedback.module.css";

const handshakeOptions: Array<{ value: Handshake["response"]; label: string; help: string }> = [
  { value: "agree", label: "동의", help: "기록된 방향을 이해하고 지지합니다." },
  { value: "needs_clarification", label: "추가 설명 필요", help: "동의하기 전에 추가 맥락이 필요합니다." },
  { value: "disagree", label: "동의하지 않음", help: "저의 입장은 이 변경과 다릅니다." },
];

export function AlignmentFeedback({ alignmentId }: { alignmentId: string }) {
  const [response, setResponse] = useState<Handshake["response"]>("agree");
  const [message, setMessage] = useState("");
  const [overrideType, setOverrideType] = useState<Override["overrideType"]>("false_positive");
  const [reason, setReason] = useState("");
  const [handshakeSaved, setHandshakeSaved] = useState(false);
  const [overrideSaved, setOverrideSaved] = useState(false);
  const handshake = useHandshake(alignmentId);
  const override = useOverride(alignmentId);

  const submitHandshake = async (event: FormEvent) => {
    event.preventDefault();
    setHandshakeSaved(false);
    await handshake.mutateAsync({ response, message: message || undefined, sourceLanguage: "en" });
    setHandshakeSaved(true);
  };

  const submitOverride = async (event: FormEvent) => {
    event.preventDefault();
    setOverrideSaved(false);
    await override.mutateAsync({ overrideType, reason, targetType: "alignment" });
    setOverrideSaved(true);
  };

  return (
    <section className={styles.feedback} aria-label="Alignment responses">
      <form className={styles.form} onSubmit={(event) => void submitHandshake(event)}>
        <div className={styles.formHeader}>
          <span className={styles.formIcon} aria-hidden="true">↔</span>
          <div>
            <p>팀의 응답</p>
            <h2>Handshake</h2>
          </div>
        </div>
        <p className={styles.description}>공유된 컨텍스트에 동의하는지 기록하세요. 이는 AI 판정 결과 자체를 변경하지 않습니다.</p>
        <fieldset>
          <legend>Handshake 응답</legend>
          {handshakeOptions.map((option) => (
            <label key={option.value}>
              <input
                checked={response === option.value}
                name="handshake"
                onChange={() => setResponse(option.value)}
                type="radio"
                value={option.value}
              />
              <span><strong>{option.label}</strong><small>{option.help}</small></span>
            </label>
          ))}
        </fieldset>
        <label className={styles.field}>
          <span>선택 메모</span>
          <textarea onChange={(event) => setMessage(event.target.value)} rows={3} value={message} />
        </label>
        {handshake.isError ? <p className={styles.error} role="alert">! {handshake.error.message}</p> : null}
        {handshakeSaved ? <p className={styles.success} role="status">✓ Handshake가 append-only 근거로 기록되었습니다.</p> : null}
        <button className={styles.primary} disabled={handshake.isPending} type="submit">
          {handshake.isPending ? "기록 중…" : "Handshake 기록"}
        </button>
      </form>

      <form className={`${styles.form} ${styles.overrideForm}`} onSubmit={(event) => void submitOverride(event)}>
        <div className={styles.formHeader}>
          <span className={styles.formIcon} aria-hidden="true">!</span>
          <div>
            <p>사람의 정정</p>
            <h2>Override</h2>
          </div>
        </div>
        <p className={styles.description}>판정을 정정하거나 대체하세요. 이전 판정은 기록에 그대로 남으며 사유 입력이 필요합니다.</p>
        <label className={styles.field}>
          <span>Override 유형</span>
          <select onChange={(event) => setOverrideType(event.target.value as Override["overrideType"])} value={overrideType}>
            <option value="false_positive">오탐 (False Positive)</option>
            <option value="supersede_decision">Decision 대체 (Supersede)</option>
            <option value="insufficient_evidence">근거 불충분 (Insufficient Evidence)</option>
          </select>
        </label>
        <label className={styles.field}>
          <span>Override 사유 <strong>필수</strong></span>
          <textarea onChange={(event) => setReason(event.target.value)} required rows={5} value={reason} />
        </label>
        {override.isError ? <p className={styles.error} role="alert">! {override.error.message}</p> : null}
        {overrideSaved ? <p className={styles.success} role="status">✓ 이전 근거를 삭제하지 않고 Override가 기록되었습니다.</p> : null}
        <button className={styles.secondary} disabled={override.isPending || !reason.trim()} type="submit">
          {override.isPending ? "기록 중…" : "Override 제출"}
        </button>
      </form>
    </section>
  );
}
