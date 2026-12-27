import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import {
  getAccountMemberships,
  getManagementContext,
  findEligibleCustomerByEmail,
  createMembership,
  updateMembershipRole,
  updateMembershipStatus,
  revokeMembership,
} from "../store/account-membership.thunks.js";

import {
  selectMemberships,
  selectAccountRoles,
  selectAccountMembershipLoading,
  selectAccountMembershipSubmitting,
  selectAccountMembershipError,
  selectEligibleCustomer,
  selectCustomerLookupLoading,
  selectAccountRolesLoading,
  selectMembershipAccess,
} from "../store/account-membership.selectors.js";

import {
  clearEligibleCustomer,
  clearAccountMembershipState,
} from "../store/account-membership.slice.js";

import { selectCurrentUser } from "../../auth/store/auth.selectors.js";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";
import PageSection from "../../../components/layout/page/components/PageSection.jsx";

import Card from "../../../components/common/card/Card.jsx";
import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import Table from "../../../components/common/table/Table.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";

import FormField from "../../../components/common/form/form-field/FormField.jsx";
import Input from "../../../components/common/form/input/Input.jsx";
import Textarea from "../../../components/common/form/textarea/Textarea.jsx";
import Select from "../../../components/common/form/select/Select.jsx";

import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";

import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import "./account-membership.scss";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "REVOKED", label: "Revoked" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getStatusVariant = (status) => {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "SUSPENDED":
      return "warning";
    case "REVOKED":
      return "danger";
    default:
      return "neutral";
  }
};

const getErrorMessage = (error) => {
  if (typeof error === "string") return error;
  if (typeof error?.message === "string") return error.message;
  if (typeof error?.error === "string") return error.error;

  if (Array.isArray(error?.details)) {
    return (
      error.details
        .map((item) => item?.message || item)
        .filter(Boolean)
        .join(", ") || "Something went wrong. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

const getUserName = (user) => {
  if (!user) return "-";

  return (
    user.displayName ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "-"
  );
};

const getUserId = (user) =>
  String(user?._id || user?.userId || user?.id || user || "");

const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "-");

// -----------------------------------------------------------------------------
// Account Membership Page
// -----------------------------------------------------------------------------

const AccountMembershipPage = () => {
  const dispatch = useDispatch();
  const { accountId } = useParams();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const memberships = useSelector(selectMemberships);
  const roles = useSelector(selectAccountRoles);
  const access = useSelector(selectMembershipAccess);

  const loading = useSelector(selectAccountMembershipLoading);
  const submitting = useSelector(selectAccountMembershipSubmitting);
  const error = useSelector(selectAccountMembershipError);

  const eligibleCustomer = useSelector(selectEligibleCustomer);
  const customerLookupLoading = useSelector(selectCustomerLookupLoading);
  const rolesLoading = useSelector(selectAccountRolesLoading);

  const currentUser = useSelector(selectCurrentUser);

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [searchValue, setSearchValue] = useState("");

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [filterDraft, setFilterDraft] = useState("ALL");
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalType, setModalType] = useState(null);
  const [selectedMembership, setSelectedMembership] = useState(null);

  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState(null);

  // ---------------------------------------------------------------------------
  // Load Account Memberships and Management Context
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(clearAccountMembershipState());

    setSearchValue("");
    setStatusFilter("ALL");
    setFilterDraft("ALL");
    setFilterModalOpen(false);
    setCurrentPage(1);

    if (!accountId) return undefined;

    dispatch(getAccountMemberships(accountId));
    dispatch(getManagementContext(accountId));

    return () => {
      dispatch(clearAccountMembershipState());
    };
  }, [dispatch, accountId]);

  // ---------------------------------------------------------------------------
  // Current User and Access
  // ---------------------------------------------------------------------------

  const currentUserId = getUserId(currentUser);

  const canReadMemberships = access?.canRead === true;
  const canCreateMemberships = access?.canCreate === true;
  const canUpdateMemberships = access?.canUpdate === true;
  const canDeleteMemberships = access?.canDelete === true;

  // ---------------------------------------------------------------------------
  // Assignable Role Options
  // ---------------------------------------------------------------------------

  const roleOptions = useMemo(
    () =>
      roles
        .filter(
          (role) =>
            role.status === "ACTIVE" &&
            role.code !== "OWNER" &&
            !role.isDeleted,
        )
        .map((role) => ({
          value: role._id,
          label: role.name,
        })),
    [roles],
  );

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const totalMembers = memberships.length;

  const activeMembers = memberships.filter(
    (membership) => membership.status === "ACTIVE",
  ).length;

  const suspendedMembers = memberships.filter(
    (membership) => membership.status === "SUSPENDED",
  ).length;

  const revokedMembers = memberships.filter(
    (membership) => membership.status === "REVOKED",
  ).length;

  // ---------------------------------------------------------------------------
  // Search and Status Filter
  // ---------------------------------------------------------------------------

  const filteredMemberships = useMemo(() => {
    const search = searchValue.trim().toLowerCase();

    return memberships.filter((membership) => {
      const user = membership.userId || {};
      const role = membership.roleId || {};

      const searchableValues = [
        getUserName(user),
        user.email,
        user.mobile,
        role.name,
        role.code,
        membership.status,
      ];

      const matchesSearch =
        !search ||
        searchableValues
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search));

      const matchesStatus =
        statusFilter === "ALL" || membership.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [memberships, searchValue, statusFilter]);

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const totalRecords = filteredMemberships.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedMemberships = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;

    return filteredMemberships.slice(startIndex, startIndex + pageSize);
  }, [filteredMemberships, safePage, pageSize]);

  const pagination = {
    page: safePage,
    limit: pageSize,
    total: totalRecords,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };

  const handleSearchChange = (value) => {
    setSearchValue(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // ---------------------------------------------------------------------------
  // Filter Modal
  // ---------------------------------------------------------------------------

  const openFilterModal = () => {
    setFilterDraft(statusFilter);
    setFilterModalOpen(true);
  };

  const applyStatusFilter = () => {
    setStatusFilter(filterDraft);
    setCurrentPage(1);
    setFilterModalOpen(false);
  };

  const clearStatusFilter = () => {
    setFilterDraft("ALL");
    setStatusFilter("ALL");
    setCurrentPage(1);
    setFilterModalOpen(false);
  };

  // ---------------------------------------------------------------------------
  // Refresh Memberships
  // ---------------------------------------------------------------------------

  const refreshMemberships = async () => {
    await dispatch(getAccountMemberships(accountId)).unwrap();
  };

  const handleRefresh = async () => {
    try {
      await Promise.all([
        dispatch(getAccountMemberships(accountId)).unwrap(),
        dispatch(getManagementContext(accountId)).unwrap(),
      ]);

      showToast({
        type: "success",
        message: "Membership list refreshed.",
      });
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Modal Helpers
  // ---------------------------------------------------------------------------

  const resetModal = () => {
    setModalType(null);
    setSelectedMembership(null);
    setEmail("");
    setRoleId("");
    setNotes("");
    setFormError(null);
    dispatch(clearEligibleCustomer());
  };

  const openCreateModal = () => {
    if (!canCreateMemberships) return;

    setSelectedMembership(null);
    setEmail("");
    setRoleId("");
    setNotes("");
    setFormError(null);
    dispatch(clearEligibleCustomer());
    setModalType("create");
  };

  const isProtectedMembership = (membership) =>
    membership?.roleId?.code === "OWNER";

  const isCurrentUserMembership = (membership) =>
    getUserId(membership?.userId) === currentUserId;

  const openRoleModal = (membership) => {
    if (!canUpdateMemberships) return;
    if (isProtectedMembership(membership)) return;
    if (isCurrentUserMembership(membership)) return;

    setSelectedMembership(membership);
    setRoleId(membership.roleId?._id || "");
    setFormError(null);
    setModalType("role");
  };

  const openRevokeModal = (membership) => {
    if (!canDeleteMemberships) return;
    if (isProtectedMembership(membership)) return;
    if (isCurrentUserMembership(membership)) return;

    setSelectedMembership(membership);
    setFormError(null);
    setModalType("revoke");
  };

  // ---------------------------------------------------------------------------
  // Customer Lookup
  // ---------------------------------------------------------------------------

  const handleCustomerLookup = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (!canCreateMemberships) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setFormError("Customer email is required.");
      return;
    }

    try {
      await dispatch(
        findEligibleCustomerByEmail({
          accountId,
          email: normalizedEmail,
        }),
      ).unwrap();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));
    }
  };

  // ---------------------------------------------------------------------------
  // Create Membership
  // ---------------------------------------------------------------------------

  const handleCreateMembership = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (!canCreateMemberships) return;

    if (!eligibleCustomer?._id) {
      setFormError("Please find and verify an eligible customer first.");
      return;
    }

    if (!roleId) {
      setFormError("Please select an Account role.");
      return;
    }

    try {
      await dispatch(
        createMembership({
          accountId,
          payload: {
            userId: eligibleCustomer._id,
            roleId,
            notes: notes.trim() || null,
          },
        }),
      ).unwrap();

      await Promise.all([
        refreshMemberships(),
        dispatch(getManagementContext(accountId)).unwrap(),
      ]);

      showToast({
        type: "success",
        message: "Account membership created successfully.",
      });

      resetModal();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));

      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Update Membership Role
  // ---------------------------------------------------------------------------

  const handleUpdateRole = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (!canUpdateMemberships) return;
    if (!selectedMembership?._id) return;
    if (isProtectedMembership(selectedMembership)) return;
    if (isCurrentUserMembership(selectedMembership)) return;

    if (!roleId) {
      setFormError("Please select a role.");
      return;
    }

    try {
      await dispatch(
        updateMembershipRole({
          accountId,
          membershipId: selectedMembership._id,
          payload: { roleId },
        }),
      ).unwrap();

      await Promise.all([
        refreshMemberships(),
        dispatch(getManagementContext(accountId)).unwrap(),
      ]);

      showToast({
        type: "success",
        message: "Membership role updated successfully.",
      });

      resetModal();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));

      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Update Membership Status
  // ---------------------------------------------------------------------------

  const handleStatusChange = async (membership, status) => {
    if (!canUpdateMemberships) return;
    if (isProtectedMembership(membership)) return;
    if (isCurrentUserMembership(membership)) return;

    try {
      await dispatch(
        updateMembershipStatus({
          accountId,
          membershipId: membership._id,
          payload: { status },
        }),
      ).unwrap();

      await refreshMemberships();

      showToast({
        type: "success",
        message: `Membership ${status.toLowerCase()} successfully.`,
      });
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Revoke Membership
  // ---------------------------------------------------------------------------

  const handleRevokeMembership = async () => {
    if (!canDeleteMemberships) return;
    if (!selectedMembership?._id) return;
    if (isProtectedMembership(selectedMembership)) return;
    if (isCurrentUserMembership(selectedMembership)) return;

    try {
      await dispatch(
        revokeMembership({
          accountId,
          membershipId: selectedMembership._id,
        }),
      ).unwrap();

      await refreshMemberships();

      showToast({
        type: "success",
        message: "Membership revoked successfully.",
      });

      resetModal();
    } catch (requestError) {
      setFormError(getErrorMessage(requestError));

      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = [
    {
      key: "user",
      label: "Member",
      render: (membership) => (
        <div className="account-membership-page__member">
          <strong>{getUserName(membership.userId)}</strong>
          <span>{membership.userId?.email || "-"}</span>
        </div>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (membership) =>
        membership.roleId?.name || membership.roleId?.code || "-",
    },
    {
      key: "status",
      label: "Status",
      render: (membership) => (
        <Badge variant={getStatusVariant(membership.status)}>
          {membership.status || "UNKNOWN"}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (membership) => formatDate(membership.createdAt),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (membership) => {
        const isOwner = isProtectedMembership(membership);
        const isSelf = isCurrentUserMembership(membership);

        if (isOwner) {
          return <Badge variant="neutral">Protected Owner</Badge>;
        }

        if (isSelf) {
          return <Badge variant="neutral">Your Membership</Badge>;
        }

        const canChangeRole = canUpdateMemberships && roleOptions.length > 0;

        const canChangeStatus = canUpdateMemberships;
        const canRevoke = canDeleteMemberships;

        if (!canChangeRole && !canChangeStatus && !canRevoke) {
          return "-";
        }

        return (
          <div className="account-membership-page__row-actions">
            {canChangeRole && (
              <Button
                variant="secondary"
                onClick={() => openRoleModal(membership)}
                disabled={submitting}
              >
                Role
              </Button>
            )}

            {canChangeStatus && membership.status === "ACTIVE" && (
              <Button
                variant="secondary"
                onClick={() => handleStatusChange(membership, "SUSPENDED")}
                disabled={submitting}
              >
                Suspend
              </Button>
            )}

            {canChangeStatus && membership.status === "SUSPENDED" && (
              <Button
                variant="secondary"
                onClick={() => handleStatusChange(membership, "ACTIVE")}
                disabled={submitting}
              >
                Activate
              </Button>
            )}

            {canRevoke && membership.status !== "REVOKED" && (
              <Button
                variant="danger"
                onClick={() => openRevokeModal(membership)}
                disabled={submitting}
              >
                Revoke
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="account-membership-page">
        <PageHeader
          title="Account Members"
          description="Manage users, roles and access for this Account."
          actions={
            canCreateMemberships ? (
              <Button onClick={openCreateModal}>+ Add Member</Button>
            ) : null
          }
        />

        {/* Summary Cards */}

        <Grid columns={4} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Members"
              value={totalMembers}
              description="All memberships"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active Members"
              value={activeMembers}
              description="Currently active"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Suspended Members"
              value={suspendedMembers}
              description="Currently suspended"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Revoked Members"
              value={revokedMembers}
              description="Revoked memberships"
            />
          </GridItem>
        </Grid>

        {/* Membership Listing */}

        <PageSection title="Account Management">
          {error && memberships.length === 0 ? (
            <Card>
              <div className="account-membership-page__error">
                <p>{getErrorMessage(error)}</p>

                <Button variant="secondary" onClick={handleRefresh}>
                  Retry
                </Button>
              </div>
            </Card>
          ) : !loading && !rolesLoading && !canReadMemberships ? (
            <Card>
              <div className="account-membership-page__error">
                <p>You do not have permission to view Account memberships.</p>
              </div>
            </Card>
          ) : (
            <Card>
              <Table
                title="Account Members"
                columns={columns}
                data={paginatedMemberships}
                rowKey="_id"
                loading={loading || rolesLoading}
                searchValue={searchValue}
                onSearchChange={handleSearchChange}
                searchPlaceholder="Search members..."
                onFilter={openFilterModal}
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handlePageSizeChange}
                emptyMessage={
                  searchValue || statusFilter !== "ALL"
                    ? "No matching memberships found."
                    : "No members available for this Account."
                }
                action={
                  <Button
                    variant="secondary"
                    onClick={handleRefresh}
                    disabled={loading || rolesLoading}
                    loading={loading || rolesLoading}
                    loadingText="Refreshing..."
                  >
                    Refresh
                  </Button>
                }
              />
            </Card>
          )}
        </PageSection>
      </div>

      {/* Create Membership Modal */}

      <Modal
        isOpen={modalType === "create"}
        onClose={resetModal}
        title="Add Account Member"
        size="medium"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              type="submit"
              form="membership-create-form"
              loading={submitting}
              loadingText="Adding..."
              disabled={!eligibleCustomer || !canCreateMemberships}
            >
              Add Member
            </Button>
          </>
        }
      >
        <form
          id="membership-create-form"
          className="account-membership-page__form"
          onSubmit={handleCreateMembership}
        >
          <FormField
            label="Customer Email"
            name="customer-email"
            required
            error={formError}
          >
            <div className="account-membership-page__lookup">
              <Input
                id="customer-email"
                name="email"
                inputType="email"
                placeholder="Enter registered customer email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setFormError(null);
                  dispatch(clearEligibleCustomer());
                }}
                disabled={customerLookupLoading || submitting}
                required
              />

              <Button
                type="button"
                variant="secondary"
                onClick={handleCustomerLookup}
                loading={customerLookupLoading}
                loadingText="Searching..."
                disabled={!email.trim() || submitting}
              >
                Find Customer
              </Button>
            </div>
          </FormField>

          {eligibleCustomer && (
            <div className="account-membership-page__customer-result">
              <Badge variant="success">Eligible Customer</Badge>
              <strong>{getUserName(eligibleCustomer)}</strong>
              <span>{eligibleCustomer.email}</span>
            </div>
          )}

          <FormField label="Account Role" name="membership-role" required>
            <Select
              id="membership-role"
              name="roleId"
              value={roleId}
              options={roleOptions}
              placeholder="Select a role"
              onChange={(event) => setRoleId(event.target.value)}
              disabled={
                !eligibleCustomer ||
                rolesLoading ||
                submitting ||
                roleOptions.length === 0
              }
            />
          </FormField>

          {roleOptions.length === 0 && !rolesLoading && (
            <p className="account-membership-page__hint">
              No active assignable roles are available for this Account.
            </p>
          )}

          <FormField
            label="Notes"
            name="membership-notes"
            helperText="Optional. Maximum 500 characters."
          >
            <Textarea
              id="membership-notes"
              name="notes"
              placeholder="Enter optional notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              maxLength={500}
              disabled={submitting}
            />
          </FormField>

          {formError && (
            <p className="account-membership-page__form-error">{formError}</p>
          )}
        </form>
      </Modal>

      {/* Update Membership Role Modal */}

      <Modal
        isOpen={modalType === "role"}
        onClose={resetModal}
        title="Update Member Role"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              type="submit"
              form="membership-role-form"
              loading={submitting}
              loadingText="Saving..."
              disabled={!canUpdateMemberships}
            >
              Save Role
            </Button>
          </>
        }
      >
        <form
          id="membership-role-form"
          onSubmit={handleUpdateRole}
          className="account-membership-page__form"
        >
          <p>
            Update role for{" "}
            <strong>{getUserName(selectedMembership?.userId)}</strong>.
          </p>

          <FormField
            label="Account Role"
            name="updated-membership-role"
            required
            error={formError}
          >
            <Select
              id="updated-membership-role"
              name="roleId"
              value={roleId}
              options={roleOptions}
              placeholder="Select a role"
              onChange={(event) => setRoleId(event.target.value)}
              disabled={rolesLoading || submitting || roleOptions.length === 0}
            />
          </FormField>
        </form>
      </Modal>

      {/* Revoke Membership Confirmation */}

      <Modal
        isOpen={modalType === "revoke"}
        onClose={resetModal}
        title="Revoke Membership"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleRevokeMembership}
              loading={submitting}
              loadingText="Revoking..."
              disabled={!canDeleteMemberships}
            >
              Revoke Membership
            </Button>
          </>
        }
      >
        <div className="account-membership-page__confirmation">
          <p>Are you sure you want to revoke this membership?</p>

          <strong>{getUserName(selectedMembership?.userId)}</strong>

          <p>
            This user will lose access to this Account. The membership record
            will remain available for future reactivation.
          </p>

          {formError && (
            <p className="account-membership-page__form-error">{formError}</p>
          )}
        </div>
      </Modal>

      {/* Membership Filter Modal */}

      <Modal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        title="Filter Account Members"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={clearStatusFilter}>
              Clear Filter
            </Button>

            <Button onClick={applyStatusFilter}>Apply Filter</Button>
          </>
        }
      >
        <div className="account-membership-page__filter-form">
          <FormField label="Membership Status" name="membership-status-filter">
            <Select
              id="membership-status-filter"
              name="membershipStatus"
              value={filterDraft}
              options={STATUS_OPTIONS}
              placeholder="Select Membership Status"
              onChange={(event) => setFilterDraft(event.target.value)}
            />
          </FormField>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default AccountMembershipPage;
