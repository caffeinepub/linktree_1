import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Link } from "../backend.d";
import { clearAdminIdentity, useAdminActor } from "./useAdminActor";

export function useAdminLogin() {
  const { actor } = useAdminActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (password: string) => {
      if (!actor) throw new Error("Not connected");
      const ok = await actor.adminLogin(password);
      if (!ok) return false;
      // Register this local Ed25519 identity as admin in the backend
      await actor._initializeAccessControlWithSecret(password);
      return true;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminIsAdmin"] });
    },
  });
}

export function useAdminIsAdmin() {
  const { actor, isFetching } = useAdminActor();
  return useQuery<boolean>({
    queryKey: ["adminIsAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminGetAllLinks() {
  const { actor, isFetching } = useAdminActor();
  return useQuery<Link[]>({
    queryKey: ["adminAllLinks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdminAddLink() {
  const { actor } = useAdminActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      url,
      platform,
    }: {
      title: string;
      url: string;
      platform: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.addLink(title, url, platform);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminAllLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useAdminUpdateLink() {
  const { actor } = useAdminActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      title,
      url,
      platform,
    }: {
      id: bigint;
      title: string;
      url: string;
      platform: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateLink(id, title, url, platform);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminAllLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useAdminDeleteLink() {
  const { actor } = useAdminActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteLink(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminAllLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useAdminToggleLink() {
  const { actor } = useAdminActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleLink(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminAllLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useAdminReorderLink() {
  const { actor } = useAdminActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      newOrder,
    }: {
      id: bigint;
      newOrder: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.reorderLink(id, newOrder);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["adminAllLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export { clearAdminIdentity };
