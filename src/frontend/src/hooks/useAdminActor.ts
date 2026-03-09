import { Ed25519KeyIdentity } from "@dfinity/identity";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { createActorWithConfig } from "../config";

const ADMIN_KEY_STORAGE_KEY = "caffeine_admin_local_key";

function getOrCreateAdminIdentity(): Ed25519KeyIdentity {
  const stored = localStorage.getItem(ADMIN_KEY_STORAGE_KEY);
  if (stored) {
    try {
      // toJSON() returns [publicKeyHex, privateKeyHex] as strings
      const parsed = JSON.parse(stored) as [string, string];
      return Ed25519KeyIdentity.fromParsedJson(parsed);
    } catch {
      // fallthrough to create new
    }
  }
  const identity = Ed25519KeyIdentity.generate();
  localStorage.setItem(
    ADMIN_KEY_STORAGE_KEY,
    JSON.stringify(identity.toJSON()),
  );
  return identity;
}

export function clearAdminIdentity() {
  localStorage.removeItem(ADMIN_KEY_STORAGE_KEY);
}

export function useAdminActor() {
  const queryClient = useQueryClient();
  const actorQuery = useQuery({
    queryKey: ["adminActor"],
    queryFn: async () => {
      const identity = getOrCreateAdminIdentity();
      const actor = await createActorWithConfig({ agentOptions: { identity } });
      return actor;
    },
    staleTime: Number.POSITIVE_INFINITY,
  });

  useEffect(() => {
    if (actorQuery.data) {
      void queryClient.invalidateQueries({
        predicate: (q) => !q.queryKey.includes("adminActor"),
      });
    }
  }, [actorQuery.data, queryClient]);

  return {
    actor: actorQuery.data ?? null,
    isFetching: actorQuery.isFetching,
  };
}
