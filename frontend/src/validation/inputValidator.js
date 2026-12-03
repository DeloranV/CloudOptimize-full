export const DEFAULT_FORM_VALUES = {
  cluster_search: false,
  num_of_results: 5,
  providers: ["AWS", "Azure"],
  continents: [],
  instance_families: [],
  tenancies: [],
  operating_systems: [],
  purchase_options: [],
  reserved_upfront_variants: [],
  reserved_term_periods: [],
  min_vcpu: 2,
  min_memory_gb: 4,
  min_storage_gb: 0,
  min_gpu_count: 0,
  min_gpu_memory_gb: "",
  max_hourly_budget: "",
};

const toNullableArray = (arr) => (Array.isArray(arr) && arr.length > 0 ? arr : null);

const toNullableNumber = (val) => {
  if (val === "" || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

export const validationRules = {
  num_of_results: {
    validate: (value, formValues) => {
      if (formValues.cluster_search) return true;
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1 || num > 50) {
        return "Enter a whole number between 1 and 50.";
      }
      return true;
    },
  },
  min_vcpu: {
    required: "Minimum vCPU is required.",
    validate: (value) => {
      const num = Number(value);
      if (!Number.isInteger(num) || num < 1) {
        return "Must be a whole number of at least 1.";
      }
      return true;
    },
  },
  min_memory_gb: {
    required: "Minimum RAM is required.",
    validate: (value) => {
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0) {
        return "Must be greater than 0 GB.";
      }
      return true;
    },
  },
  min_storage_gb: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) return true;
      const num = Number(value);
      if (!Number.isFinite(num) || num < 0) {
        return "Must be 0 or greater.";
      }
      return true;
    },
  },
  min_gpu_count: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) return true;
      const num = Number(value);
      if (!Number.isFinite(num) || num < 0) {
        return "Must be 0 or greater.";
      }
      return true;
    },
  },
  min_gpu_memory_gb: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) return true;
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0) {
        return "Leave blank for no limit, or enter a value greater than 0 GB.";
      }
      return true;
    },
  },
  max_hourly_budget: {
    validate: (value) => {
      if (value === "" || value === null || value === undefined) return true;
      const num = Number(value);
      if (!Number.isFinite(num) || num <= 0) {
        return "Leave blank for no limit, or enter a budget greater than $0/hr.";
      }
      return true;
    },
  },
};

export function buildOptimizationPayload(formData) {
  const isCluster = Boolean(formData.cluster_search);
  const purchaseOptions = toNullableArray(formData.purchase_options);
  const allowsReserved = !purchaseOptions || purchaseOptions.includes("Reserved");

  return {
    cluster_search: isCluster,
    num_of_results: isCluster ? 1 : parseInt(formData.num_of_results, 10) || 1,
    providers: toNullableArray(formData.providers),
    continents: toNullableArray(formData.continents),
    instance_families: toNullableArray(formData.instance_families),
    tenancies: toNullableArray(formData.tenancies),
    min_vcpu: parseInt(formData.min_vcpu, 10),
    min_memory_gb: Number(formData.min_memory_gb),
    min_storage_gb: toNullableNumber(formData.min_storage_gb) ?? 0.0,
    min_gpu_count: toNullableNumber(formData.min_gpu_count) ?? 0.0,
    min_gpu_memory_gb: toNullableNumber(formData.min_gpu_memory_gb),
    operating_systems: toNullableArray(formData.operating_systems),
    purchase_options: purchaseOptions,
    reserved_upfront_variants: allowsReserved
      ? toNullableArray(formData.reserved_upfront_variants)
      : null,
    reserved_term_periods: allowsReserved
      ? toNullableArray(formData.reserved_term_periods)
      : null,
    max_hourly_budget: toNullableNumber(formData.max_hourly_budget),
  };
}