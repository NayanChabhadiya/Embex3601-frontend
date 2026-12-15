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

// Active Account
import {
  selectActiveAccount,
  selectActiveAccountId,
  selectIsActiveAccountLoading,
} from "../../active-account/store/active-account.selectors.js";

// Authentication
import { selectCurrentUser } from "../../identity/auth/store/auth.selectors.js";

// Roles
import { fetchRoles } from "../../role/store/role.thunks.js";
import {
  selectRoles,
  selectRoleListLoading,
  selectRoleListError,
} from "../../role/store/role.selectors.js";

// Membership
import {
  searchEligibleCustomer,
  createMembership,
  fetchMemberships,
  getMembershipById,
  updateMembership,
  revokeMembership,
} from "../store/account-membership.thunks.js";

import {
  selectMemberships,
  selectSelectedMembership,
  selectSearchedUser,
  selectMembershipPagination,
  selectMembershipListLoading,
  selectMembershipSearchUserLoading,
  selectMembershipCreateLoading,
  selectMembershipDetailsLoading,
  selectMembershipUpdateLoading,
  selectMembershipRevokeLoading,
  selectMembershipListError,
  selectMembershipSearchUserError,
} from "../store/account-membership.selectors.js";

import {
  setMembershipAccountId,
  clearSearchedUser,
  clearSelectedMembership,
  clearMembershipError,
  resetAccountMembershipState,
} from "../store/account-membership.slice.js";

import "../styles/account-membership.scss";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const MEMBERSHIP_STATUS = Object.freeze({
  ACTIVE: "ACTIVE",
  INVITED: "INVITED",
  SUSPENDED: "SUSPENDED",
  REVOKED: "REVOKED",
});

const ROLE_CODE = Object.freeze({
  OWNER: "OWNER",
  ADMIN: "ADMIN",
});

const INITIAL_CREATE_FORM = {
  email: "",
  roleId: "",
};

const INITIAL_EDIT_FORM = {
  roleId: "",
  status: MEMBERSHIP_STATUS.ACTIVE,
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getId = (item) => {
  const id = item?.id ?? item?._id ?? null;
  return id === null || id === undefined ? "" : String(id);
};

const getReferenceId = (value) => {
  if (value === null || value === undefined) return "";

  if (typeof value === "string") return value;

  if (typeof value === "object") {
    return String(value._id ?? value.id ?? value);
  }

  return String(value);
};

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const getUserName = (user) => {
  if (!user) return "-";

  return (
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "-"
  );
};

const getRoleName = (role) => {
  if (!role) return "-";

  if (typeof role === "string") return role;

  return role.name || role.code || "-";
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusVariant = (status) => {
  switch (status) {
    case MEMBERSHIP_STATUS.ACTIVE:
      return "success";

    case MEMBERSHIP_STATUS.SUSPENDED:
      return "warning";

    case MEMBERSHIP_STATUS.INVITED:
      return "info";

    default:
      return "neutral";
  }
};

// -----------------------------------------------------------------------------
// Account Membership Page
// -----------------------------------------------------------------------------

const AccountMembershipPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Active Account & Authentication
  // ---------------------------------------------------------------------------

  const activeAccount = useSelector(selectActiveAccount);
  const activeAccountId = useSelector(selectActiveAccountId);
  const activeAccountLoading = useSelector(selectIsActiveAccountLoading);
  const currentUser = useSelector(selectCurrentUser);

  const currentUserId = getId(currentUser);

  const isAccountOwner =
    Boolean(activeAccount?.ownerUserId) &&
    String(activeAccount.ownerUserId) === currentUserId;

  // ---------------------------------------------------------------------------
  // Role State
  // ---------------------------------------------------------------------------

  const roles = useSelector(selectRoles);
  const rolesLoading = useSelector(selectRoleListLoading);
  const rolesError = useSelector(selectRoleListError);

  // ---------------------------------------------------------------------------
  // Membership State
  // ---------------------------------------------------------------------------

  const memberships = useSelector(selectMemberships);
  const searchedUser = useSelector(selectSearchedUser);
  const pagination = useSelector(selectMembershipPagination);

  const listLoading = useSelector(selectMembershipListLoading);
  const searchUserLoading = useSelector(selectMembershipSearchUserLoading);
  const creating = useSelector(selectMembershipCreateLoading);
  const detailsLoading = useSelector(selectMembershipDetailsLoading);
  const updating = useSelector(selectMembershipUpdateLoading);
  const revoking = useSelector(selectMembershipRevokeLoading);

  const listError = useSelector(selectMembershipListError);
  const searchUserError = useSelector(selectMembershipSearchUserError);

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [search, setSearch] = useState("");

  const [createForm, setCreateForm] = useState(INITIAL_CREATE_FORM);
  const [createFormErrors, setCreateFormErrors] = useState({});

  const [editForm, setEditForm] = useState(INITIAL_EDIT_FORM);
  const [editFormErrors, setEditFormErrors] = useState({});

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isRevokeOpen, setIsRevokeOpen] = useState(false);

  const [editingMembershipId, setEditingMembershipId] = useState("");
  const [membershipToRevoke, setMembershipToRevoke] = useState(null);
  const [viewMembership, setViewMembership] = useState(null);

  const page = pagination?.page || 1;
  const limit = pagination?.limit || 10;

  // ---------------------------------------------------------------------------
  // Role Options
  // ---------------------------------------------------------------------------

  const roleOptions = useMemo(
    () =>
      roles
        .filter((role) => {
          if (role.status !== "ACTIVE") return false;

          if (role.code === ROLE_CODE.OWNER) return false;

          if (role.isSystem && role.code !== ROLE_CODE.ADMIN) return false;

          if (role.code === ROLE_CODE.ADMIN && !isAccountOwner) return false;

          return true;
        })
        .map((role) => ({
          value: getId(role),
          label: `${role.name} (${role.code})`,
        })),
    [roles, isAccountOwner],
  );

  // ---------------------------------------------------------------------------
  // Load Account Data
  // ---------------------------------------------------------------------------

  const loadMemberships = useCallback(
    (accountId, targetPage = 1, targetLimit = 10) => {
      if (!accountId) return Promise.resolve();

      return dispatch(
        fetchMemberships({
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
    if (!activeAccountId) {
      dispatch(resetAccountMembershipState());
      return;
    }

    dispatch(setMembershipAccountId(activeAccountId));

    loadMemberships(activeAccountId, 1, 10);

    dispatch(
      fetchRoles({
        accountId: activeAccountId,
        params: {
          page: 1,
          limit: 100,
        },
      }),
    );
  }, [activeAccountId, dispatch, loadMemberships]);

  // ---------------------------------------------------------------------------
  // Account Context Cleanup
  // ---------------------------------------------------------------------------

  useEffect(() => {
    return () => {
      dispatch(resetAccountMembershipState());
    };
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Role Options Validation
  // ---------------------------------------------------------------------------

  const selectedRoleIsAvailable = useMemo(
    () => roleOptions.some((role) => role.value === editForm.roleId),
    [roleOptions, editForm.roleId],
  );

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const handleSearchChange = (event) => {
    setCreateForm((current) => ({
      ...current,
      email: event.target.value,
    }));

    setCreateFormErrors((current) => ({
      ...current,
      email: "",
    }));

    dispatch(clearSearchedUser());
  };

  const handleSearchUser = async () => {
    const email = createForm.email.trim().toLowerCase();

    if (!activeAccountId) return;

    if (!email) {
      setCreateFormErrors({
        email: "Email address is required.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setCreateFormErrors({
        email: "Enter a valid email address.",
      });
      return;
    }

    setCreateFormErrors({});

    try {
      await dispatch(
        searchEligibleCustomer({
          accountId: activeAccountId,
          email,
        }),
      ).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Create Membership
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    if (!activeAccountId) return;

    setCreateForm(INITIAL_CREATE_FORM);
    setCreateFormErrors({});
    dispatch(clearSearchedUser());
    setIsCreateOpen(true);
  };

  const closeCreateModal = () => {
    if (creating || searchUserLoading) return;

    setIsCreateOpen(false);
    setCreateForm(INITIAL_CREATE_FORM);
    setCreateFormErrors({});
    dispatch(clearSearchedUser());
  };

  const handleCreateRoleChange = (event) => {
    setCreateForm((current) => ({
      ...current,
      roleId: event.target.value,
    }));

    setCreateFormErrors((current) => ({
      ...current,
      roleId: "",
    }));
  };

  const validateCreateForm = () => {
    const errors = {};

    if (!searchedUser) {
      errors.email = "Search and verify a customer before continuing.";
    }

    if (!createForm.roleId) {
      errors.roleId = "Please select a role.";
    }

    setCreateFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleCreateMembership = async (event) => {
    event.preventDefault();

    if (!activeAccountId || !validateCreateForm()) return;

    const userId = getId(searchedUser);

    if (!userId) {
      showToast({
        type: "error",
        message: "The searched customer information is invalid.",
      });
      return;
    }

    try {
      await dispatch(
        createMembership({
          accountId: activeAccountId,
          payload: {
            userId,
            roleId: createForm.roleId,
          },
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Account member added successfully.",
      });

      setIsCreateOpen(false);
      setCreateForm(INITIAL_CREATE_FORM);
      setCreateFormErrors({});
      dispatch(clearSearchedUser());

      await loadMemberships(activeAccountId, page, limit);
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // View Membership
  // ---------------------------------------------------------------------------

  const handleViewMembership = async (membership) => {
    const membershipId = getId(membership);

    if (!activeAccountId || !membershipId) return;

    setViewMembership(null);
    setIsViewOpen(true);

    try {
      const response = await dispatch(
        getMembershipById({
          accountId: activeAccountId,
          membershipId,
        }),
      ).unwrap();

      setViewMembership(response?.data ?? null);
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
    setViewMembership(null);
    dispatch(clearSelectedMembership());
  };

  // ---------------------------------------------------------------------------
  // Edit Membership
  // ---------------------------------------------------------------------------

  const handleOpenEdit = (membership) => {
    const membershipId = getId(membership);

    if (!membershipId) return;

    const roleId =
      typeof membership.roleId === "object"
        ? getId(membership.roleId)
        : String(membership.roleId || "");

    setEditingMembershipId(membershipId);
    setEditForm({
      roleId,
      status: membership.status || MEMBERSHIP_STATUS.ACTIVE,
    });
    setEditFormErrors({});
    dispatch(clearMembershipError("update"));
    setIsEditOpen(true);
  };

  const closeEditModal = () => {
    if (updating) return;

    setIsEditOpen(false);
    setEditingMembershipId("");
    setEditForm(INITIAL_EDIT_FORM);
    setEditFormErrors({});
  };

  const handleEditFormChange = (event) => {
    const { name, value } = event.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));

    setEditFormErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  const validateEditForm = () => {
    const errors = {};

    if (!editForm.roleId) {
      errors.roleId = "Please select a role.";
    }

    if (
      ![MEMBERSHIP_STATUS.ACTIVE, MEMBERSHIP_STATUS.SUSPENDED].includes(
        editForm.status,
      )
    ) {
      errors.status = "Select a valid membership status.";
    }

    setEditFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleUpdateMembership = async (event) => {
    event.preventDefault();

    if (!activeAccountId || !editingMembershipId || !validateEditForm()) {
      return;
    }

    try {
      await dispatch(
        updateMembership({
          accountId: activeAccountId,
          membershipId: editingMembershipId,
          payload: {
            roleId: editForm.roleId,
            status: editForm.status,
          },
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Account membership updated successfully.",
      });

      setIsEditOpen(false);
      setEditingMembershipId("");
      setEditForm(INITIAL_EDIT_FORM);

      await loadMemberships(activeAccountId, page, limit);
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Revoke Membership
  // ---------------------------------------------------------------------------

  const handleOpenRevoke = (membership) => {
    setMembershipToRevoke(membership);
    setIsRevokeOpen(true);
  };

  const closeRevokeModal = () => {
    if (revoking) return;

    setIsRevokeOpen(false);
    setMembershipToRevoke(null);
  };

  const handleRevokeMembership = async () => {
    const membershipId = getId(membershipToRevoke);

    if (!activeAccountId || !membershipId) return;

    try {
      await dispatch(
        revokeMembership({
          accountId: activeAccountId,
          membershipId,
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Account membership revoked successfully.",
      });

      setIsRevokeOpen(false);
      setMembershipToRevoke(null);

      await loadMemberships(activeAccountId, page, limit);
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Search Current Page
  // ---------------------------------------------------------------------------

  const filteredMemberships = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return memberships;

    return memberships.filter((membership) => {
      const user = membership.userId;
      const role = membership.roleId;

      return [
        getUserName(user),
        user?.email,
        getRoleName(role),
        role?.code,
        membership.status,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue),
      );
    });
  }, [memberships, search]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const activeCount = memberships.filter(
    (membership) => membership.status === MEMBERSHIP_STATUS.ACTIVE,
  ).length;

  const suspendedCount = memberships.filter(
    (membership) => membership.status === MEMBERSHIP_STATUS.SUSPENDED,
  ).length;

  const invitedCount = memberships.filter(
    (membership) => membership.status === MEMBERSHIP_STATUS.INVITED,
  ).length;

  // ---------------------------------------------------------------------------
  // Retry
  // ---------------------------------------------------------------------------

  const handleRetry = () => {
    if (!activeAccountId) return;

    loadMemberships(activeAccountId, page, limit);

    dispatch(
      fetchRoles({
        accountId: activeAccountId,
        params: {
          page: 1,
          limit: 100,
        },
      }),
    );
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = [
    {
      key: "user",
      label: "Member",
      render: (row) => (
        <div className="account-membership-page__member">
          <strong>{getUserName(row.userId)}</strong>
          <span>{row.userId?.email || "-"}</span>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <div className="account-membership-page__role">
          <strong>{getRoleName(row.roleId)}</strong>
          {row.roleId?.code && <span>{row.roleId.code}</span>}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge variant={getStatusVariant(row.status)}>{row.status}</Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Added On",
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => {
        const ownerUserId = getReferenceId(activeAccount?.ownerUserId);
        const memberUserId = getReferenceId(row.userId);

        const isOwnerMembership =
          Boolean(ownerUserId) &&
          Boolean(memberUserId) &&
          ownerUserId === memberUserId;

        return (
          <div className="account-membership-page__row-actions">
            <Button
              size="small"
              variant="secondary"
              onClick={() => handleViewMembership(row)}
            >
              View
            </Button>

            {!isOwnerMembership && (
              <>
                <Button
                  size="small"
                  variant="outline"
                  disabled={
                    row.status === MEMBERSHIP_STATUS.REVOKED ||
                    row.status === MEMBERSHIP_STATUS.INVITED
                  }
                  onClick={() => handleOpenEdit(row)}
                >
                  Edit
                </Button>

                <Button
                  size="small"
                  variant="secondary"
                  disabled={
                    row.status === MEMBERSHIP_STATUS.REVOKED ||
                    row.status === MEMBERSHIP_STATUS.INVITED
                  }
                  onClick={() => handleOpenRevoke(row)}
                >
                  Revoke
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (activeAccountLoading) {
    return (
      <PageContainer>
        <div className="account-membership-page__empty">
          Loading active account...
        </div>
      </PageContainer>
    );
  }

  if (!activeAccountId || !activeAccount) {
    return (
      <PageContainer>
        <div className="account-membership-page">
          <PageHeader
            title="Account Members"
            description="Manage users who can access your account."
          />

          <div className="account-membership-page__empty">
            <h3>No active account selected</h3>
            <p>Select an active account before managing account members.</p>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="account-membership-page">
        <PageHeader
          title="Account Members"
          description={`Manage members and access roles for ${activeAccount.name || "your active account"}.`}
          actions={
            <Button
              onClick={openCreateModal}
              disabled={roleOptions.length === 0}
            >
              Add Member
            </Button>
          }
        />

        <section className="account-membership-page__account-info">
          <div>
            <span>Active Account</span>
            <strong>{activeAccount.name || "-"}</strong>
          </div>

          <div>
            <span>Account Code</span>
            <strong>{activeAccount.code || "-"}</strong>
          </div>

          <div>
            <span>Access Level</span>
            <Badge variant={isAccountOwner ? "success" : "info"}>
              {isAccountOwner ? "Owner" : "Administrator"}
            </Badge>
          </div>
        </section>

        <Grid columns={4} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Members"
              value={pagination?.total ?? 0}
              description="Members in this account"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active"
              value={activeCount}
              description="Active on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Suspended"
              value={suspendedCount}
              description="Suspended on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Invited"
              value={invitedCount}
              description="Invited on current page"
            />
          </GridItem>
        </Grid>

        {rolesError && (
          <div className="account-membership-page__error">
            <p>{getErrorMessage(rolesError)}</p>
            <Button variant="secondary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        )}

        {listError && !listLoading && (
          <div className="account-membership-page__error">
            <p>{getErrorMessage(listError)}</p>
            <Button variant="secondary" onClick={handleRetry}>
              Retry
            </Button>
          </div>
        )}

        {!rolesLoading && roleOptions.length === 0 && (
          <div className="account-membership-page__notice">
            No assignable active roles are available for this account.
          </div>
        )}

        <section className="account-membership-page__table-section">
          <Table
            title="Membership List"
            columns={columns}
            data={filteredMemberships}
            rowKey="id"
            loading={listLoading}
            emptyMessage={
              search
                ? "No memberships match your search."
                : "No members found for this account."
            }
            pagination={pagination}
            onPageChange={(nextPage) => {
              loadMemberships(activeAccountId, nextPage, limit);
            }}
            onLimitChange={(nextLimit) => {
              loadMemberships(activeAccountId, 1, nextLimit);
            }}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search current page..."
          />
        </section>

        {/* ----------------------------------------------------------------- */}
        {/* Add Member Modal */}
        {/* ----------------------------------------------------------------- */}

        <Modal
          isOpen={isCreateOpen}
          onClose={closeCreateModal}
          title="Add Account Member"
          size="medium"
          closeOnOverlayClick={false}
        >
          <form onSubmit={handleCreateMembership}>
            <div className="account-membership-page__form">
              <div className="account-membership-page__search-user">
                <Input
                  label="Customer Email"
                  name="email"
                  type="email"
                  placeholder="Enter registered customer email"
                  value={createForm.email}
                  onChange={handleSearchChange}
                  error={createFormErrors.email || searchUserError}
                  disabled={creating || searchUserLoading}
                  required
                />

                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleSearchUser}
                  loading={searchUserLoading}
                  disabled={searchUserLoading || creating}
                >
                  Search Customer
                </Button>
              </div>

              {searchedUser && (
                <div className="account-membership-page__searched-user">
                  <Badge variant="success">Customer Verified</Badge>

                  <strong>{getUserName(searchedUser)}</strong>

                  <span>{searchedUser.email}</span>
                </div>
              )}

              <Select
                label="Assign Role"
                name="roleId"
                value={createForm.roleId}
                onChange={handleCreateRoleChange}
                options={roleOptions}
                placeholder="Select a role"
                disabled={creating || rolesLoading || roleOptions.length === 0}
                required
              />

              {createFormErrors.roleId && (
                <p className="account-membership-page__field-error">
                  {createFormErrors.roleId}
                </p>
              )}

              <p className="account-membership-page__hint">
                Only eligible, verified customer accounts can be added.
              </p>
            </div>

            <div className="account-membership-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeCreateModal}
                disabled={creating || searchUserLoading}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={creating}
                disabled={creating || searchUserLoading || !searchedUser}
              >
                Add Member
              </Button>
            </div>
          </form>
        </Modal>

        {/* ----------------------------------------------------------------- */}
        {/* Edit Membership Modal */}
        {/* ----------------------------------------------------------------- */}

        <Modal
          isOpen={isEditOpen}
          onClose={closeEditModal}
          title="Edit Membership"
          size="medium"
          closeOnOverlayClick={false}
        >
          <form onSubmit={handleUpdateMembership}>
            <div className="account-membership-page__form">
              <Select
                label="Role"
                name="roleId"
                value={editForm.roleId}
                onChange={handleEditFormChange}
                options={roleOptions}
                placeholder="Select a role"
                disabled={updating || rolesLoading}
                required
              />

              {editFormErrors.roleId && (
                <p className="account-membership-page__field-error">
                  {editFormErrors.roleId}
                </p>
              )}

              {!selectedRoleIsAvailable && editForm.roleId && (
                <p className="account-membership-page__field-error">
                  The existing role is not available for assignment.
                </p>
              )}

              <Select
                label="Membership Status"
                name="status"
                value={editForm.status}
                onChange={handleEditFormChange}
                options={[
                  {
                    value: MEMBERSHIP_STATUS.ACTIVE,
                    label: "Active",
                  },
                  {
                    value: MEMBERSHIP_STATUS.SUSPENDED,
                    label: "Suspended",
                  },
                ]}
                disabled={updating}
                required
              />

              {editFormErrors.status && (
                <p className="account-membership-page__field-error">
                  {editFormErrors.status}
                </p>
              )}
            </div>

            <div className="account-membership-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeEditModal}
                disabled={updating}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={updating}
                disabled={updating || !selectedRoleIsAvailable}
              >
                Update Membership
              </Button>
            </div>
          </form>
        </Modal>

        {/* ----------------------------------------------------------------- */}
        {/* View Membership Modal */}
        {/* ----------------------------------------------------------------- */}

        <Modal
          isOpen={isViewOpen}
          onClose={closeViewModal}
          title="Membership Details"
          size="medium"
          closeOnOverlayClick={false}
        >
          {detailsLoading ? (
            <p className="account-membership-page__empty">
              Loading membership details...
            </p>
          ) : viewMembership ? (
            <div className="account-membership-page__details">
              <div>
                <span>Member Name</span>
                <strong>{getUserName(viewMembership.userId)}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{viewMembership.userId?.email || "-"}</strong>
              </div>

              <div>
                <span>Role</span>
                <strong>{getRoleName(viewMembership.roleId)}</strong>
              </div>

              <div>
                <span>Status</span>
                <Badge variant={getStatusVariant(viewMembership.status)}>
                  {viewMembership.status}
                </Badge>
              </div>

              <div>
                <span>Added On</span>
                <strong>{formatDate(viewMembership.createdAt)}</strong>
              </div>

              <div>
                <span>Last Updated</span>
                <strong>{formatDate(viewMembership.updatedAt)}</strong>
              </div>
            </div>
          ) : (
            <p className="account-membership-page__empty">
              Membership details are unavailable.
            </p>
          )}

          <div className="account-membership-page__modal-actions">
            <Button variant="secondary" onClick={closeViewModal}>
              Close
            </Button>
          </div>
        </Modal>

        {/* ----------------------------------------------------------------- */}
        {/* Revoke Confirmation Modal */}
        {/* ----------------------------------------------------------------- */}

        <Modal
          isOpen={isRevokeOpen}
          onClose={closeRevokeModal}
          title="Revoke Membership"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="account-membership-page__confirmation">
            <p>
              Are you sure you want to revoke this member's access to the
              account?
            </p>

            <strong>{getUserName(membershipToRevoke?.userId)}</strong>

            <p>This member will no longer be able to access this account.</p>

            <div className="account-membership-page__modal-actions">
              <Button
                type="button"
                variant="secondary"
                onClick={closeRevokeModal}
                disabled={revoking}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleRevokeMembership}
                loading={revoking}
                disabled={revoking}
              >
                Revoke Access
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default AccountMembershipPage;
