import "../styles/account.scss";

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
import Modal from "../../../components/common/modal/Modal.jsx";
import Table from "../../../components/common/table/Table.jsx";
import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import {
  createAccount,
  fetchAccounts,
  getAccountById,
  updateAccount,
} from "../store/account.thunks.js";

import {
  selectAccounts,
  selectAccountPagination,
  selectAccountListLoading,
  selectAccountCreateLoading,
  selectAccountUpdateLoading,
  selectAccountDetailsLoading,
  selectSelectedAccount,
  selectAccountListError,
} from "../store/account.selectors.js";

import { clearSelectedAccount } from "../store/account.slice.js";

import {
  fetchAccessibleAccounts,
  selectActiveAccount,
} from "../../active-account/store/active-account.thunks.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  name: "",
  code: "",
  description: "",
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getAccountId = (account) => String(account?.id ?? account?._id ?? "");

const getErrorMessage = (error) =>
  error?.message ||
  error?.error?.message ||
  (typeof error === "string" ? error : "") ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN");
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
      return "success";

    case "SUSPENDED":
      return "danger";

    case "CLOSED":
      return "neutral";

    default:
      return "info";
  }
};

// -----------------------------------------------------------------------------
// Account Page
// -----------------------------------------------------------------------------

const AccountPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const accounts = useSelector(selectAccounts);
  const pagination = useSelector(selectAccountPagination);
  const selectedAccount = useSelector(selectSelectedAccount);

  const loading = useSelector(selectAccountListLoading);
  const creating = useSelector(selectAccountCreateLoading);
  const updating = useSelector(selectAccountUpdateLoading);
  const detailsLoading = useSelector(selectAccountDetailsLoading);
  const listError = useSelector(selectAccountListError);

  // ---------------------------------------------------------------------------
  // Local State
  // ---------------------------------------------------------------------------

  const [search, setSearch] = useState("");

  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const [editingAccount, setEditingAccount] = useState(null);
  const [viewingAccount, setViewingAccount] = useState(null);
  const [detailsError, setDetailsError] = useState("");

  const page = pagination?.page || 1;
  const limit = pagination?.limit || 20;

  // ---------------------------------------------------------------------------
  // Load Accounts
  // ---------------------------------------------------------------------------

  const loadAccounts = useCallback(
    (targetPage = page, targetLimit = limit) => {
      return dispatch(
        fetchAccounts({
          page: targetPage,
          limit: targetLimit,
          sortOrder: "desc",
        }),
      );
    },
    [dispatch, page, limit],
  );

  useEffect(() => {
    loadAccounts(1, 20);
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const filteredAccounts = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return accounts;

    return accounts.filter((account) =>
      [account.name, account.code, account.description, account.status].some(
        (value) =>
          String(value || "")
            .toLowerCase()
            .includes(searchValue),
      ),
    );
  }, [accounts, search]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const activeCount = accounts.filter(
    (account) => account.status === "ACTIVE",
  ).length;

  const suspendedCount = accounts.filter(
    (account) => account.status === "SUSPENDED",
  ).length;

  // ---------------------------------------------------------------------------
  // Form Handlers
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingAccount(null);
    setForm(INITIAL_FORM);
    setFormErrors({});

    dispatch(clearSelectedAccount());

    setIsFormOpen(true);
  };

  const openEditModal = (account) => {
    setEditingAccount(account);

    setForm({
      name: account.name || "",
      code: account.code || "",
      description: account.description || "",
    });

    setFormErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (creating || updating) return;

    setIsFormOpen(false);
    setEditingAccount(null);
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

  // ---------------------------------------------------------------------------
  // Form Validation
  // ---------------------------------------------------------------------------

  const validateForm = () => {
    const errors = {};

    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    const description = form.description.trim();

    if (!name) {
      errors.name = "Account name is required.";
    } else if (name.length < 2 || name.length > 100) {
      errors.name = "Account name must be between 2 and 100 characters.";
    }

    if (!editingAccount) {
      if (!code) {
        errors.code = "Account code is required.";
      } else if (!/^[A-Z0-9_-]+$/.test(code)) {
        errors.code = "Use uppercase letters, numbers, underscores or hyphens.";
      } else if (code.length < 3 || code.length > 30) {
        errors.code = "Account code must be between 3 and 30 characters.";
      }
    }

    if (description.length > 500) {
      errors.description = "Description cannot exceed 500 characters.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // ---------------------------------------------------------------------------
  // Submit Form
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
    };

    try {
      if (editingAccount) {
        await dispatch(
          updateAccount({
            accountId: getAccountId(editingAccount),
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Account updated successfully.",
        });
      } else {
        const createResponse = await dispatch(
          createAccount({
            ...payload,
            code: form.code.trim().toUpperCase(),
          }),
        ).unwrap();

        // Extract newly created Account
        const createdAccount = createResponse?.data ?? null;

        const createdAccountId =
          createdAccount?.id ?? createdAccount?._id ?? null;

        if (!createdAccountId) {
          throw new Error("Account created, but Account ID was not returned.");
        }

        // Refresh accessible Accounts
        await dispatch(fetchAccessibleAccounts()).unwrap();

        // Select newly created Account
        await dispatch(selectActiveAccount(String(createdAccountId))).unwrap();

        showToast({
          type: "success",
          message: "Account created and selected successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingAccount(null);
      setForm(INITIAL_FORM);
      setFormErrors({});

      await loadAccounts(page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // View Account Details
  // ---------------------------------------------------------------------------

  const openDetailsModal = async (account) => {
    const accountId = getAccountId(account);

    setViewingAccount(account);
    setDetailsError("");
    setIsDetailsOpen(true);

    dispatch(clearSelectedAccount());

    try {
      await dispatch(getAccountById(accountId)).unwrap();
    } catch (error) {
      setDetailsError(getErrorMessage(error));
    }
  };

  const closeDetailsModal = () => {
    if (detailsLoading) return;

    setIsDetailsOpen(false);
    setViewingAccount(null);
    setDetailsError("");

    dispatch(clearSelectedAccount());
  };

  const accountDetails = selectedAccount || viewingAccount;

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = useMemo(
    () => [
      {
        key: "name",
        label: "Account Name",
      },
      {
        key: "code",
        label: "Account Code",
      },
      {
        key: "description",
        label: "Description",
        render: (row) => row.description || "—",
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
        key: "createdAt",
        label: "Created At",
        render: (row) => formatDate(row.createdAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="account-page__table-actions">
            <Button variant="secondary" onClick={() => openDetailsModal(row)}>
              View
            </Button>

            <Button
              variant="secondary"
              onClick={() => openEditModal(row)}
              disabled={row.status === "CLOSED"}
            >
              Edit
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
      <div className="account-page">
        {/* Page Header */}

        <PageHeader
          title="My Accounts"
          description="Manage your business accounts in EMBEX360."
          actions={<Button onClick={openCreateModal}>Create Account</Button>}
        />

        {/* Summary Cards */}

        <Grid columns={3} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Accounts"
              value={pagination?.total ?? 0}
              description="All registered accounts"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active Accounts"
              value={activeCount}
              description="Active on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Suspended Accounts"
              value={suspendedCount}
              description="Suspended on current page"
            />
          </GridItem>
        </Grid>

        {/* Account Table */}

        <section className="account-page__table-section">
          {listError && !loading && (
            <div className="account-page__error" role="alert">
              <p>{getErrorMessage(listError)}</p>

              <Button
                variant="secondary"
                onClick={() => loadAccounts(page, limit)}
              >
                Retry
              </Button>
            </div>
          )}

          <Table
            title="Account List"
            columns={columns}
            data={filteredAccounts}
            rowKey="id"
            loading={loading}
            emptyMessage={
              search
                ? "No accounts match your search."
                : "No accounts found. Create your first account."
            }
            pagination={pagination}
            onPageChange={(nextPage) => {
              loadAccounts(nextPage, limit);
            }}
            onLimitChange={(nextLimit) => {
              loadAccounts(1, nextLimit);
            }}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search accounts..."
          />
        </section>

        {/* Create / Edit Account Modal */}

        <Modal
          isOpen={isFormOpen}
          onClose={closeFormModal}
          title={editingAccount ? "Edit Account" : "Create Account"}
          size="medium"
          closeOnOverlayClick={false}
        >
          <form onSubmit={handleSubmit}>
            <div className="account-page__form">
              <Input
                label="Account Name"
                name="name"
                placeholder="Enter account name"
                value={form.name}
                onChange={handleFormChange}
                error={formErrors.name}
                required
              />

              <Input
                label="Account Code"
                name="code"
                placeholder="e.g. EMBEX_MAIN"
                value={form.code}
                onChange={handleFormChange}
                error={formErrors.code}
                required={!editingAccount}
                disabled={Boolean(editingAccount)}
              />

              <Input
                label="Description"
                name="description"
                placeholder="Enter account description"
                value={form.description}
                onChange={handleFormChange}
                error={formErrors.description}
              />
            </div>

            <div className="account-page__modal-actions">
              <Button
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
              >
                {editingAccount ? "Update Account" : "Create Account"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Account Details Modal */}

        <Modal
          isOpen={isDetailsOpen}
          onClose={closeDetailsModal}
          title="Account Details"
          size="medium"
          closeOnOverlayClick={false}
        >
          {detailsLoading ? (
            <p>Loading account details...</p>
          ) : detailsError ? (
            <div className="account-page__error" role="alert">
              <p>{detailsError}</p>

              <Button
                variant="secondary"
                onClick={() => {
                  if (viewingAccount) {
                    openDetailsModal(viewingAccount);
                  }
                }}
              >
                Retry
              </Button>
            </div>
          ) : accountDetails ? (
            <div className="account-page__details">
              <dl>
                <dt>Account Name</dt>
                <dd>{accountDetails.name || "—"}</dd>

                <dt>Account Code</dt>
                <dd>{accountDetails.code || "—"}</dd>

                <dt>Description</dt>
                <dd>{accountDetails.description || "—"}</dd>

                <dt>Status</dt>
                <dd>
                  <Badge variant={getStatusVariant(accountDetails.status)}>
                    {formatLabel(accountDetails.status)}
                  </Badge>
                </dd>

                <dt>Owner User ID</dt>
                <dd>
                  {String(
                    accountDetails.ownerUserId?._id ||
                      accountDetails.ownerUserId ||
                      "—",
                  )}
                </dd>

                <dt>Created At</dt>
                <dd>{formatDateTime(accountDetails.createdAt)}</dd>

                <dt>Last Updated</dt>
                <dd>{formatDateTime(accountDetails.updatedAt)}</dd>
              </dl>
            </div>
          ) : (
            <p>Account details are not available.</p>
          )}

          <div className="account-page__modal-actions">
            <Button
              variant="secondary"
              onClick={closeDetailsModal}
              disabled={detailsLoading}
            >
              Close
            </Button>
          </div>
        </Modal>
      </div>
    </PageContainer>
  );
};

export default AccountPage;
