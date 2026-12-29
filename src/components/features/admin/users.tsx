"use client";

import { KeyRound, Plus, UserCheck, UserCog, UserX } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useUser } from "@/components/layout/user-context";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { ListState, Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { Pager, Table } from "@/components/ui/table";
import { api, ROLE_NAMES, type Role } from "@/lib/api";
import type { Branch, Page, User } from "@/lib/types";
import { useAction, useLoad } from "@/lib/use-load";

const ROLES = Object.keys(ROLE_NAMES) as Role[];

export function UsersAdmin() {
  const me = useUser();
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState<User | null>(null);
  const { data, error, reload } = useLoad<Page<User>>(`/users?${new URLSearchParams({ page: String(page), ...(role && { role }), ...(search.trim() && { search: search.trim() }) })}`);
  const { data: branches } = useLoad<Branch[]>("/branches");
  const status = useAction();
  const form = useAction();
  const close = () => {
    setAdding(false);
    setResetting(null);
    form.setError("");
  };

  function submit(event: FormEvent<HTMLFormElement>, path: string) {
    event.preventDefault();
    const body = Object.fromEntries([...new FormData(event.currentTarget)].filter(([, value]) => value !== ""));
    void form.run(async () => {
      await api(path, { method: "POST", body });
      close();
      await reload();
    });
  }

  const temporary = <Field label="Temporary password" name="temporaryPassword" type="password" autoComplete="new-password" minLength={10} required hint="At least 10 characters. They must choose their own at the first login." />;
  return (
    <Panel
      title="People with a login"
      icon={<UserCog />}
      actions={
        <>
          <input type="search" aria-label="Find by name or email" placeholder="Name or email" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className="h-11 w-44 rounded-lg border border-line-strong bg-surface px-3 text-[0.9375rem] placeholder:text-muted" />
          <Select label="Role" hideLabel value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
            <option value="">Every role</option>
            {ROLES.map((one) => <option key={one} value={one}>{ROLE_NAMES[one]}</option>)}
          </Select>
          <Button onClick={() => setAdding(true)}><Plus aria-hidden="true" /> Add staff</Button>
        </>
      }
    >
      <ListState loading={!data} error={error || status.error} empty={data?.items.length === 0 && "Nobody found."} />
      {!!data?.items.length && (
        <Table columns={["Name", "Email", "Role", "Branch", "Account", ""]}>
          {data.items.map((user) => (
            <tr key={user.id}>
              <td className="font-medium whitespace-nowrap">{user.fullName}</td>
              <td className="text-muted">{user.email}</td>
              <td className="whitespace-nowrap">{ROLE_NAMES[user.role]}</td>
              <td className="whitespace-nowrap">{user.branch?.name ?? "All"}</td>
              <td>{user.active ? (user.mustChangePassword ? "Waiting for first login" : "On") : "Off"}</td>
              <td className="text-right whitespace-nowrap">
                {user.id === me.id ? <span className="text-muted">You</span> : (
                  <span className="flex justify-end gap-2">
                    <IconButton icon={KeyRound} label="Set a temporary password" of={user.fullName} onClick={() => setResetting(user)} />
                    <IconButton icon={user.active ? UserX : UserCheck} label={user.active ? "Turn off this account and log it out" : "Turn on this account"} of={user.fullName} variant={user.active ? "danger" : "quiet"} disabled={status.busy} confirm={user.active ? { title: `Turn off ${user.fullName}'s account?`, text: "They are logged out at once and cannot log in until you turn it on again.", button: "Turn off" } : undefined} onClick={() => void status.run(async () => {
                      await api(`/users/${user.id}/status`, { method: "PATCH", body: { active: !user.active } });
                      await reload();
                    })} />
                  </span>
                )}
              </td>
            </tr>
          ))}
        </Table>
      )}
      {data && <Pager {...data} onPage={setPage} />}
      {adding && (
        <Modal title="Add staff" onClose={close}>
          <form onSubmit={(event) => submit(event, "/users")} className="flex flex-col gap-4">
            <Field label="Full name" name="fullName" required minLength={2} />
            <Field label="Email" name="email" type="email" required />
            <Select label="Role" name="role">{ROLES.filter((one) => one !== "PATIENT").map((one) => <option key={one} value={one}>{ROLE_NAMES[one]}</option>)}</Select>
            <Select label="Branch" name="branchId">
              <option value="">All branches (Admin and doctors)</option>
              {branches?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </Select>
            {temporary}
            <FormError message={form.error} />
            <Button type="submit" busy={form.busy} busyLabel="Adding…">Add staff</Button>
          </form>
        </Modal>
      )}
      {resetting && (
        <Modal title={`New password for ${resetting.fullName}`} onClose={close}>
          <form onSubmit={(event) => submit(event, `/users/${resetting.id}/temporary-password`)} className="flex flex-col gap-4">
            <p className="text-sm text-muted">This logs them out everywhere.</p>
            {temporary}
            <FormError message={form.error} />
            <Button type="submit" busy={form.busy} busyLabel="Saving…">Set temporary password</Button>
          </form>
        </Modal>
      )}
    </Panel>
  );
}
