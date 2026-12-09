import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";

import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";
import Input from "../../../components/common/form/input/Input.jsx";
import Select from "../../../components/common/form/select/Select.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";
import Table from "../../../components/common/table/Table.jsx";

import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import { fetchAccounts } from "../../account/store/account.thunks.js";

import {
  selectAccounts,
  selectAccountListLoading,
  selectAccountListError,
} from "../../account/store/account.selectors.js";

import {
  createRole,
  fetchRoles,
  getRoleById,
  updateRole,
  deleteRole,
} from "../store/role.thunks.js";

import {
  selectRoles,
  selectSelectedRole,
  selectRolePagination,
  selectRoleListLoading,
  selectRoleCreateLoading,
  selectRoleDetailsLoading,
  selectRoleUpdateLoading,
  selectRoleListError,
  selectRoleDeleteLoading,
} from "../store/role.selectors.js";

import { clearSelectedRole } from "../store/role.slice.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  name: "",
  code: "",
  description: "",
  status: "ACTIVE",
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getId = (item) => {
  const id = item?.id ?? item?._id ?? null;
  return id === null ? "" : String(id);
};

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

// -----------------------------------------------------------------------------
// Role Page
// -----------------------------------------------------------------------------

const RolePage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Account Redux State
  const accounts = useSelector(selectAccounts);
  const accountsLoading = useSelector(selectAccountListLoading);
  const accountsError = useSelector(selectAccountListError);

  // Role Redux State
  const roles = useSelector(selectRoles);
  const selectedRole = useSelector(selectSelectedRole);
  const deleting = useSelector(selectRoleDeleteLoading);
  const pagination = useSelector(selectRolePagination);
  const rolesLoading = useSelector(selectRoleListLoading);
  const creating = useSelector(selectRoleCreateLoading);
  const detailsLoading = useSelector(selectRoleDetailsLoading);
  const updating = useSelector(selectRoleUpdateLoading);
  const rolesError = useSelector(selectRoleListError);

  // Local State
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [search, setSearch] = useState("");

  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState("");

  const [viewRole, setViewRole] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const page = pagination?.page || 1;
  const limit = pagination?.limit || 20;

  // ---------------------------------------------------------------------------
  // Account Options
  // ---------------------------------------------------------------------------

  const accountOptions = useMemo(
    () =>
      accounts.map((account) => ({
        value: getId(account),
        label: `${account.name} (${account.code})`,
      })),
    [accounts],
  );

  // ---------------------------------------------------------------------------
  // Load Accounts
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(fetchAccounts({ page: 1, limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(getId(accounts[0]));
    }
  }, [accounts, selectedAccountId]);

  // ---------------------------------------------------------------------------
  // Load Roles
  // ---------------------------------------------------------------------------

  const loadRoles = useCallback(
    (accountId, targetPage = 1, targetLimit = 20) => {
      if (!accountId) return Promise.resolve();

      return dispatch(
        fetchRoles({
          accountId,
          params: {
            page: targetPage,
            limit: targetLimit,
          },
        }),
      );
    },
    [dispatch],
  );

  useEffect(() => {
    if (selectedAccountId) {
      setSearch("");
      loadRoles(selectedAccountId, 1, 20);
    }
  }, [selectedAccountId, loadRoles]);

  // ---------------------------------------------------------------------------
  // Account Change
  // ---------------------------------------------------------------------------

  const handleAccountChange = (event) => {
    setSelectedAccountId(event.target.value);
    dispatch(clearSelectedRole());
    setViewRole(null);
    setIsViewOpen(false);
    setIsFormOpen(false);
  };

  // ---------------------------------------------------------------------------
  // Search Current Page
  // ---------------------------------------------------------------------------

  const filteredRoles = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return roles;

    return roles.filter((role) =>
      [role.name, role.code, role.description, role.status].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue),
      ),
    );
  }, [roles, search]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const activeCount = roles.filter((role) => role.status === "ACTIVE").length;
  const inactiveCount = roles.filter(
    (role) => role.status === "INACTIVE",
  ).length;

  // ---------------------------------------------------------------------------
  // Create / Edit Modal
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    if (!selectedAccountId) return;

    setEditingRoleId("");
    setForm(INITIAL_FORM);
    setFormErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (creating || updating) return;

    setIsFormOpen(false);
    setEditingRoleId("");
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: name === "code" ? value.toUpperCase() : value,
    }));

    setFormErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const errors = {};

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const description = form.description.trim();

    if (!name) {
      errors.name = "Role name is required.";
    } else if (name.length < 2 || name.length > 100) {
      errors.name = "Role name must be between 2 and 100 characters.";
    }

    if (!editingRoleId) {
      if (!code) {
        errors.code = "Role code is required.";
      } else if (!/^[A-Z0-9_-]+$/.test(code)) {
        errors.code =
          "Use uppercase letters, numbers, underscores or hyphens only.";
      } else if (code.length < 2 || code.length > 50) {
        errors.code = "Role code must be between 2 and 50 characters.";
      }
    }

    if (description.length > 500) {
      errors.description = "Description cannot exceed 500 characters.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ---------------------------------------------------------------------------
  // View Role
  // ---------------------------------------------------------------------------

  const handleViewRole = async (role) => {
    const roleId = getId(role);
    if (!selectedAccountId || !roleId) return;

    setViewRole(null);
    setIsViewOpen(true);

    try {
      const response = await dispatch(
        getRoleById({
          accountId: selectedAccountId,
          roleId,
        }),
      ).unwrap();

      setViewRole(response?.data ?? null);
    } catch (error) {
      setIsViewOpen(false);
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  const closeViewModal = () => {
    if (detailsLoading) return;

    setIsViewOpen(false);
    setViewRole(null);
    dispatch(clearSelectedRole());
  };

  // ---------------------------------------------------------------------------
  // Edit Role
  // ---------------------------------------------------------------------------

  const handleEditRole = async (role) => {
    if (role.isSystem) {
      showToast({
        type: "error",
        message: "System roles cannot be edited.",
      });
      return;
    }

    const roleId = getId(role);
    if (!selectedAccountId || !roleId) return;

    setEditingRoleId(roleId);
    setFormErrors({});
    setForm(INITIAL_FORM);
    setIsFormOpen(true);

    try {
      const response = await dispatch(
        getRoleById({
          accountId: selectedAccountId,
          roleId,
        }),
      ).unwrap();

      const data = response?.data;

      if (!data) {
        throw new Error("Role details were not returned.");
      }

      setForm({
        name: data.name || "",
        code: data.code || "",
        description: data.description || "",
        status: data.status || "ACTIVE",
      });
    } catch (error) {
      setIsFormOpen(false);
      setEditingRoleId("");

      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Save Role
  // ---------------------------------------------------------------------------

  const handleSubmitRole = async (event) => {
    event.preventDefault();

    if (!selectedAccountId || !validateForm()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
    };

    try {
      if (editingRoleId) {
        payload.status = form.status;

        await dispatch(
          updateRole({
            accountId: selectedAccountId,
            roleId: editingRoleId,
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Role updated successfully.",
        });
      } else {
        payload.code = form.code.trim().toUpperCase();

        await dispatch(
          createRole({
            accountId: selectedAccountId,
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Role created successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingRoleId("");
      setForm(INITIAL_FORM);
      setFormErrors({});
      setSearch("");

      await loadRoles(selectedAccountId, page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Delete Role
  // ---------------------------------------------------------------------------

  const handleOpenDeleteModal = (role) => {
    if (role.isSystem) {
      showToast({
        type: "error",
        message: "System roles cannot be deleted.",
      });
      return;
    }

    setRoleToDelete(role);
    setIsDeleteOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleting) return;

    setIsDeleteOpen(false);
    setRoleToDelete(null);
  };

  const handleDeleteRole = async () => {
    const roleId = getId(roleToDelete);

    if (!selectedAccountId || !roleId) return;

    try {
      await dispatch(
        deleteRole({
          accountId: selectedAccountId,
          roleId,
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Role deleted successfully.",
      });

      setIsDeleteOpen(false);
      setRoleToDelete(null);

      await loadRoles(selectedAccountId, page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };
  // ---------------------------------------------------------------------------
  // Retry
  // ---------------------------------------------------------------------------

  const handleRetry = async () => {
    try {
      if (accountsError) {
        await dispatch(fetchAccounts({ page: 1, limit: 100 })).unwrap();
        return;
      }

      await loadRoles(selectedAccountId, page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = useMemo(
    () => [
      {
        key: "name",
        label: "Role Name",
      },
      {
        key: "code",
        label: "Role Code",
      },
      {
        key: "description",
        label: "Description",
        render: (row) => row.description || "-",
      },
      {
        key: "isSystem",
        label: "Type",
        render: (row) => (
          <Badge variant={row.isSystem ? "info" : "neutral"}>
            {row.isSystem ? "System" : "Custom"}
          </Badge>
        ),
      },
      {
        key: "status",
        label: "Status",
        render: (row) => (
          <Badge variant={row.status === "ACTIVE" ? "success" : "neutral"}>
            {row.status}
          </Badge>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="role-page__row-actions">
            <Button
              size="small"
              variant="secondary"
              onClick={() => handleViewRole(row)}
            >
              View
            </Button>

            <Button
              size="small"
              variant="outline"
              disabled={row.isSystem}
              onClick={() => handleEditRole(row)}
            >
              Edit
            </Button>
            <Button
              size="small"
              variant="secondary"
              disabled={row.isSystem}
              onClick={() => handleOpenDeleteModal(row)}
            >
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [handleViewRole, handleEditRole],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="role-page">
        <PageHeader
          title="Roles"
          description="Manage roles and access levels for your accounts."
          actions={
            <Button onClick={openCreateModal} disabled={!selectedAccountId}>
              Create Role
            </Button>
          }
        />

        <section className="role-page__account-selector">
          <Select
            label="Select Account"
            name="accountId"
            value={selectedAccountId}
            onChange={handleAccountChange}
            options={accountOptions}
            placeholder="Select an account"
            disabled={accountsLoading || accounts.length === 0}
            required
          />

          {accountsError && !accountsLoading && (
            <div className="role-page__error">
              <p>{getErrorMessage(accountsError)}</p>
              <Button variant="secondary" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          )}

          {!accountsLoading && accounts.length === 0 && !accountsError && (
            <p className="role-page__empty">
              No accounts found. Create an account first.
            </p>
          )}
        </section>

        {selectedAccountId && (
          <>
            <Grid columns={3} gap={16}>
              <GridItem>
                <SummaryCard
                  title="Total Roles"
                  value={pagination?.total ?? 0}
                  description="Roles in selected account"
                />
              </GridItem>

              <GridItem>
                <SummaryCard
                  title="Active Roles"
                  value={activeCount}
                  description="Active roles on current page"
                />
              </GridItem>

              <GridItem>
                <SummaryCard
                  title="Inactive Roles"
                  value={inactiveCount}
                  description="Inactive roles on current page"
                />
              </GridItem>
            </Grid>

            <section className="role-page__table-section">
              {rolesError && !rolesLoading && (
                <div className="role-page__error">
                  <p>{getErrorMessage(rolesError)}</p>
                  <Button variant="secondary" onClick={handleRetry}>
                    Retry
                  </Button>
                </div>
              )}

              <Table
                title="Role List"
                columns={columns}
                data={filteredRoles}
                rowKey="id"
                loading={rolesLoading}
                emptyMessage={
                  search
                    ? "No roles match your search."
                    : "No roles found for this account."
                }
                pagination={pagination}
                onPageChange={(nextPage) => {
                  loadRoles(selectedAccountId, nextPage, limit);
                }}
                onLimitChange={(nextLimit) => {
                  loadRoles(selectedAccountId, 1, nextLimit);
                }}
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search current page..."
              />
            </section>
          </>
        )}

        {/* Create / Edit Modal */}

        <Modal
          isOpen={isFormOpen}
          onClose={closeFormModal}
          title={editingRoleId ? "Edit Role" : "Create Role"}
          size="medium"
          closeOnOverlayClick={false}
        >
          <form onSubmit={handleSubmitRole}>
            <div className="role-page__form">
              <Input
                label="Role Name"
                name="name"
                placeholder="Enter role name"
                value={form.name}
                onChange={handleFormChange}
                error={formErrors.name}
                required
                disabled={creating || updating || detailsLoading}
              />

              <Input
                label="Role Code"
                name="code"
                placeholder="e.g. SALES_MANAGER"
                value={form.code}
                onChange={handleFormChange}
                error={formErrors.code}
                required={!editingRoleId}
                disabled={Boolean(editingRoleId) || creating || updating}
              />

              <Input
                label="Description"
                name="description"
                placeholder="Enter role description"
                value={form.description}
                onChange={handleFormChange}
                error={formErrors.description}
                disabled={creating || updating || detailsLoading}
              />

              {editingRoleId && (
                <Select
                  label="Status"
                  name="status"
                  value={form.status}
                  onChange={handleFormChange}
                  options={[
                    { value: "ACTIVE", label: "Active" },
                    { value: "INACTIVE", label: "Inactive" },
                  ]}
                  disabled={creating || updating || detailsLoading}
                />
              )}
            </div>

            <div className="role-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeFormModal}
                disabled={creating || updating}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={creating || updating}
                loadingText="Saving..."
                disabled={creating || updating || detailsLoading}
              >
                {editingRoleId ? "Update Role" : "Create Role"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* View Role Modal */}

        <Modal
          isOpen={isViewOpen}
          onClose={closeViewModal}
          title="Role Details"
          size="medium"
          closeOnOverlayClick={false}
        >
          {detailsLoading ? (
            <p className="role-page__empty">Loading role details...</p>
          ) : viewRole ? (
            <div className="role-page__details">
              <div>
                <span>Role Name</span>
                <strong>{viewRole.name || "-"}</strong>
              </div>

              <div>
                <span>Role Code</span>
                <strong>{viewRole.code || "-"}</strong>
              </div>

              <div>
                <span>Description</span>
                <strong>{viewRole.description || "-"}</strong>
              </div>

              <div>
                <span>Type</span>
                <Badge variant={viewRole.isSystem ? "info" : "neutral"}>
                  {viewRole.isSystem ? "System" : "Custom"}
                </Badge>
              </div>

              <div>
                <span>Status</span>
                <Badge
                  variant={viewRole.status === "ACTIVE" ? "success" : "neutral"}
                >
                  {viewRole.status}
                </Badge>
              </div>
            </div>
          ) : (
            <p className="role-page__empty">Role details are unavailable.</p>
          )}

          <div className="role-page__modal-actions">
            <Button variant="secondary" onClick={closeViewModal}>
              Close
            </Button>
          </div>
        </Modal>
        {/* Delete Role Confirmation Modal */}

        <Modal
          isOpen={isDeleteOpen}
          onClose={closeDeleteModal}
          title="Delete Role"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="role-page__delete-confirmation">
            <p>Are you sure you want to delete this role?</p>

            <strong>{roleToDelete?.name || "-"}</strong>

            <p>This action cannot be undone.</p>

            <div className="role-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleDeleteRole}
                loading={deleting}
                loadingText="Deleting..."
                disabled={deleting}
              >
                Delete Role
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default RolePage;
