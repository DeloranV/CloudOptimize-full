import React, { useState } from "react";
import {
  Alert,
  AlertTitle,
  AppBar,
  Box,
  Chip,
  Container,
  LinearProgress,
  Paper,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import CloudOutlinedIcon from "@mui/icons-material/CloudOutlined";
import { useMutation } from "@tanstack/react-query";

import OptimizationForm from "./components/OptimizationForm";
import ResultsView from "./components/ResultsView";
import { postOptimize } from "./api";
import {
  DEFAULT_FORM_VALUES,
  buildOptimizationPayload,
} from "./validation/inputValidator";

export default function App() {
  const [savedFormValues, setSavedFormValues] = useState(DEFAULT_FORM_VALUES);
  const [lastPayload, setLastPayload] = useState(null);
  const [view, setView] = useState("form"); // "form" | "results"

  const optimizeMutation = useMutation({
    mutationFn: postOptimize,
    onSuccess: () => {
      setView("results");
    },
  });

  const handleFormSubmit = (formData) => {
    setSavedFormValues(formData);
    const payload = buildOptimizationPayload(formData);
    setLastPayload(payload);
    optimizeMutation.mutate(payload);
  };

  const handleBackToForm = () => {
    setView("form");
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", pb: 8 }}>
      <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: "space-between", py: 0.75 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <CloudOutlinedIcon color="primary" fontSize="large" />
              <Box>
                <Typography variant="h6" fontWeight="bold" lineHeight={1.1}>
                  CloudOptimize
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  AWS &amp; Azure Virtual Machine Cost Optimizer
                </Typography>
              </Box>
            </Stack>

            <Chip label="Single VM & MILP Cluster" size="small" variant="outlined" color="primary" />
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {optimizeMutation.isPending && (
          <Paper sx={{ p: 4, mb: 3, textAlign: "center" }}>
            <Typography variant="h6" gutterBottom>
              {lastPayload?.cluster_search
                ? "Solving MILP Cluster Optimization..."
                : "Searching Cloud Catalog..."}
            </Typography>
            <Box sx={{ maxWidth: 480, mx: "auto", mt: 2 }}>
              <LinearProgress sx={{ height: 8, borderRadius: 4 }} />
            </Box>
          </Paper>
        )}

        {optimizeMutation.isError && view === "form" && (
          <Alert severity="error" sx={{ mb: 3 }}>
            <AlertTitle>
              {optimizeMutation.error?.status === 429
                ? "Rate Limit Exceeded"
                : optimizeMutation.error?.status === 422
                ? "Validation Error"
                : "Optimization Failed"}
            </AlertTitle>
            {optimizeMutation.error?.message}
            {optimizeMutation.error?.validationErrors?.length > 0 && (
              <Box component="ul" sx={{ mt: 1, mb: 0, pl: 2.5 }}>
                {optimizeMutation.error.validationErrors.map((msg, idx) => (
                  <li key={idx}>
                    <Typography variant="caption">{msg}</Typography>
                  </li>
                ))}
              </Box>
            )}
          </Alert>
        )}

        {view === "form" && !optimizeMutation.isPending && (
          <OptimizationForm
            initialValues={savedFormValues}
            onSubmit={handleFormSubmit}
            isSubmitting={optimizeMutation.isPending}
          />
        )}

        {view === "results" && optimizeMutation.data && (
          <ResultsView
            data={optimizeMutation.data}
            requestPayload={lastPayload}
            onBack={handleBackToForm}
          />
        )}
      </Container>
    </Box>
  );
}