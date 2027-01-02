import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  createFeature,
  getFeatures,
  getFeatureById,
  updateFeature,
  updateFeatureStatus,
  deleteFeature,
} from "../store/feature.thunks.js";

import {
  selectFeatures,
  selectFeaturePagination,
  selectFeatureLoading,
  selectFeatureSubmitting,
  selectFeatureError,
} from "../store/feature.selectors.js";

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

import "./features.scss";

// -----------------------------------------------------------------------------
// Constants
// -----------------------------------------------------------------------------

const STATUS_OPTIONS = [
  { value: "ALL", label: "All Statuses" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const INITIAL_FORM_DATA = {
  code: "",
  name: "",
  description: "",
  module: "",
  category: "",
  status: "ACTIVE",
};

// -----------------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------------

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

const getFeatureFromResponse = (response) =>
  response?.data?.feature ||
  response?.data ||
  response?.feature ||
  response ||
  null;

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

const createInitialFormData = () => ({ ...INITIAL_FORM_DATA });

// -----------------------------------------------------------------------------
// Features Page
// -----------------------------------------------------------------------------

const FeaturesPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  // ---------------------------------------------------------------------------
  // Redux State
  // ---------------------------------------------------------------------------

  const features = useSelector(selectFeatures);
  const paginationState = useSelector(selectFeaturePagination);
  const loading = useSelector(selectFeatureLoading);
  const submitting = useSelector(selectFeatureSubmitting);
  const error = useSelector(selectFeatureError);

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
  const [selectedFeature, setSelectedFeature] = useState(null);

  const [formData, setFormData] = useState(createInitialFormData);
  const [formError, setFormError] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ---------------------------------------------------------------------------
  // Load Features - Server Side Pagination
  // ---------------------------------------------------------------------------

  useEffect(() => {
    dispatch(
      getFeatures({
        page: currentPage,
        limit: pageSize,
        search: searchValue.trim(),
        ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
        sortBy: "createdAt",
        sortOrder: "desc",
      }),
    );
  }, [dispatch, currentPage, pageSize, searchValue, statusFilter]);

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------

  const totalFeatures = Number(paginationState?.total ?? features.length);

  const activeFeatures = useMemo(
    () => features.filter((feature) => feature.status === "ACTIVE").length,
    [features],
  );

  const inactiveFeatures = useMemo(
    () => features.filter((feature) => feature.status === "INACTIVE").length,
    [features],
  );

  const systemFeatures = useMemo(
    () => features.filter((feature) => feature.isSystem === true).length,
    [features],
  );

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const pagination = {
    page: paginationState?.page ?? currentPage,
    limit: paginationState?.limit ?? pageSize,
    total: paginationState?.total ?? totalFeatures,
    totalPages:
      paginationState?.totalPages ??
      Math.max(1, Math.ceil(totalFeatures / pageSize)),
    hasNextPage:
      paginationState?.hasNextPage ??
      currentPage < Math.max(1, Math.ceil(totalFeatures / pageSize)),
    hasPreviousPage: paginationState?.hasPreviousPage ?? currentPage > 1,
  };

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
    setSelectedFeature(null);
    setFormData(createInitialFormData());
    setFormError(null);
    setDetailLoading(false);
  };

  const openCreateModal = () => {
    setSelectedFeature(null);
    setFormData(createInitialFormData());
    setFormError(null);
    setModalType("create");
  };

  const openEditModal = (feature) => {
    if (feature.isSystem) return;

    setSelectedFeature(feature);

    setFormData({
      code: feature.code || "",
      name: feature.name || "",
      description: feature.description || "",
      module: feature.module || "",
      category: feature.category || "",
      status: feature.status || "ACTIVE",
    });

    setFormError(null);
    setModalType("edit");
  };

  const openViewModal = async (feature) => {
    setSelectedFeature(feature);
    setFormError(null);
    setModalType("view");
    setDetailLoading(true);

    try {
      const response = await dispatch(getFeatureById(feature._id)).unwrap();

      const details = getFeatureFromResponse(response);

      if (!details?._id) {
        throw new Error("Invalid Feature details received from server.");
      }

      setSelectedFeature(details);
    } catch (requestError) {
      showToast({
        type: "error",
        message: getErrorMessage(requestError),
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const openStatusConfirmation = (feature) => {
    if (feature.isSystem) return;

    setSelectedFeature(feature);
    setFormError(null);
    setModalType("status");
  };

  const openDeleteConfirmation = (feature) => {
    if (feature.isSystem) return;

    setSelectedFeature(feature);
    setFormError(null);
    setModalType("delete");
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
  // Create / Update Feature
  // ---------------------------------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError(null);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      module: formData.module.trim(),
      category: formData.category.trim(),
    };

    if (modalType === "create") {
      payload.code = formData.code.trim().toUpperCase();
    }

    if (payload.name.length < 2 || payload.name.length > 100) {
      setFormError("Name must be between 2 and 100 characters.");
      return;
    }

    if (
      modalType === "create" &&
      (payload.code.length < 2 || payload.code.length > 100)
    ) {
      setFormError("Code must be between 2 and 100 characters.");
      return;
    }

    if (
      payload.description.length > 500 ||
      payload.module.length < 2 ||
      payload.module.length > 100 ||
      payload.category.length < 2 ||
      payload.category.length > 100
    ) {
      setFormError(
        "Description, module or category contains an invalid length.",
      );
      return;
    }

    try {
      if (modalType === "create") {
        await dispatch(createFeature(payload)).unwrap();

        showToast({
          type: "success",
          message: "Feature created successfully.",
        });
      }

      if (modalType === "edit") {
        if (selectedFeature?.isSystem) {
          setFormError("System features cannot be modified.");
          return;
        }

        await dispatch(
          updateFeature({
            featureId: selectedFeature._id,
            payload,
          }),
        ).unwrap();

        showToast({
          type: "success",
          message: "Feature updated successfully.",
        });
      }

      setCurrentPage(1);
      resetModal();

      await dispatch(
        getFeatures({
          page: 1,
          limit: pageSize,
          search: searchValue.trim(),
          ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      ).unwrap();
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
  // Update Feature Status
  // ---------------------------------------------------------------------------

  const handleStatusChange = async () => {
    if (!selectedFeature?._id || selectedFeature.isSystem) return;

    const nextStatus =
      selectedFeature.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await dispatch(
        updateFeatureStatus({
          featureId: selectedFeature._id,
          status: nextStatus,
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: `Feature ${
          nextStatus === "ACTIVE" ? "activated" : "deactivated"
        } successfully.`,
      });

      resetModal();

      await dispatch(
        getFeatures({
          page: currentPage,
          limit: pageSize,
          search: searchValue.trim(),
          ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      ).unwrap();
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
  // Delete Feature
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    if (!selectedFeature?._id || selectedFeature.isSystem) return;

    try {
      await dispatch(deleteFeature(selectedFeature._id)).unwrap();

      showToast({
        type: "success",
        message: "Feature deleted successfully.",
      });

      resetModal();

      const nextPage =
        features.length === 1 && currentPage > 1
          ? currentPage - 1
          : currentPage;

      setCurrentPage(nextPage);

      await dispatch(
        getFeatures({
          page: nextPage,
          limit: pageSize,
          search: searchValue.trim(),
          ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      ).unwrap();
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
      await dispatch(
        getFeatures({
          page: currentPage,
          limit: pageSize,
          search: searchValue.trim(),
          ...(statusFilter !== "ALL" ? { status: statusFilter } : {}),
          sortBy: "createdAt",
          sortOrder: "desc",
        }),
      ).unwrap();

      showToast({
        type: "success",
        message: "Features refreshed.",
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
      label: "Feature",
      render: (feature) => (
        <div className="features-page__name">
          <strong>{feature.name || "-"}</strong>
          <span>{feature.code || "-"}</span>
        </div>
      ),
    },
    {
      key: "module",
      label: "Module",
      render: (feature) => feature.module || "-",
    },
    {
      key: "category",
      label: "Category",
      render: (feature) => feature.category || "-",
    },
    {
      key: "type",
      label: "Type",
      render: (feature) =>
        feature.isSystem ? (
          <Badge variant="info">System</Badge>
        ) : (
          <Badge variant="neutral">Custom</Badge>
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (feature) => (
        <Badge variant={getStatusVariant(feature.status)}>
          {feature.status || "UNKNOWN"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      align: "right",
      render: (feature) => (
        <div className="features-page__row-actions">
          <Button
            variant="secondary"
            onClick={() => openViewModal(feature)}
            disabled={submitting}
          >
            View
          </Button>

          {!feature.isSystem && (
            <>
              <Button
                variant="secondary"
                onClick={() => openEditModal(feature)}
                disabled={submitting}
              >
                Edit
              </Button>

              <Button
                variant={feature.status === "ACTIVE" ? "danger" : "secondary"}
                onClick={() => openStatusConfirmation(feature)}
                disabled={submitting}
              >
                {feature.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </Button>

              <Button
                variant="danger"
                onClick={() => openDeleteConfirmation(feature)}
                disabled={submitting}
              >
                Delete
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Modal Titles
  // ---------------------------------------------------------------------------

  const modalTitle = {
    create: "Create Feature",
    edit: "Edit Feature",
    view: "Feature Overview",
    status: "Update Feature Status",
    delete: "Delete Feature",
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <PageContainer>
      <div className="features-page">
        <PageHeader
          title="Features"
          description="Manage platform features and their module classifications."
          actions={<Button onClick={openCreateModal}>+ Create Feature</Button>}
        />

        {/* Summary Cards */}

        <Grid columns={4} gap={16}>
          <GridItem>
            <SummaryCard
              title="Total Features"
              value={totalFeatures}
              description="All matching features"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Active"
              value={activeFeatures}
              description="Active on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="Inactive"
              value={inactiveFeatures}
              description="Inactive on current page"
            />
          </GridItem>

          <GridItem>
            <SummaryCard
              title="System Features"
              value={systemFeatures}
              description="Protected on current page"
            />
          </GridItem>
        </Grid>

        {/* Feature Listing */}

        <PageSection title="Feature Management">
          {error && features.length === 0 ? (
            <Card>
              <div className="features-page__error">
                <p>{getErrorMessage(error)}</p>

                <Button variant="secondary" onClick={handleRefresh}>
                  Retry
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <Table
                title="Features"
                columns={columns}
                data={features}
                rowKey="_id"
                loading={loading}
                searchValue={searchValue}
                onSearchChange={handleSearchChange}
                searchPlaceholder="Search features..."
                onFilter={openFilterModal}
                pagination={pagination}
                onPageChange={handlePageChange}
                onLimitChange={handlePageSizeChange}
                emptyMessage={
                  searchValue || statusFilter !== "ALL"
                    ? "No matching features found."
                    : "No Features available. Create your first feature."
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

      {/* Create / Edit Feature Modal */}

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
              form="feature-form"
              loading={submitting}
              loadingText="Saving..."
            >
              {modalType === "create" ? "Create Feature" : "Save Changes"}
            </Button>
          </>
        }
      >
        <form
          id="feature-form"
          className="features-page__form"
          onSubmit={handleSubmit}
        >
          <div className="features-page__form-section">
            <h4>General Information</h4>

            <FormField label="Feature Name" name="feature-name" required>
              <Input
                id="feature-name"
                name="name"
                placeholder="Enter feature name"
                value={formData.name}
                onChange={(event) =>
                  handleFormChange("name", event.target.value)
                }
                disabled={submitting}
                required
              />
            </FormField>

            <FormField
              label="Feature Code"
              name="feature-code"
              required={modalType === "create"}
              helperText={
                modalType === "edit"
                  ? "Feature code cannot be changed."
                  : "2-100 characters. Use a unique feature code."
              }
            >
              <Input
                id="feature-code"
                name="code"
                placeholder="Example: INVENTORY"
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
              name="feature-description"
              helperText="Optional. Maximum 500 characters."
            >
              <Textarea
                id="feature-description"
                name="description"
                placeholder="Enter feature description"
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

          <div className="features-page__form-section">
            <h4>Classification</h4>

            <div className="features-page__form-grid">
              <FormField label="Module" name="module" required>
                <Input
                  id="feature-module"
                  name="module"
                  placeholder="Example: INVENTORY"
                  value={formData.module}
                  onChange={(event) =>
                    handleFormChange("module", event.target.value)
                  }
                  disabled={submitting}
                  required
                />
              </FormField>

              <FormField label="Category" name="category" required>
                <Input
                  id="feature-category"
                  name="category"
                  placeholder="Example: OPERATIONS"
                  value={formData.category}
                  onChange={(event) =>
                    handleFormChange("category", event.target.value)
                  }
                  disabled={submitting}
                  required
                />
              </FormField>
            </div>
          </div>

          {formError && (
            <p className="features-page__form-error">{formError}</p>
          )}
        </form>
      </Modal>

      {/* Feature Overview Modal */}

      <Modal
        isOpen={modalType === "view"}
        onClose={resetModal}
        title="Feature Overview"
        size="large"
        footer={
          <Button variant="secondary" onClick={resetModal}>
            Close
          </Button>
        }
      >
        {detailLoading ? (
          <p>Loading feature details...</p>
        ) : selectedFeature ? (
          <div className="features-page__overview">
            <div className="features-page__overview-header">
              <div className="features-page__overview-icon">
                {selectedFeature.name?.charAt(0)?.toUpperCase() || "F"}
              </div>

              <div className="features-page__overview-heading">
                <h3>{selectedFeature.name || "Unnamed Feature"}</h3>
                <p>{selectedFeature.code || "-"}</p>
              </div>

              <Badge variant={getStatusVariant(selectedFeature.status)}>
                {selectedFeature.status || "UNKNOWN"}
              </Badge>
            </div>

            <div className="features-page__overview-section">
              <h4>Feature Information</h4>

              <div className="features-page__overview-grid">
                <div className="features-page__overview-item">
                  <span>Feature Name</span>
                  <strong>{selectedFeature.name || "-"}</strong>
                </div>

                <div className="features-page__overview-item">
                  <span>Feature Code</span>
                  <strong>{selectedFeature.code || "-"}</strong>
                </div>

                <div className="features-page__overview-item">
                  <span>Module</span>
                  <strong>{selectedFeature.module || "-"}</strong>
                </div>

                <div className="features-page__overview-item">
                  <span>Category</span>
                  <strong>{selectedFeature.category || "-"}</strong>
                </div>

                <div className="features-page__overview-item">
                  <span>Feature Type</span>
                  <strong>
                    {selectedFeature.isSystem ? "System" : "Custom"}
                  </strong>
                </div>

                <div className="features-page__overview-item">
                  <span>Status</span>
                  <strong>{selectedFeature.status || "-"}</strong>
                </div>

                <div className="features-page__overview-item features-page__overview-item--full">
                  <span>Description</span>
                  <strong>
                    {selectedFeature.description || "No description provided"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="features-page__overview-section">
              <h4>Record Information</h4>

              <div className="features-page__overview-grid">
                <div className="features-page__overview-item">
                  <span>Created At</span>
                  <strong>
                    {selectedFeature.createdAt
                      ? new Date(selectedFeature.createdAt).toLocaleString()
                      : "-"}
                  </strong>
                </div>

                <div className="features-page__overview-item">
                  <span>Last Updated</span>
                  <strong>
                    {selectedFeature.updatedAt
                      ? new Date(selectedFeature.updatedAt).toLocaleString()
                      : "-"}
                  </strong>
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
        title="Update Feature Status"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              variant={
                selectedFeature?.status === "ACTIVE" ? "danger" : "primary"
              }
              onClick={handleStatusChange}
              loading={submitting}
              loadingText="Updating..."
            >
              {selectedFeature?.status === "ACTIVE" ? "Deactivate" : "Activate"}
            </Button>
          </>
        }
      >
        <div className="features-page__confirmation">
          <p>
            Are you sure you want to{" "}
            {selectedFeature?.status === "ACTIVE" ? "deactivate" : "activate"}{" "}
            this Feature?
          </p>

          <strong>{selectedFeature?.name}</strong>

          {formError && (
            <p className="features-page__form-error">{formError}</p>
          )}
        </div>
      </Modal>

      {/* Delete Confirmation */}

      <Modal
        isOpen={modalType === "delete"}
        onClose={resetModal}
        title="Delete Feature"
        size="small"
        footer={
          <>
            <Button variant="secondary" onClick={resetModal}>
              Cancel
            </Button>

            <Button
              variant="danger"
              onClick={handleDelete}
              loading={submitting}
              loadingText="Deleting..."
            >
              Delete Feature
            </Button>
          </>
        }
      >
        <div className="features-page__confirmation">
          <p>Are you sure you want to delete this Feature?</p>

          <strong>{selectedFeature?.name}</strong>

          <p>This action will soft-delete the feature.</p>

          {formError && (
            <p className="features-page__form-error">{formError}</p>
          )}
        </div>
      </Modal>

      {/* Filter Modal */}

      <Modal
        isOpen={filterModalOpen}
        onClose={() => setFilterModalOpen(false)}
        title="Filter Features"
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
        <div className="features-page__filter-form">
          <FormField label="Feature Status" name="feature-status-filter">
            <Select
              id="feature-status-filter"
              name="featureStatus"
              value={filterDraft}
              options={STATUS_OPTIONS}
              placeholder="Select Feature Status"
              onChange={(event) => setFilterDraft(event.target.value)}
            />
          </FormField>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default FeaturesPage;
