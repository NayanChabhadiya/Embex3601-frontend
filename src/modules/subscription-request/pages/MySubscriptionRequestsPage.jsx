import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import "../styles/my-subscription-requests.scss";

import PageContainer from "../../../components/layout/page/PageContainer.jsx";
import PageHeader from "../../../components/layout/page/components/PageHeader.jsx";

import Badge from "../../../components/common/badge/Badge.jsx";
import Button from "../../../components/common/button/Button.jsx";
import SummaryCard from "../../../components/common/card/SummaryCard.jsx";
import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";
import Modal from "../../../components/common/modal/Modal.jsx";
import Table from "../../../components/common/table/Table.jsx";

import { selectActiveAccountId } from "../../active-account/store/active-account.selectors.js";

import { fetchSubscriptionRequests } from "../store/subscription-request.thunks.js";

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getRequestId = (request) => String(request?.id ?? request?._id ?? "");

const getRequestAccountId = (request) => {
  const accountId = request?.accountId;

  if (!accountId) return null;

  if (typeof accountId === "object") {
    return String(accountId.id ?? accountId._id ?? "");
  }

  return String(accountId);
};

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
  const numericAmount =
    typeof amount === "object" && amount !== null
      ? Number(amount.$numberDecimal ?? amount.toString())
      : Number(amount);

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
    case "PENDING":
      return "warning";

    case "APPROVED":
      return "success";

    case "REJECTED":
      return "danger";

    default:
      return "neutral";
  }
};

const getPlanName = (request) =>
  request?.planSnapshot?.name || request?.planSnapshot?.code || "Unknown Plan";

// -----------------------------------------------------------------------------
// My Subscription Requests Page
// -----------------------------------------------------------------------------

const MySubscriptionRequestsPage = () => {
  const dispatch = useDispatch();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const accountId = useSelector(selectActiveAccountId);

  const requests = useSelector(
    (state) => state.subscriptionRequest?.subscriptionRequests ?? [],
  );

  const pagination = useSelector(
    (state) => state.subscriptionRequest?.pagination?.customer,
  );

  const loading = useSelector(
    (state) => state.subscriptionRequest?.loading ?? {},
  );

  const errors = useSelector((state) => state.subscriptionRequest?.error ?? {});

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedRequest, setSelectedRequest] = useState(null);

  // ---------------------------------------------------------------------------
  // Account-Specific Request Data
  // ---------------------------------------------------------------------------

  const accountRequests = useMemo(() => {
    if (!accountId || !Array.isArray(requests)) {
      return [];
    }

    return requests.filter(
      (request) => getRequestAccountId(request) === accountId,
    );
  }, [requests, accountId]);

  // ---------------------------------------------------------------------------
  // Load Subscription Requests
  // ---------------------------------------------------------------------------

  const loadRequests = useCallback(
    (targetPage = 1, targetLimit = 10) => {
      if (!accountId) {
        return Promise.resolve(null);
      }

      return dispatch(
        fetchSubscriptionRequests({
          accountId,
          page: targetPage,
          limit: targetLimit,
          sortBy: "requestedAt",
          sortOrder: "desc",
        }),
      );
    },
    [dispatch, accountId],
  );

  // Reset pagination when selected Account changes.

  useEffect(() => {
    setPage(1);
    setSelectedRequest(null);
  }, [accountId]);

  // Fetch requests for selected Account.

  useEffect(() => {
    if (!accountId) return;

    loadRequests(page, limit);
  }, [accountId, page, limit, loadRequests]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const summary = useMemo(() => {
    const items = accountRequests;

    return {
      total: pagination?.total ?? items.length,
      pending: items.filter((item) => item.status === "PENDING").length,
      approved: items.filter((item) => item.status === "APPROVED").length,
      rejected: items.filter((item) => item.status === "REJECTED").length,
    };
  }, [accountRequests, pagination]);

  // ---------------------------------------------------------------------------
  // Request Details
  // ---------------------------------------------------------------------------

  const openDetailsModal = (request) => {
    setSelectedRequest(request);
  };

  const closeDetailsModal = () => {
    setSelectedRequest(null);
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
          <div className="my-subscription-requests-page__plan-info">
            <strong>{getPlanName(row)}</strong>
            <span>{row?.planSnapshot?.code || "—"}</span>
          </div>
        ),
      },
      {
        key: "price",
        label: "Price",
        render: (row) =>
          formatAmount(
            row?.planSnapshot?.price,
            row?.planSnapshot?.currency || "INR",
          ),
      },
      {
        key: "billingCycle",
        label: "Billing Cycle",
        render: (row) => formatLabel(row?.planSnapshot?.billingCycle),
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
        key: "requestedAt",
        label: "Requested At",
        render: (row) => formatDate(row.requestedAt),
      },
      {
        key: "reviewedAt",
        label: "Reviewed At",
        render: (row) => formatDate(row.reviewedAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="my-subscription-requests-page__table-actions">
            <Button variant="secondary" onClick={() => openDetailsModal(row)}>
              View
            </Button>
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
      <div className="my-subscription-requests-page">
        <PageHeader
          title="My Subscription Requests"
          description="View your subscription plan requests and track their approval status."
        />

        {/* Summary Cards */}

        <div className="my-subscription-requests-page__summary">
          <Grid columns={4} gap={16}>
            <GridItem>
              <SummaryCard
                title="Total Requests"
                value={accountId ? summary.total : 0}
                description="All subscription requests"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Pending"
                value={accountId ? summary.pending : 0}
                description="Awaiting admin review on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Approved"
                value={accountId ? summary.approved : 0}
                description="Approved on current page"
              />
            </GridItem>

            <GridItem>
              <SummaryCard
                title="Rejected"
                value={accountId ? summary.rejected : 0}
                description="Rejected on current page"
              />
            </GridItem>
          </Grid>
        </div>

        {/* Account Selection Notice */}

        {!accountId && (
          <div className="my-subscription-requests-page__error" role="alert">
            <p>Please select an account to view its subscription requests.</p>
          </div>
        )}

        {/* Error */}

        {accountId && errors?.list && !loading?.list && (
          <div className="my-subscription-requests-page__error" role="alert">
            <p>{getErrorMessage(errors.list)}</p>

            <Button
              variant="secondary"
              onClick={() => loadRequests(page, limit)}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Subscription Request Table */}

        {accountId && (
          <section className="my-subscription-requests-page__table-section">
            <Table
              title="My Subscription Request History"
              columns={columns}
              data={accountRequests}
              rowKey="id"
              loading={Boolean(loading?.list)}
              emptyMessage="You have not submitted any subscription requests yet."
              pagination={pagination}
              onPageChange={(nextPage) => setPage(nextPage)}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
            />
          </section>
        )}

        {/* Subscription Request Details Modal */}

        <Modal
          isOpen={Boolean(selectedRequest)}
          onClose={closeDetailsModal}
          title="Subscription Request Details"
          size="large"
          closeOnOverlayClick={false}
        >
          {selectedRequest && (
            <div className="my-subscription-requests-page__details">
              <section className="my-subscription-requests-page__details-section">
                <h3>Request Information</h3>

                <div className="my-subscription-requests-page__details-grid">
                  <div className="my-subscription-requests-page__detail-item">
                    <span>Request ID</span>
                    <strong>{getRequestId(selectedRequest)}</strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Status</span>
                    <Badge variant={getStatusVariant(selectedRequest.status)}>
                      {formatLabel(selectedRequest.status)}
                    </Badge>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Requested At</span>
                    <strong>
                      {formatDateTime(selectedRequest.requestedAt)}
                    </strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Reviewed At</span>
                    <strong>
                      {formatDateTime(selectedRequest.reviewedAt)}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="my-subscription-requests-page__details-section">
                <h3>Requested Plan</h3>

                <div className="my-subscription-requests-page__details-grid">
                  <div className="my-subscription-requests-page__detail-item">
                    <span>Plan Name</span>
                    <strong>{getPlanName(selectedRequest)}</strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Plan Code</span>
                    <strong>{selectedRequest.planSnapshot?.code || "—"}</strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Plan Type</span>
                    <strong>
                      {formatLabel(selectedRequest.planSnapshot?.type)}
                    </strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Price</span>
                    <strong>
                      {formatAmount(
                        selectedRequest.planSnapshot?.price,
                        selectedRequest.planSnapshot?.currency || "INR",
                      )}
                    </strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Billing Cycle</span>
                    <strong>
                      {formatLabel(selectedRequest.planSnapshot?.billingCycle)}
                    </strong>
                  </div>

                  <div className="my-subscription-requests-page__detail-item">
                    <span>Billing Duration</span>
                    <strong>
                      {selectedRequest.planSnapshot?.billingDuration || "—"}{" "}
                      {formatLabel(
                        selectedRequest.planSnapshot?.billingDurationUnit,
                      )}
                    </strong>
                  </div>
                </div>
              </section>

              {selectedRequest.adminNote && (
                <section className="my-subscription-requests-page__details-section">
                  <h3>Admin Note</h3>

                  <div className="my-subscription-requests-page__note">
                    {selectedRequest.adminNote}
                  </div>
                </section>
              )}

              {selectedRequest.rejectionReason && (
                <section className="my-subscription-requests-page__details-section">
                  <h3>Rejection Information</h3>

                  <div className="my-subscription-requests-page__note">
                    {selectedRequest.rejectionReason}
                  </div>
                </section>
              )}
            </div>
          )}

          <div className="my-subscription-requests-page__modal-actions">
            <Button variant="secondary" onClick={closeDetailsModal}>
              Close
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default MySubscriptionRequestsPage;
