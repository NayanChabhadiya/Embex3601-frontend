import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  createAccount,
  getMyAccounts,
  getAccountById,
  updateAccount,
  closeAccount,
} from "../store/account.thunks.js";

import {
  selectAccounts,
  selectAccountLoading,
  selectAccountSubmitting,
  selectAccountError,
} from "../store/account.selectors.js";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";
import PageSection from "../../../components/layout/page/components/PageSection.jsx";

import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Card from "../../../components/common/card/Card.jsx";
import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import Table from "../../../components/common/table/Table.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";

import FormField from "../../../components/common/form/form-field/FormField.jsx";
import Input from "../../../components/common/form/input/Input.jsx";
import Textarea from "../../../components/common/form/textarea/Textarea.jsx";
import Select from "../../../components/common/form/select/Select.jsx";

import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";

import "./accounts.scss";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "CLOSED", label: "Closed" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) => {
  if (typeof error === "string") return error;

  return (
    error?.message || error?.error || "Something went wrong. Please try again."
  );
};

const getAccountFromResponse = (response) =>
  response?.data?.account ||
  response?.account ||
  response?.data ||
  response ||
  null;

const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "-");

// -----------------------------------------------------------------------------
// Accounts Page
// -----------------------------------------------------------------------------

const AccountsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const accounts = useSelector(selectAccounts);
  const loading = useSelector(selectAccountLoading);
  const submitting = useSelector(selectAccountSubmitting);
  const error = useSelector(selectAccountError);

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
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [formError, setFormError] = useState(null);

  // ---------------------------------------------------------------------------
  // Load Accounts
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(getMyAccounts());
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const totalAccounts = accounts.length;

  const activeAccounts = accounts.filter(
    (account) => account.status === "ACTIVE",
  ).length;

  const suspendedAccounts = accounts.filter(
    (account) => account.status === "SUSPENDED",
  ).length;

  const closedAccounts = accounts.filter(
    (account) => account.status === "CLOSED",
  ).length;

  // ---------------------------------------------------------------------------
  // Search and Status Filter
  // ---------------------------------------------------------------------------

  const filteredAccounts = useMemo(() => {
    const search = searchValue.trim().toLowerCase();

    return accounts.filter((account) => {
      const matchesSearch =
        !search ||
        [account.name, account.description, account.status]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search));

      const matchesStatus =
        statusFilter === "ALL" || account.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [accounts, searchValue, statusFilter]);

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const totalRecords = filteredAccounts.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedAccounts = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;

    return filteredAccounts.slice(startIndex, startIndex + pageSize);
  }, [filteredAccounts, safePage, pageSize]);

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
  // Modal Helpers
  // ---------------------------------------------------------------------------

  const resetModal = () => {
    setModalType(null);
    setSelectedAccount(null);

    setFormData({
      name: "",
      description: "",
    });

    setFormError(null);
  };

  const openCreateModal = () => {
    setSelectedAccount(null);

    setFormData({
      name: "",
      description: "",
    });

    setFormError(null);
    setModalType("create");
  };

  const openViewModal = async (account) => {
    setSelectedAccount(account);
    setFormError(null);
    setModalType("view");
    setDetailLoading(true);

    try {
      const response = await dispatch(getAccountById(account._id)).unwrap();

      const accountDetails = getAccountFromResponse(response);

      if (!accountDetails?._id) {
        throw new Error("Invalid Account details received from server.");
      }

      setSelectedAccount(accountDetails);
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const openEditModal = (account) => {
    setSelectedAccount(account);

    setFormData({
      name: account.name || "",
      description: account.description || "",
    });

    setFormError(null);
    setModalType("edit");
  };

  const openCloseModal = (account) => {
    setSelectedAccount(account);
    setFormError(null);
    setModalType("close");
  };

  // ---------------------------------------------------------------------------
  // Form Change
  // ---------------------------------------------------------------------------

  const handleFormChange = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));

    setFormError(null);
  };

  // ---------------------------------------------------------------------------
  // Create / Update Account
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
    };

    if (payload.name.length < 2 || payload.name.length > 120) {
      setFormError("Account name must be between 2 and 120 characters.");
      return;
    }

    if (payload.description.length > 500) {
      setFormError("Description cannot exceed 500 characters.");
      return;
    }

    try {
      if (modalType === "create") {
        await dispatch(createAccount(payload)).unwrap();

        showToast({
          type: "success",
          message: "Account created successfully.",
        });
      }

      if (modalType === "edit") {
        await dispatch(
          updateAccount({
            accountId: selectedAccount._id,
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Account updated successfully.",
        });
      }

      await dispatch(getMyAccounts()).unwrap();

      setCurrentPage(1);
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
  // View Account
  // ---------------------------------------------------------------------------

  const handleViewAccount = async () => {
    try {
      const response = await dispatch(
        getAccountById(selectedAccount._id),
      ).unwrap();

      setSelectedAccount(getAccountFromResponse(response));
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Close Account
  // ---------------------------------------------------------------------------

  const handleCloseAccount = async () => {
    try {
      await dispatch(closeAccount(selectedAccount._id)).unwrap();

      showToast({
        type: "success",
        message: "Account closed successfully.",
      });

      await dispatch(getMyAccounts()).unwrap();

      resetModal();
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Refresh Accounts
  // ---------------------------------------------------------------------------

  const handleRefresh = async () => {
    try {
      await dispatch(getMyAccounts()).unwrap();

      showToast({
        type: "success",
        message: "Account list refreshed.",
      });
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // -----------------------------------------------------------------------------

  const columns = [
    {
      key: "name",
      label: "Account Name",
      render: (account) => (
        <span className="accounts-page__account-name">
          {account.name || "-"}
        </span>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (account) => account.description || "-",
    },
    {
      key: "status",
      label: "Status",
      render: (account) =>
        account.status ? <Badge>{account.status}</Badge> : "-",
    },
    {
      key: "createdAt",
      label: "Created",
      render: (account) => formatDate(account.createdAt),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (account) => {
        const access = account.access || {};
        const isActive = account.status === "ACTIVE";

        const hasAnyAction =
          access.canRead ||
          (isActive &&
            (access.canManageMembers || access.canUpdate || access.canDelete));

        return (
          <div className="accounts-page__row-actions">
            {access.canRead && (
              <Button
                variant="secondary"
                onClick={() => openViewModal(account)}
              >
                View
              </Button>
            )}

            {isActive && access.canManageMembers && (
              <Button
                variant="secondary"
                onClick={() => navigate(`/accounts/${account._id}/memberships`)}
              >
                Manage Members
              </Button>
            )}

            {isActive && access.canUpdate && (
              <Button
                variant="secondary"
                onClick={() => openEditModal(account)}
              >
                Edit
              </Button>
            )}

            {isActive && access.canDelete && (
              <Button variant="danger" onClick={() => openCloseModal(account)}>
                Close
              </Button>
            )}

            {!hasAnyAction && <span>-</span>}
          </div>
        );
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Modal Title
  // ---------------------------------------------------------------------------

  const modalTitle = {
    create: "Create Account",
    edit: "Edit Account",
    view: "Account Details",
    close: "Close Account",
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="accounts-page">
        <PageHeader
          title="Accounts"
          description="Manage your organizations and their business accounts."
          actions={<Button onClick={openCreateModal}>+ Create Account</Button>}
        />

        {/* Summary Cards */}

        <Grid columns={4} gap={16} className="accounts-page__summary-grid">
          <GridItem>
            <SummaryCard
              title="Total Accounts"
              value={totalAccounts}
              description="All accounts"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active Accounts"
              value={activeAccounts}
              description="Currently active"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Suspended Accounts"
              value={suspendedAccounts}
              description="Currently suspended"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Closed Accounts"
              value={closedAccounts}
              description="Currently closed"
            />
          </GridItem>
        </Grid>

        {/* Account Listing */}

        <PageSection title="Account Management">
          {error && accounts.length === 0 ? (
            <Card>
              <div className="accounts-page__error">
                <p>{getErrorMessage(error)}</p>

                <Button variant="secondary" onClick={handleRefresh}>
                  Retry
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <Table
                title="Accounts"
                columns={columns}
                data={paginatedAccounts}
                rowKey="_id"
                loading={loading}
                searchValue={searchValue}
                onSearchChange={handleSearchChange}
                searchPlaceholder="Search accounts..."
                onFilter={openFilterModal}
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handlePageSizeChange}
                emptyMessage={
                  searchValue || statusFilter !== "ALL"
                    ? "No matching accounts found."
                    : "No accounts available. Create your first account."
                }
                action={
                  <Button
                    variant="secondary"
                    onClick={handleRefresh}
                    disabled={loading}
                    loading={loading}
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

      {/* Create / Edit Modal */}

      <Modal
        isOpen={modalType === "create" || modalType === "edit"}
        onClose={resetModal}
        title={modalTitle[modalType]}
        size="medium"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              type="submit"
              form="account-form"
              loading={submitting}
              loadingText="Saving..."
            >
              {modalType === "create" ? "Create Account" : "Save Changes"}
            </Button>
          </>
        }
      >
        <form
          id="account-form"
          className="accounts-page__modal-form"
          onSubmit={handleSubmit}
        >
          <FormField
            label="Account Name"
            name="account-name"
            required
            error={formError}
          >
            <Input
              id="account-name"
              name="name"
              placeholder="Enter account name"
              value={formData.name}
              onChange={(event) => handleFormChange("name", event.target.value)}
              disabled={submitting}
              required
            />
          </FormField>

          <FormField
            label="Description"
            name="account-description"
            helperText="Maximum 500 characters."
          >
            <Textarea
              id="account-description"
              name="description"
              placeholder="Enter account description"
              value={formData.description}
              onChange={(event) =>
                handleFormChange("description", event.target.value)
              }
              rows={4}
              maxLength={500}
              disabled={submitting}
            />
          </FormField>
        </form>
      </Modal>

      {/* View Account Modal */}

      <Modal
        isOpen={modalType === "view"}
        onClose={resetModal}
        title="Account Overview"
        size="medium"
        footer={
          <Button variant="secondary" onClick={resetModal}>
            Close
          </Button>
        }
      >
        {detailLoading ? (
          <p>Loading account details...</p>
        ) : selectedAccount ? (
          <div className="accounts-page__overview">
            <div className="accounts-page__overview-header">
              <div className="accounts-page__overview-icon">
                {selectedAccount.name?.charAt(0)?.toUpperCase() || "A"}
              </div>

              <div className="accounts-page__overview-heading">
                <h3>{selectedAccount.name || "Unnamed Account"}</h3>
                <p>Account information and details</p>
              </div>

              <Badge>{selectedAccount.status || "UNKNOWN"}</Badge>
            </div>

            <div className="accounts-page__overview-section">
              <h4>General Information</h4>

              <div className="accounts-page__overview-grid">
                <div className="accounts-page__overview-item">
                  <span>Account Name</span>
                  <strong>{selectedAccount.name || "-"}</strong>
                </div>

                <div className="accounts-page__overview-item">
                  <span>Account Status</span>
                  <strong>{selectedAccount.status || "-"}</strong>
                </div>

                <div className="accounts-page__overview-item accounts-page__overview-item--full">
                  <span>Description</span>
                  <strong>
                    {selectedAccount.description || "No description provided"}
                  </strong>
                </div>

                <div className="accounts-page__overview-item">
                  <span>Account ID</span>
                  <strong className="accounts-page__overview-id">
                    {selectedAccount._id || "-"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="accounts-page__overview-section">
              <h4>Record Information</h4>

              <div className="accounts-page__overview-grid">
                <div className="accounts-page__overview-item">
                  <span>Created At</span>
                  <strong>{formatDate(selectedAccount.createdAt)}</strong>
                </div>

                <div className="accounts-page__overview-item">
                  <span>Last Updated</span>
                  <strong>{formatDate(selectedAccount.updatedAt)}</strong>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Close Account Confirmation */}

      <Modal
        isOpen={modalType === "close"}
        onClose={resetModal}
        title="Close Account"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleCloseAccount}
              loading={submitting}
              loadingText="Closing..."
            >
              Close Account
            </Button>
          </>
        }
      >
        <div className="accounts-page__confirmation">
          <p>Are you sure you want to close this account?</p>

          <strong>{selectedAccount?.name}</strong>

          <p>This action will change the account status to CLOSED.</p>
        </div>
      </Modal>

      {/* Account Filter Modal */}

      <Modal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        title="Filter Accounts"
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
        <div className="accounts-page__filter-form">
          <FormField label="Account Status" name="account-status-filter">
            <Select
              id="account-status-filter"
              name="accountStatus"
              value={filterDraft}
              options={STATUS_OPTIONS}
              placeholder="Select Account Status"
              onChange={(event) => setFilterDraft(event.target.value)}
            />
          </FormField>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default AccountsPage;
