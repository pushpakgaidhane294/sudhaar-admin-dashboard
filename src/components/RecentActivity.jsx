import {
  Avatar,
  Card,
  CardContent,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from "@mui/material";

import ReportIcon from "@mui/icons-material/Report";

const getTime = (value) => {
  if (!value) return 0;

  if (typeof value.toDate === "function") {
    return value.toDate().getTime();
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? 0
    : date.getTime();
};

export default function RecentActivity({ reports = [] }) {

  // Sort complaints by Firestore timestamp
  const recent = [...reports]
    .sort((a, b) => {
      return getTime(b.timestamp) - getTime(a.timestamp);
    })
    .slice(0, 6);

  const getStatus = (status) => {
    switch (status) {
      case 0:
        return { label: "Reported", color: "error" };

      case 1:
        return { label: "Validated", color: "warning" };

      case 2:
        return { label: "Working", color: "info" };

      case 3:
        return { label: "Completed", color: "success" };

      default:
        return { label: "Unknown", color: "default" };
    }
  };

  return (
    <Card
      sx={{
        mt: 3,
        borderRadius: 4,
        boxShadow: 3,
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography
          variant="h5"
          fontWeight="bold"
          mb={2}
        >
          🕒 Recent Complaints
        </Typography>

        {recent.length === 0 ? (
          <Typography color="text.secondary">
            No complaints available yet.
          </Typography>
        ) : (
          <List>
            {recent.map((report, index) => {
              const status = getStatus(report.status);

              return (
                <div key={report.id}>
                  <ListItem>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: "#1976d2" }}>
                        <ReportIcon />
                      </Avatar>
                    </ListItemAvatar>

                    <ListItemText
                      primary={report.title || "Untitled Complaint"}
                      secondary={`${report.type || "Other"} • ${
                        report.userName || "Unknown User"
                      }`}
                    />

                    <Chip
                      label={status.label}
                      color={status.color}
                      size="small"
                    />
                  </ListItem>

                  {index !== recent.length - 1 && <Divider />}
                </div>
              );
            })}
          </List>
        )}
      </CardContent>
    </Card>
  );
}
