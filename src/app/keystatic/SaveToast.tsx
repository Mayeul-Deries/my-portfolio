"use client";

import { useEffect, useState } from "react";

type Toast = { ok: boolean; text: string };

// Keystatic shows no feedback when saving an existing entry. Every save is a
// `createCommitOnBranch` mutation sent with fetch to GitHub's GraphQL API, so we watch for it.
export const SaveToast = () => {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const res = await original(input, init);
      if (typeof init?.body === "string" && init.body.includes("createCommitOnBranch")) {
        res
          .clone()
          .json()
          .then((r) => r.data?.createCommitOnBranch)
          .catch(() => null)
          .then((commit) =>
            setToast(
              commit
                ? { ok: true, text: "✓ Enregistré — le site sera à jour dans 1 à 2 min" }
                : { ok: false, text: "✗ L'enregistrement a échoué" },
            ),
          );
      }
      return res;
    };
    return () => {
      window.fetch = original;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <div
      role="status"
      style={{
        position: "fixed",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1000,
        maxWidth: "calc(100% - 32px)",
        padding: "10px 16px",
        borderRadius: 8,
        font: "500 14px system-ui, sans-serif",
        color: "#fff",
        background: toast.ok ? "#15803d" : "#b91c1c",
        boxShadow: "0 4px 12px rgb(0 0 0 / 0.2)",
      }}
    >
      {toast.text}
    </div>
  );
};
