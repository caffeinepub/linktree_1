import type { Link } from "@/backend.d";
import { PlatformIcon } from "@/components/PlatformIcon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminUpdateLink } from "@/hooks/useAdminQueries";
import { PLATFORM_OPTIONS, getPlatformConfig } from "@/utils/platforms";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

interface EditLinkDialogProps {
  link: Link | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditLinkDialog({
  link,
  open,
  onOpenChange,
}: EditLinkDialogProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState("");
  const [errors, setErrors] = useState<{
    title?: string;
    url?: string;
    platform?: string;
  }>({});

  const updateLink = useAdminUpdateLink();

  useEffect(() => {
    if (link) {
      setTitle(link.title);
      setUrl(link.url);
      setPlatform(link.platform);
      setErrors({});
    }
  }, [link]);

  function validate() {
    const errs: typeof errors = {};
    if (!title.trim()) errs.title = "Title is required";
    if (!url.trim()) {
      errs.url = "URL is required";
    } else if (!isValidUrl(url.trim())) {
      errs.url = "Please enter a valid URL (e.g. https://...)";
    }
    if (!platform) errs.platform = "Platform is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!link || !validate()) return;

    try {
      await updateLink.mutateAsync({
        id: link.id,
        title: title.trim(),
        url: url.trim(),
        platform,
      });
      toast.success("Link updated successfully!");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update link");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-ocid="admin.edit_link.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Edit Link</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-platform">Platform</Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger
                id="edit-platform"
                data-ocid="admin.edit_link.platform_select"
                className={errors.platform ? "border-destructive" : ""}
              >
                <SelectValue placeholder="Select platform..." />
              </SelectTrigger>
              <SelectContent>
                {PLATFORM_OPTIONS.map((p) => {
                  const cfg = getPlatformConfig(p);
                  return (
                    <SelectItem key={p} value={p}>
                      <span className="flex items-center gap-2">
                        <PlatformIcon platform={p} size={14} />
                        {cfg.label}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {errors.platform && (
              <p className="text-xs text-destructive">{errors.platform}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              data-ocid="admin.edit_link.title_input"
              placeholder="e.g. Follow me on Instagram"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={errors.title ? "border-destructive" : ""}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-url">URL</Label>
            <Input
              id="edit-url"
              data-ocid="admin.edit_link.url_input"
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className={errors.url ? "border-destructive" : ""}
            />
            {errors.url && (
              <p className="text-xs text-destructive">{errors.url}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-ocid="admin.edit_link.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateLink.isPending}
              data-ocid="admin.edit_link.save_button"
            >
              {updateLink.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
