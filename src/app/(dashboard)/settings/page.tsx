"use client";

import { User, Mail, BadgeCheck } from "lucide-react";
import PageTransition from "@/components/shared/PageTransition";
import { useAuth } from "@/hooks/useAuth";

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <PageTransition>
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
          <p className="text-text-secondary mt-1">Manage your account preferences</p>
        </div>

        {/* Profile */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <User className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-text-primary">Profile</h2>
              <p className="text-xs text-text-tertiary">Your personal information</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={user?.name || ""}
                  disabled
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-tertiary cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Username</label>
                <input
                  type="text"
                  value={user?.username || ""}
                  disabled
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-tertiary cursor-not-allowed"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-text-secondary mb-1.5">Bio</label>
              <textarea
                value={user?.bio || ""}
                disabled
                rows={3}
                className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-tertiary cursor-not-allowed resize-none"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-surface-elevated border border-border text-text-tertiary">
              <BadgeCheck className="w-3 h-3" />
              Coming soon
            </div>
          </div>
        </section>

        {/* Account */}
        <section className="rounded-xl border border-border bg-surface p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <Mail className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-text-primary">Account</h2>
              <p className="text-xs text-text-tertiary">Your account details</p>
            </div>
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1.5">Email</label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm text-text-tertiary cursor-not-allowed"
            />
          </div>
        </section>
      </div>
    </PageTransition>
  );
}