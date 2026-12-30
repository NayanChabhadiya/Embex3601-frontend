import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { getAllTrialAllocations } from "../store/trial-management.thunks.js";

import {
  selectTrialAllocations,
  selectTrialAllocationPagination,
  selectTrialAllocationListLoading,
  selectTrialAllocationListError,
} from "../store/trial-management.selectors.js";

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
import Select from "../../../components/common/form/select/Select.jsx";

import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";

import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import "./trial-allocations.scss";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CONVERTED", label: "Converted" },
  { value: "CANCELLED", label: "Cancelled" },
];

const SOURCE_OPTIONS = [
  { value: "ALL", label: "All Sources" },
  { value: "SYSTEM", label: "System" },
  { value: "PLATFORM_ADMIN", label: "Platform Admin" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) => {
  if (typeof error === "string") return error;

  if (typeof error?.message === "string") {
    return error.message;
  }

  if (typeof error?.error === "string") {
    return error.error;
  }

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

const formatDate = (date) => (date ? new Date(date).toLocaleString() : "-");

const getStatusVariant = (status) => {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "CONVERTED":
      return "info";
    case "EXPIRED":
      return "warning";
    case "CANCELLED":
      return "danger";
    default:
      return "neutral";
  }
};

const formatLimit = (value) =>
  value === null || value === undefined ? "Unlimited" : value;

const formatSource = (source) => {
  if (source === "PLATFORM_ADMIN") return "Platform Admin";
  if (source === "SYSTEM") return "System";
  return source || "-";
};

const formatDuration = (allocation) => {
  if (allocation.duration === null || allocation.duration === undefined) {
    return "-";
  }

  return `${allocation.duration} ${allocation.durationUnit || "DAYS"}`;
};

// -----------------------------------------------------------------------------
// Trial Allocations Page
// -----------------------------------------------------------------------------

const TrialAllocationsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const allocations = useSelector(selectTrialAllocations);
  const pagination = useSelector(selectTrialAllocationPagination);
  const loading = useSelector(selectTrialAllocationListLoading);
  const error = useSelector(selectTrialAllocationListError);

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");

  const [filterDraft, setFilterDraft] = useState({
    status: "ALL",
    source: "ALL",
  });

  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Load Trial Allocations
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const params = {
      page: currentPage,
      limit: pageSize,
      search: searchValue.trim(),
    };

    if (statusFilter !== "ALL") {
      params.status = statusFilter;
    }

    if (sourceFilter !== "ALL") {
      params.source = sourceFilter;
    }

    dispatch(getAllTrialAllocations(params));
  }, [
    dispatch,
    currentPage,
    pageSize,
    searchValue,
    statusFilter,
    sourceFilter,
  ]);

  // ---------------------------------------------------------------------------
  // Summary - Current API Result
  // ---------------------------------------------------------------------------

  const totalAllocations = pagination.total || 0;
  const displayedAllocations = allocations.length;

  const activeAllocations = allocations.filter(
    (item) => item.status === "ACTIVE",
  ).length;

  const expiredAllocations = allocations.filter(
    (item) => item.status === "EXPIRED",
  ).length;

  // ---------------------------------------------------------------------------
  // Search and Pagination
  // ---------------------------------------------------------------------------

  const handleSearchChange = (value) => {
    setSearchValue(value);
    setCurrentPage(1);
  };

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
    setFilterDraft({
      status: statusFilter,
      source: sourceFilter,
    });

    setFilterModalOpen(true);
  };

  const applyFilters = () => {
    setStatusFilter(filterDraft.status);
    setSourceFilter(filterDraft.source);
    setCurrentPage(1);
    setFilterModalOpen(false);
  };

  const clearFilters = () => {
    setFilterDraft({
      status: "ALL",
      source: "ALL",
    });

    setStatusFilter("ALL");
    setSourceFilter("ALL");
    setCurrentPage(1);
    setFilterModalOpen(false);
  };

  // ---------------------------------------------------------------------------
  // Detail Modal
  // ---------------------------------------------------------------------------

  const openViewModal = (allocation) => {
    setSelectedAllocation(allocation);
    setDetailModalOpen(true);
  };

  const closeViewModal = () => {
    setDetailModalOpen(false);
    setSelectedAllocation(null);
  };

  // ---------------------------------------------------------------------------
  // Refresh
  // ---------------------------------------------------------------------------

  const handleRefresh = async () => {
    const params = {
      page: currentPage,
      limit: pageSize,
      search: searchValue.trim(),
    };

    if (statusFilter !== "ALL") {
      params.status = statusFilter;
    }

    if (sourceFilter !== "ALL") {
      params.source = sourceFilter;
    }

    try {
      await dispatch(getAllTrialAllocations(params)).unwrap();

      showToast({
        type: "success",
        message: "Trial Allocations refreshed.",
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
  // ---------------------------------------------------------------------------

  const columns = [
    {
      key: "accountId",
      label: "Account ID",
      render: (allocation) => (
        <div className="trial-allocations-page__identifier">
          {allocation.accountId || "-"}
        </div>
      ),
    },
    {
      key: "userId",
      label: "User ID",
      render: (allocation) => (
        <div className="trial-allocations-page__identifier">
          {allocation.userId || "-"}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (allocation) => (
        <Badge variant={getStatusVariant(allocation.status)}>
          {allocation.status || "UNKNOWN"}
        </Badge>
      ),
    },
    {
      key: "source",
      label: "Source",
      render: (allocation) => formatSource(allocation.source),
    },
    {
      key: "startsAt",
      label: "Start Date",
      render: (allocation) => formatDate(allocation.startsAt),
    },
    {
      key: "expiresAt",
      label: "Expiry Date",
      render: (allocation) => formatDate(allocation.expiresAt),
    },
    {
      key: "duration",
      label: "Duration",
      render: (allocation) => formatDuration(allocation),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (allocation) => (
        <div className="trial-allocations-page__row-actions">
          <Button variant="secondary" onClick={() => openViewModal(allocation)}>
            View
          </Button>
        </div>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="trial-allocations-page">
        <PageHeader
          title="Trial Allocations"
          description="Monitor customer trial allocations, lifecycle status and expiry information."
        />

        {/* Summary Cards */}

        <Grid columns={4} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Matching"
              value={totalAllocations}
              description="Records matching current filters"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Displayed"
              value={displayedAllocations}
              description="Records on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active on Page"
              value={activeAllocations}
              description="Active allocations on this page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Expired on Page"
              value={expiredAllocations}
              description="Expired allocations on this page"
            />
          </GridItem>
        </Grid>

        {/* Allocation Listing */}

        <PageSection title="Trial Allocation Monitoring">
          {error && allocations.length === 0 ? (
            <Card>
              <div className="trial-allocations-page__error">
                <p>{getErrorMessage(error)}</p>

                <Button variant="secondary" onClick={handleRefresh}>
                  Retry
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <Table
                title="Trial Allocations"
                columns={columns}
                data={allocations}
                rowKey="_id"
                loading={loading}
                searchValue={searchValue}
                onSearchChange={handleSearchChange}
                searchPlaceholder="Search Account ID or User ID..."
                onFilter={openFilterModal}
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handlePageSizeChange}
                emptyMessage={
                  searchValue ||
                  statusFilter !== "ALL" ||
                  sourceFilter !== "ALL"
                    ? "No matching Trial Allocations found."
                    : "No Trial Allocations available."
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

      {/* Trial Allocation Overview Modal */}

      <Modal
        isOpen={detailModalOpen}
        onClose={closeViewModal}
        title="Trial Allocation Overview"
        size="large"
        footer={
          <Button variant="secondary" onClick={closeViewModal}>
            Close
          </Button>
        }
      >
        {selectedAllocation && (
          <div className="trial-allocations-page__overview">
            <div className="trial-allocations-page__overview-header">
              <div className="trial-allocations-page__overview-icon">T</div>

              <div className="trial-allocations-page__overview-heading">
                <h3>Trial Allocation</h3>
                <p>{selectedAllocation._id || "-"}</p>
              </div>

              <Badge variant={getStatusVariant(selectedAllocation.status)}>
                {selectedAllocation.status || "UNKNOWN"}
              </Badge>
            </div>

            {/* General Information */}

            <div className="trial-allocations-page__overview-section">
              <h4>General Information</h4>

              <div className="trial-allocations-page__overview-grid">
                <div className="trial-allocations-page__overview-item">
                  <span>Account ID</span>
                  <strong>{selectedAllocation.accountId || "-"}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>User ID</span>
                  <strong>{selectedAllocation.userId || "-"}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Trial Configuration ID</span>
                  <strong>
                    {selectedAllocation.trialConfigurationId || "-"}
                  </strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Source</span>
                  <strong>{formatSource(selectedAllocation.source)}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Duration</span>
                  <strong>{formatDuration(selectedAllocation)}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Expiry Policy</span>
                  <strong>{selectedAllocation.expiryPolicy || "-"}</strong>
                </div>
              </div>
            </div>

            {/* Trial Dates */}

            <div className="trial-allocations-page__overview-section">
              <h4>Trial Dates</h4>

              <div className="trial-allocations-page__overview-grid">
                <div className="trial-allocations-page__overview-item">
                  <span>Starts At</span>
                  <strong>{formatDate(selectedAllocation.startsAt)}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Expires At</span>
                  <strong>{formatDate(selectedAllocation.expiresAt)}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Allocated At</span>
                  <strong>{formatDate(selectedAllocation.allocatedAt)}</strong>
                </div>

                <div className="trial-allocations-page__overview-item">
                  <span>Allocated By</span>
                  <strong>{selectedAllocation.allocatedBy || "-"}</strong>
                </div>
              </div>
            </div>

            {/* Resource Limits */}

            <div className="trial-allocations-page__overview-section">
              <h4>Resource Limits Snapshot</h4>

              <div className="trial-allocations-page__overview-grid">
                {Object.entries(selectedAllocation.limits || {}).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="trial-allocations-page__overview-item"
                    >
                      <span>{key}</span>
                      <strong>{formatLimit(value)}</strong>
                    </div>
                  ),
                )}

                {!Object.keys(selectedAllocation.limits || {}).length && (
                  <div className="trial-allocations-page__overview-item">
                    <strong>No resource limits available.</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Enabled Features */}

            <div className="trial-allocations-page__overview-section">
              <h4>Enabled Features Snapshot</h4>

              <div className="trial-allocations-page__overview-item">
                <strong>
                  {Array.isArray(selectedAllocation.features) &&
                  selectedAllocation.features.length > 0
                    ? selectedAllocation.features.join(", ")
                    : "No features configured"}
                </strong>
              </div>
            </div>

            {/* Conversion Information */}

            {(selectedAllocation.convertedAt ||
              selectedAllocation.customerSubscriptionId) && (
              <div className="trial-allocations-page__overview-section">
                <h4>Conversion Information</h4>

                <div className="trial-allocations-page__overview-grid">
                  <div className="trial-allocations-page__overview-item">
                    <span>Converted At</span>
                    <strong>
                      {formatDate(selectedAllocation.convertedAt)}
                    </strong>
                  </div>

                  <div className="trial-allocations-page__overview-item">
                    <span>Customer Subscription ID</span>
                    <strong>
                      {selectedAllocation.customerSubscriptionId || "-"}
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* Cancellation Information */}

            {(selectedAllocation.cancelledAt ||
              selectedAllocation.cancelledBy ||
              selectedAllocation.cancellationReason) && (
              <div className="trial-allocations-page__overview-section">
                <h4>Cancellation Information</h4>

                <div className="trial-allocations-page__overview-grid">
                  <div className="trial-allocations-page__overview-item">
                    <span>Cancelled At</span>
                    <strong>
                      {formatDate(selectedAllocation.cancelledAt)}
                    </strong>
                  </div>

                  <div className="trial-allocations-page__overview-item">
                    <span>Cancelled By</span>
                    <strong>{selectedAllocation.cancelledBy || "-"}</strong>
                  </div>

                  <div className="trial-allocations-page__overview-item trial-allocations-page__overview-item--full">
                    <span>Cancellation Reason</span>
                    <strong>
                      {selectedAllocation.cancellationReason || "-"}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Filter Modal */}

      <Modal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        title="Filter Trial Allocations"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={clearFilters}>
              Clear Filters
            </Button>

            <Button onClick={applyFilters}>Apply Filters</Button>
          </>
        }
      >
        <div className="trial-allocations-page__filter-form">
          <FormField label="Allocation Status" name="allocation-status-filter">
            <Select
              id="allocation-status-filter"
              name="allocationStatus"
              value={filterDraft.status}
              options={STATUS_OPTIONS}
              placeholder="Select Status"
              onChange={(event) =>
                setFilterDraft((current) => ({
                  ...current,
                  status: event.target.value,
                }))
              }
            />
          </FormField>

          <FormField label="Allocation Source" name="allocation-source-filter">
            <Select
              id="allocation-source-filter"
              name="allocationSource"
              value={filterDraft.source}
              options={SOURCE_OPTIONS}
              placeholder="Select Source"
              onChange={(event) =>
                setFilterDraft((current) => ({
                  ...current,
                  source: event.target.value,
                }))
              }
            />
          </FormField>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default TrialAllocationsPage;
