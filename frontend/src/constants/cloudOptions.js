export const HOURS_PER_MONTH = 730;

export const PROVIDER_ASSETS = {
  AWS: "/aws-color.svg",
  Azure: "/Microsoft_Azure_Logo.svg",
};

export const PROVIDERS = [
  { value: "AWS", label: "Amazon Web Services (AWS)" },
  { value: "Azure", label: "Microsoft Azure" },
];

export const CONTINENTS = [
  { value: "NorthAmerica", label: "North America" },
  { value: "SouthAmerica", label: "South America" },
  { value: "Europe", label: "Europe" },
  { value: "Asia", label: "Asia" },
  { value: "Oceania", label: "Oceania" },
  { value: "Africa", label: "Africa" },
  { value: "MiddleEast", label: "Middle East" },
];

export const INSTANCE_FAMILIES = [
  { value: "GeneralPurpose", label: "General Purpose" },
  { value: "ComputeOptimized", label: "Compute Optimized" },
  { value: "MemoryOptimized", label: "Memory Optimized" },
  { value: "StorageOptimized", label: "Storage Optimized" },
  { value: "GpuOptimized", label: "GPU Optimized" },
];

export const TENANCIES = [
  { value: "Shared", label: "Shared" },
  { value: "Dedicated", label: "Dedicated" },
];

export const OPERATING_SYSTEMS = [
  { value: "Linux", label: "Linux" },
  { value: "Windows", label: "Windows" },
];

export const PURCHASE_OPTIONS = [
  { value: "OnDemand", label: "On-Demand" },
  { value: "Reserved", label: "Reserved" },
];

export const RESERVED_UPFRONT_VARIANTS = [
  { value: "AllUpfront", label: "All Upfront" },
  { value: "PartialUpfront", label: "Partial Upfront (AWS only)" },
  { value: "NoUpfront", label: "No Upfront" },
];

export const RESERVED_TERM_PERIODS = [
  { value: "1yr", label: "1 Year" },
  { value: "3yrs", label: "3 Years" },
];

export function getOptionLabel(options, value) {
  if (value === null || value === undefined) return "-";
  const match = options.find((opt) => opt.value === value);
  return match ? match.label : String(value);
}

export function formatHourlyRate(rate) {
  if (rate === null || rate === undefined || Number.isNaN(Number(rate))) {
    return "-";
  }
  const num = Number(rate);
  const decimals = num > 0 && num < 0.01 ? 5 : 4;
  return `$${num.toFixed(decimals)}/hr`;
}

export function formatMonthlyEstimate(hourlyRate) {
  if (hourlyRate === null || hourlyRate === undefined || Number.isNaN(Number(hourlyRate))) {
    return "-";
  }
  return `$${(Number(hourlyRate) * HOURS_PER_MONTH).toFixed(2)}/mo`;
}