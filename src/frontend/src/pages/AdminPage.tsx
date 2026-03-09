import type { Link as LinkType } from "@/backend.d";
import { AddLinkDialog } from "@/components/AddLinkDialog";
import { DeleteLinkDialog } from "@/components/DeleteLinkDialog";
import { EditLinkDialog } from "@/components/EditLinkDialog";
import { PlatformIcon } from "@/components/PlatformIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  clearAdminIdentity,
  useAdminGetAllLinks,
  useAdminIsAdmin,
  useAdminLogin,
  useAdminReorderLink,
  useAdminToggleLink,
} from "@/hooks/useAdminQueries";
import { getPlatformConfig } from "@/utils/platforms";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Link2,
  Loader2,
  LogOut,
  Pencil,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type AdminView = "password" | "logging-in" | "dashboard";

export default function AdminPage() {
  const queryClient = useQueryClient();

  const { data: isAdmin, isLoading: adminLoading } = useAdminIsAdmin();
  const {
    data: links,
    isLoading: linksLoading,
    isError: linksError,
  } = useAdminGetAllLinks();

  const adminLogin = useAdminLogin();
  const toggleLink = useAdminToggleLink();
  const reorderLink = useAdminReorderLink();

  const [view, setView] = useState<AdminView>("password");
  const [editLink, setEditLink] = useState<LinkType | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteLink, setDeleteLink] = useState<LinkType | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Password form state
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // On mount: if admin identity is already registered, skip to dashboard
  useEffect(() => {
    if (!adminLoading && isAdmin === true) {
      setView("dashboard");
    }
  }, [isAdmin, adminLoading]);

  async function handlePasswordSubmit() {
    if (!passwordInput.trim()) {
      setPasswordError("Please enter your password.");
      return;
    }
    setPasswordError(null);
    setView("logging-in");
    try {
      const ok = await adminLogin.mutateAsync(passwordInput);
      if (ok) {
        setView("dashboard");
      } else {
        setPasswordError("Incorrect password. Please try again.");
        setView("password");
      }
    } catch {
      setPasswordError("Login failed. Please try again.");
      setView("password");
    }
  }

  function handlePasswordKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      void handlePasswordSubmit();
    }
  }

  function handleLogout() {
    clearAdminIdentity();
    // Invalidate all admin queries so they reset
    void queryClient.invalidateQueries({ queryKey: ["adminActor"] });
    void queryClient.invalidateQueries({ queryKey: ["adminIsAdmin"] });
    void queryClient.invalidateQueries({ queryKey: ["adminAllLinks"] });
    void queryClient.removeQueries({ queryKey: ["adminActor"] });
    setPasswordInput("");
    setPasswordError(null);
    setView("password");
  }

  const sortedLinks = links
    ? [...links].sort((a, b) => Number(a.order) - Number(b.order))
    : [];

  async function handleToggle(link: LinkType) {
    try {
      await toggleLink.mutateAsync(link.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to toggle link");
    }
  }

  async function handleMoveUp(idx: number) {
    if (idx <= 0) return;
    const link = sortedLinks[idx];
    const prev = sortedLinks[idx - 1];
    try {
      await reorderLink.mutateAsync({ id: link.id, newOrder: prev.order });
      await reorderLink.mutateAsync({ id: prev.id, newOrder: link.order });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder");
    }
  }

  async function handleMoveDown(idx: number) {
    if (idx >= sortedLinks.length - 1) return;
    const link = sortedLinks[idx];
    const next = sortedLinks[idx + 1];
    try {
      await reorderLink.mutateAsync({ id: link.id, newOrder: next.order });
      await reorderLink.mutateAsync({ id: next.id, newOrder: link.order });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder");
    }
  }

  function handleEdit(link: LinkType) {
    setEditLink(link);
    setEditOpen(true);
  }

  function handleDelete(link: LinkType) {
    setDeleteLink(link);
    setDeleteOpen(true);
  }

  return (
    <div className="min-h-screen mesh-bg flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-border">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              data-ocid="nav.home_link"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Back to page</span>
            </Link>
            <Separator orientation="vertical" className="h-5 hidden sm:block" />
            <div className="flex items-center gap-2">
              <Link2 size={16} className="text-primary" />
              <span className="font-display font-semibold text-sm">
                Admin Panel
              </span>
            </div>
          </div>

          {view === "dashboard" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              data-ocid="admin.logout_button"
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {/* Checking admin status on first load */}
        {adminLoading && view === "password" ? (
          <div
            className="flex items-center justify-center py-24"
            data-ocid="admin.loading_state"
          >
            <Loader2 size={32} className="animate-spin text-primary" />
          </div>
        ) : view === "password" || view === "logging-in" ? (
          /* Password login form */
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center justify-center py-16 px-4"
          >
            <div
              className="w-full max-w-sm rounded-2xl p-8 space-y-6"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.18 0.04 280 / 0.9), oklch(0.15 0.03 260 / 0.95))",
                border: "1px solid oklch(0.72 0.22 290 / 0.2)",
                boxShadow:
                  "0 0 40px oklch(0.72 0.22 290 / 0.08), 0 8px 32px oklch(0 0 0 / 0.4)",
              }}
            >
              {/* Icon + heading */}
              <div className="flex flex-col items-center gap-4 text-center">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.72 0.22 290 / 0.25), oklch(0.75 0.18 195 / 0.2))",
                    border: "1px solid oklch(0.72 0.22 290 / 0.35)",
                  }}
                >
                  <KeyRound size={26} className="text-primary" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">
                    Admin Login
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">
                    Enter your password to access the admin panel
                  </p>
                </div>
              </div>

              {/* Logging-in spinner */}
              {view === "logging-in" ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-3 py-4"
                  data-ocid="admin.login.loading_state"
                >
                  <Loader2 size={28} className="animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">
                    Verifying password…
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="admin-password"
                      className="text-sm font-medium"
                    >
                      Password
                    </Label>
                    <Input
                      id="admin-password"
                      type="password"
                      placeholder="Enter password"
                      value={passwordInput}
                      onChange={(e) => {
                        setPasswordInput(e.target.value);
                        setPasswordError(null);
                      }}
                      onKeyDown={handlePasswordKeyDown}
                      autoComplete="current-password"
                      data-ocid="admin.password_input"
                      className="h-10"
                      style={{
                        background: "oklch(0.14 0.03 270 / 0.8)",
                        borderColor: passwordError
                          ? "oklch(0.63 0.24 25 / 0.8)"
                          : "oklch(0.72 0.22 290 / 0.2)",
                      }}
                    />
                    {passwordError && (
                      <p
                        className="text-destructive text-xs flex items-center gap-1 mt-1"
                        data-ocid="admin.login.error_state"
                      >
                        <AlertCircle size={12} />
                        {passwordError}
                      </p>
                    )}
                  </div>

                  <Button
                    className="w-full gap-2"
                    onClick={() => void handlePasswordSubmit()}
                    disabled={!passwordInput.trim()}
                    data-ocid="admin.password_submit_button"
                  >
                    <KeyRound size={14} />
                    Login
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          /* Admin dashboard */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Top bar */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold">Manage Links</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {sortedLinks.length} link
                  {sortedLinks.length !== 1 ? "s" : ""} total
                </p>
              </div>
              <AddLinkDialog />
            </div>

            {/* Links list */}
            {linksLoading ? (
              <div className="space-y-3" data-ocid="admin.links.loading_state">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : linksError ? (
              <div
                data-ocid="admin.links.error_state"
                className="flex flex-col items-center justify-center py-12 text-center rounded-xl border border-destructive/30 bg-destructive/5"
              >
                <AlertCircle size={28} className="text-destructive mb-3" />
                <p className="text-sm text-destructive font-medium">
                  Failed to load links
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Please refresh the page
                </p>
              </div>
            ) : sortedLinks.length === 0 ? (
              <div
                data-ocid="admin.links.empty_state"
                className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed border-border"
              >
                <Link2
                  size={32}
                  className="text-muted-foreground mb-3 opacity-50"
                />
                <p className="text-sm text-muted-foreground font-medium">
                  No links yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Click &quot;Add Link&quot; to get started
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {sortedLinks.map((link, idx) => {
                  const platformCfg = getPlatformConfig(link.platform);
                  return (
                    <motion.div
                      key={String(link.id)}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      data-ocid={`admin.link.item.${idx + 1}`}
                      className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-secondary/30 transition-colors"
                    >
                      {/* Order buttons */}
                      <div className="flex flex-col gap-0.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMoveUp(idx)}
                          disabled={idx === 0 || reorderLink.isPending}
                          className="p-0.5 rounded hover:bg-secondary disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                          title="Move up"
                        >
                          <ChevronUp
                            size={14}
                            className="text-muted-foreground"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveDown(idx)}
                          disabled={
                            idx === sortedLinks.length - 1 ||
                            reorderLink.isPending
                          }
                          className="p-0.5 rounded hover:bg-secondary disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                          title="Move down"
                        >
                          <ChevronDown
                            size={14}
                            className="text-muted-foreground"
                          />
                        </button>
                      </div>

                      {/* Platform icon */}
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{
                          background: platformCfg.bgColor,
                          color: platformCfg.textColor,
                        }}
                      >
                        <PlatformIcon platform={link.platform} size={18} />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm truncate">
                            {link.title}
                          </span>
                          <Badge
                            variant={link.active ? "default" : "secondary"}
                            className="text-[10px] px-1.5 py-0 h-4"
                          >
                            {link.active ? "Active" : "Hidden"}
                          </Badge>
                        </div>
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors truncate block max-w-[200px] sm:max-w-xs"
                        >
                          {link.url}
                        </a>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Switch
                          checked={link.active}
                          onCheckedChange={() => handleToggle(link)}
                          disabled={toggleLink.isPending}
                          data-ocid={`admin.link.toggle.${idx + 1}`}
                          aria-label={`Toggle ${link.title}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-60 hover:opacity-100"
                          onClick={() => handleEdit(link)}
                          data-ocid={`admin.link.edit_button.${idx + 1}`}
                          title="Edit link"
                        >
                          <Pencil size={13} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-60 hover:opacity-100 hover:text-destructive"
                          onClick={() => handleDelete(link)}
                          data-ocid={`admin.link.delete_button.${idx + 1}`}
                          title="Delete link"
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Dialogs */}
      <EditLinkDialog
        link={editLink}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteLinkDialog
        link={deleteLink}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
      />

      {/* Footer */}
      <footer className="py-5 text-center border-t border-border">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} &mdash; Built with{" "}
          <span className="text-primary">♥</span> using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors underline underline-offset-2"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
