import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PhonePreview } from '../../components/phone-preview/phone-preview';
import { FeatureCard, FeatureContent } from '../../features/feature-card/feature-card';
import { SiteFooter } from '../../layout/site-footer/site-footer';
import { SiteHeader } from '../../layout/site-header/site-header';

@Component({
  imports: [FeatureCard, PhonePreview, RouterLink, SiteFooter, SiteHeader],
  selector: 'app-download-page',
  styleUrl: './download-page.css',
  templateUrl: './download-page.html',
})
export class DownloadPage implements AfterViewInit, OnDestroy {
  @ViewChildren('featureRow', { read: ElementRef })
  private featureRows!: QueryList<ElementRef<HTMLElement>>;

  private readonly featureObserver =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(
          (entries, observer) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
        );

  protected readonly appRepository = 'https://github.com/Eng-FaresTahseen/Forma';
  protected readonly backendRepository = 'https://github.com/Eng-FaresTahseen/Forma_Backend';
  protected readonly features: FeatureContent[] = [
    {
      id: 'nutrition',
      label: 'NUTRITION',
      title: 'Make meal tracking feel easy.',
      description:
        'Add a meal in a few taps, or let AI estimate its nutrition. Keep calories and macros together without slowing down your day.',
      image: '/feature-nutrition.jpeg',
      imageAlt: "Forma's add-food screen with an AI meal estimate and nutrition fields",
      index: '01',
      reverse: false,
    },
    {
      id: 'workouts',
      label: 'WORKOUTS',
      title: 'A plan for your next session.',
      description:
        'Follow a weekly workout plan, see what’s coming up, and open the day’s session when you’re ready to train.',
      image: '/feature-workouts.jpeg',
      imageAlt: "Forma's workout screen with a weekly plan and an upper-body workout",
      index: '02',
      reverse: true,
    },
    {
      id: 'coach',
      label: 'SHAFEQ, YOUR AI COACH',
      title: 'Get guidance when you need it.',
      description:
        'Ask Shafeq about workouts, meals, or your goals and get helpful guidance right inside the app.',
      image: '/feature-coach.jpeg',
      imageAlt: "Forma's Shafeq fitness coach chat with suggested prompts",
      index: '03',
      reverse: false,
    },
    {
      id: 'progress',
      label: 'PROGRESS',
      title: 'Notice the progress you’re making.',
      description:
        'Check in on your weight, workouts, nutrition, and water. Clear insights help you spot patterns over time.',
      image: '/feature-progress.jpeg',
      imageAlt: "Forma's progress screen with coach insights and body-weight tracking",
      index: '04',
      reverse: true,
    },
    {
      id: 'more',
      label: 'ALL IN ONE PLACE',
      title: 'Your fitness essentials, together.',
      description:
        'Find your profile, nutrition, community challenges, plans, and help in one simple place.',
      image: '/feature-more.jpeg',
      imageAlt: "Forma's More screen with profile, nutrition, gym crew, plans, and help",
      index: '05',
      reverse: false,
    },
  ];

  ngAfterViewInit(): void {
    for (const row of this.featureRows) {
      if (this.featureObserver) {
        this.featureObserver.observe(row.nativeElement);
      } else {
        row.nativeElement.classList.add('is-visible');
      }
    }
  }

  ngOnDestroy(): void {
    this.featureObserver?.disconnect();
  }
}
