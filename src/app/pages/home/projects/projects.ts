import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Arrow, scrollToSection } from '../../../shared/components/arrow/arrow';
import { Dictionary } from '../../../shared/services/dictionaries';
import { Translation } from '../../../shared/services/translation';

type ProjectBase = {
  id: number;
  title: string;
  tech: string;
  // One landscape image or several portrait screens
  images: readonly string[];
  storeUrl?: string;
};

type FinishedProject = ProjectBase & {
  ongoing: false;
  description: keyof Dictionary['work']['learnedTexts'];
  repoUrl: string;
  demoUrl: string;
};

// Ongoing projects get a slim card, so links are optional
type OngoingProject = ProjectBase & {
  ongoing: true;
  description: keyof Dictionary['work']['descriptions'];
  repoUrl?: string;
  demoUrl?: string;
};

type Project = FinishedProject | OngoingProject;

const projects: readonly Project[] = [
  {
    id: 1,

    ongoing: false,

    title: 'Join',
    description: 'join',
    tech: 'HTML, CSS, JavaScript, Firebase',
    images: ['assets/img/projects/join.png'],
    repoUrl: 'https://github.com/BlissCrimson/join',
    demoUrl: 'https://join.matthias-tausch.com',
  },
  {
    id: 2,

    ongoing: false,

    title: 'El Pollo Loco',
    description: 'pollo',
    tech: 'HTML, CSS, JavaScript, Canvas',
    images: ['assets/img/projects/el_pollo_loco.png'],
    repoUrl: 'https://github.com/BlissCrimson/EL_POLLO_LOCO',
    demoUrl: 'https://elpolloloco.matthias-tausch.com',
  },
  {
    id: 3,
    ongoing: false,
    title: 'What Eat?',
    description: 'whatEat',
    tech: 'Angular, TypeScript, Capacitor, Android',
    images: [
      'assets/img/projects/what_eat_home.png',
      'assets/img/projects/what_eat_dish_list.png',
      'assets/img/projects/what_eat_add_dish.png',
    ],
    repoUrl: 'https://github.com/BlissCrimson/what-eat',
    storeUrl: 'https://play.google.com/store/apps/details?id=de.janusnova.whateat',
    demoUrl: 'https://whateat.matthias-tausch.com',
  },
  {
    id: 4,
    ongoing: true,
    title: 'Brunnen Bau Suite',
    description: 'brunnen',
    tech: 'Angular, TypeScript, SCSS, Playwright, Vitest, Supabase',
    images: [],
    demoUrl: 'https://brunnen.janusnova.com',
  },
];

const finished = projects.filter((project) => !project.ongoing);
const ongoing = projects.filter((project) => project.ongoing);

@Component({
  imports: [Arrow, RouterLink],
  selector: 'app-projects',
  styleUrl: './projects.scss',
  templateUrl: './projects.html',
})
export class Projects {
  protected readonly translation = inject(Translation);
  protected readonly scrollToSection = scrollToSection;

  // Two screens: three finished projects, then any further ones followed by the ongoing ones
  protected readonly panels = [
    { id: 'projects', projects: finished.slice(0, 3), next: 'projects-more' },
    { id: 'projects-more', projects: [...finished.slice(3), ...ongoing], next: 'references' },
  ];

  // Cards that are expanded on mobile; the first one starts open
  protected readonly expanded = signal<ReadonlySet<number>>(new Set([1]));

  protected toggle(id: number): void {
    this.expanded.update((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }
}
