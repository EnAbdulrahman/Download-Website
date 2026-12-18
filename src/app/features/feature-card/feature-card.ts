import { Component, Input } from '@angular/core';

export interface FeatureContent {
  id: string;
  label: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  index: string;
  reverse: boolean;
}

@Component({
  selector: 'app-feature-card',
  templateUrl: './feature-card.html',
})
export class FeatureCard {
  @Input({ required: true }) feature!: FeatureContent;
}
