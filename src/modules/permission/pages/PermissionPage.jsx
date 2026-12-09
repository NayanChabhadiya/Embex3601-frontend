import "../styles/permission.scss";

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
  createPermission,
  fetchPermissions,
  getPermissionById,
  updatePermission,
} from "../store/permission.thunks.js";

import {
  selectPermissions,
  selectSelectedPermission,
  selectPermissionPagination,
  selectPermissionListLoading,
  selectPermissionCreateLoading,
  selectPermissionDetailsLoading,
  selectPermissionUpdateLoading,
  selectPermissionListError,
} from "../store/permission.selectors.js";

import { clearSelectedPermission } from "../store/permission.slice.js";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const INITIAL_FORM = {
  code: "",
  name: "",
  description: "",
  module: "",
  resource: "",
  action: "",
  status: "ACTIVE",
};

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const MODULE_OPTIONS = [
  "ACCOUNT",
  "ACCOUNT_MEMBERSHIP",
  "ROLE",
  "PERMISSION",
  "ROLE_PERMISSION",
  "USER",
  "SUBSCRIPTION",
  "WORKSPACE",
  "COMPANY",
  "BRANCH",
  "WAREHOUSE",
  "INVENTORY",
  "PRODUCT",
  "PURCHASE",
  "SALES",
  "JOB_WORK",
  "ACCOUNTING",
  "GST",
  "REPORT",
  "SETTINGS",
].map((value) => ({ value, label: value.replaceAll("_", " ") }));

const ACTION_OPTIONS = [
  "CREATE",
  "READ",
  "UPDATE",
  "DELETE",
  "APPROVE",
  "REJECT",
  "CANCEL",
  "EXPORT",
  "IMPORT",
  "PRINT",
  "MANAGE",
].map((value) => ({ value, label: value }));

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

const getErrorMessage = (error) =>
  error?.message || "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

const getPermissionId = (permission) =>
  permission?.id ?? permission?._id ?? null;

// -----------------------------------------------------------------------------
// Permission Page
// -----------------------------------------------------------------------------

const PermissionPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // Redux State
  const permissions = useSelector(selectPermissions);
  const selectedPermission = useSelector(selectSelectedPermission);
  const pagination = useSelector(selectPermissionPagination);

  const loading = useSelector(selectPermissionListLoading);
  const creating = useSelector(selectPermissionCreateLoading);
  const detailsLoading = useSelector(selectPermissionDetailsLoading);
  const updating = useSelector(selectPermissionUpdateLoading);
  const listError = useSelector(selectPermissionListError);

  // Local State
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);

  const [editingPermission, setEditingPermission] = useState(null);

  const page = pagination?.page || 1;
  const limit = pagination?.limit || 20;

  // ---------------------------------------------------------------------------
  // Load Permissions
  // ---------------------------------------------------------------------------

  const loadPermissions = useCallback(
    (targetPage = page, targetLimit = limit) =>
      dispatch(
        fetchPermissions({
          page: targetPage,
          limit: targetLimit,
        }),
      ),
    [dispatch, page, limit],
  );

  useEffect(() => {
    dispatch(fetchPermissions({ page: 1, limit: 20 }));
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Search
  // ---------------------------------------------------------------------------

  const filteredPermissions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return permissions;

    return permissions.filter((permission) =>
      [
        permission.code,
        permission.name,
        permission.description,
        permission.module,
        permission.resource,
        permission.action,
        permission.status,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(searchValue),
      ),
    );
  }, [permissions, search]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const activeCount = permissions.filter(
    (permission) => permission.status === "ACTIVE",
  ).length;

  const inactiveCount = permissions.filter(
    (permission) => permission.status === "INACTIVE",
  ).length;

  // ---------------------------------------------------------------------------
  // Form Handlers
  // ---------------------------------------------------------------------------

  const openCreateModal = () => {
    setEditingPermission(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    dispatch(clearSelectedPermission());
    setIsFormOpen(true);
  };

  const openEditModal = (permission) => {
    setEditingPermission(permission);

    setForm({
      code: permission.code || "",
      name: permission.name || "",
      description: permission.description || "",
      module: permission.module || "",
      resource: permission.resource || "",
      action: permission.action || "",
      status: permission.status || "ACTIVE",
    });

    setFormErrors({});
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    if (creating || updating) return;

    setIsFormOpen(false);
    setEditingPermission(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFormErrors((current) => ({
      ...current,
      [name]: "",
    }));
  };

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------

  const validateForm = () => {
    const errors = {};

    if (!editingPermission) {
      const code = form.code.trim().toUpperCase();

      if (!code) {
        errors.code = "Permission code is required.";
      } else if (code.length < 3 || code.length > 100) {
        errors.code = "Code must be between 3 and 100 characters.";
      } else if (!/^[A-Z][A-Z0-9_]*$/.test(code)) {
        errors.code =
          "Use uppercase letters, numbers and underscores. Start with a letter.";
      }

      if (!form.module) {
        errors.module = "Module is required.";
      }

      if (!form.resource.trim()) {
        errors.resource = "Resource is required.";
      }

      if (!form.action) {
        errors.action = "Action is required.";
      }
    }

    const name = form.name.trim();

    if (!name) {
      errors.name = "Permission name is required.";
    } else if (name.length < 2 || name.length > 100) {
      errors.name = "Name must be between 2 and 100 characters.";
    }

    if (form.description.trim().length > 500) {
      errors.description = "Description cannot exceed 500 characters.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // ---------------------------------------------------------------------------
  // Create / Update
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status,
    };

    try {
      if (editingPermission) {
        await dispatch(
          updatePermission({
            permissionId: getPermissionId(editingPermission),
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Permission updated successfully.",
        });
      } else {
        await dispatch(
          createPermission({
            ...payload,
            code: form.code.trim().toUpperCase(),
            module: form.module.trim().toUpperCase(),
            resource: form.resource.trim().toUpperCase(),
            action: form.action.trim().toUpperCase(),
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Permission created successfully.",
        });
      }

      setIsFormOpen(false);
      setEditingPermission(null);
      setForm(INITIAL_FORM);
      setFormErrors({});

      await loadPermissions(page, limit).unwrap();
    } catch (error) {
      showToast({
        type: "error",
        message: getErrorMessage(error),
      });
    }
  };

  // ---------------------------------------------------------------------------
  // View Permission
  // ---------------------------------------------------------------------------

  const openViewModal = async (permission) => {
    const permissionId = getPermissionId(permission);

    if (!permissionId) {
      showToast({
        type: "error",
        message: "Permission ID is missing.",
      });
      return;
    }

    dispatch(clearSelectedPermission());
    setIsViewOpen(true);

    try {
      await dispatch(getPermissionById(permissionId)).unwrap();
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
    dispatch(clearSelectedPermission());
  };

  // ---------------------------------------------------------------------------
  // Table Columns
  // ---------------------------------------------------------------------------

  const columns = useMemo(
    () => [
      {
        key: "code",
        label: "Permission Code",
      },
      {
        key: "name",
        label: "Permission Name",
      },
      {
        key: "module",
        label: "Module",
      },
      {
        key: "resource",
        label: "Resource",
      },
      {
        key: "action",
        label: "Action",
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
        key: "createdAt",
        label: "Created At",
        render: (row) => formatDate(row.createdAt),
      },
      {
        key: "actions",
        label: "Actions",
        render: (row) => (
          <div className="permission-page__table-actions">
            <Button variant="secondary" onClick={() => openViewModal(row)}>
              View
            </Button>

            <Button variant="secondary" onClick={() => openEditModal(row)}>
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
      <div className="permission-page">
        <PageHeader
          title="Permissions"
          description="Manage the permission catalog used for EMBEX360 authorization."
          actions={<Button onClick={openCreateModal}>Create Permission</Button>}
        />

        {/* Summary Cards */}

        <Grid columns={3} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Permissions"
              value={pagination?.total ?? 0}
              description="All registered permissions"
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

        {/* Permission Table */}

        <section className="permission-page__table-section">
          {listError && !loading && (
            <div className="permission-page__error">
              <p>{getErrorMessage(listError)}</p>

              <Button variant="secondary" onClick={loadPermissions}>
                Retry
              </Button>
            </div>
          )}

          <Table
            title="Permission List"
            columns={columns}
            data={filteredPermissions}
            rowKey="id"
            loading={loading}
            emptyMessage={
              search
                ? "No permissions match your search."
                : "No permissions found. Create your first permission."
            }
            pagination={pagination}
            onPageChange={(nextPage) => {
              loadPermissions(nextPage, limit);
            }}
            onLimitChange={(nextLimit) => {
              loadPermissions(1, nextLimit);
            }}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search current page..."
          />
        </section>

        {/* Create / Edit Modal */}

        <Modal
          isOpen={isFormOpen}
          onClose={closeFormModal}
          title={editingPermission ? "Edit Permission" : "Create Permission"}
          size="medium"
          closeOnOverlayClick={false}
        >
          <form onSubmit={handleSubmit}>
            <div className="permission-page__form">
              <Input
                label="Permission Code"
                name="code"
                placeholder="e.g. INVENTORY_CREATE"
                value={form.code}
                onChange={handleFormChange}
                error={formErrors.code}
                required
                disabled={Boolean(editingPermission)}
              />

              <Input
                label="Permission Name"
                name="name"
                placeholder="Enter permission name"
                value={form.name}
                onChange={handleFormChange}
                error={formErrors.name}
                required
              />

              <Input
                label="Description"
                name="description"
                placeholder="Enter permission description"
                value={form.description}
                onChange={handleFormChange}
                error={formErrors.description}
              />

              <Select
                label="Module"
                name="module"
                value={form.module}
                onChange={handleFormChange}
                options={MODULE_OPTIONS}
                placeholder="Select module"
                error={formErrors.module}
                required
                disabled={Boolean(editingPermission)}
              />

              <Input
                label="Resource"
                name="resource"
                placeholder="e.g. INVENTORY"
                value={form.resource}
                onChange={handleFormChange}
                error={formErrors.resource}
                required
                disabled={Boolean(editingPermission)}
              />

              <Select
                label="Action"
                name="action"
                value={form.action}
                onChange={handleFormChange}
                options={ACTION_OPTIONS}
                placeholder="Select action"
                error={formErrors.action}
                required
                disabled={Boolean(editingPermission)}
              />

              <Select
                label="Status"
                name="status"
                value={form.status}
                onChange={handleFormChange}
                options={STATUS_OPTIONS}
                placeholder="Select status"
                required
              />
            </div>

            <div className="permission-page__modal-actions">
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
                {editingPermission ? "Update Permission" : "Create Permission"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* View Permission Modal */}

        <Modal
          isOpen={isViewOpen}
          onClose={closeViewModal}
          title="Permission Details"
          size="medium"
          closeOnOverlayClick={false}
        >
          {detailsLoading ? (
            <p>Loading permission details...</p>
          ) : selectedPermission ? (
            <>
              <div className="permission-page__details">
                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">Code</span>
                  <span className="permission-page__details-value">
                    {selectedPermission.code || "-"}
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">Name</span>
                  <span className="permission-page__details-value">
                    {selectedPermission.name || "-"}
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">
                    Description
                  </span>
                  <span className="permission-page__details-value">
                    {selectedPermission.description || "-"}
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">Module</span>
                  <span className="permission-page__details-value">
                    {selectedPermission.module || "-"}
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">
                    Resource
                  </span>
                  <span className="permission-page__details-value">
                    {selectedPermission.resource || "-"}
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">Action</span>
                  <span className="permission-page__details-value">
                    {selectedPermission.action || "-"}
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">Status</span>
                  <span className="permission-page__details-value">
                    <Badge
                      variant={
                        selectedPermission.status === "ACTIVE"
                          ? "success"
                          : "neutral"
                      }
                    >
                      {selectedPermission.status || "-"}
                    </Badge>
                  </span>
                </div>

                <div className="permission-page__details-row">
                  <span className="permission-page__details-label">
                    Created At
                  </span>
                  <span className="permission-page__details-value">
                    {formatDate(selectedPermission.createdAt)}
                  </span>
                </div>
              </div>

              <div className="permission-page__modal-actions">
                <Button variant="secondary" onClick={closeViewModal}>
                  Close
                </Button>
              </div>
            </>
          ) : (
            <p>Permission details are unavailable.</p>
          )}
        </Modal>
      </div>
    </PageContainer>
  );
};

export default PermissionPage;
