import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, UserPlus, Users } from 'lucide-react';
import { adminApi } from '../../api';
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Panel,
  RoleBadge,
  Select,
  Spinner,
} from '../../components/common';
import { PasswordChecklist } from '../../features/auth/PasswordChecklist';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../app/ToastContext';
import type { AdminUserSummary, PageResponse, Role, StaffRole } from '../../types/api';
import { parseApiError } from '../../utils/errors';
import { isStrongPassword, isValidEmail } from '../../utils/validation';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [roleFilter, setRoleFilter] = useState<Role | ''>('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<AdminUserSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Create staff modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    temporaryPassword: '',
    role: 'CREDIT_OFFICER' as StaffRole,
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createFieldErrors, setCreateFieldErrors] = useState<Record<string, string>>({});

  // Edit user modal
  const [editingUser, setEditingUser] = useState<AdminUserSummary | null>(null);
  const [editRole, setEditRole] = useState<StaffRole>('CREDIT_OFFICER');
  const [editEnabled, setEditEnabled] = useState(true);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await adminApi.listUsers({ role: roleFilter, page, size: 10 });
      setData(res);
    } catch (err) {
      setErrorMsg(parseApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [roleFilter, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const localErrors: Record<string, string> = {};
    if (!createForm.firstName.trim()) localErrors.firstName = 'Required';
    if (!createForm.lastName.trim()) localErrors.lastName = 'Required';
    if (!isValidEmail(createForm.email)) localErrors.email = 'Valid email required';
    if (!isStrongPassword(createForm.temporaryPassword)) {
      localErrors.temporaryPassword = 'Password must meet all rules';
    }
    if (Object.keys(localErrors).length > 0) {
      setCreateFieldErrors(localErrors);
      return;
    }
    setCreateFieldErrors({});
    setCreateSubmitting(true);
    try {
      await adminApi.createStaffUser(createForm);
      toast.success(`Created staff user ${createForm.email}.`);
      setCreateOpen(false);
      setCreateForm({
        firstName: '',
        lastName: '',
        email: '',
        temporaryPassword: '',
        role: 'CREDIT_OFFICER',
      });
      loadUsers();
    } catch (err) {
      const parsed = parseApiError(err);
      setCreateFieldErrors(parsed.fieldErrors);
      setCreateError(parsed.message);
    } finally {
      setCreateSubmitting(false);
    }
  };

  const openEditModal = (u: AdminUserSummary) => {
    setEditingUser(u);
    setEditRole(u.role === 'ADMIN' ? 'ADMIN' : 'CREDIT_OFFICER');
    setEditEnabled(u.enabled);
    setEditError(null);
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditSubmitting(true);
    setEditError(null);
    try {
      await adminApi.updateStaffUser(editingUser.userId, {
        role: editRole,
        enabled: editEnabled,
      });
      toast.success(`Updated ${editingUser.email}.`);
      setEditingUser(null);
      loadUsers();
    } catch (err) {
      setEditError(parseApiError(err).message);
    } finally {
      setEditSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & User Management"
        description="View accounts, provision credit officers or admins, and manage access status."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Create Staff User
          </Button>
        }
      />

      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:w-60">
            <Select
              label="Filter by role"
              name="roleFilter"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as Role | '');
                setPage(0);
              }}
            >
              <option value="">All roles</option>
              <option value="ADMIN">Admin</option>
              <option value="CREDIT_OFFICER">Credit Officer</option>
              <option value="CUSTOMER">Customer</option>
            </Select>
          </div>
          {data && (
            <p className="text-xs font-medium text-slate-500">
              {data.totalElements} user(s) found
            </p>
          )}
        </div>

        {loading ? (
          <Spinner label="Loading users..." />
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="No users found"
            description="Adjust your role filter or create a new staff account."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">User ID</th>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.content.map((u) => {
                    const isSelf = currentUser?.userId === u.userId;
                    return (
                      <tr key={u.userId} className="transition hover:bg-slate-50/70">
                        <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-700">
                          {u.userId}
                        </td>
                        <td className="px-5 py-4 font-medium text-slate-900">
                          {u.firstName} {u.lastName}
                          {isSelf && (
                            <span className="ml-2 text-xs font-normal text-slate-400">(you)</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-slate-600">{u.email}</td>
                        <td className="px-5 py-4">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-5 py-4">
                          <Badge tone={u.enabled ? 'emerald' : 'rose'} dot>
                            {u.enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isSelf}
                            title={isSelf ? 'You cannot modify your own account' : 'Edit user'}
                            onClick={() => openEditModal(u)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              onPageChange={setPage}
            />
          </>
        )}
      </Panel>

      {/* Create Staff User Modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setCreateError(null);
        }}
        title="Create Staff User"
        description="Add a new Credit Officer or Admin account."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {createError && <Alert variant="error">{createError}</Alert>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="First name"
              value={createForm.firstName}
              onChange={(e) => setCreateForm((p) => ({ ...p, firstName: e.target.value }))}
              error={createFieldErrors.firstName}
              required
            />
            <Input
              label="Last name"
              value={createForm.lastName}
              onChange={(e) => setCreateForm((p) => ({ ...p, lastName: e.target.value }))}
              error={createFieldErrors.lastName}
              required
            />
          </div>
          <Input
            label="Email"
            type="email"
            placeholder="officer@bank.example"
            value={createForm.email}
            onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
            error={createFieldErrors.email}
            required
          />
          <div>
            <Input
              label="Temporary password"
              type="password"
              placeholder="Temp@1234"
              value={createForm.temporaryPassword}
              onChange={(e) =>
                setCreateForm((p) => ({ ...p, temporaryPassword: e.target.value }))
              }
              error={createFieldErrors.temporaryPassword}
              required
            />
            <PasswordChecklist password={createForm.temporaryPassword} />
          </div>
          <Select
            label="Role"
            value={createForm.role}
            onChange={(e) => setCreateForm((p) => ({ ...p, role: e.target.value as StaffRole }))}
          >
            <option value="CREDIT_OFFICER">Credit Officer</option>
            <option value="ADMIN">Admin</option>
          </Select>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={createSubmitting}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Staff User Modal */}
      <Modal
        open={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title={`Edit User ${editingUser?.userId ?? ''}`}
        description={editingUser?.email}
      >
        <form onSubmit={handleEdit} className="space-y-4">
          {editError && <Alert variant="error">{editError}</Alert>}
          <Select
            label="Role"
            value={editRole}
            onChange={(e) => setEditRole(e.target.value as StaffRole)}
          >
            <option value="CREDIT_OFFICER">Credit Officer</option>
            <option value="ADMIN">Admin</option>
          </Select>
          <label className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={editEnabled}
              onChange={(e) => setEditEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            Account enabled (allow sign in)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={editSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
