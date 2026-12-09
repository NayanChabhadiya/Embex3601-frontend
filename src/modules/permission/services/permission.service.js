import apiClient from "../../../services/api/apiClient.js";
import API_ENDPOINTS from "../../../services/api/endpoints.js";

// -----------------------------------------------------------------------------
// Permission Service
// -----------------------------------------------------------------------------

const permissionService = Object.freeze({
  // Create Permission
  createPermission: async (payload) => {
    const response = await apiClient.post(
      API_ENDPOINTS.PERMISSION.CREATE,
      payload,
    );

    return response.data;
  },

  // Get All Permissions
  getPermissions: async (params = {}) => {
    const response = await apiClient.get(API_ENDPOINTS.PERMISSION.LIST, {
      params,
    });

    return response.data;
  },

  // Get Permission By ID
  getPermissionById: async (permissionId) => {
    const response = await apiClient.get(
      API_ENDPOINTS.PERMISSION.BY_ID(permissionId),
    );

    return response.data;
  },

  // Get Permission By Code
  getPermissionByCode: async (code) => {
    const response = await apiClient.get(
      API_ENDPOINTS.PERMISSION.BY_CODE(code),
    );

    return response.data;
  },

  // Update Permission
  updatePermission: async (permissionId, payload) => {
    const response = await apiClient.patch(
      API_ENDPOINTS.PERMISSION.UPDATE(permissionId),
      payload,
    );

    return response.data;
  },

  // Delete Permission
  deletePermission: async (permissionId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.PERMISSION.DELETE(permissionId),
    );

    return response.data;
  },
});

export default permissionService;
