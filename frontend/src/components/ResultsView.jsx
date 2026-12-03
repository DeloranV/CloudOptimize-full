import React, { useMemo, useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MemoryIcon from "@mui/icons-material/Memory";
import PlaceIcon from "@mui/icons-material/Place";
import HubIcon from "@mui/icons-material/Hub";
import ComputerIcon from "@mui/icons-material/Computer";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import RouterIcon from "@mui/icons-material/Router";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SavingsIcon from "@mui/icons-material/Savings";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import {
  CONTINENTS,
  INSTANCE_FAMILIES,
  PROVIDER_ASSETS,
  PURCHASE_OPTIONS,
  RESERVED_TERM_PERIODS,
  RESERVED_UPFRONT_VARIANTS,
  formatHourlyRate,
  formatMonthlyEstimate,
  getOptionLabel,
} from "../constants/cloudOptions";

function ProviderLogo({ provider }) {
  const [failed, setFailed] = useState(false);
  const src = PROVIDER_ASSETS[provider];

  return (
    <Box
      sx={{
        borderRadius: 1.5,
        px: 1.25,
        py: 0.75,
        height: 44,
        minWidth: 72,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "rgba(255, 255, 255, 0.92)",
      }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={provider}
          onError={() => setFailed(true)}
          style={{ maxHeight: "100%", maxWidth: 64, objectFit: "contain" }}
        />
      ) : (
        <Typography variant="subtitle2" fontWeight="bold" color="#111">
          {provider}
        </Typography>
      )}
    </Box>
  );
}

function SpecItem({ label, value, highlight = false }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">
        {label}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={highlight ? "bold" : "medium"}
        color={highlight ? "secondary.main" : "text.primary"}
        sx={{ wordBreak: "break-word" }}
      >
        {value !== null && value !== undefined && value !== "" ? value : "-"}
      </Typography>
    </Box>
  );
}

function SolutionCard({ proposition, rank, defaultExpanded }) {
  const vms = proposition.virtual_machine_propositions || [];
  const lb = proposition.load_balancer_proposition;
  const isCluster = Boolean(lb) || vms.length > 1 || vms.some((v) => v.num_of_instances > 1);

  const totals = useMemo(() => {
    return vms.reduce(
      (acc, vm) => {
        const qty = vm.num_of_instances || 1;
        const specs = vm.virtual_machine_specs || {};
        acc.instances += qty;
        acc.vcpu += qty * (specs.vcpu || 0);
        acc.memory_gb += qty * (specs.memory_gb || 0);
        acc.storage_gb += qty * (specs.storage_gb || 0);
        acc.gpu_count += qty * (specs.gpu_count || 0);
        return acc;
      },
      { instances: 0, vcpu: 0, memory_gb: 0, storage_gb: 0, gpu_count: 0 }
    );
  }, [vms]);

  const primaryVmName =
    vms.length === 1
      ? `${vms[0].num_of_instances}x ${vms[0].virtual_machine_specs.instance_name}`
      : `${totals.instances}x VMs (${vms.length} types)`;

  return (
    <Accordion
      defaultExpanded={defaultExpanded}
      disableGutters
      sx={{
        mb: 2,
        bgcolor: "background.paper",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "10px !important",
        overflow: "hidden",
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          px: 2.5,
          py: 1.25,
          background:
            rank === 1
              ? "linear-gradient(135deg, rgba(25, 118, 210, 0.28) 0%, rgba(102, 187, 106, 0.16) 100%)"
              : "rgba(255, 255, 255, 0.03)",
          "& .MuiAccordionSummary-content": {
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            my: 0.75,
          },
        }}
      >
        {/* Left: Provider, Title, Tags */}
        <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
          <ProviderLogo provider={proposition.provider} />

          <Box>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" mb={0.5}>
              <Chip
                label={rank === 1 ? "#1 Cheapest" : `#${rank}`}
                size="small"
                color={rank === 1 ? "secondary" : "default"}
                sx={{ fontWeight: "bold", height: 22 }}
              />
              <Typography variant="subtitle1" fontWeight="bold">
                {primaryVmName}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                icon={<PlaceIcon fontSize="small" />}
                label={`${proposition.provider_region} (${getOptionLabel(
                  CONTINENTS,
                  proposition.continent
                )})`}
                size="small"
                variant="outlined"
              />
              <Chip
                icon={isCluster ? <HubIcon fontSize="small" /> : <ComputerIcon fontSize="small" />}
                label={isCluster ? `Cluster • ${totals.instances} VM(s)` : "Single VM"}
                size="small"
                variant="outlined"
                color={isCluster ? "warning" : "primary"}
              />
              <Chip
                label={`${totals.vcpu} vCPU • ${totals.memory_gb} GB RAM${
                  totals.gpu_count > 0 ? ` • ${totals.gpu_count} GPU` : ""
                }`}
                size="small"
                sx={{ bgcolor: "rgba(255,255,255,0.06)" }}
              />
            </Stack>
          </Box>
        </Box>

        {/* Right: Pricing */}
        <Box textAlign="right" sx={{ mr: 1 }}>
          <Typography variant="h5" fontWeight="bold" color="secondary.main">
            {formatHourlyRate(proposition.total_hourly_rate)}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Est. {formatMonthlyEstimate(proposition.total_hourly_rate)} (730h)
          </Typography>
        </Box>
      </AccordionSummary>

      <AccordionDetails sx={{ p: 2.5, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <Stack spacing={2.5}>
          {/* Virtual Machine Propositions */}
          {vms.map((vm, idx) => {
            const specs = vm.virtual_machine_specs;
            const term = vm.offer_term;
            const isReserved = term.purchase_option === "Reserved";
            const isAzureReservedWindows =
              proposition.provider === "Azure" &&
              specs.operating_system === "Windows" &&
              isReserved;

            return (
              <Card key={`${vm.provider_sku}-${idx}`} variant="outlined">
                <CardContent>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    flexWrap="wrap"
                    gap={1.5}
                    mb={2}
                  >
                    <Box>
                      <Typography
                        variant="subtitle1"
                        fontWeight="bold"
                        color="primary.main"
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <MemoryIcon fontSize="small" />
                        {vm.num_of_instances}x {specs.instance_name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {getOptionLabel(INSTANCE_FAMILIES, specs.instance_family)} •{" "}
                        {specs.operating_system} • {specs.tenancy} Tenancy
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {isReserved ? (
                        <Chip
                          icon={<SavingsIcon fontSize="small" />}
                          label={[
                            "Reserved",
                            term.reserved_term_period
                              ? getOptionLabel(RESERVED_TERM_PERIODS, term.reserved_term_period)
                              : null,
                            term.reserved_upfront_variant
                              ? getOptionLabel(
                                  RESERVED_UPFRONT_VARIANTS,
                                  term.reserved_upfront_variant
                                )
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                          color="secondary"
                          variant="outlined"
                          size="small"
                        />
                      ) : (
                        <Chip
                          icon={<AccessTimeIcon fontSize="small" />}
                          label={getOptionLabel(PURCHASE_OPTIONS, term.purchase_option)}
                          variant="outlined"
                          size="small"
                        />
                      )}
                    </Stack>
                  </Box>

                  {isAzureReservedWindows && (
                    <Alert
                      severity="warning"
                      variant="outlined"
                      icon={<WarningAmberIcon fontSize="small" />}
                      sx={{ mb: 2, py: 0.25 }}
                    >
                      <Typography variant="caption">
                        Azure Reserved Windows rates cover compute resources only; Windows OS
                        licensing is billed separately.
                      </Typography>
                    </Alert>
                  )}

                  <Divider sx={{ mb: 2 }} />

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "repeat(2, 1fr)",
                        sm: "repeat(3, 1fr)",
                        md: "repeat(4, 1fr)",
                      },
                      gap: 2,
                    }}
                  >
                    <SpecItem label="Quantity" value={vm.num_of_instances} />
                    <SpecItem label="vCPU (per VM)" value={`${specs.vcpu} Cores`} />
                    <SpecItem label="Memory (per VM)" value={`${specs.memory_gb} GB`} />
                    <SpecItem
                      label="Local Storage (per VM)"
                      value={specs.storage_gb > 0 ? `${specs.storage_gb} GB` : "None / Remote only"}
                    />
                    <SpecItem
                      label="GPU"
                      value={
                        specs.gpu_count > 0
                          ? `${specs.gpu_count}x (${
                              specs.gpu_memory_gb !== null && specs.gpu_memory_gb !== undefined
                                ? `${specs.gpu_memory_gb} GB VRAM`
                                : proposition.provider === "Azure"
                                ? "VRAM N/A on Azure"
                                : "VRAM N/A"
                            })`
                          : "None"
                      }
                    />
                    <SpecItem label="CPU Model" value={specs.cpu_model} />
                    <SpecItem label="CPU Architecture" value={specs.cpu_arch} />
                    <SpecItem label="CPU Clock Speed" value={specs.cpu_clock_spd} />
                    <SpecItem label="Provider SKU" value={vm.provider_sku} />
                    <SpecItem label="Unit Rate" value={formatHourlyRate(term.hourly_rate)} />
                    <SpecItem
                      label="Subtotal Rate"
                      value={formatHourlyRate(vm.subtotal_hourly_rate)}
                      highlight
                    />
                    <SpecItem
                      label="Est. Monthly (730h)"
                      value={formatMonthlyEstimate(vm.subtotal_hourly_rate)}
                    />
                  </Box>
                </CardContent>
              </Card>
            );
          })}

          {/* Load Balancer Proposition (Cluster Mode) */}
          {lb && (
            <Card variant="outlined">
              <CardContent>
                <Typography
                  variant="subtitle1"
                  fontWeight="bold"
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
                >
                  <RouterIcon color="warning" fontSize="small" />
                  Load Balancer: {lb.load_balancer_name}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
                    gap: 2,
                  }}
                >
                  <SpecItem label="Provider SKU" value={lb.provider_sku} />
                  <SpecItem label="Billing Model" value={lb.offer_term.purchase_option} />
                  <SpecItem
                    label="Base Hourly Rate"
                    value={formatHourlyRate(lb.subtotal_hourly_rate)}
                    highlight
                  />
                  <SpecItem
                    label="Est. Monthly (730h)"
                    value={formatMonthlyEstimate(lb.subtotal_hourly_rate)}
                  />
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Billing Breakdown Table */}
          <Card variant="outlined">
            <CardContent>
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}
              >
                <ReceiptLongIcon color="secondary" fontSize="small" />
                Cost Breakdown
              </Typography>

              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Service / Instance</TableCell>
                      <TableCell>Offer Code</TableCell>
                      <TableCell align="right">Unit Rate</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Subtotal (Hr)</TableCell>
                      <TableCell align="right">Est. Monthly (730h)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {vms.map((vm, idx) => (
                      <TableRow key={`row-${vm.provider_sku}-${idx}`}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {vm.virtual_machine_specs.instance_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {vm.offer_term.purchase_option}
                            {vm.offer_term.reserved_term_period
                              ? ` • ${vm.offer_term.reserved_term_period}`
                              : ""}
                            {vm.offer_term.reserved_upfront_variant
                              ? ` • ${vm.offer_term.reserved_upfront_variant}`
                              : ""}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" fontFamily="monospace">
                            {vm.offer_term.provider_offer_code}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {formatHourlyRate(vm.offer_term.hourly_rate)}
                        </TableCell>
                        <TableCell align="right">{vm.num_of_instances}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: "bold" }}>
                          {formatHourlyRate(vm.subtotal_hourly_rate)}
                        </TableCell>
                        <TableCell align="right">
                          {formatMonthlyEstimate(vm.subtotal_hourly_rate)}
                        </TableCell>
                      </TableRow>
                    ))}

                    {lb && (
                      <TableRow>
                        <TableCell>
                          <Typography variant="body2" fontWeight="bold">
                            {lb.load_balancer_name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Base Load Balancer Rate
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" fontFamily="monospace">
                            {lb.offer_term.provider_offer_code}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {formatHourlyRate(lb.offer_term.hourly_rate)}
                        </TableCell>
                        <TableCell align="right">1</TableCell>
                        <TableCell align="right" sx={{ fontWeight: "bold" }}>
                          {formatHourlyRate(lb.subtotal_hourly_rate)}
                        </TableCell>
                        <TableCell align="right">
                          {formatMonthlyEstimate(lb.subtotal_hourly_rate)}
                        </TableCell>
                      </TableRow>
                    )}

                    <TableRow>
                      <TableCell colSpan={4} align="right" sx={{ borderBottom: "none", pt: 2 }}>
                        <Typography variant="body2" color="text.secondary" fontWeight="bold">
                          TOTAL CONFIGURATION COST
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ borderBottom: "none", pt: 2 }}>
                        <Typography variant="subtitle1" fontWeight="bold" color="secondary.main">
                          {formatHourlyRate(proposition.total_hourly_rate)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right" sx={{ borderBottom: "none", pt: 2 }}>
                        <Typography variant="subtitle2" color="text.secondary">
                          {formatMonthlyEstimate(proposition.total_hourly_rate)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

export default function ResultsView({ data, requestPayload, onBack }) {
  const propositions = useMemo(() => {
    const list = data?.solution_propositions || [];
    return [...list].sort((a, b) => a.total_hourly_rate - b.total_hourly_rate);
  }, [data]);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={2.5}
      >
        <Button startIcon={<ArrowBackIcon />} variant="outlined" onClick={onBack}>
          Modify Search Criteria
        </Button>

        {requestPayload && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              size="small"
              label={requestPayload.cluster_search ? "Mode: Cluster (MILP)" : "Mode: Single VM"}
            />
            <Chip size="small" label={`≥ ${requestPayload.min_vcpu} vCPU`} />
            <Chip size="small" label={`≥ ${requestPayload.min_memory_gb} GB RAM`} />
            {requestPayload.min_storage_gb > 0 && (
              <Chip size="small" label={`≥ ${requestPayload.min_storage_gb} GB Storage`} />
            )}
            {requestPayload.min_gpu_count > 0 && (
              <Chip size="small" label={`≥ ${requestPayload.min_gpu_count} GPU`} />
            )}
            {requestPayload.max_hourly_budget !== null && (
              <Chip
                size="small"
                label={`≤ ${formatHourlyRate(requestPayload.max_hourly_budget)}`}
              />
            )}
          </Stack>
        )}
      </Stack>

      {propositions.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            No Matching Configurations Found
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            No single instance or feasible cluster satisfied all selected constraints. Try raising
            your hourly budget, removing provider/continent filters, or clearing GPU VRAM limits.
          </Typography>
          <Button variant="contained" startIcon={<ArrowBackIcon />} onClick={onBack}>
            Adjust Criteria
          </Button>
        </Paper>
      ) : (
        <>
          <Stack direction="row" alignItems="center" spacing={1} mb={2}>
            <CheckCircleOutlineIcon color="secondary" fontSize="small" />
            <Typography variant="subtitle1" fontWeight="bold">
              {propositions.length}{" "}
              {propositions.length === 1 ? "Optimal Proposition" : "Optimal Propositions"} Found
            </Typography>
          </Stack>

          {propositions.map((prop, index) => (
            <SolutionCard
              key={`${prop.provider}-${prop.provider_region}-${index}`}
              proposition={prop}
              rank={index + 1}
              defaultExpanded={index === 0}
            />
          ))}
        </>
      )}
    </Box>
  );
}