
import { useEffect, useState } from "react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Typography,
} from "@mui/material";

import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EngineeringIcon from "@mui/icons-material/Engineering";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import VerifiedIcon from "@mui/icons-material/Verified";
import RefreshIcon from "@mui/icons-material/Refresh";

import {
  getReports,
  subscribeToReports,
} from "../services/firestoreService";

export default function Dashboard() {
  const [reports, setReports] = useState([]);

  // Real-time Firestore updates
  useEffect(() => {
    const unsubscribe = subscribeToReports((data) => {
      setReports(data);
    });

    return () => unsubscribe();
  }, []);

  // Manual refresh
  const loadReports = async () => {
    try {
      const data = await getReports();
      setReports(data);
    } catch (error) {
      console.error("Error loading complaints:", error);
    }
  };

  // Firestore timestamp conversion
  const getTimestamp = (value) => {
    if (!value) return 0;

    if (typeof value.toDate === "function") {
      return value.toDate().getTime();
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? 0
      : date.getTime();
  };

  // Latest complaints first
  const recentReports = [...reports]
    .sort(
      (a, b) =>
        getTimestamp(b.timestamp) - getTimestamp(a.timestamp)
    )
    .slice(0, 5);

  // Status mapping
  // 0 = Reported
  // 1 = Validated
  // 2 = Working
  // 3 = Completed

  const total = reports.length;

  const pending = reports.filter(
    (r) => Number(r.status) === 0
  ).length;

  const validated = reports.filter(
    (r) => Number(r.status) === 1
  ).length;

  const inProgress = reports.filter(
    (r) => Number(r.status) === 2
  ).length;

  const completed = reports.filter(
    (r) => Number(r.status) === 3
  ).length;

  // Category normalization
  const getCategory = (type = "") => {
    const value = String(type).toLowerCase().trim();

    if (value.includes("garbage")) return "Garbage";

    if (
      value.includes("pothole") ||
      value.includes("road")
    ) {
      return "Pothole";
    }

    if (
      value.includes("streetlight") ||
      value.includes("street light") ||
      value.includes("street-light")
    ) {
      return "Streetlight";
    }

    return "Other";
  };

  const potholes = reports.filter(
    (r) => getCategory(r.type) === "Pothole"
  ).length;

  const garbage = reports.filter(
    (r) => getCategory(r.type) === "Garbage"
  ).length;

  const streetlights = reports.filter(
    (r) => getCategory(r.type) === "Streetlight"
  ).length;

  const completion =
    total === 0
      ? 0
      : Math.round((completed / total) * 100);

  // Chart data
  const statusData = [
    { name: "Reported", value: pending },
    { name: "Validated", value: validated },
    { name: "Working", value: inProgress },
    { name: "Completed", value: completed },
  ];

  // Status chips
  const statusChip = (status) => {
    switch (Number(status)) {
      case 0:
        return <Chip label="Reported" color="warning" size="small" />;

      case 1:
        return <Chip label="Validated" color="secondary" size="small" />;

      case 2:
        return <Chip label="Working" color="primary" size="small" />;

      case 3:
        return <Chip label="Completed" color="success" size="small" />;

      default:
        return <Chip label="Unknown" size="small" />;
    }
  };

  // Common card styling
  const panelCard = {
    height: "100%",
    borderRadius: 4,
    border: "1px solid #b6d4fe",
    backgroundColor: "#ffffff",
    boxShadow: "0 6px 18px rgba(37, 99, 235, 0.12)",
  };

  // Summary card
  const summaryCards = [
    {
      title: "Total Complaints",
      value: total,
      icon: <AssignmentIcon color="primary" sx={{ fontSize: 40 }} />,
    },
    {
      title: "Reported",
      value: pending,
      icon: <PendingActionsIcon color="warning" sx={{ fontSize: 40 }} />,
    },
    {
      title: "Validated",
      value: validated,
      icon: <VerifiedIcon color="secondary" sx={{ fontSize: 40 }} />,
    },
    {
      title: "Working",
      value: inProgress,
      icon: <EngineeringIcon color="info" sx={{ fontSize: 40 }} />,
    },
    {
      title: "Completed",
      value: completed,
      icon: <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />,
    },
  ];

  return (
    <Box
      sx={{
        px: { xs: 2, md: 4 },
        py: 4,
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        overflowX: "hidden",
        background: "linear-gradient(to bottom right, #cfe8ff, #eaf4ff)",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          flexWrap: "wrap",
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Dashboard
          </Typography>

          <Typography color="text.secondary">
            Municipal Complaint Management
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={loadReports}
        >
          Refresh
        </Button>
      </Box>

      {/* Summary Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(5, minmax(0, 1fr))",
          },
          gap: 3,
          alignItems: "stretch",
        }}
      >
        {summaryCards.map((card) => (
          <Card key={card.title} sx={panelCard}>
            <CardContent
              sx={{
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 1,
              }}
            >
              {card.icon}

              <Typography variant="h4" fontWeight="bold">
                {card.value}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontWeight: 500 }}
              >
                {card.title}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Completion Progress */}
      <Card
        sx={{
          ...panelCard,
          mt: 4,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ color: "#0f172a" }}
          >
            Completion Progress
          </Typography>

          <LinearProgress
            variant="determinate"
            value={completion}
            sx={{
              height: 14,
              borderRadius: 8,
              backgroundColor: "#e2e8f0",
              "& .MuiLinearProgress-bar": {
                backgroundColor: "#0f4c81",
              },
            }}
          />

          <Typography
            mt={1}
            fontWeight="bold"
            color="text.secondary"
          >
            {completion}% Completed
          </Typography>
        </CardContent>
      </Card>

      {/* Category Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            md: "repeat(3, minmax(0, 1fr))",
          },
          gap: 3,
          mt: 4,
        }}
      >
        {[
          { title: "🕳 Potholes", value: potholes },
          { title: "🗑 Garbage", value: garbage },
          { title: "💡 Street Lights", value: streetlights },
        ].map((item) => (
          <Card key={item.title} sx={panelCard}>
            <CardContent sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ color: "#0f172a" }}
              >
                {item.title}
              </Typography>

              <Typography
                variant="h3"
                sx={{ color: "#0f4c81", mt: 1 }}
              >
                {item.value}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Complaint Status Chart */}
      <Card
        sx={{
          ...panelCard,
          mt: 4,
          p: { xs: 1, sm: 3 },
        }}
      >
        <Typography
          variant="h6"
          align="center"
          mb={3}
          fontWeight={600}
        >
          Complaint Status Overview
        </Typography>

        <Box sx={{ width: "100%", height: 380 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={statusData}
              margin={{
                top: 20,
                right: 20,
                left: 0,
                bottom: 20,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#dbeafe"
              />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
              />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="value"
                barSize={65}
                radius={[8, 8, 0, 0]}
              >
                <Cell fill="#f59e0b" />
                <Cell fill="#8b5cf6" />
                <Cell fill="#1976d2" />
                <Cell fill="#2e7d32" />

                <LabelList
                  dataKey="value"
                  position="top"
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Card>

      {/* Recent Complaints */}
      <Card
        sx={{
          ...panelCard,
          mt: 4,
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography
            variant="h6"
            mb={2}
            sx={{ color: "#0f172a" }}
          >
            Recent Complaints
          </Typography>

          <Box sx={{ width: "100%", overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                minWidth: "600px",
                borderCollapse: "collapse",
                textAlign: "left",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#eff6ff" }}>
                  {["Title", "User", "Type", "Status"].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "14px",
                        color: "#0f172a",
                        borderBottom: "1px solid #dbeafe",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {recentReports.length > 0 ? (
                  recentReports.map((report) => (
                    <tr key={report.id}>
                      <td style={{ padding: "14px", borderBottom: "1px solid #e2e8f0" }}>
                        {report.title || "Untitled Complaint"}
                      </td>

                      <td style={{ padding: "14px", borderBottom: "1px solid #e2e8f0" }}>
                        {report.userName || "Unknown User"}
                      </td>

                      <td style={{ padding: "14px", borderBottom: "1px solid #e2e8f0" }}>
                        {report.type || "Other"}
                      </td>

                      <td style={{ padding: "14px", borderBottom: "1px solid #e2e8f0" }}>
                        {statusChip(report.status)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      style={{
                        padding: "24px",
                        textAlign: "center",
                        color: "#64748b",
                      }}
                    >
                      No complaints available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
