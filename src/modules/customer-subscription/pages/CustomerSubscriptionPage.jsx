import "../styles/customer-subscription.scss";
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

import {
  fetchCustomerSubscriptions,
  deleteCustomerSubscription,
  activateCustomerSubscription,
  suspendCustomerSubscription,
} from "../store/customer-subscription.thunks.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const STATUS_OPTIONS = [
  { label: "Pending", value: "PENDING" },
  { label: "Active", value: "ACTIVE" },
  { label: "Suspended", value: "SUSPENDED" },
  { label: "Expired", value: "EXPIRED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const PAYMENT_STATUS_OPTIONS = [
  { label: "Not Applicable", value: "NOT_APPLICABLE" },
  { label: "Pending", value: "PENDING" },
  { label: "Paid", value: "PAID" },
  { label: "Failed", value: "FAILED" },
  { label: "Refunded", value: "REFUNDED" },
];

const ACTIVATION_SOURCE_OPTIONS = [
  { label: "Manual", value: "MANUAL" },
  { label: "Payment Gateway", value: "PAYMENT_GATEWAY" },
  { label: "System", value: "SYSTEM" },
];

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getSubscriptionId = (subscription) =>
  String(subscription?.id ?? subscription?._id ?? "");

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatAmount = (amount, currency = "INR") => {
  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) return "—";

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    return `${currency} ${numericAmount.toFixed(2)}`;
  }
};

const formatLabel = (value) => {
  if (!value) return "—";

  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const getStatusVariant = (status) => {
  switch (status) {
    case "ACTIVE":
    case "PAID":
      return "success";

    case "PENDING":
      return "warning";

    case "SUSPENDED":
    case "FAILED":
      return "danger";

    case "EXPIRED":
    case "CANCELLED":
    case "REFUNDED":
      return "neutral";

    default:
      return "info";
  }
};

const getPlanName = (subscription) =>
  subscription?.planSnapshot?.name ||
  subscription?.planSnapshot?.code ||
  "Unknown Plan";

// -----------------------------------------------------------------------------
// Customer Subscription Page
// -----------------------------------------------------------------------------

const CustomerSubscriptionPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const subscriptions = useSelector(
    (state) => state.customerSubscription.customerSubscriptions,
  );

  const pagination = useSelector(
    (state) => state.customerSubscription.pagination,
  );

  const loading = useSelector((state) => state.customerSubscription.loading);

  const errors = useSelector((state) => state.customerSubscription.error);

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [search, setSearch] = useState("");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [planIdFilter, setPlanIdFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [activationSourceFilter, setActivationSourceFilter] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [deleteSubscription, setDeleteSubscription] = useState(null);
  const [actionSubscription, setActionSubscription] = useState(null);
  const [actionType, setActionType] = useState("");

  // ---------------------------------------------------------------------------
  // Load Customer Subscriptions
  // ---------------------------------------------------------------------------

  const loadSubscriptions = useCallback(
    (targetPage = page, targetLimit = limit) => {
      return dispatch(
        fetchCustomerSubscriptions({
          page: targetPage,
          limit: targetLimit,
          search: search.trim() || undefined,
          userId: userIdFilter.trim() || undefined,
          subscriptionPlanId: planIdFilter.trim() || undefined,
          status: statusFilter || undefined,
          paymentStatus: paymentStatusFilter || undefined,
          activationSource: activationSourceFilter || undefined,
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      );
    },
    [
      dispatch,
      page,
      limit,
      search,
      userIdFilter,
      planIdFilter,
      statusFilter,
      paymentStatusFilter,
      activationSourceFilter,
    ],
  );

  useEffect(() => {
    loadSubscriptions(page, limit);
  }, [loadSubscriptions, page, limit]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(() => {
    const items = subscriptions || [];

    return {
      total: pagination?.total ?? items.length,
      pending: items.filter((item) => item.status === "PENDING").length,
      active: items.filter((item) => item.status === "ACTIVE").length,
      suspended: items.filter((item) => item.status === "SUSPENDED").length,
      expired: items.filter((item) => item.status === "EXPIRED").length,
    };
  }, [subscriptions, pagination]);

  // ---------------------------------------------------------------------------
  // Filter Handlers
  // ---------------------------------------------------------------------------

  const resetPage = () => {
    setPage(1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    resetPage();
  };

  const handleUserIdChange = (event) => {
    setUserIdFilter(event.target.value);
    resetPage();
  };

  const handlePlanIdChange = (event) => {
    setPlanIdFilter(event.target.value);
    resetPage();
  };

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value);
    resetPage();
  };

  const handlePaymentStatusChange = (event) => {
    setPaymentStatusFilter(event.target.value);
    resetPage();
  };

  const handleActivationSourceChange = (event) => {
    setActivationSourceFilter(event.target.value);
    resetPage();
  };

  const clearFilters = () => {
    setSearch("");
    setUserIdFilter("");
    setPlanIdFilter("");
    setStatusFilter("");
    setPaymentStatusFilter("");
    setActivationSourceFilter("");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    search ||
    userIdFilter ||
    planIdFilter ||
    statusFilter ||
    paymentStatusFilter ||
    activationSourceFilter,
  );

  // ---------------------------------------------------------------------------
  // Details Modal
  // ---------------------------------------------------------------------------

  const openDetailsModal = (subscription) => {
    setSelectedSubscription(subscription);
  };

  const closeDetailsModal = () => {
    setSelectedSubscription(null);
  };

  // ---------------------------------------------------------------------------
  // Activate / Suspend
  // ---------------------------------------------------------------------------

  const openActionModal = (subscription, type) => {
    setActionSubscription(subscription);
    setActionType(type);
  };

  const closeActionModal = () => {
    if (loading?.activate || loading?.suspend) return;

    setActionSubscription(null);
    setActionType("");
  };

  const handleLifecycleAction = async () => {
    if (!actionSubscription || !actionType) return;

    const subscriptionId = getSubscriptionId(actionSubscription);

    try {
      if (actionType === "ACTIVATE") {
        await dispatch(
          activateCustomerSubscription({
            subscriptionId,
            payload: {},
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Customer subscription activated successfully.",
        });
      }

      if (actionType === "SUSPEND") {
        await dispatch(
          suspendCustomerSubscription({
            subscriptionId,
            payload: {},
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Customer subscription suspended successfully.",
        });
      }

      setActionSubscription(null);
      setActionType("");

      await loadSubscriptions(page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Delete
  // ---------------------------------------------------------------------------

  const openDeleteModal = (subscription) => {
    setDeleteSubscription(subscription);
  };

  const closeDeleteModal = () => {
    if (loading?.delete) return;

    setDeleteSubscription(null);
  };

  const handleDelete = async () => {
    if (!deleteSubscription) return;

    try {
      await dispatch(
        deleteCustomerSubscription(getSubscriptionId(deleteSubscription)),
      ).unwrap();

      showToast({
        type: "success",
        message: "Customer subscription deleted successfully.",
      });

      setDeleteSubscription(null);

      const nextPage = subscriptions.length === 1 && page > 1 ? page - 1 : page;

      if (nextPage !== page) {
        setPage(nextPage);
      } else {
        await loadSubscriptions(page, limit).unwrap();
      }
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
        key: "planSnapshot",
        label: "Subscription Plan",
        render: (row) => (
          <div className="customer-subscription-page__subscription-info">
            <strong>{getPlanName(row)}</strong>
            <span>{row?.planSnapshot?.code || "—"}</span>
          </div>
        ),
      },
      {
        key: "userId",
        label: "Customer ID",
        render: (row) => (
          <span className="customer-subscription-page__customer-id">
            {row.userId || "—"}
          </span>
        ),
      },
      {
        key: "price",
        label: "Price",
        render: (row) => formatAmount(row.price, row.currency),
      },
      {
        key: "status",
        label: "Status",
        render: (row) => (
          <Badge variant={getStatusVariant(row.status)}>
            {formatLabel(row.status)}
          </Badge>
        ),
      },
      {
        key: "paymentStatus",
        label: "Payment",
        render: (row) => (
          <Badge variant={getStatusVariant(row.paymentStatus)}>
            {formatLabel(row.paymentStatus)}
          </Badge>
        ),
      },
      {
        key: "activationSource",
        label: "Activation",
        render: (row) => formatLabel(row.activationSource),
      },
      {
        key: "startsAt",
        label: "Start Date",
        render: (row) => formatDate(row.startsAt),
      },
      {
        key: "endsAt",
        label: "End Date",
        render: (row) => formatDate(row.endsAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="customer-subscription-page__table-actions">
            <Button variant="secondary" onClick={() => openDetailsModal(row)}>
              View
            </Button>

            {row.status === "PENDING" && (
              <Button
                variant="secondary"
                onClick={() => openActionModal(row, "ACTIVATE")}
              >
                Activate
              </Button>
            )}

            {row.status === "ACTIVE" && (
              <Button
                variant="secondary"
                onClick={() => openActionModal(row, "SUSPEND")}
              >
                Suspend
              </Button>
            )}

            {!["ACTIVE", "SUSPENDED"].includes(row.status) && (
              <Button variant="danger" onClick={() => openDeleteModal(row)}>
                Delete
              </Button>
            )}
          </div>
        ),
      },
    ],
    [],
  );

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="customer-subscription-page">
        {/* Page Header */}

        <PageHeader
          title="Customer Subscriptions"
          description="View and manage customer subscription requests, activation and lifecycle."
        />

        {/* Summary Cards */}

        <div className="customer-subscription-page__summary">
          <Grid columns={5} gap={16}>
            <GridItem>
              <SummaryCard
                title="Total Subscriptions"
                value={summary.total}
                description="All matching records"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Pending"
                value={summary.pending}
                description="Pending on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Active"
                value={summary.active}
                description="Active on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Suspended"
                value={summary.suspended}
                description="Suspended on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Expired"
                value={summary.expired}
                description="Expired on current page"
              />
            </GridItem>
          </Grid>
        </div>

        {/* Search and Filters */}

        <div className="customer-subscription-page__filters">
          <Input
            name="search"
            placeholder="Search plan name, code or payment reference..."
            value={search}
            onChange={handleSearchChange}
          />

          <Input
            name="userId"
            placeholder="Customer User ID"
            value={userIdFilter}
            onChange={handleUserIdChange}
          />

          <Input
            name="subscriptionPlanId"
            placeholder="Subscription Plan ID"
            value={planIdFilter}
            onChange={handlePlanIdChange}
          />

          <Select
            name="status"
            value={statusFilter}
            placeholder="All Statuses"
            options={STATUS_OPTIONS}
            onChange={handleStatusChange}
          />

          <Select
            name="paymentStatus"
            value={paymentStatusFilter}
            placeholder="All Payment Statuses"
            options={PAYMENT_STATUS_OPTIONS}
            onChange={handlePaymentStatusChange}
          />

          <Select
            name="activationSource"
            value={activationSourceFilter}
            placeholder="All Activation Sources"
            options={ACTIVATION_SOURCE_OPTIONS}
            onChange={handleActivationSourceChange}
          />

          {hasActiveFilters && (
            <Button variant="secondary" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}
        </div>

        {/* Subscription Table */}

        <section className="customer-subscription-page__table-section">
          {errors?.list && !loading?.list && (
            <div className="customer-subscription-page__error">
              <p>{getErrorMessage(errors.list)}</p>

              <Button
                variant="secondary"
                onClick={() => loadSubscriptions(page, limit)}
              >
                Retry
              </Button>
            </div>
          )}

          <Table
            title="Customer Subscription List"
            columns={columns}
            data={subscriptions || []}
            rowKey="id"
            loading={Boolean(loading?.list)}
            emptyMessage={
              hasActiveFilters
                ? "No customer subscriptions match your filters."
                : "No customer subscriptions found."
            }
            pagination={pagination}
            onPageChange={(nextPage) => setPage(nextPage)}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
          />
        </section>

        {/* Subscription Details Modal */}

        <Modal
          isOpen={Boolean(selectedSubscription)}
          onClose={closeDetailsModal}
          title="Customer Subscription Details"
          size="large"
          closeOnOverlayClick={false}
        >
          {selectedSubscription && (
            <div className="customer-subscription-page__details">
              <section className="customer-subscription-page__details-section">
                <h3>Subscription Information</h3>

                <div className="customer-subscription-page__details-grid">
                  <div className="customer-subscription-page__detail-item">
                    <span>Plan Name</span>
                    <strong>{getPlanName(selectedSubscription)}</strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Plan Code</span>
                    <strong>
                      {selectedSubscription.planSnapshot?.code || "—"}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Customer User ID</span>
                    <strong>{selectedSubscription.userId || "—"}</strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Subscription ID</span>
                    <strong>{getSubscriptionId(selectedSubscription)}</strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Status</span>
                    <Badge
                      variant={getStatusVariant(selectedSubscription.status)}
                    >
                      {formatLabel(selectedSubscription.status)}
                    </Badge>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Activation Source</span>
                    <strong>
                      {formatLabel(selectedSubscription.activationSource)}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="customer-subscription-page__details-section">
                <h3>Billing Information</h3>

                <div className="customer-subscription-page__details-grid">
                  <div className="customer-subscription-page__detail-item">
                    <span>Price</span>
                    <strong>
                      {formatAmount(
                        selectedSubscription.price,
                        selectedSubscription.currency,
                      )}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Billing Cycle</span>
                    <strong>
                      {formatLabel(selectedSubscription.billingCycle)}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Billing Duration</span>
                    <strong>
                      {selectedSubscription.billingInterval || "—"}{" "}
                      {formatLabel(selectedSubscription.billingDurationUnit)}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Payment Status</span>
                    <Badge
                      variant={getStatusVariant(
                        selectedSubscription.paymentStatus,
                      )}
                    >
                      {formatLabel(selectedSubscription.paymentStatus)}
                    </Badge>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Payment Reference</span>
                    <strong>
                      {selectedSubscription.paymentReference || "—"}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="customer-subscription-page__details-section">
                <h3>Subscription Period</h3>

                <div className="customer-subscription-page__details-grid">
                  <div className="customer-subscription-page__detail-item">
                    <span>Starts At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.startsAt)}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Ends At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.endsAt)}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Activated At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.activatedAt)}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Activated By</span>
                    <strong>{selectedSubscription.activatedBy || "—"}</strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Cancelled At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.cancelledAt)}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="customer-subscription-page__details-section">
                <h3>Additional Information</h3>

                <div className="customer-subscription-page__details-grid">
                  <div className="customer-subscription-page__detail-item">
                    <span>Created At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.createdAt)}
                    </strong>
                  </div>

                  <div className="customer-subscription-page__detail-item">
                    <span>Updated At</span>
                    <strong>
                      {formatDateTime(selectedSubscription.updatedAt)}
                    </strong>
                  </div>
                </div>

                {selectedSubscription.cancellationReason && (
                  <div className="customer-subscription-page__note">
                    <span>Cancellation Reason</span>
                    <p>{selectedSubscription.cancellationReason}</p>
                  </div>
                )}

                {selectedSubscription.adminNote && (
                  <div className="customer-subscription-page__note">
                    <span>Admin Note</span>
                    <p>{selectedSubscription.adminNote}</p>
                  </div>
                )}
              </section>
            </div>
          )}

          <div className="customer-subscription-page__modal-actions">
            <Button variant="secondary" onClick={closeDetailsModal}>
              Close
            </Button>
          </div>
        </Modal>

        {/* Activate / Suspend Confirmation Modal */}

        <Modal
          isOpen={Boolean(actionSubscription)}
          onClose={closeActionModal}
          title={
            actionType === "ACTIVATE"
              ? "Activate Customer Subscription"
              : "Suspend Customer Subscription"
          }
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="customer-subscription-page__confirm">
            <p>
              {actionType === "ACTIVATE"
                ? "Are you sure you want to activate this customer subscription?"
                : "Are you sure you want to suspend this active customer subscription?"}
            </p>

            <p>
              <strong>Plan:</strong> {getPlanName(actionSubscription)}
            </p>

            <p>
              <strong>Customer ID:</strong> {actionSubscription?.userId || "—"}
            </p>

            {actionType === "ACTIVATE" && (
              <p>
                The subscription will become active according to its billing
                configuration.
              </p>
            )}

            {actionType === "SUSPEND" && (
              <p>
                The customer subscription will be suspended. The subscription
                record will remain available for administration.
              </p>
            )}
          </div>

          <div className="customer-subscription-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeActionModal}
              disabled={loading?.activate || loading?.suspend}
            >
              Cancel
            </Button>

            <Button
              loading={Boolean(loading?.activate || loading?.suspend)}
              onClick={handleLifecycleAction}
            >
              {actionType === "ACTIVATE" ? "Activate" : "Suspend"}
            </Button>
          </div>
        </Modal>

        {/* Delete Confirmation Modal */}

        <Modal
          isOpen={Boolean(deleteSubscription)}
          onClose={closeDeleteModal}
          title="Delete Customer Subscription"
          size="small"
          closeOnOverlayClick={false}
        >
          <div className="customer-subscription-page__confirm">
            <p>Are you sure you want to delete this customer subscription?</p>

            <p>
              <strong>Plan:</strong> {getPlanName(deleteSubscription)}
            </p>

            <p>
              <strong>Customer ID:</strong> {deleteSubscription?.userId || "—"}
            </p>

            <p>
              This action will soft-delete the subscription. Active and
              suspended subscriptions cannot be deleted.
            </p>
          </div>

          <div className="customer-subscription-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeDeleteModal}
              disabled={loading?.delete}
            >
              Cancel
            </Button>

            <Button
              variant="danger"
              loading={Boolean(loading?.delete)}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default CustomerSubscriptionPage;
