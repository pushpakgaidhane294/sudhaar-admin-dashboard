
import {
  Alert,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";

export default function AIInsights({ reports = [] }) {
  const total = reports.length;

  // Complaint status counts
  // 0 = Reported, 1 = Validated, 2 = Working, 3 = Completed

  const reported = reports.filter(
    (r) => Number(r.status) === 0
  ).length;

  const validated = reports.filter(
    (r) => Number(r.status) === 1
  ).length;

  const working = reports.filter(
    (r) => Number(r.status) === 2
  ).length;

  const completed = reports.filter(
    (r) => Number(r.status) === 3
  ).length;

  // Normalize complaint category names
  const getCategory = (type = "") => {
    const value = String(type).toLowerCase().trim();

    if (value.includes("garbage")) {
      return "Garbage";
    }

    if (
      value.includes("pothole") ||
      value.includes("road")
    ) {
      return "Potholes";
    }

    if (
      value.includes("streetlight") ||
      value.includes("street light") ||
      value.includes("street-light")
    ) {
      return "Street Lights";
    }

    return "Other";
  };

  // Count complaints category-wise
  const categories = {
    Garbage: 0,
    Potholes: 0,
    "Street Lights": 0,
    Other: 0,
  };

  reports.forEach((report) => {
    const category = getCategory(report.type);
    categories[category]++;
  });

  // Find the highest complaint category
  const maxCount = Math.max(...Object.values(categories));

  const highestCategories =
    maxCount > 0
      ? Object.entries(categories)
          .filter(([, count]) => count === maxCount)
          .map(([category]) => category)
      : [];

  const highest =
    highestCategories.length > 0
      ? highestCategories.join(" and ")
      : "No complaints";

  // Calculate completion percentage
  const completion =
    total === 0
      ? 0
      : Math.round((completed / total) * 100);

  // Dynamic recommendation
  const recommendation =
    total === 0
      ? "No complaint data is available for analysis yet."
      : reported > 0
      ? `Focus on reviewing the ${reported} reported complaints and monitor ${highest} issues closely.`
      : working > 0
      ? `Monitor the ${working} complaints currently being worked on and ensure timely completion.`
      : completed === total
      ? "All complaints have been completed. Continue monitoring new reports."
      : `Monitor ${highest} complaints and allocate resources according to the current workload.`;

  return (
    <Card
      sx={{
        borderRadius: 4,
        boxShadow: 3,
        minHeight: 420,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h5"
          fontWeight="bold"
          gutterBottom
        >
          🤖 Complaint Insights
        </Typography>

        <Divider sx={{ mb: 2 }} />

        <Stack spacing={2}>
          <Alert severity="info">
            Highest Complaint Category:
            <b> {highest}</b>
          </Alert>

          <Alert severity="warning">
            Reported / Pending Complaints:
            <b> {reported}</b>
          </Alert>

          <Alert severity="success">
            Completion Rate:
            <b> {completion}%</b>
          </Alert>

          <Typography fontWeight="bold">
            Overall Completion Progress
          </Typography>

          <LinearProgress
            variant="determinate"
            value={completion}
            sx={{
              height: 12,
              borderRadius: 10,
            }}
          />

          <Typography variant="body2">
            Total Complaints: <b>{total}</b>
          </Typography>

          <Typography variant="body2">
            Validated: <b>{validated}</b>
          </Typography>

          <Typography variant="body2">
            Working: <b>{working}</b>
          </Typography>

          <Typography variant="body2">
            Completed: <b>{completed}</b>
          </Typography>

          <Typography variant="body2">
            Other Category: <b>{categories.Other}</b>
          </Typography>

          <Divider />

          <Typography color="text.secondary" fontWeight="bold">
            💡 Recommendation
          </Typography>

          <Typography variant="body2">
            {recommendation}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
