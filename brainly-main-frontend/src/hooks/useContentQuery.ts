import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { MediaType } from "../lib/media";

export interface ContentItem {
  _id: string;
  title: string;
  link: string;
  type: MediaType;
  description?: string;
  image?: string;
  siteName?: string;
  favicon?: string;
  tags?: string[];
  favourite?: boolean;
  createdAt?: string;
}

export type NewContent = Pick<ContentItem, "title" | "link" | "type"> &
  Partial<Pick<ContentItem, "description" | "image" | "siteName" | "favicon" | "tags">>;

export interface LinkPreview {
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  favicon?: string;
}

export interface UserProfile {
  username: string;
  userId: string;
  contentCount: number;
}

export function useContents() {
  return useQuery<ContentItem[]>({
    queryKey: ["contents"],
    queryFn: async () => {
      const res = await api.get("/content");
      return res.data.content || [];
    },
  });
}

export function useUserProfile() {
  return useQuery<UserProfile>({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const res = await api.get("/me");
      return res.data;
    },
  });
}

export function useLinkPreview(url: string) {
  return useQuery<LinkPreview>({
    queryKey: ["preview", url],
    queryFn: async () => (await api.get("/preview", { params: { url } })).data,
    enabled: url !== "",
    retry: false,
  });
}

export function useAddContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: NewContent) => {
      const res = await api.post("/content", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}

/** Updates the screen at once, and puts it back if the server says no. */
export function useToggleFavourite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, favourite }: { id: string; favourite: boolean }) => (await api.patch(`/content/${id}`, { favourite })).data,
    onMutate: async ({ id, favourite }) => {
      await queryClient.cancelQueries({ queryKey: ["contents"] });
      const previous = queryClient.getQueryData<ContentItem[]>(["contents"]);
      queryClient.setQueryData<ContentItem[]>(["contents"], (items = []) => items.map((c) => (c._id === id ? { ...c, favourite } : c)));
      return { previous };
    },
    onError: (_error, _vars, context) => queryClient.setQueryData(["contents"], context?.previous),
  });
}

export function useDeleteContent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contentId: string) => {
      const res = await api.delete("/content", { data: { contentId } });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contents"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}

