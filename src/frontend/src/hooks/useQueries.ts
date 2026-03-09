import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Link } from "../backend.d";
import { useActor } from "./useActor";

export function useGetActiveLinks() {
  const { actor, isFetching } = useActor();
  return useQuery<Link[]>({
    queryKey: ["activeLinks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllLinks() {
  const { actor, isFetching } = useActor();
  return useQuery<Link[]>({
    queryKey: ["allLinks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isCallerAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddLink() {
  const { actor } = useActor();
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
      void queryClient.invalidateQueries({ queryKey: ["allLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useUpdateLink() {
  const { actor } = useActor();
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
      void queryClient.invalidateQueries({ queryKey: ["allLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useDeleteLink() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteLink(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["allLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useToggleLink() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleLink(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["allLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useReorderLink() {
  const { actor } = useActor();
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
      void queryClient.invalidateQueries({ queryKey: ["allLinks"] });
      void queryClient.invalidateQueries({ queryKey: ["activeLinks"] });
    },
  });
}

export function useAdminPasswordLogin() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (password: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.adminLogin(password);
    },
  });
}
