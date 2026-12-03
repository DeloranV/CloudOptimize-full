import React, { useEffect, useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Divider,
  FormControl,
  FormHelperText,
  InputAdornment,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import TuneIcon from "@mui/icons-material/Tune";
import MemoryIcon from "@mui/icons-material/Memory";
import FilterListIcon from "@mui/icons-material/FilterList";
import HubIcon from "@mui/icons-material/Hub";
import ComputerIcon from "@mui/icons-material/Computer";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

import PlatformDisclaimers from "./PlatformDisclaimers";
import {
  CONTINENTS,
  INSTANCE_FAMILIES,
  OPERATING_SYSTEMS,
  PROVIDER_ASSETS,
  PROVIDERS,
  PURCHASE_OPTIONS,
  RESERVED_TERM_PERIODS,
  RESERVED_UPFRONT_VARIANTS,
  TENANCIES,
  formatMonthlyEstimate,
  getOptionLabel,
} from "../constants/cloudOptions";
import {
  DEFAULT_FORM_VALUES,
  validationRules,
} from "../validation/inputValidator";

function ProviderBadge({ provider }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = PROVIDER_ASSETS[provider];

  if (!src || imgFailed) {
    return (
      <Typography variant="subtitle2" fontWeight="bold">
        {provider}
      </Typography>
    );
  }

  return (
    <Box display="flex" alignItems="center" gap={1.25}>
      <Box
        component="img"
        src={src}
        alt={provider}
        onError={() => setImgFailed(true)}
        sx={{ height: provider === "AWS" ? 26 : 22, width: "auto", display: "block" }}
      />
      <Typography variant="body2" fontWeight="bold" color="text.primary">
        {provider}
      </Typography>
    </Box>
  );
}

function MultiSelectField({ name, label, control, options, helperText }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControl fullWidth size="small">
          <InputLabel shrink>{label}</InputLabel>
          <Select
            multiple
            displayEmpty
            value={field.value || []}
            onChange={field.onChange}
            input={<OutlinedInput notched label={label} />}
            renderValue={(selected) => {
              if (!selected || selected.length === 0) {
                return (
                  <Typography variant="body2" color="text.secondary">
                    Any (All)
                  </Typography>
                );
              }
              return (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((val) => (
                    <Chip
                      key={val}
                      label={getOptionLabel(options, val)}
                      size="small"
                      sx={{ height: 22 }}
                    />
                  ))}
                </Box>
              );
            }}
          >
            {options.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </Select>
          {helperText && <FormHelperText>{helperText}</FormHelperText>}
        </FormControl>
      )}
    />
  );
}

export default function OptimizationForm({ initialValues, onSubmit, isSubmitting }) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    defaultValues: initialValues || DEFAULT_FORM_VALUES,
  });

  const isCluster = useWatch({ control, name: "cluster_search" });
  const selectedProviders = useWatch({ control, name: "providers" }) || [];
  const purchaseOptions = useWatch({ control, name: "purchase_options" }) || [];
  const reservedUpfront = useWatch({ control, name: "reserved_upfront_variants" }) || [];
  const reservedTerms = useWatch({ control, name: "reserved_term_periods" }) || [];
  const maxHourlyBudget = useWatch({ control, name: "max_hourly_budget" });
  const minGpuMemory = useWatch({ control, name: "min_gpu_memory_gb" });

  const allowsReserved =
    purchaseOptions.length === 0 || purchaseOptions.includes("Reserved");
  const includesOnDemand =
    purchaseOptions.length === 0 || purchaseOptions.includes("OnDemand");
  const hasReservationSubFilters =
    reservedUpfront.length > 0 || reservedTerms.length > 0;
  const includesAzure =
    selectedProviders.length === 0 || selectedProviders.includes("Azure");

  // Clear reservation sub-filters if user restricts pricing strictly to OnDemand
  useEffect(() => {
    if (!allowsReserved) {
      if (reservedUpfront.length > 0) setValue("reserved_upfront_variants", []);
      if (reservedTerms.length > 0) setValue("reserved_term_periods", []);
    }
  }, [allowsReserved, reservedUpfront.length, reservedTerms.length, setValue]);

  const budgetNum = Number(maxHourlyBudget);
  const budgetHelper =
    maxHourlyBudget !== "" && Number.isFinite(budgetNum) && budgetNum > 0
      ? `Approx. ${formatMonthlyEstimate(budgetNum)} at 730 hrs/mo`
      : "Optional upper limit in USD/hour (leave blank for no limit).";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={3}>
        {/* SECTION 1: OPTIMIZATION MODE & SCOPE */}
        <Card elevation={2}>
          <CardContent>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
            >
              <TuneIcon color="primary" /> Optimization Mode &amp; Scope
            </Typography>
            <Divider sx={{ mb: 2.5 }} />

            <Stack spacing={3}>
              {/* Mode Toggle */}
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight="bold"
                  sx={{ display: "block", mb: 1 }}
                >
                  SEARCH STRATEGY
                </Typography>
                <Controller
                  name="cluster_search"
                  control={control}
                  render={({ field }) => (
                    <ToggleButtonGroup
                      exclusive
                      fullWidth
                      value={field.value}
                      onChange={(_, val) => {
                        if (val !== null) field.onChange(val);
                      }}
                    >
                      <ToggleButton value={false} sx={{ py: 1.5, textTransform: "none" }}>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <ComputerIcon fontSize="small" />
                          <Box textAlign="left">
                            <Typography variant="body2" fontWeight="bold">
                              Single Instance
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Top N cheapest individual VMs matching all criteria
                            </Typography>
                          </Box>
                        </Stack>
                      </ToggleButton>

                      <ToggleButton value={true} sx={{ py: 1.5, textTransform: "none" }}>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <HubIcon fontSize="small" />
                          <Box textAlign="left">
                            <Typography variant="body2" fontWeight="bold">
                              Cluster Search (MILP)
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Optimal multi-VM cluster + base Load Balancer rate
                            </Typography>
                          </Box>
                        </Stack>
                      </ToggleButton>
                    </ToggleButtonGroup>
                  )}
                />
              </Box>

              {/* Providers + Continents */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                  gap: 2.5,
                  alignItems: "start",
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight="bold"
                    sx={{ display: "block", mb: 1 }}
                  >
                    CLOUD PROVIDERS (EMPTY = ALL)
                  </Typography>
                  <Controller
                    name="providers"
                    control={control}
                    render={({ field }) => (
                      <ToggleButtonGroup
                        fullWidth
                        value={field.value || []}
                        onChange={(_, newValues) => field.onChange(newValues)}
                        sx={{ gap: 1.5 }}
                      >
                        {PROVIDERS.map((p) => (
                          <ToggleButton
                            key={p.value}
                            value={p.value}
                            sx={{
                              py: 1,
                              textTransform: "none",
                              border: "1px solid rgba(255,255,255,0.15) !important",
                              borderRadius: "8px !important",
                            }}
                          >
                            <ProviderBadge provider={p.value} />
                          </ToggleButton>
                        ))}
                      </ToggleButtonGroup>
                    )}
                  />
                </Box>

                <Box sx={{ pt: { md: 3 } }}>
                  <MultiSelectField
                    name="continents"
                    label="Continents"
                    control={control}
                    options={CONTINENTS}
                    helperText="Leave empty to search across all continents."
                  />
                </Box>
              </Box>

              {/* Budget + Number of Results */}
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2.5,
                }}
              >
                <Controller
                  name="max_hourly_budget"
                  control={control}
                  rules={validationRules.max_hourly_budget}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      type="number"
                      label="Max Hourly Budget"
                      placeholder="No limit"
                      error={!!errors.max_hourly_budget}
                      helperText={errors.max_hourly_budget?.message || budgetHelper}
                      inputProps={{ step: "any", min: 0 }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AttachMoneyIcon fontSize="small" />
                          </InputAdornment>
                        ),
                        endAdornment: <InputAdornment position="end">USD/hr</InputAdornment>,
                      }}
                    />
                  )}
                />

                <Controller
                  name="num_of_results"
                  control={control}
                  rules={validationRules.num_of_results}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      size="small"
                      type="number"
                      label="Max Results Returned"
                      disabled={isCluster}
                      error={!isCluster && !!errors.num_of_results}
                      helperText={
                        isCluster
                          ? "Cluster optimization always returns the single optimal cluster."
                          : errors.num_of_results?.message || "Sorted cheapest first (1–50)."
                      }
                      inputProps={{ step: 1, min: 1, max: 50 }}
                    />
                  )}
                />
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* SECTION 2: HARDWARE & COMPUTE REQUIREMENTS */}
        <Card elevation={2}>
          <CardContent>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
            >
              <MemoryIcon color="primary" />{" "}
              {isCluster ? "Aggregate Cluster Resources" : "Minimum Compute Resources"}
            </Typography>
            <Divider sx={{ mb: 2.5 }} />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
                gap: 2.5,
              }}
            >
              <Controller
                name="min_vcpu"
                control={control}
                rules={validationRules.min_vcpu}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    required
                    size="small"
                    type="number"
                    label="Min vCPU"
                    error={!!errors.min_vcpu}
                    helperText={errors.min_vcpu?.message || "Minimum virtual CPU cores."}
                    inputProps={{ step: 1, min: 1 }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">Cores</InputAdornment>,
                    }}
                  />
                )}
              />

              <Controller
                name="min_memory_gb"
                control={control}
                rules={validationRules.min_memory_gb}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    required
                    size="small"
                    type="number"
                    label="Min RAM"
                    error={!!errors.min_memory_gb}
                    helperText={errors.min_memory_gb?.message || "Minimum system memory."}
                    inputProps={{ step: "any", min: 0.25 }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">GB</InputAdornment>,
                    }}
                  />
                )}
              />

              <Controller
                name="min_storage_gb"
                control={control}
                rules={validationRules.min_storage_gb}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    type="number"
                    label="Min Local Storage"
                    error={!!errors.min_storage_gb}
                    helperText={
                      errors.min_storage_gb?.message || "Ephemeral/NVMe disk (0 = none required)."
                    }
                    inputProps={{ step: "any", min: 0 }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">GB</InputAdornment>,
                    }}
                  />
                )}
              />

              <Controller
                name="min_gpu_count"
                control={control}
                rules={validationRules.min_gpu_count}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    type="number"
                    label="Min GPU Count"
                    error={!!errors.min_gpu_count}
                    helperText={errors.min_gpu_count?.message || "0 = no GPU required."}
                    inputProps={{ step: "any", min: 0 }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">GPUs</InputAdornment>,
                    }}
                  />
                )}
              />

              <Controller
                name="min_gpu_memory_gb"
                control={control}
                rules={validationRules.min_gpu_memory_gb}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    size="small"
                    type="number"
                    label="Min GPU VRAM"
                    placeholder="No limit"
                    error={!!errors.min_gpu_memory_gb}
                    helperText={
                      errors.min_gpu_memory_gb?.message ||
                      (includesAzure
                        ? "Azure does not report VRAM; setting this filters AWS offers only."
                        : "Optional minimum total GPU memory.")
                    }
                    FormHelperTextProps={
                      !errors.min_gpu_memory_gb && includesAzure && minGpuMemory
                        ? { sx: { color: "warning.main" } }
                        : undefined
                    }
                    inputProps={{ step: "any", min: 0 }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">GB</InputAdornment>,
                    }}
                  />
                )}
              />
            </Box>
          </CardContent>
        </Card>

        {/* SECTION 3: PLATFORM & PRICING FILTERS */}
        <Card elevation={2}>
          <CardContent>
            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
            >
              <FilterListIcon color="primary" /> Platform &amp; Pricing Filters
            </Typography>
            <Divider sx={{ mb: 2.5 }} />

            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2.5,
                }}
              >
                <MultiSelectField
                  name="instance_families"
                  label="Instance Families"
                  control={control}
                  options={INSTANCE_FAMILIES}
                />

                <MultiSelectField
                  name="operating_systems"
                  label="Operating Systems"
                  control={control}
                  options={OPERATING_SYSTEMS}
                />

                <MultiSelectField
                  name="tenancies"
                  label="Tenancy"
                  control={control}
                  options={TENANCIES}
                />

                <MultiSelectField
                  name="purchase_options"
                  label="Purchase Options"
                  control={control}
                  options={PURCHASE_OPTIONS}
                />
              </Box>

              {/* Reservation Sub-Filters */}
              <Collapse in={allowsReserved}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: "rgba(102, 187, 106, 0.06)",
                    border: "1px solid rgba(102, 187, 106, 0.25)",
                  }}
                >
                  <Typography
                    variant="caption"
                    color="secondary.main"
                    fontWeight="bold"
                    sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 2 }}
                  >
                    <CalendarTodayIcon fontSize="inherit" /> RESERVED INSTANCE OPTIONS (OPTIONAL)
                  </Typography>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                      gap: 2.5,
                    }}
                  >
                    <MultiSelectField
                      name="reserved_term_periods"
                      label="Commitment Term"
                      control={control}
                      options={RESERVED_TERM_PERIODS}
                    />

                    <MultiSelectField
                      name="reserved_upfront_variants"
                      label="Upfront Payment Variant"
                      control={control}
                      options={RESERVED_UPFRONT_VARIANTS}
                    />
                  </Box>

                  {includesOnDemand && hasReservationSubFilters && (
                    <Alert severity="warning" variant="outlined" sx={{ mt: 2, py: 0.25 }}>
                      <Typography variant="caption">
                        Selecting a reservation term or upfront variant excludes On-Demand offers
                        from matching results.
                      </Typography>
                    </Alert>
                  )}
                </Box>
              </Collapse>
            </Stack>
          </CardContent>
        </Card>

        {/* DISCLAIMERS */}
        <PlatformDisclaimers isCluster={isCluster} />

        {/* ACTIONS */}
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button
            type="button"
            variant="outlined"
            color="inherit"
            startIcon={<RestartAltIcon />}
            disabled={isSubmitting}
            onClick={() => reset(DEFAULT_FORM_VALUES)}
          >
            Reset Defaults
          </Button>

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={isSubmitting}
            startIcon={<PlayArrowIcon />}
            sx={{ px: 4, fontWeight: "bold" }}
          >
            {isSubmitting ? "Optimizing..." : "Run Optimization"}
          </Button>
        </Stack>
      </Stack>
    </form>
  );
}