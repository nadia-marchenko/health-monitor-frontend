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
  Filler,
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
  Legend,
  Filler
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
    labels: sortedHistory.map(item => item.test_date),
    datasets: [
      {
        label: `${historyData.analysis_type.name} (${historyData.analysis_type.standard_unit})`,
        data: sortedHistory.map(item => item.value),
        borderColor: colors.primary,
        backgroundColor: `${colors.primary}15`,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: colors.primary,
        pointBorderColor: colors.white,
        pointBorderWidth: 3,
        pointRadius: 8,
        pointHoverRadius: 10,
        pointHoverBackgroundColor: colors.primary,
        pointHoverBorderColor: colors.white,
        pointHoverBorderWidth: 3,
        borderWidth: 3,
      },
      // Reference range lines - more subtle styling
      {
        label: 'Reference Range Min',
        data: Array(sortedHistory.length).fill(historyData.analysis_type.reference_range_min),
        borderColor: colors.warning,
        borderDash: [8, 4],
        pointRadius: 0,
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointHoverRadius: 0,
      },
      {
        label: 'Reference Range Max',
        data: Array(sortedHistory.length).fill(historyData.analysis_type.reference_range_max),
        borderColor: colors.warning,
        borderDash: [8, 4],
        pointRadius: 0,
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointHoverRadius: 0,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
    plugins: {
      legend: {
        display: false, // Remove the legend completely
      },
      title: {
        display: false, // Remove the title as it's redundant
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: colors.typography,
        bodyColor: colors.typography,
        borderColor: colors.gray[200],
        borderWidth: 1,
        borderRadius: 12,
        padding: 12,
        titleFont: {
          family: 'Inter',
          size: 14,
          weight: 600,
        },
        bodyFont: {
          family: 'Inter',
          size: 13,
        },
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        displayColors: false,
        callbacks: {
          title: function (context: any) {
            if (context && context.length > 0 && context[0].label) {
              try {
                const date = new Date(context[0].label);
                if (!isNaN(date.getTime())) {
                  return date.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  });
                }
              } catch (error) {
                console.warn('Date parsing error:', error);
              }
            }
            return context && context.length > 0 ? context[0].label : '';
          },
          label: function (context: any) {
            if (!context || context.parsed === undefined) {
              return '';
            }

            const dataset = context.dataset;
            const value = context.parsed.y;
            const unit = historyData.analysis_type.standard_unit;

            if (dataset.label && dataset.label.includes('Reference Range')) {
              return `${dataset.label}: ${value} ${unit}`;
            }
            return `${historyData.analysis_type.name}: ${value} ${unit}`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: historyData.analysis_type.standard_unit,
          color: colors.gray[600],
          font: {
            family: 'Inter',
            size: 12,
            weight: 500,
          }
        },
        ticks: {
          color: colors.gray[500],
          font: {
            family: 'Inter',
            size: 11,
          },
          padding: 8,
        },
        grid: {
          color: colors.gray[100],
          drawBorder: false,
        },
        border: {
          display: false,
        }
      },
      x: {
        title: {
          display: false,
        },
        ticks: {
          color: colors.gray[500],
          font: {
            family: 'Inter',
            size: 11,
          },
          padding: 8,
          maxRotation: 45,
          minRotation: 0,
          callback: function (value: any, index: number) {
            const date = new Date(sortedHistory[index]?.test_date);
            if (!isNaN(date.getTime())) {
              return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
              });
            }
            return '';
          }
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        }
      }
    },
    elements: {
      point: {
        hoverBackgroundColor: colors.primary,
        hoverBorderColor: colors.white,
        hoverBorderWidth: 3,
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
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        border: 'none',
        overflow: 'hidden',
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ height: height, position: 'relative' }}>
          <Line data={chartData} options={options} />
        </Box>
      </CardContent>
    </Card>
  );
};
