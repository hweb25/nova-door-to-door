// Configuration des couleurs pour chaque bureau
export const bureauColors = {
  'groupe la': {
    background: '#0B0C2E',
    text: '#FFFFFF',
    name: 'GROUPE LA'
  },
  'lda': {
    background: '#265A7D',
    text: '#FFFFFF', 
    name: 'LDA'
  },
  'leader conception': {
    background: '#F5C518',
    text: '#101010',
    name: 'LEADER VISION'
  },
  'lmm': {
    background: '#C26133',
    text: '#FFFFFF',
    name: 'LMM'
  },
  'mck': {
    background: '#003049',
    text: '#F27235',
    name: 'MCK'
  },
  'nassim': {
    background: '#915F5F',
    text: '#FFFFFF',
    name: 'NASSIM'
  },
  'triumph': {
    background: '#FEC89A',
    text: '#FFFFFF',
    name: 'TRIUMPH'
  },
  'vision horizon': {
    background: '#4A0101',
    text: '#FFD700',
    name: 'VISION HORIZON'
  },
  'lsi': {
    background: '#265A7D',
    text: '#FFFFFF',
    name: 'LSI'
  }
};

export function getBureauColors(bureauNom: string) {
  const normalizedName = bureauNom?.toLowerCase().trim();
  return bureauColors[normalizedName as keyof typeof bureauColors] || {
    background: '#6B7280',
    text: '#FFFFFF',
    name: bureauNom || 'INCONNU'
  };
}

export function getBureauStyle(bureauNom: string) {
  const colors = getBureauColors(bureauNom);
  return {
    backgroundColor: colors.background,
    color: colors.text,
  };
}