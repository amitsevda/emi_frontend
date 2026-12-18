import React, { useState } from "react";
import axios from "axios";
import {
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "react-toastify";
import {
  addAdminMember,
  changeAdminPassword,
  deleteAdminMember,
  getAdminMembers,
  type AdminMember,
} from "../services/api";

type AdminTab = "password" | "add-member" | "manage-members";

const AdminPage: React.FC = () => {
  const isSuperAdmin = localStorage.getItem("is_superadmin") === "true";
  const [activeTab, setActiveTab] = useState<AdminTab>("password");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberPassword, setMemberPassword] = useState("");
  const [showMemberPassword, setShowMemberPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [deletingMemberId, setDeletingMemberId] = useState<number | null>(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberToDelete, setMemberToDelete] = useState<AdminMember | null>(null);

  const tabs: { id: AdminTab; label: string; icon: LucideIcon }[] = [
    { id: "password", label: "Change password", icon: KeyRound },
  ];

  if (isSuperAdmin) {
    tabs.push(
      { id: "add-member", label: "Add member", icon: UserPlus },
      { id: "manage-members", label: "Manage members", icon: Users }
    );
  }

  const getErrorMessage = (error: unknown, fallback: string) =>
    axios.isAxiosError<{ message?: string }>(error)
      ? error.response?.data?.message || error.message
      : error instanceof Error
        ? error.message
        : fallback;

  const fetchMembers = async () => {
    setMembersLoading(true);
    setMembersError("");

    try {
      const response = await getAdminMembers();
      const membersPayload =
        response?.members ?? response?.data?.members ?? response?.data ?? response;
      const fetchedMembers = Array.isArray(membersPayload)
        ? membersPayload
        : null;

      if (!Array.isArray(fetchedMembers)) {
        throw new Error("The members API returned an invalid response.");
      }

      setMembers(fetchedMembers);
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Unable to load members.");
      setMembersError(message);
      toast.error(message);
    } finally {
      setMembersLoading(false);
    }
  };

  const handleDeleteMember = async (member: AdminMember) => {
    setDeletingMemberId(member.id);

    try {
      const response = await deleteAdminMember(member.id);
      setMembers((currentMembers) =>
        currentMembers.filter((currentMember) => currentMember.id !== member.id)
      );
      setMemberToDelete(null);
      toast.success(response?.message || "Member deleted successfully.");
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Unable to delete member. Please try again.")
      );
    } finally {
      setDeletingMemberId(null);
    }
  };

  const handlePasswordSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      toast.success(response?.message || "Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Unable to change password. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await addAdminMember({
        email: memberEmail,
        password: memberPassword,
      });

      toast.success(response?.message || "Member added successfully.");
      setMemberEmail("");
      setMemberPassword("");
      setShowMemberPassword(false);
    } catch (error: unknown) {
      toast.error(
        getErrorMessage(error, "Unable to add member. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter((member) =>
    `${member.email} ${member.id}`
      .toLowerCase()
      .includes(memberSearch.trim().toLowerCase())
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          Account settings
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Administration
        </h1>
        <p className="mt-2 max-w-2xl text-slate-500">
          Manage your administrator account and access.
        </p>
      </header>

      <nav
        aria-label="Administration options"
        className="flex flex-wrap gap-2 border-b border-slate-200"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => {
              setActiveTab(id);
              if (id === "manage-members") void fetchMembers();
            }}
            className={`flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === id
                ? "border-blue-600 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </nav>

      {activeTab === "password" && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#102A43] to-blue-800 px-6 py-7 text-white sm:px-8 sm:py-9">
            <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-blue-400/10 blur-2xl" />
            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-blue-200">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                    Account security
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight">
                    Change password
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                    Update your password to keep your administrator account
                    secure.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-xs font-semibold text-emerald-100 sm:self-center">
                <ShieldCheck size={15} />
                Secure settings
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-9">
            <aside className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 sm:p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-100">
                <KeyRound size={19} />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">
                Make a secure update
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Verify your current password, then enter and confirm your new
                password.
              </p>
              <div className="mt-5 space-y-3 border-t border-blue-100 pt-4 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={16} className="shrink-0 text-blue-600" />
                  <span>Your current password is required</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={16} className="shrink-0 text-blue-600" />
                  <span>New password entries must match</span>
                </div>
              </div>
            </aside>

            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Current password
                </label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full cursor-pointer rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loading ? "Updating password..." : "Update password"}
              </button>
            </form>
          </div>
        </section>
      )}

      {activeTab === "add-member" && isSuperAdmin && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#102A43] to-blue-800 px-6 py-7 text-white sm:px-8 sm:py-9">
            <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-blue-400/10 blur-2xl" />
            <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-blue-200">
                  <UserPlus size={23} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                    Team access
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight">
                    Add a member
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                    Create a sign-in account for a new member of your
                    organization.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 self-start rounded-full border border-blue-200/20 bg-white/10 px-3 py-2 text-xs font-semibold text-blue-100 sm:self-center">
                <ShieldCheck size={15} />
                Superadmin action
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-9">
            <aside className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 sm:p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-100">
                <Users size={19} />
              </div>
              <h3 className="mt-4 font-bold text-slate-900">
                Member account details
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Enter the member&apos;s email and an initial password. They can
                use these credentials to sign in.
              </p>
              <div className="mt-5 space-y-3 border-t border-blue-100 pt-4 text-sm text-slate-600">
                <div className="flex items-center gap-2.5">
                  <Mail size={16} className="shrink-0 text-blue-600" />
                  <span>Use a valid email address</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <KeyRound size={16} className="shrink-0 text-blue-600" />
                  <span>Share the password securely</span>
                </div>
              </div>
            </aside>

            <form onSubmit={handleAddMember} className="space-y-5">
              <div>
                <label
                  htmlFor="member-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="member-email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={memberEmail}
                    onChange={(event) => setMemberEmail(event.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="member-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Initial password
                </label>
                <div className="relative">
                  <KeyRound
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="member-password"
                    type={showMemberPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter a secure password"
                    value={memberPassword}
                    onChange={(event) => setMemberPassword(event.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-12 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMemberPassword((visible) => !visible)}
                    aria-label={
                      showMemberPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showMemberPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Share this initial password with the member through a secure
                  channel.
                </p>
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Only email and password are required.
                </p>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <UserPlus size={17} />
                  {loading ? "Creating account..." : "Create member"}
                </button>
              </div>
            </form>
          </div>
        </section>
      )}

      {activeTab === "manage-members" && isSuperAdmin && (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#102A43] to-blue-800 px-6 py-7 text-white sm:px-8 sm:py-9">
            <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-blue-400/10 blur-2xl" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-blue-200 shadow-inner">
                  <Users size={23} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                    Team access
                  </p>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight">
                    Manage members
                  </h2>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">
                    Review administrator accounts and manage who can access
                    your workspace.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-center">
                <div className="min-w-24 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
                  <p className="text-xl font-bold">{members.length}</p>
                  <p className="text-xs font-medium text-slate-300">
                    {members.length === 1 ? "Member" : "Members"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void fetchMembers()}
                  disabled={membersLoading}
                  aria-label="Refresh members"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw
                    size={17}
                    className={membersLoading ? "animate-spin" : ""}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-slate-900">
                  Member directory
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {members.length} {members.length === 1 ? "account" : "accounts"}{" "}
                  in this workspace
                </p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(event) => setMemberSearch(event.target.value)}
                  placeholder="Search email or ID"
                  aria-label="Search members by email or ID"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            {membersLoading ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-14">
                <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-blue-600 border-t-transparent" />
                <p className="mt-3 text-sm font-medium text-slate-500">
                  Loading members...
                </p>
              </div>
            ) : membersError ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-8 text-center">
                <p className="text-sm font-medium text-red-700">{membersError}</p>
                <button
                  type="button"
                  onClick={() => void fetchMembers()}
                  className="mt-3 cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                  Try again
                </button>
              </div>
            ) : filteredMembers.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200">
                  <Users size={22} />
                </div>
                <h4 className="mt-4 font-semibold text-slate-800">
                  {members.length === 0
                    ? "No members yet"
                    : "No matching members"}
                </h4>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  {members.length === 0
                    ? "Member accounts will appear here after they are added."
                    : "Try searching with a different email address or member ID."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredMembers.map((member) => (
                  <article
                    key={member.id}
                    className="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-md hover:shadow-slate-100 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 font-bold uppercase text-blue-700 ring-1 ring-blue-200/60">
                        {member.email.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">
                          {member.email}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <Mail size={13} />
                            Member account
                          </span>
                          <span className="h-1 w-1 rounded-full bg-slate-300" />
                          <span className="text-xs text-slate-500">
                            ID #{member.id}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Active
                      </span>
                      <button
                        type="button"
                        onClick={() => setMemberToDelete(member)}
                        disabled={deletingMemberId !== null}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-100 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label={`Delete ${member.email}`}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {memberToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-member-title"
            className="w-full max-w-md rounded-3xl border border-white/60 bg-white p-6 shadow-2xl shadow-slate-950/20 sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-1 ring-red-100">
                <Trash2 size={21} />
              </div>
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                disabled={deletingMemberId !== null}
                aria-label="Close delete confirmation"
                className="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>
            <h2
              id="delete-member-title"
              className="mt-5 text-xl font-bold text-slate-900"
            >
              Delete this member?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              <span className="font-semibold text-slate-700">
                {memberToDelete.email}
              </span>{" "}
              will lose access to this workspace. This action cannot be undone.
            </p>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                disabled={deletingMemberId !== null}
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDeleteMember(memberToDelete)}
                disabled={deletingMemberId !== null}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deletingMemberId === memberToDelete.id
                  ? "Deleting..."
                  : "Delete member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
