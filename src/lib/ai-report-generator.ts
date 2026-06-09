// Deterministic, on-device "AI" report generator.
// Polished output for the demo without requiring a network call.

export type ReportType = "Attendance" | "Performance" | "Events" | "Members";
export type ReportPeriod = "Weekly" | "Monthly" | "Quarterly" | "Annual";
export type ExportFormat = "PDF" | "CSV" | "JSON";

export type ReportSection = {
  heading: string;
  content: string;
  metrics?: Record<string, number | string>;
};

export type GeneratedReport = {
  title: string;
  period: ReportPeriod;
  generatedAt: string;
  sections: ReportSection[];
  summary: string;
  recommendations: string[];
};

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

export function generateReport(
  reportType: ReportType,
  period: ReportPeriod,
  data: Record<string, unknown>,
): GeneratedReport {
  const timestamp = new Date().toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const sections: ReportSection[] = [];
  let summary = "";
  let recommendations: string[] = [];

  const attendanceData = data as {
    totalMembers: number;
    avgAttendance: number;
    period: string;
  };

  switch (reportType) {
    case "Attendance":
      sections.push({
        heading: "Overview",
        content: `This report covers attendance patterns for Coro San Agustin during the ${period.toLowerCase()} period.`,
        metrics: {
          "Total Members": attendanceData.totalMembers,
          "Average Attendance": `${attendanceData.avgAttendance}%`,
        },
      });
      summary = `The choir recorded an average attendance rate of ${attendanceData.avgAttendance}% this ${period.toLowerCase()} period.`;
      recommendations = [
        "Consider reaching out to members with lower attendance rates.",
        "Review rehearsal schedules for optimal attendance.",
        "Schedule social events to strengthen member engagement.",
      ];
      break;

    case "Performance":
      sections.push({
        heading: "Performance Metrics",
        content:
          "Key performance indicators for choir rehearsals and services this period.",
        metrics: {
          Attendance: `${attendanceData.avgAttendance}%`,
          "Active Members": attendanceData.totalMembers,
        },
      });
      summary = "Performance metrics have been compiled and analyzed across all events.";
      recommendations = [
        "Continue focusing on ensemble cohesion.",
        "Schedule sectional rehearsals for weaker sections.",
        "Celebrate strong performance milestones with the choir.",
      ];
      break;

    case "Events":
      sections.push({
        heading: "Events Summary",
        content: "Overview of all scheduled events and their outcomes.",
        metrics: {
          Attendance: `${attendanceData.avgAttendance}%`,
        },
      });
      summary = "All scheduled events have been documented and analyzed for success metrics.";
      recommendations = [
        "Evaluate event feedback from members.",
        "Plan upcoming events based on member availability.",
        "Document lessons learned for future events.",
      ];
      break;

    case "Members":
      sections.push({
        heading: "Membership Overview",
        content: "Current roster and membership status.",
        metrics: {
          "Total Members": attendanceData.totalMembers,
          "Avg Attendance": `${attendanceData.avgAttendance}%`,
        },
      });
      summary = "Current membership status has been reviewed and documented.";
      recommendations = [
        "Update member contact information as needed.",
        "Identify new recruitment opportunities.",
        "Plan member appreciation events.",
      ];
      break;
  }

  return {
    title: `${reportType} Report — ${period}`,
    period,
    generatedAt: timestamp,
    sections,
    summary,
    recommendations,
  };
}

export function formatReportForExport(
  report: GeneratedReport,
  format: ExportFormat,
): string {
  switch (format) {
    case "PDF":
      return formatAsPDF(report);
    case "CSV":
      return formatAsCSV(report);
    case "JSON":
      return JSON.stringify(report, null, 2);
    default:
      return "";
  }
}

function formatAsPDF(report: GeneratedReport): string {
  // Simplified PDF text output; in production, use a library like pdfkit or html2pdf
  let content = `${report.title}\n`;
  content += `Generated: ${report.generatedAt}\n\n`;
  content += `SUMMARY\n${report.summary}\n\n`;
  report.sections.forEach((section) => {
    content += `${section.heading}\n${section.content}\n`;
    if (section.metrics) {
      Object.entries(section.metrics).forEach(([key, value]) => {
        content += `${key}: ${value}\n`;
      });
    }
    content += "\n";
  });
  content += `RECOMMENDATIONS\n`;
  report.recommendations.forEach((rec) => {
    content += `• ${rec}\n`;
  });
  return content;
}

function formatAsCSV(report: GeneratedReport): string {
  let csv = `Report,${report.title}\n`;
  csv += `Generated,${report.generatedAt}\n\n`;
  csv += `Section,Content\n`;
  report.sections.forEach((section) => {
    csv += `"${section.heading}","${section.content}"\n`;
    if (section.metrics) {
      Object.entries(section.metrics).forEach(([key, value]) => {
        csv += `"${key}","${value}"\n`;
      });
    }
  });
  return csv;
}
