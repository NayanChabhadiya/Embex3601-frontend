import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getPlatformAdminAccounts } from "../store/platform-admin.thunks.js";

import {
  selectPlatformAdminAccounts,
  selectPlatformAdminAccountsPagination,
  selectPlatformAdminAccountsLoading,
  selectPlatformAdminAccountsError,
} from "../store/platform-admin.selectors.js";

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
import Select from "../../../components/common/form/select/Select.jsx";

import "./platform-admin-accounts.scss";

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

const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "-");

// -----------------------------------------------------------------------------
// Platform Admin Accounts Page
// -----------------------------------------------------------------------------

const PlatformAdminAccountsPage = () => {
  const dispatch = useDispatch();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const accounts = useSelector(selectPlatformAdminAccounts);

  const pagination = useSelector(selectPlatformAdminAccountsPagination);

  const loading = useSelector(selectPlatformAdminAccountsLoading);
  const error = useSelector(selectPlatformAdminAccountsError);

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [filterDraft, setFilterDraft] = useState("ALL");
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Load Accounts
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchValue.trim()) {
      params.search = searchValue.trim();
    }

    if (statusFilter !== "ALL") {
      params.status = statusFilter;
    }

    dispatch(getPlatformAdminAccounts(params));
  }, [dispatch, currentPage, pageSize, searchValue, statusFilter]);

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const handleSearchChange = (value) => {
    setSearchValue(value);
    setCurrentPage(1);
  };

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size) => {
    setPageSize(Number(size));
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
  // Refresh Accounts
  // ---------------------------------------------------------------------------

  const handleRefresh = () => {
    const params = {
      page: currentPage,
      limit: pageSize,
    };

    if (searchValue.trim()) {
      params.search = searchValue.trim();
    }

    if (statusFilter !== "ALL") {
      params.status = statusFilter;
    }

    dispatch(getPlatformAdminAccounts(params));
  };

  // ---------------------------------------------------------------------------
  // Account Overview
  // ---------------------------------------------------------------------------

  const openAccountDetails = (account) => {
    setSelectedAccount(account);
    setDetailModalOpen(true);
  };

  const closeAccountDetails = () => {
    setSelectedAccount(null);
    setDetailModalOpen(false);
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = [
    {
      key: "name",
      label: "Account Name",
      render: (account) => (
        <span className="platform-admin-accounts-page__account-name">
          {account.name || "-"}
        </span>
      ),
    },
    {
      key: "ownerUserId",
      label: "Owner User ID",
      render: (account) => (
        <span className="platform-admin-accounts-page__owner-id">
          {account.ownerUserId || "-"}
        </span>
      ),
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
      render: (account) => (
        <Button variant="secondary" onClick={() => openAccountDetails(account)}>
          View
        </Button>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="platform-admin-accounts-page">
        <PageHeader
          title="Accounts"
          description="Monitor customer accounts across the EMBEX360 platform."
        />

        {/* Summary */}

        <div className="platform-admin-accounts-page__summary-grid">
          <SummaryCard
            title="Total Accounts"
            value={pagination.total}
            description="Total registered accounts"
          />
        </div>

        {/* Account Listing */}

        <PageSection title="Account Management">
          {error && accounts.length === 0 ? (
            <Card>
              <div className="platform-admin-accounts-page__error">
                <p>{getErrorMessage(error)}</p>

                <Button variant="secondary" onClick={handleRefresh}>
                  Retry
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <Table
                title="All Accounts"
                columns={columns}
                data={accounts}
                rowKey="_id"
                loading={loading}
                searchValue={searchValue}
                onSearchChange={handleSearchChange}
                searchPlaceholder="Search account name..."
                onFilter={openFilterModal}
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handlePageSizeChange}
                emptyMessage={
                  searchValue || statusFilter !== "ALL"
                    ? "No matching accounts found."
                    : "No accounts available."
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

      {/* Account Overview Modal */}

      <Modal
        isOpen={detailModalOpen}
        onClose={closeAccountDetails}
        title="Account Overview"
        size="medium"
        footer={
          <Button variant="secondary" onClick={closeAccountDetails}>
            Close
          </Button>
        }
      >
        {selectedAccount && (
          <div className="platform-admin-accounts-page__overview">
            <div className="platform-admin-accounts-page__overview-header">
              <div className="platform-admin-accounts-page__overview-icon">
                {selectedAccount.name?.charAt(0)?.toUpperCase() || "A"}
              </div>

              <div className="platform-admin-accounts-page__overview-heading">
                <h3>{selectedAccount.name || "Unnamed Account"}</h3>
                <p>Platform Account Information</p>
              </div>

              <Badge>{selectedAccount.status || "UNKNOWN"}</Badge>
            </div>

            <div className="platform-admin-accounts-page__overview-section">
              <h4>General Information</h4>

              <div className="platform-admin-accounts-page__overview-grid">
                <div className="platform-admin-accounts-page__overview-item">
                  <span>Account Name</span>
                  <strong>{selectedAccount.name || "-"}</strong>
                </div>

                <div className="platform-admin-accounts-page__overview-item">
                  <span>Status</span>
                  <strong>{selectedAccount.status || "-"}</strong>
                </div>

                <div className="platform-admin-accounts-page__overview-item platform-admin-accounts-page__overview-item--full">
                  <span>Description</span>
                  <strong>
                    {selectedAccount.description || "No description provided"}
                  </strong>
                </div>

                <div className="platform-admin-accounts-page__overview-item">
                  <span>Account ID</span>
                  <strong className="platform-admin-accounts-page__overview-id">
                    {selectedAccount._id || "-"}
                  </strong>
                </div>

                <div className="platform-admin-accounts-page__overview-item">
                  <span>Owner User ID</span>
                  <strong className="platform-admin-accounts-page__overview-id">
                    {selectedAccount.ownerUserId || "-"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="platform-admin-accounts-page__overview-section">
              <h4>Record Information</h4>

              <div className="platform-admin-accounts-page__overview-grid">
                <div className="platform-admin-accounts-page__overview-item">
                  <span>Created At</span>
                  <strong>{formatDate(selectedAccount.createdAt)}</strong>
                </div>

                <div className="platform-admin-accounts-page__overview-item">
                  <span>Last Updated</span>
                  <strong>{formatDate(selectedAccount.updatedAt)}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Account Status Filter Modal */}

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
      </Modal>
    </PageContainer>
  );
};

export default PlatformAdminAccountsPage;
