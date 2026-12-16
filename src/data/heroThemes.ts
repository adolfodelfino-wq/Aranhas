interface HeroTheme {
  id: string;
  name: string;
  art: string;
  accent: `#${string}`;
  surface: `#${string}`;
  title: string;
  subtitle: string;
}

const copy = {
  title: 'Consulta em saúde mental',
  subtitle: 'Da avaliação inicial ao plano de cuidado, com escalas e registro clínico no mesmo lugar.',
};

// As quatro artes de cor se sobrepõem à mesma cena responsiva.
export const heroThemes = [
  { ...copy, id: 'mata', name: 'Mata', art: '/assets/hero/mata.svg', accent: '#096A60', surface: '#D9EFE9' },
  { ...copy, id: 'lago', name: 'Lago', art: '/assets/hero/lago.svg', accent: '#195D96', surface: '#DBECFC' },
  { ...copy, id: 'iris', name: 'Íris', art: '/assets/hero/iris.svg', accent: '#67469C', surface: '#EFE6FB' },
  { ...copy, id: 'argila', name: 'Argila', art: '/assets/hero/argila.svg', accent: '#A3422C', surface: '#FDE7D9' },
] as const satisfies readonly HeroTheme[];
