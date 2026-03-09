import { PlatformIcon } from "@/components/PlatformIcon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { useAdminAddLink } from "@/hooks/useAdminQueries";
import { PLATFORM_OPTIONS, getPlatformConfig } from "@/utils/platforms";
import { Loader2, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function AddLinkDialog() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState("");
  const [errors, setErrors] = useState<{
    title?: string;
    url?: string;
    platform?: string;
  }>({});

  const addLink = useAdminAddLink();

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
    if (!validate()) return;

    try {
      await addLink.mutateAsync({
        title: title.trim(),
        url: url.trim(),
        platform,
      });
      toast.success("Link added successfully!");
      setOpen(false);
      setTitle("");
      setUrl("");
      setPlatform("");
      setErrors({});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add link");
    }
  }

  function handleOpenChange(val: boolean) {
    setOpen(val);
    if (!val) {
      setTitle("");
      setUrl("");
      setPlatform("");
      setErrors({});
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button data-ocid="admin.add_link.open_modal_button" className="gap-2">
          <Plus size={16} />
          Add Link
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" data-ocid="admin.add_link.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Add New Link</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="add-platform">Platform</Label>
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger
                id="add-platform"
                data-ocid="admin.add_link.platform_select"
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
                <SelectItem value="website">
                  <span className="flex items-center gap-2">
                    <PlatformIcon platform="website" size={14} />
                    Website / Custom
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            {errors.platform && (
              <p className="text-xs text-destructive">{errors.platform}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="add-title">Title</Label>
            <Input
              id="add-title"
              data-ocid="admin.add_link.title_input"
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
            <Label htmlFor="add-url">URL</Label>
            <Input
              id="add-url"
              data-ocid="admin.add_link.url_input"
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
              onClick={() => handleOpenChange(false)}
              data-ocid="admin.add_link.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={addLink.isPending}
              data-ocid="admin.add_link.submit_button"
            >
              {addLink.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Link"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
