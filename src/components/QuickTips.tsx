import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import { colors } from '../config/colors';

interface QuickTipsProps {
  analysisName: string;
  withinRange: boolean | null;
}

export const QuickTips: React.FC<QuickTipsProps> = ({
  analysisName,
  withinRange,
}) => {
  const getTipsForAnalysis = (name: string, isOptimal: boolean | null) => {
    const analysisName = name.toLowerCase();

    // General tips for optimal values
    if (isOptimal) {
      return [
        { icon: '🎉', text: 'Great job! Keep maintaining your healthy lifestyle' },
        { icon: '🔄', text: 'Continue regular monitoring and check-ups' },
        { icon: '💪', text: 'Maintain your current diet and exercise routine' },
      ];
    }

    // Specific tips based on analysis type
    if (analysisName.includes('cholesterol') || analysisName.includes('lipid')) {
      return [
        { icon: '🏃', text: 'Regular cardiovascular exercise (30+ min daily)' },
        { icon: '🥑', text: 'Include healthy fats like avocado and olive oil' },
        { icon: '🚫', text: 'Limit saturated and trans fats' },
        { icon: '🐟', text: 'Eat fatty fish rich in omega-3s' },
        { icon: '🌾', text: 'Increase soluble fiber intake' },
      ];
    }

    if (analysisName.includes('glucose') || analysisName.includes('sugar')) {
      return [
        { icon: '🍽️', text: 'Eat smaller, more frequent meals' },
        { icon: '🚫', text: 'Limit refined sugars and processed foods' },
        { icon: '🏃', text: 'Regular physical activity helps control blood sugar' },
        { icon: '🥗', text: 'Focus on whole grains and vegetables' },
        { icon: '💧', text: 'Stay well hydrated throughout the day' },
      ];
    }

    if (analysisName.includes('blood pressure') || analysisName.includes('bp')) {
      return [
        { icon: '🧂', text: 'Reduce sodium intake to less than 2,300mg daily' },
        { icon: '🏃', text: 'Regular aerobic exercise (150+ min weekly)' },
        { icon: '🧘', text: 'Practice stress management techniques' },
        { icon: '🍌', text: 'Increase potassium-rich foods like bananas' },
        { icon: '🚭', text: 'Avoid smoking and limit alcohol' },
      ];
    }

    if (analysisName.includes('hemoglobin') || analysisName.includes('hgb')) {
      return [
        { icon: '🥩', text: 'Include iron-rich foods like lean meats' },
        { icon: '🥬', text: 'Eat dark leafy greens and legumes' },
        { icon: '🍊', text: 'Pair iron foods with vitamin C for absorption' },
        { icon: '☕', text: 'Limit coffee/tea with iron-rich meals' },
        { icon: '💊', text: 'Consider iron supplements if recommended' },
      ];
    }

    if (analysisName.includes('vitamin') || analysisName.includes('vit')) {
      return [
        { icon: '☀️', text: 'Get adequate sunlight for vitamin D' },
        { icon: '🥕', text: 'Eat colorful fruits and vegetables' },
        { icon: '💊', text: 'Consider supplements if deficient' },
        { icon: '🥛', text: 'Include fortified dairy products' },
        { icon: '🐟', text: 'Eat fatty fish for vitamin D' },
      ];
    }

    if (analysisName.includes('protein')) {
      return [
        { icon: '🥩', text: 'Include lean protein in every meal' },
        { icon: '🥚', text: 'Eat eggs, fish, and poultry regularly' },
        { icon: '🥜', text: 'Add nuts and seeds to your diet' },
        { icon: '🥛', text: 'Include dairy products for complete proteins' },
        { icon: '🌱', text: 'Consider plant-based protein sources' },
      ];
    }

    if (analysisName.includes('iron') || analysisName.includes('ferritin')) {
      return [
        { icon: '🥩', text: 'Include red meat and organ meats' },
        { icon: '🥬', text: 'Eat spinach, kale, and other leafy greens' },
        { icon: '🍊', text: 'Pair with vitamin C for better absorption' },
        { icon: '🚫', text: 'Avoid calcium supplements with iron meals' },
        { icon: '💊', text: 'Consider iron supplements if needed' },
      ];
    }

    if (analysisName.includes('thyroid') || analysisName.includes('tsh')) {
      return [
        { icon: '🧂', text: 'Use iodized salt in moderation' },
        { icon: '🐟', text: 'Eat seafood rich in iodine' },
        { icon: '🥛', text: 'Include dairy products for iodine' },
        { icon: '💊', text: 'Take thyroid medication as prescribed' },
        { icon: '🔄', text: 'Regular monitoring of thyroid function' },
      ];
    }

    if (analysisName.includes('kidney') || analysisName.includes('creatinine')) {
      return [
        { icon: '💧', text: 'Stay well hydrated (8+ glasses daily)' },
        { icon: '🧂', text: 'Limit sodium intake' },
        { icon: '🥩', text: 'Moderate protein intake' },
        { icon: '🚫', text: 'Avoid excessive alcohol consumption' },
        { icon: '💊', text: 'Review medications with your doctor' },
      ];
    }

    if (analysisName.includes('liver') || analysisName.includes('alt') || analysisName.includes('ast')) {
      return [
        { icon: '🚫', text: 'Limit alcohol consumption' },
        { icon: '🥗', text: 'Eat a balanced, nutritious diet' },
        { icon: '💊', text: 'Be cautious with medications and supplements' },
        { icon: '🏃', text: 'Maintain a healthy weight' },
        { icon: '🧼', text: 'Practice good hygiene to prevent infections' },
      ];
    }

    // Default tips for any analysis
    return [
      { icon: '🥗', text: 'Maintain a balanced, nutritious diet' },
      { icon: '🏃', text: 'Get regular physical exercise' },
      { icon: '😴', text: 'Ensure adequate sleep (7-9 hours)' },
      { icon: '🧘', text: 'Manage stress through relaxation techniques' },
      { icon: '🔄', text: 'Schedule regular health check-ups' },
    ];
  };

  const tips = getTipsForAnalysis(analysisName, withinRange);

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, color: colors.typography, fontWeight: 600 }}>
        Quick Tips
      </Typography>

      <List sx={{ p: 0 }}>
        {tips.map((tip, index) => (
          <ListItem key={index} sx={{ px: 0, py: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 32 }}>
              <Typography sx={{ fontSize: '1.2rem' }}>
                {tip.icon}
              </Typography>
            </ListItemIcon>
            <ListItemText
              primary={tip.text}
              primaryTypographyProps={{
                variant: 'body2',
                sx: {
                  color: colors.typography,
                  lineHeight: 1.4,
                }
              }}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};
