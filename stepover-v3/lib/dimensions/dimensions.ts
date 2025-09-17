/**
 * The 7 Research-Validated Entropy Dimensions
 * Based on decision science research
 */

export interface DimensionOption {
  label: string;
  value: number;
  description?: string;
}

export interface Dimension {
  id: string;
  name: string;
  question: string;
  research: string;  // Research backing this dimension
  options: DimensionOption[];
  probe: {
    question: string;
    type: 'text' | 'options';
    options?: string[];
    validation?: (input: string) => string;
  };
}

export const dimensions: Dimension[] = [
  {
    id: 'lossFrame',
    name: 'Loss Frame',
    question: "What's at stake?",
    research: 'Kahneman & Tversky - Prospect Theory',
    options: [
      { label: 'Major loss possible', value: 1.0, description: 'High stakes' },
      { label: 'Something important', value: 0.7 },
      { label: 'Minor inconvenience', value: 0.3 },
      { label: 'Potential gain only', value: 0.0, description: 'No downside' }
    ],
    probe: {
      question: 'What specifically would you lose?',
      type: 'text',
      validation: (text: string) => text.length > 10 ? 'real' : 'vague'
    }
  },
  {
    id: 'uncertainty',
    name: 'Uncertainty Level',
    question: 'How predictable is the outcome?',
    research: 'Knight/Taleb - Black Swan Theory',
    options: [
      { label: 'Complete mystery', value: 1.0, description: 'Black swan territory' },
      { label: 'Can imagine scenarios', value: 0.7 },
      { label: 'Probable outcome clear', value: 0.3 },
      { label: 'Know what will happen', value: 0.0, description: 'Certain' }
    ],
    probe: {
      question: 'Name the most likely outcome:',
      type: 'text',
      validation: (text: string) =>
        text.toLowerCase().includes("don't know") ? 'uncertain' : 'clear'
    }
  },
  {
    id: 'timeHorizon',
    name: 'Time Horizon',
    question: 'How long will consequences last?',
    research: 'Real Options Theory',
    options: [
      { label: 'Forever', value: 1.0, description: 'Permanent' },
      { label: 'Years', value: 0.7 },
      { label: 'Months', value: 0.3 },
      { label: 'Days or weeks', value: 0.0, description: 'Temporary' }
    ],
    probe: {
      question: 'When does this stop mattering?',
      type: 'options',
      options: ['Never', 'Decades', 'Years', 'Soon']
    }
  },
  {
    id: 'optionValue',
    name: 'Option Creation/Destruction',
    question: 'How does this affect future choices?',
    research: 'Flexibility & Real Options',
    options: [
      { label: 'Closes many doors', value: 1.0, description: 'Reduces options' },
      { label: 'Closes some doors', value: 0.7 },
      { label: 'Opens some doors', value: 0.3 },
      { label: 'Opens many doors', value: 0.0, description: 'Creates options' }
    ],
    probe: {
      question: 'Name one door that closes or opens:',
      type: 'text'
    }
  },
  {
    id: 'identityFit',
    name: 'Identity Coherence',
    question: 'Does this align with who you are?',
    research: 'March - Identity & Self-Determination Theory',
    options: [
      { label: 'Betrays my values', value: 1.0, description: 'Identity violation' },
      { label: 'Feels uncomfortable', value: 0.7 },
      { label: 'Feels neutral', value: 0.5 },
      { label: 'Deeply authentic', value: 0.0, description: 'Identity aligned' }
    ],
    probe: {
      question: "Complete: 'A person who does this is...'",
      type: 'text',
      validation: (text: string) => {
        const negative = ['weak', 'bad', 'wrong', 'coward', 'failure'];
        return negative.some(word => text.toLowerCase().includes(word))
          ? 'misaligned'
          : 'aligned';
      }
    }
  },
  {
    id: 'socialDimension',
    name: 'Social Consequence',
    question: 'How will others judge this?',
    research: 'Cialdini - Social Influence',
    options: [
      { label: 'Social disaster', value: 1.0, description: 'Reputation risk' },
      { label: 'Some will disapprove', value: 0.7 },
      { label: 'Socially neutral', value: 0.3 },
      { label: 'Social approval', value: 0.0, description: 'Reputation gain' }
    ],
    probe: {
      question: 'Whose opinion secretly matters most?',
      type: 'options',
      options: ['Parent', 'Partner', 'Friends', 'Colleagues', 'Strangers', 'No one']
    }
  },
  {
    id: 'cognitiveLoad',
    name: 'Cognitive Load',
    question: 'How much mental energy is this consuming?',
    research: "Simon's Bounded Rationality",
    options: [
      { label: "Can't think of anything else", value: 1.0, description: 'Obsessive' },
      { label: 'Frequently on my mind', value: 0.7 },
      { label: 'Occasional thoughts', value: 0.3 },
      { label: 'Barely think about it', value: 0.0, description: 'Clear' }
    ],
    probe: {
      question: "Times you've mentally rehearsed this:",
      type: 'options',
      options: ['Countless', 'Daily', 'Few times', 'Once or twice']
    }
  }
];

export function getDimensionById(id: string): Dimension | undefined {
  return dimensions.find(d => d.id === id);
}

export function getDimensionByIndex(index: number): Dimension | undefined {
  return dimensions[index];
}