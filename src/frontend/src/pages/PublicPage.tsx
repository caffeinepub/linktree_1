import { PlatformIcon } from "@/components/PlatformIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetActiveLinks } from "@/hooks/useQueries";
import { getPlatformConfig } from "@/utils/platforms";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Settings } from "lucide-react";
import { motion } from "motion/react";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function PublicPage() {
  const { data: links, isLoading } = useGetActiveLinks();

  const sortedLinks = links
    ? [...links].sort((a, b) => Number(a.order) - Number(b.order))
    : [];

  return (
    <div className="min-h-screen mesh-bg flex flex-col">
      {/* Header nav */}
      <nav className="flex justify-end p-4">
        <Link
          to="/admin"
          data-ocid="nav.admin_link"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-secondary"
        >
          <Settings size={13} />
          Admin
        </Link>
      </nav>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center px-4 pb-16 pt-8">
        <div className="w-full max-w-[480px]">
          {/* Profile section */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center mb-10"
          >
            {/* Avatar */}
            <div className="relative mb-4">
              <div
                className="w-24 h-24 rounded-full glow-violet overflow-hidden"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.72 0.22 290), oklch(0.75 0.18 195))",
                  padding: "2px",
                }}
              >
                <div className="w-full h-full rounded-full overflow-hidden bg-card flex items-center justify-center">
                  <span className="font-display text-3xl font-bold text-primary">
                    L
                  </span>
                </div>
              </div>
            </div>

            {/* Name & bio */}
            <h1 className="font-display text-2xl font-bold text-foreground mb-1 glow-text-violet">
              LinkSpace
            </h1>
            <p className="text-muted-foreground text-sm text-center max-w-[280px] leading-relaxed">
              All my links in one place — follow me across platforms ✨
            </p>

            {/* Decorative pills */}
            <div className="flex gap-2 mt-4">
              <span className="text-xs px-3 py-1 rounded-full bg-secondary text-muted-foreground border border-border">
                Creator
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-secondary text-muted-foreground border border-border">
                Digital Native
              </span>
            </div>
          </motion.div>

          {/* Links */}
          {isLoading ? (
            <div className="space-y-3" data-ocid="admin.links.loading_state">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : sortedLinks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="public.links.empty_state"
              className="text-center py-16"
            >
              <div className="text-5xl mb-3">🔗</div>
              <p className="text-muted-foreground text-sm">
                No links available yet.
              </p>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              {sortedLinks.map((link, idx) => {
                const platformCfg = getPlatformConfig(link.platform);
                return (
                  <motion.a
                    key={String(link.id)}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={itemVariants}
                    data-ocid={`public.link.item.${idx + 1}`}
                    className="group flex items-center gap-4 w-full p-4 rounded-xl border cursor-pointer no-underline"
                    style={{
                      background: platformCfg.bgColor,
                      borderColor: `${platformCfg.textColor}33`,
                    }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Icon */}
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ color: platformCfg.textColor }}
                    >
                      <PlatformIcon platform={link.platform} size={22} />
                    </div>

                    {/* Title */}
                    <span
                      className="flex-1 font-semibold text-sm"
                      style={{ color: platformCfg.textColor }}
                    >
                      {link.title}
                    </span>

                    {/* Arrow */}
                    <ExternalLink
                      size={16}
                      className="opacity-50 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      style={{ color: platformCfg.textColor }}
                    />
                  </motion.a>
                );
              })}
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center">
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
