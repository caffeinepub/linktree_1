import type { Link } from "@/backend.d";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAdminDeleteLink } from "@/hooks/useAdminQueries";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface DeleteLinkDialogProps {
  link: Link | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteLinkDialog({
  link,
  open,
  onOpenChange,
}: DeleteLinkDialogProps) {
  const deleteLink = useAdminDeleteLink();

  async function handleConfirm() {
    if (!link) return;
    try {
      await deleteLink.mutateAsync(link.id);
      toast.success("Link deleted");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete link");
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent data-ocid="admin.delete.dialog">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display flex items-center gap-2">
            <Trash2 size={18} className="text-destructive" />
            Delete Link
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              &quot;{link?.title}&quot;
            </span>
            ? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            data-ocid="admin.delete.cancel_button"
            disabled={deleteLink.isPending}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={deleteLink.isPending}
            data-ocid="admin.delete.confirm_button"
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteLink.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
