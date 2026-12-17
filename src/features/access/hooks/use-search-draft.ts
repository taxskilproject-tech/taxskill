"use client";
import { useEffect, useRef, useState } from "react";
export function useSearchDraft(value: string, commit: (text: string) => void) {
  const [draft, setDraft] = useState(value);
  const [previous, setPrevious] = useState(value);
  const [pending, setPending] = useState(false);
  const latest = useRef(commit);
  useEffect(() => {
    latest.current = commit;
  }, [commit]);
  if (previous !== value) {
    setPrevious(value);
    if (!pending) setDraft(value);
  }
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      latest.current(draft);
      setPending(false);
    }, 280);
    return () => clearTimeout(timer);
  }, [draft, pending]);
  return {
    value: draft,
    change: (text: string) => {
      setDraft(text);
      setPending(true);
    },
    submit: () => {
      setPending(false);
      commit(draft);
    },
  };
}
