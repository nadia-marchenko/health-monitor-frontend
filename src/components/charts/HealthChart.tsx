import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { colors } from '../../config/colors';
import { AnalysisHistory } from '../../types/health';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface HealthChartProps {
  historyData: AnalysisHistory;
  height?: number;
}

export const HealthChart: React.FC<HealthChartProps> = ({
  historyData,
  height = 400,
}) => {
  const sortedHistory = [...historyData.history].sort(
    (a, b) => new Date(a.test_date).getTime() - new Date(b.test_date).getTime()
  );

  const chartData = {
    labels: sortedHistory.map(item => new Date(item.test_date).toLocaleDateString()),
    datasets: [
      {
        label: `${historyData.analysis_type.name} (${historyData.analysis_type.standard_unit})`,
        data: sortedHistory.map(item => item.value),
        borderColor: colors.primary,
        backgroundColor: `${colors.primary}20`,
        tension: 0.1,
        pointBackgroundColor: colors.primary,
        pointBorderColor: colors.white,
        pointBorderWidth: 2,
        pointRadius: 6,
      },
      // Reference range lines
      {
        label: 'Reference Range Min',
        data: Array(sortedHistory.length).fill(historyData.analysis_type.reference_range_min),
        borderColor: colors.warning,
        borderDash: [5, 5],
        pointRadius: 0,
        backgroundColor: 'transparent',
      },
      {
        label: 'Reference Range Max',
        data: Array(sortedHistory.length).fill(historyData.analysis_type.reference_range_max),
        borderColor: colors.warning,
        borderDash: [5, 5],
        pointRadius: 0,
        backgroundColor: 'transparent',
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: colors.typography,
          font: {
            family: 'Inter',
          }
        }
      },
      title: {
        display: true,
        text: `${historyData.analysis_type.name} Trend`,
        color: colors.typography,
        font: {
          family: 'Inter',
          size: 16,
          weight: 600,
        }
      },
      tooltip: {
        backgroundColor: colors.white,
        titleColor: colors.typography,
        bodyColor: colors.typography,
        borderColor: colors.gray[200],
        borderWidth: 1,
        titleFont: {
          family: 'Inter',
        },
        bodyFont: {
          family: 'Inter',
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: historyData.analysis_type.standard_unit,
          color: colors.typography,
          font: {
            family: 'Inter',
          }
        },
        ticks: {
          color: colors.gray[600],
          font: {
            family: 'Inter',
          }
        },
        grid: {
          color: colors.gray[200],
        }
      },
      x: {
        title: {
          display: true,
          text: 'Test Date',
          color: colors.typography,
          font: {
            family: 'Inter',
          }
        },
        ticks: {
          color: colors.gray[600],
          font: {
            family: 'Inter',
          }
        },
        grid: {
          color: colors.gray[200],
        }
      }
    }
  };

  if (sortedHistory.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            No data available for chart
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ height: height }}>
          <Line data={chartData} options={options} />
        </Box>
      </CardContent>
    </Card>
  );
};
