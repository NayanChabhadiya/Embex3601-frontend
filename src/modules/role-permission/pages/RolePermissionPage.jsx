import "../styles/role-permission.scss";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";

import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";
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

import { fetchRoles } from "../../role/store/role.thunks.js";
import {
  selectRoles,
  selectRoleListLoading,
  selectRoleListError,
} from "../../role/store/role.selectors.js";

import {
  fetchAvailablePermissions,
  assignPermission,
  fetchRolePermissions,
  updateRolePermission,
  removePermission,
} from "../store/role-permission.thunks.js";

import {
  selectAvailablePermissions,
  selectAvailablePermissionsLoading,
  selectAvailablePermissionsError,
  selectRolePermissions,
  selectRolePermissionPagination,
  selectRolePermissionListLoading,
  selectRolePermissionAssignLoading,
  selectRolePermissionUpdateLoading,
  selectRolePermissionRemoveLoading,
  selectRolePermissionListError,
} from "../store/role-permission.selectors.js";

import { resetRolePermissionState } from "../store/role-permission.slice.js";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getId = (item) => {
  const id = item?.id ?? item?._id ?? null;
  return id === null || id === undefined ? "" : String(id);
};

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const getPermissionFromMapping = (mapping) => {
  const permission = mapping?.permission ?? mapping?.permissionId ?? null;

  return permission && typeof permission === "object" ? permission : null;
};

const getPermissionIdFromMapping = (mapping) => {
  const permission = mapping?.permissionId;

  if (permission && typeof permission === "object") {
    return getId(permission);
  }

  return permission ? String(permission) : "";
};

// -----------------------------------------------------------------------------
// Role Permission Page
// -----------------------------------------------------------------------------

const RolePermissionPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Account State
  const accounts = useSelector(selectAccounts);
  const accountsLoading = useSelector(selectAccountListLoading);
  const accountsError = useSelector(selectAccountListError);

  // Role State
  const roles = useSelector(selectRoles);
  const rolesLoading = useSelector(selectRoleListLoading);
  const rolesError = useSelector(selectRoleListError);

  // Available Permission State (customer-accessible account-scoped API)
  const permissions = useSelector(selectAvailablePermissions);
  const permissionsLoading = useSelector(selectAvailablePermissionsLoading);
  const permissionsError = useSelector(selectAvailablePermissionsError);

  // Role Permission State
  const rolePermissions = useSelector(selectRolePermissions);
  const pagination = useSelector(selectRolePermissionPagination);

  const listLoading = useSelector(selectRolePermissionListLoading);
  const assigning = useSelector(selectRolePermissionAssignLoading);
  const updating = useSelector(selectRolePermissionUpdateLoading);
  const removing = useSelector(selectRolePermissionRemoveLoading);
  const listError = useSelector(selectRolePermissionListError);

  // Local State
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState("");

  const [selectedPermissionId, setSelectedPermissionId] = useState("");
  const [search, setSearch] = useState("");

  const [mappingToRemove, setMappingToRemove] = useState(null);
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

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
  // Role Options
  // ---------------------------------------------------------------------------

  const activeRoles = useMemo(
    () => roles.filter((role) => role.status === "ACTIVE"),
    [roles],
  );

  const roleOptions = useMemo(
    () =>
      activeRoles.map((role) => ({
        value: getId(role),
        label: `${role.name} (${role.code})`,
      })),
    [activeRoles],
  );

  const selectedRole = useMemo(
    () => roles.find((role) => getId(role) === selectedRoleId) ?? null,
    [roles, selectedRoleId],
  );

  const isSystemRole = Boolean(selectedRole?.isSystem);

  // ---------------------------------------------------------------------------
  // Permission Options
  // ---------------------------------------------------------------------------

  const assignedPermissionIds = useMemo(
    () =>
      new Set(
        rolePermissions.map((mapping) => getPermissionIdFromMapping(mapping)),
      ),
    [rolePermissions],
  );

  const availablePermissions = useMemo(
    () =>
      permissions.filter(
        (permission) =>
          permission.status === "ACTIVE" &&
          !assignedPermissionIds.has(getId(permission)),
      ),
    [permissions, assignedPermissionIds],
  );

  const permissionOptions = useMemo(
    () =>
      availablePermissions.map((permission) => ({
        value: getId(permission),
        label: `${permission.name} (${permission.code})`,
      })),
    [availablePermissions],
  );

  // ---------------------------------------------------------------------------
  // Load Initial Data
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(fetchAccounts({ page: 1, limit: 100 }));

    return () => {
      dispatch(resetRolePermissionState());
    };
  }, [dispatch]);

  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(getId(accounts[0]));
    }
  }, [accounts, selectedAccountId]);

  // ---------------------------------------------------------------------------
  // Load Available Permissions for Selected Account
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!selectedAccountId) return;

    dispatch(
      fetchAvailablePermissions({
        accountId: selectedAccountId,
        params: {
          page: 1,
          limit: 100,
        },
      }),
    );
  }, [dispatch, selectedAccountId]);

  // ---------------------------------------------------------------------------
  // Load Roles
  // ---------------------------------------------------------------------------

  useEffect(() => {
    setSelectedRoleId("");
    setSelectedPermissionId("");
    setSearch("");

    if (!selectedAccountId) return;

    dispatch(
      fetchRoles({
        accountId: selectedAccountId,
        params: {
          page: 1,
          limit: 100,
        },
      }),
    );
  }, [dispatch, selectedAccountId]);

  useEffect(() => {
    if (!selectedAccountId || selectedRoleId || activeRoles.length === 0) {
      return;
    }

    setSelectedRoleId(getId(activeRoles[0]));
  }, [selectedAccountId, selectedRoleId, activeRoles]);

  // ---------------------------------------------------------------------------
  // Load Role Permissions
  // ---------------------------------------------------------------------------

  const loadRolePermissions = useCallback(
    (accountId, roleId, targetPage = 1, targetLimit = 20) => {
      if (!accountId || !roleId) return Promise.resolve();

      return dispatch(
        fetchRolePermissions({
          accountId,
          roleId,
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
    if (selectedAccountId && selectedRoleId) {
      setSearch("");
      setSelectedPermissionId("");
      loadRolePermissions(selectedAccountId, selectedRoleId, 1, 20);
    }
  }, [selectedAccountId, selectedRoleId, loadRolePermissions]);

  // ---------------------------------------------------------------------------
  // Account Change
  // ---------------------------------------------------------------------------

  const handleAccountChange = (event) => {
    setSelectedAccountId(event.target.value);
    setSelectedRoleId("");
    setSelectedPermissionId("");
    setSearch("");
    dispatch(resetRolePermissionState());
  };

  // ---------------------------------------------------------------------------
  // Role Change
  // ---------------------------------------------------------------------------

  const handleRoleChange = (event) => {
    setSelectedRoleId(event.target.value);
    setSelectedPermissionId("");
    setSearch("");
  };

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const filteredRolePermissions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return rolePermissions;

    return rolePermissions.filter((mapping) => {
      const permission = getPermissionFromMapping(mapping);

      return [
        permission?.code,
        permission?.name,
        permission?.module,
        permission?.resource,
        permission?.action,
        mapping.status,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue),
      );
    });
  }, [rolePermissions, search]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const activeCount = rolePermissions.filter(
    (mapping) => mapping.status === "ACTIVE",
  ).length;

  const inactiveCount = rolePermissions.filter(
    (mapping) => mapping.status === "INACTIVE",
  ).length;

  // ---------------------------------------------------------------------------
  // Assign Permission
  // ---------------------------------------------------------------------------

  const handleAssignPermission = async () => {
    if (!selectedAccountId || !selectedRoleId || !selectedPermissionId) {
      showToast({
        type: "error",
        message: "Please select a permission.",
      });
      return;
    }

    if (isSystemRole) {
      showToast({
        type: "error",
        message: "System role permissions cannot be modified.",
      });
      return;
    }

    try {
      await dispatch(
        assignPermission({
          accountId: selectedAccountId,
          roleId: selectedRoleId,
          permissionId: selectedPermissionId,
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Permission assigned successfully.",
      });

      setSelectedPermissionId("");

      await loadRolePermissions(
        selectedAccountId,
        selectedRoleId,
        page,
        limit,
      ).unwrap();

      dispatch(
        fetchAvailablePermissions({
          accountId: selectedAccountId,
          params: { page: 1, limit: 100 },
        }),
      );
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Toggle Permission Status
  // ---------------------------------------------------------------------------

  const handleToggleStatus = async (mapping) => {
    const mappingId = getId(mapping);

    if (!mappingId || !selectedAccountId || isSystemRole) return;

    const nextStatus = mapping.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const permission = getPermissionFromMapping(mapping);

    if (nextStatus === "ACTIVE" && permission?.status !== "ACTIVE") {
      showToast({
        type: "error",
        message: "Inactive master permissions cannot be activated.",
      });
      return;
    }

    try {
      await dispatch(
        updateRolePermission({
          accountId: selectedAccountId,
          mappingId,
          payload: {
            status: nextStatus,
          },
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Permission status updated successfully.",
      });

      await loadRolePermissions(
        selectedAccountId,
        selectedRoleId,
        page,
        limit,
      ).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Remove Permission
  // ---------------------------------------------------------------------------

  const openRemoveModal = (mapping) => {
    if (isSystemRole) return;

    setMappingToRemove(mapping);
    setIsRemoveOpen(true);
  };

  const closeRemoveModal = () => {
    if (removing) return;

    setIsRemoveOpen(false);
    setMappingToRemove(null);
  };

  const handleRemovePermission = async () => {
    const mappingId = getId(mappingToRemove);

    if (!mappingId || !selectedAccountId) return;

    try {
      await dispatch(
        removePermission({
          accountId: selectedAccountId,
          mappingId,
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Permission removed successfully.",
      });

      setIsRemoveOpen(false);
      setMappingToRemove(null);

      await loadRolePermissions(
        selectedAccountId,
        selectedRoleId,
        page,
        limit,
      ).unwrap();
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

  const handleRetry = () => {
    if (!selectedAccountId) {
      dispatch(fetchAccounts({ page: 1, limit: 100 }));
      return;
    }

    dispatch(
      fetchAvailablePermissions({
        accountId: selectedAccountId,
        params: {
          page: 1,
          limit: 100,
        },
      }),
    );

    if (!selectedRoleId) {
      dispatch(
        fetchRoles({
          accountId: selectedAccountId,
          params: {
            page: 1,
            limit: 100,
          },
        }),
      );
      return;
    }

    loadRolePermissions(selectedAccountId, selectedRoleId, page, limit);
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = useMemo(
    () => [
      {
        key: "permissionCode",
        label: "Permission Code",
        render: (row) => getPermissionFromMapping(row)?.code || "-",
      },
      {
        key: "permissionName",
        label: "Permission Name",
        render: (row) => getPermissionFromMapping(row)?.name || "-",
      },
      {
        key: "module",
        label: "Module",
        render: (row) => getPermissionFromMapping(row)?.module || "-",
      },
      {
        key: "resource",
        label: "Resource",
        render: (row) => getPermissionFromMapping(row)?.resource || "-",
      },
      {
        key: "action",
        label: "Action",
        render: (row) => getPermissionFromMapping(row)?.action || "-",
      },
      {
        key: "status",
        label: "Mapping Status",
        render: (row) => (
          <Badge variant={row.status === "ACTIVE" ? "success" : "neutral"}>
            {row.status}
          </Badge>
        ),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => {
          const permission = getPermissionFromMapping(row);

          return (
            <div className="role-permission-page__row-actions">
              <Button
                size="small"
                variant="secondary"
                disabled={
                  isSystemRole ||
                  updating ||
                  removing ||
                  (row.status === "INACTIVE" && permission?.status !== "ACTIVE")
                }
                onClick={() => handleToggleStatus(row)}
              >
                {row.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </Button>

              <Button
                size="small"
                variant="secondary"
                disabled={isSystemRole || removing || updating}
                onClick={() => openRemoveModal(row)}
              >
                Remove
              </Button>
            </div>
          );
        },
      },
    ],
    [isSystemRole, updating, removing],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="role-permission-page">
        <PageHeader
          title="Role Permissions"
          description="Manage permissions assigned to account roles."
        />

        {/* Account and Role Selection */}

        <section className="role-permission-page__selectors">
          <Select
            label="Select Account"
            name="accountId"
            value={selectedAccountId}
            onChange={handleAccountChange}
            options={accountOptions}
            placeholder="Select account"
            disabled={accountsLoading || accounts.length === 0}
            required
          />

          <Select
            label="Select Role"
            name="roleId"
            value={selectedRoleId}
            onChange={handleRoleChange}
            options={roleOptions}
            placeholder="Select role"
            disabled={
              !selectedAccountId || rolesLoading || roleOptions.length === 0
            }
            required
          />
        </section>

        {accountsError && !accountsLoading && (
          <div className="role-permission-page__error">
            <p>{getErrorMessage(accountsError)}</p>
            <Button variant="secondary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        )}

        {rolesError && !rolesLoading && selectedAccountId && (
          <div className="role-permission-page__error">
            <p>{getErrorMessage(rolesError)}</p>
            <Button variant="secondary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        )}

        {!accountsLoading && accounts.length === 0 && !accountsError && (
          <p className="role-permission-page__empty">
            No accounts found. Create an account first.
          </p>
        )}

        {selectedAccountId && !rolesLoading && roleOptions.length === 0 && (
          <p className="role-permission-page__empty">
            No active roles found for this account.
          </p>
        )}

        {selectedRoleId && (
          <>
            {/* Selected Role Information */}

            <section className="role-permission-page__role-info">
              <div>
                <strong>{selectedRole?.name || "-"}</strong>
              </div>

              <div>
                <span>Role Code: {selectedRole?.code || "-"}</span>
              </div>

              <div>
                <Badge variant={isSystemRole ? "info" : "neutral"}>
                  {isSystemRole ? "System Role" : "Custom Role"}
                </Badge>

                {isSystemRole && (
                  <p className="role-permission-page__empty">
                    System role permissions cannot be modified.
                  </p>
                )}
              </div>
            </section>

            {/* Summary */}

            <Grid columns={3} gap={16}>
              <GridItem>
                <SummaryCard
                  title="Total Permissions"
                  value={pagination?.total ?? 0}
                  description="Assigned to selected role"
                />
              </GridItem>

              <GridItem>
                <SummaryCard
                  title="Active Permissions"
                  value={activeCount}
                  description="Active on current page"
                />
              </GridItem>

              <GridItem>
                <SummaryCard
                  title="Inactive Permissions"
                  value={inactiveCount}
                  description="Inactive on current page"
                />
              </GridItem>
            </Grid>

            {/* Assign Permission */}

            <section className="role-permission-page__assign-section">
              <Select
                label="Select Permission"
                name="permissionId"
                value={selectedPermissionId}
                onChange={(event) =>
                  setSelectedPermissionId(event.target.value)
                }
                options={permissionOptions}
                placeholder={
                  permissionsLoading
                    ? "Loading permissions..."
                    : "Select permission to assign"
                }
                disabled={
                  isSystemRole ||
                  permissionsLoading ||
                  assigning ||
                  permissionOptions.length === 0
                }
              />

              <Button
                onClick={handleAssignPermission}
                loading={assigning}
                loadingText="Assigning..."
                disabled={
                  isSystemRole ||
                  !selectedPermissionId ||
                  assigning ||
                  permissionsLoading
                }
              >
                Assign Permission
              </Button>

              {!permissionsLoading && permissionOptions.length === 0 && (
                <p className="role-permission-page__empty">
                  No available active permissions to assign.
                </p>
              )}

              {permissionsError && !permissionsLoading && (
                <div className="role-permission-page__error">
                  <p>{getErrorMessage(permissionsError)}</p>
                  <Button variant="secondary" onClick={handleRetry}>
                    Retry
                  </Button>
                </div>
              )}
            </section>

            {/* Assigned Permissions */}

            <section className="role-permission-page__table-section">
              {listError && !listLoading && (
                <div className="role-permission-page__error">
                  <p>{getErrorMessage(listError)}</p>
                  <Button variant="secondary" onClick={handleRetry}>
                    Retry
                  </Button>
                </div>
              )}

              <Table
                title="Assigned Permissions"
                columns={columns}
                data={filteredRolePermissions}
                rowKey="id"
                loading={listLoading}
                emptyMessage={
                  search
                    ? "No permissions match your search."
                    : "No permissions assigned to this role."
                }
                pagination={pagination}
                onPageChange={(nextPage) =>
                  loadRolePermissions(
                    selectedAccountId,
                    selectedRoleId,
                    nextPage,
                    limit,
                  )
                }
                onLimitChange={(nextLimit) =>
                  loadRolePermissions(
                    selectedAccountId,
                    selectedRoleId,
                    1,
                    nextLimit,
                  )
                }
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder="Search assigned permissions..."
              />
            </section>
          </>
        )}

        {/* Remove Permission Confirmation */}

        <Modal
          isOpen={isRemoveOpen}
          onClose={closeRemoveModal}
          title="Remove Permission"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="role-permission-page__confirmation">
            <p>
              Are you sure you want to remove this permission from the role?
            </p>

            <strong>
              {getPermissionFromMapping(mappingToRemove)?.name || "-"}
            </strong>

            <div className="role-permission-page__modal-actions">
              <Button
                variant="secondary"
                onClick={closeRemoveModal}
                disabled={removing}
              >
                Cancel
              </Button>

              <Button
                onClick={handleRemovePermission}
                loading={removing}
                loadingText="Removing..."
                disabled={removing}
              >
                Remove Permission
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default RolePermissionPage;
