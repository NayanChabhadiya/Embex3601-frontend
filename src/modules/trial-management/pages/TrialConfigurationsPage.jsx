import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  createTrialConfiguration,
  getTrialConfigurations,
  getTrialConfigurationById,
  updateTrialConfiguration,
  updateTrialConfigurationStatus,
  setDefaultTrialConfiguration,
} from "../store/trial-management.thunks.js";

import {
  selectTrialConfigurations,
  selectTrialManagementLoading,
  selectTrialManagementSubmitting,
  selectTrialManagementError,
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
import Input from "../../../components/common/form/input/Input.jsx";
import Textarea from "../../../components/common/form/textarea/Textarea.jsx";
import Select from "../../../components/common/form/select/Select.jsx";

import Grid from "../../../components/common/grid/Grid.jsx";
import GridItem from "../../../components/common/grid/GridItem.jsx";

import { useToast } from "../../../components/common/toast/ToastProvider.jsx";

import "./trial-configurations.scss";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const DURATION_UNIT_OPTIONS = [{ value: "DAYS", label: "Days" }];

const EXPIRY_POLICY_OPTIONS = [{ value: "READ_ONLY", label: "Read Only" }];

const LIMIT_FIELDS = [
  {
    key: "companies",
    label: "Companies",
    min: 0,
  },
  {
    key: "users",
    label: "Users",
    min: 1,
  },
  {
    key: "branches",
    label: "Branches",
    min: 0,
  },
  {
    key: "warehouses",
    label: "Warehouses",
    min: 0,
  },
  {
    key: "storageMB",
    label: "Storage (MB)",
    min: 0,
  },
  {
    key: "transactions",
    label: "Transactions",
    min: 0,
  },
  {
    key: "apiRequests",
    label: "API Requests",
    min: 0,
  },
];

const DEFAULT_LIMITS = {
  companies: 1,
  users: 2,
  branches: 1,
  warehouses: 1,
  storageMB: 100,
  transactions: null,
  apiRequests: null,
};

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

const getConfigurationFromResponse = (response) =>
  response?.data?.configuration ||
  response?.data ||
  response?.configuration ||
  response ||
  null;

const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "-");

const getStatusVariant = (status) => {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "INACTIVE":
      return "warning";
    default:
      return "neutral";
  }
};

const formatLimit = (value) =>
  value === null || value === undefined ? "Unlimited" : value;

const createInitialFormData = () => ({
  name: "",
  code: "",
  description: "",
  duration: 14,
  durationUnit: "DAYS",
  limits: { ...DEFAULT_LIMITS },
  features: "",
  expiryPolicy: "READ_ONLY",
});

// -----------------------------------------------------------------------------
// Trial Configurations Page
// -----------------------------------------------------------------------------

const TrialConfigurationsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const configurations = useSelector(selectTrialConfigurations);
  const loading = useSelector(selectTrialManagementLoading);
  const submitting = useSelector(selectTrialManagementSubmitting);
  const error = useSelector(selectTrialManagementError);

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
  const [selectedConfiguration, setSelectedConfiguration] = useState(null);

  const [formData, setFormData] = useState(createInitialFormData);
  const [formError, setFormError] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ---------------------------------------------------------------------------
  // Load Configurations
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(getTrialConfigurations());
  }, [dispatch]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const totalConfigurations = configurations.length;

  const activeConfigurations = configurations.filter(
    (item) => item.status === "ACTIVE",
  ).length;

  const inactiveConfigurations = configurations.filter(
    (item) => item.status === "INACTIVE",
  ).length;

  const defaultConfigurations = configurations.filter(
    (item) => item.isDefault === true,
  ).length;

  // ---------------------------------------------------------------------------
  // Search and Status Filter
  // ---------------------------------------------------------------------------

  const filteredConfigurations = useMemo(() => {
    const search = searchValue.trim().toLowerCase();

    return configurations.filter((configuration) => {
      const searchableValues = [
        configuration.name,
        configuration.code,
        configuration.description,
        configuration.status,
      ];

      const matchesSearch =
        !search ||
        searchableValues
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search));

      const matchesStatus =
        statusFilter === "ALL" || configuration.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [configurations, searchValue, statusFilter]);

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const totalRecords = filteredConfigurations.length;

  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  const safePage = Math.min(currentPage, totalPages);

  const paginatedConfigurations = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;

    return filteredConfigurations.slice(startIndex, startIndex + pageSize);
  }, [filteredConfigurations, safePage, pageSize]);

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
    setSelectedConfiguration(null);
    setFormData(createInitialFormData());
    setFormError(null);
    setDetailLoading(false);
  };

  const openCreateModal = () => {
    setSelectedConfiguration(null);
    setFormData(createInitialFormData());
    setFormError(null);
    setModalType("create");
  };

  const openEditModal = (configuration) => {
    setSelectedConfiguration(configuration);

    setFormData({
      name: configuration.name || "",
      code: configuration.code || "",
      description: configuration.description || "",
      duration: configuration.duration ?? 14,
      durationUnit: configuration.durationUnit || "DAYS",
      limits: {
        ...DEFAULT_LIMITS,
        ...(configuration.limits || {}),
      },
      features: Array.isArray(configuration.features)
        ? configuration.features.join(", ")
        : "",
      expiryPolicy: configuration.expiryPolicy || "READ_ONLY",
    });

    setFormError(null);
    setModalType("edit");
  };

  const openViewModal = async (configuration) => {
    setSelectedConfiguration(configuration);
    setFormError(null);
    setModalType("view");
    setDetailLoading(true);

    try {
      const response = await dispatch(
        getTrialConfigurationById(configuration._id),
      ).unwrap();

      const details = getConfigurationFromResponse(response);

      if (!details?._id) {
        throw new Error(
          "Invalid Trial Configuration details received from server.",
        );
      }

      setSelectedConfiguration(details);
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const openStatusConfirmation = (configuration) => {
    setSelectedConfiguration(configuration);
    setFormError(null);
    setModalType("status");
  };

  const openDefaultConfirmation = (configuration) => {
    setSelectedConfiguration(configuration);
    setFormError(null);
    setModalType("default");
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

  const handleLimitChange = (field, value) => {
    setFormData((current) => ({
      ...current,
      limits: {
        ...current.limits,
        [field]: value === "" ? null : Number(value),
      },
    }));

    setFormError(null);
  };

  // ---------------------------------------------------------------------------
  // Create / Update Configuration
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const features = formData.features
      .split(",")
      .map((feature) => feature.trim().toUpperCase())
      .filter(Boolean);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      duration: Number(formData.duration),
      durationUnit: formData.durationUnit,
      limits: { ...formData.limits },
      features: [...new Set(features)],
      expiryPolicy: formData.expiryPolicy,
    };

    if (modalType === "create") {
      payload.code = formData.code.trim().toUpperCase();
    }

    if (payload.name.length < 2 || payload.name.length > 100) {
      setFormError("Name must be between 2 and 100 characters.");
      return;
    }

    if (modalType === "create" && !/^[A-Z0-9_-]{2,50}$/.test(payload.code)) {
      setFormError(
        "Code must be 2-50 characters and contain only uppercase letters, numbers, underscores or hyphens.",
      );
      return;
    }

    if (
      !Number.isInteger(payload.duration) ||
      payload.duration < 1 ||
      payload.duration > 365
    ) {
      setFormError("Duration must be between 1 and 365.");
      return;
    }

    if (payload.description.length > 500) {
      setFormError("Description cannot exceed 500 characters.");
      return;
    }

    for (const field of LIMIT_FIELDS) {
      const value = payload.limits[field.key];

      if (value !== null && (!Number.isInteger(value) || value < field.min)) {
        setFormError(
          `${field.label} must be a valid whole number${
            field.min === 1 ? " greater than or equal to 1" : ""
          }.`,
        );
        return;
      }
    }

    try {
      if (modalType === "create") {
        await dispatch(createTrialConfiguration(payload)).unwrap();

        showToast({
          type: "success",
          message: "Trial Configuration created successfully.",
        });
      }

      if (modalType === "edit") {
        await dispatch(
          updateTrialConfiguration({
            configurationId: selectedConfiguration._id,
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Trial Configuration updated successfully.",
        });
      }

      await dispatch(getTrialConfigurations()).unwrap();

      setCurrentPage(1);
      resetModal();
    } catch (requestError) {
      const message = getErrorMessage(requestError);

      setFormError(message);

      showToast({
        type: "error",
        message,
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Update Configuration Status
  // ---------------------------------------------------------------------------

  const handleStatusChange = async () => {
    if (!selectedConfiguration?._id) return;

    const nextStatus =
      selectedConfiguration.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await dispatch(
        updateTrialConfigurationStatus({
          configurationId: selectedConfiguration._id,
          status: nextStatus,
        }),
      ).unwrap();

      await dispatch(getTrialConfigurations()).unwrap();

      showToast({
        type: "success",
        message: `Trial Configuration ${
          nextStatus === "ACTIVE" ? "activated" : "deactivated"
        } successfully.`,
      });

      resetModal();
    } catch (requestError) {
      const message = getErrorMessage(requestError);

      setFormError(message);

      showToast({
        type: "error",
        message,
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Set Default Configuration
  // ---------------------------------------------------------------------------

  const handleSetDefault = async () => {
    if (!selectedConfiguration?._id) return;

    try {
      await dispatch(
        setDefaultTrialConfiguration(selectedConfiguration._id),
      ).unwrap();

      await dispatch(getTrialConfigurations()).unwrap();

      showToast({
        type: "success",
        message: "Default Trial Configuration updated successfully.",
      });

      resetModal();
    } catch (requestError) {
      const message = getErrorMessage(requestError);

      setFormError(message);

      showToast({
        type: "error",
        message,
      });
    }
  };

  // ---------------------------------------------------------------------------
  // Refresh
  // ---------------------------------------------------------------------------

  const handleRefresh = async () => {
    try {
      await dispatch(getTrialConfigurations()).unwrap();

      showToast({
        type: "success",
        message: "Trial Configurations refreshed.",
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
      key: "name",
      label: "Configuration",
      render: (configuration) => (
        <div className="trial-configurations-page__name">
          <strong>{configuration.name || "-"}</strong>
          <span>{configuration.code || "-"}</span>
        </div>
      ),
    },
    {
      key: "duration",
      label: "Duration",
      render: (configuration) =>
        `${configuration.duration} ${configuration.durationUnit || "DAYS"}`,
    },
    {
      key: "companies",
      label: "Companies",
      render: (configuration) => formatLimit(configuration.limits?.companies),
    },
    {
      key: "users",
      label: "Users",
      render: (configuration) => formatLimit(configuration.limits?.users),
    },
    {
      key: "status",
      label: "Status",
      render: (configuration) => (
        <Badge variant={getStatusVariant(configuration.status)}>
          {configuration.status || "UNKNOWN"}
        </Badge>
      ),
    },
    {
      key: "default",
      label: "Default",
      render: (configuration) =>
        configuration.isDefault ? (
          <Badge variant="success">Default</Badge>
        ) : (
          "-"
        ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (configuration) => (
        <div className="trial-configurations-page__row-actions">
          <Button
            variant="secondary"
            onClick={() => openViewModal(configuration)}
            disabled={submitting}
          >
            View
          </Button>

          <Button
            variant="secondary"
            onClick={() => openEditModal(configuration)}
            disabled={submitting}
          >
            Edit
          </Button>

          {configuration.status === "ACTIVE" && !configuration.isDefault && (
            <Button
              variant="secondary"
              onClick={() => openDefaultConfirmation(configuration)}
              disabled={submitting}
            >
              Set Default
            </Button>
          )}

          <Button
            variant={configuration.status === "ACTIVE" ? "danger" : "secondary"}
            onClick={() => openStatusConfirmation(configuration)}
            disabled={submitting}
          >
            {configuration.status === "ACTIVE" ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Modal Titles
  // ---------------------------------------------------------------------------

  const modalTitle = {
    create: "Create Trial Configuration",
    edit: "Edit Trial Configuration",
    view: "Trial Configuration Overview",
    status: "Update Configuration Status",
    default: "Set Default Configuration",
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="trial-configurations-page">
        <PageHeader
          title="Trial Configurations"
          description="Configure trial duration, resource limits and available features."
          actions={
            <Button onClick={openCreateModal}>+ Create Configuration</Button>
          }
        />

        {/* Summary Cards */}

        <Grid columns={4} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Configurations"
              value={totalConfigurations}
              description="All configurations"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active"
              value={activeConfigurations}
              description="Currently active"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Inactive"
              value={inactiveConfigurations}
              description="Currently inactive"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Default"
              value={defaultConfigurations}
              description="Default configuration"
            />
          </GridItem>
        </Grid>

        {/* Configuration Listing */}

        <PageSection title="Configuration Management">
          {error && configurations.length === 0 ? (
            <Card>
              <div className="trial-configurations-page__error">
                <p>{getErrorMessage(error)}</p>

                <Button variant="secondary" onClick={handleRefresh}>
                  Retry
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <Table
                title="Trial Configurations"
                columns={columns}
                data={paginatedConfigurations}
                rowKey="_id"
                loading={loading}
                searchValue={searchValue}
                onSearchChange={handleSearchChange}
                searchPlaceholder="Search configurations..."
                onFilter={openFilterModal}
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handlePageSizeChange}
                emptyMessage={
                  searchValue || statusFilter !== "ALL"
                    ? "No matching configurations found."
                    : "No Trial Configurations available. Create your first configuration."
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

      {/* Create / Edit Configuration Modal */}

      <Modal
        isOpen={modalType === "create" || modalType === "edit"}
        onClose={resetModal}
        title={modalTitle[modalType]}
        size="large"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              type="submit"
              form="trial-configuration-form"
              loading={submitting}
              loadingText="Saving..."
            >
              {modalType === "create" ? "Create Configuration" : "Save Changes"}
            </Button>
          </>
        }
      >
        <form
          id="trial-configuration-form"
          className="trial-configurations-page__form"
          onSubmit={handleSubmit}
        >
          <div className="trial-configurations-page__form-section">
            <h4>General Information</h4>

            <FormField
              label="Configuration Name"
              name="configuration-name"
              required
              error={formError}
            >
              <Input
                id="configuration-name"
                name="name"
                placeholder="Enter configuration name"
                value={formData.name}
                onChange={(event) =>
                  handleFormChange("name", event.target.value)
                }
                disabled={submitting}
                required
              />
            </FormField>

            <FormField
              label="Configuration Code"
              name="configuration-code"
              required={modalType === "create"}
              helperText={
                modalType === "edit"
                  ? "Configuration code cannot be changed."
                  : "2-50 characters. Uppercase letters, numbers, underscore and hyphen."
              }
            >
              <Input
                id="configuration-code"
                name="code"
                placeholder="Example: STANDARD_TRIAL"
                value={formData.code}
                onChange={(event) =>
                  handleFormChange("code", event.target.value.toUpperCase())
                }
                disabled={submitting || modalType === "edit"}
                required={modalType === "create"}
              />
            </FormField>

            <FormField
              label="Description"
              name="configuration-description"
              helperText="Optional. Maximum 500 characters."
            >
              <Textarea
                id="configuration-description"
                name="description"
                placeholder="Enter configuration description"
                value={formData.description}
                onChange={(event) =>
                  handleFormChange("description", event.target.value)
                }
                rows={3}
                maxLength={500}
                disabled={submitting}
              />
            </FormField>
          </div>

          <div className="trial-configurations-page__form-section">
            <h4>Trial Duration</h4>

            <div className="trial-configurations-page__form-grid">
              <FormField label="Duration" name="duration" required>
                <Input
                  id="duration"
                  name="duration"
                  inputType="number"
                  min={1}
                  max={365}
                  value={formData.duration}
                  onChange={(event) =>
                    handleFormChange("duration", event.target.value)
                  }
                  disabled={submitting}
                  required
                />
              </FormField>

              <FormField label="Duration Unit" name="duration-unit" required>
                <Select
                  id="duration-unit"
                  name="durationUnit"
                  value={formData.durationUnit}
                  options={DURATION_UNIT_OPTIONS}
                  onChange={(event) =>
                    handleFormChange("durationUnit", event.target.value)
                  }
                  disabled={submitting}
                />
              </FormField>
            </div>
          </div>

          <div className="trial-configurations-page__form-section">
            <h4>Resource Limits</h4>

            <p className="trial-configurations-page__hint">
              Leave a limit empty to configure it as Unlimited.
            </p>

            <div className="trial-configurations-page__form-grid">
              {LIMIT_FIELDS.map((field) => (
                <FormField
                  key={field.key}
                  label={field.label}
                  name={`limit-${field.key}`}
                >
                  <Input
                    id={`limit-${field.key}`}
                    name={field.key}
                    inputType="number"
                    min={field.min}
                    step={1}
                    placeholder="Unlimited"
                    value={formData.limits[field.key] ?? ""}
                    onChange={(event) =>
                      handleLimitChange(field.key, event.target.value)
                    }
                    disabled={submitting}
                  />
                </FormField>
              ))}
            </div>
          </div>

          <div className="trial-configurations-page__form-section">
            <h4>Features and Expiry Policy</h4>

            <FormField
              label="Feature Codes"
              name="configuration-features"
              helperText="Enter feature codes separated by commas. Example: INVENTORY, SALES, PURCHASE."
            >
              <Textarea
                id="configuration-features"
                name="features"
                placeholder="INVENTORY, SALES, PURCHASE"
                value={formData.features}
                onChange={(event) =>
                  handleFormChange("features", event.target.value)
                }
                rows={3}
                disabled={submitting}
              />
            </FormField>

            <FormField label="Expiry Policy" name="expiry-policy" required>
              <Select
                id="expiry-policy"
                name="expiryPolicy"
                value={formData.expiryPolicy}
                options={EXPIRY_POLICY_OPTIONS}
                onChange={(event) =>
                  handleFormChange("expiryPolicy", event.target.value)
                }
                disabled={submitting}
              />
            </FormField>
          </div>

          {formError && (
            <p className="trial-configurations-page__form-error">{formError}</p>
          )}
        </form>
      </Modal>

      {/* Configuration Overview Modal */}

      <Modal
        isOpen={modalType === "view"}
        onClose={resetModal}
        title="Trial Configuration Overview"
        size="large"
        footer={
          <Button variant="secondary" onClick={resetModal}>
            Close
          </Button>
        }
      >
        {detailLoading ? (
          <p>Loading configuration details...</p>
        ) : selectedConfiguration ? (
          <div className="trial-configurations-page__overview">
            <div className="trial-configurations-page__overview-header">
              <div className="trial-configurations-page__overview-icon">
                {selectedConfiguration.name?.charAt(0)?.toUpperCase() || "T"}
              </div>

              <div className="trial-configurations-page__overview-heading">
                <h3>{selectedConfiguration.name || "Unnamed Configuration"}</h3>
                <p>{selectedConfiguration.code || "-"}</p>
              </div>

              <Badge variant={getStatusVariant(selectedConfiguration.status)}>
                {selectedConfiguration.status || "UNKNOWN"}
              </Badge>
            </div>

            <div className="trial-configurations-page__overview-section">
              <h4>General Information</h4>

              <div className="trial-configurations-page__overview-grid">
                <div className="trial-configurations-page__overview-item">
                  <span>Configuration Name</span>
                  <strong>{selectedConfiguration.name || "-"}</strong>
                </div>

                <div className="trial-configurations-page__overview-item">
                  <span>Configuration Code</span>
                  <strong>{selectedConfiguration.code || "-"}</strong>
                </div>

                <div className="trial-configurations-page__overview-item">
                  <span>Duration</span>
                  <strong>
                    {selectedConfiguration.duration}{" "}
                    {selectedConfiguration.durationUnit || "DAYS"}
                  </strong>
                </div>

                <div className="trial-configurations-page__overview-item">
                  <span>Expiry Policy</span>
                  <strong>{selectedConfiguration.expiryPolicy || "-"}</strong>
                </div>

                <div className="trial-configurations-page__overview-item">
                  <span>Default Configuration</span>
                  <strong>
                    {selectedConfiguration.isDefault ? "Yes" : "No"}
                  </strong>
                </div>

                <div className="trial-configurations-page__overview-item trial-configurations-page__overview-item--full">
                  <span>Description</span>
                  <strong>
                    {selectedConfiguration.description ||
                      "No description provided"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="trial-configurations-page__overview-section">
              <h4>Resource Limits</h4>

              <div className="trial-configurations-page__overview-grid">
                {LIMIT_FIELDS.map((field) => (
                  <div
                    key={field.key}
                    className="trial-configurations-page__overview-item"
                  >
                    <span>{field.label}</span>
                    <strong>
                      {formatLimit(selectedConfiguration.limits?.[field.key])}
                    </strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="trial-configurations-page__overview-section">
              <h4>Enabled Features</h4>

              <div className="trial-configurations-page__overview-item">
                <strong>
                  {Array.isArray(selectedConfiguration.features) &&
                  selectedConfiguration.features.length > 0
                    ? selectedConfiguration.features.join(", ")
                    : "No features configured"}
                </strong>
              </div>
            </div>

            <div className="trial-configurations-page__overview-section">
              <h4>Record Information</h4>

              <div className="trial-configurations-page__overview-grid">
                <div className="trial-configurations-page__overview-item">
                  <span>Created At</span>
                  <strong>{formatDate(selectedConfiguration.createdAt)}</strong>
                </div>

                <div className="trial-configurations-page__overview-item">
                  <span>Last Updated</span>
                  <strong>{formatDate(selectedConfiguration.updatedAt)}</strong>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* Activate / Deactivate Confirmation */}

      <Modal
        isOpen={modalType === "status"}
        onClose={resetModal}
        title="Update Configuration Status"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              variant={
                selectedConfiguration?.status === "ACTIVE"
                  ? "danger"
                  : "primary"
              }
              onClick={handleStatusChange}
              loading={submitting}
              loadingText="Updating..."
            >
              {selectedConfiguration?.status === "ACTIVE"
                ? "Deactivate"
                : "Activate"}
            </Button>
          </>
        }
      >
        <div className="trial-configurations-page__confirmation">
          <p>
            Are you sure you want to{" "}
            {selectedConfiguration?.status === "ACTIVE"
              ? "deactivate"
              : "activate"}{" "}
            this Trial Configuration?
          </p>

          <strong>{selectedConfiguration?.name}</strong>

          <p>
            {selectedConfiguration?.status === "ACTIVE"
              ? "An inactive configuration cannot be selected as the default configuration."
              : "The configuration will become available for activation as the default trial configuration."}
          </p>

          {formError && (
            <p className="trial-configurations-page__form-error">{formError}</p>
          )}
        </div>
      </Modal>

      {/* Set Default Confirmation */}

      <Modal
        isOpen={modalType === "default"}
        onClose={resetModal}
        title="Set Default Configuration"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              onClick={handleSetDefault}
              loading={submitting}
              loadingText="Updating..."
            >
              Set as Default
            </Button>
          </>
        }
      >
        <div className="trial-configurations-page__confirmation">
          <p>
            Are you sure you want to set this Trial Configuration as default?
          </p>

          <strong>{selectedConfiguration?.name}</strong>

          <p>The existing default configuration, if any, will be replaced.</p>

          {formError && (
            <p className="trial-configurations-page__form-error">{formError}</p>
          )}
        </div>
      </Modal>

      {/* Filter Modal */}

      <Modal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        title="Filter Trial Configurations"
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
        <div className="trial-configurations-page__filter-form">
          <FormField
            label="Configuration Status"
            name="configuration-status-filter"
          >
            <Select
              id="configuration-status-filter"
              name="configurationStatus"
              value={filterDraft}
              options={STATUS_OPTIONS}
              placeholder="Select Configuration Status"
              onChange={(event) => setFilterDraft(event.target.value)}
            />
          </FormField>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default TrialConfigurationsPage;
