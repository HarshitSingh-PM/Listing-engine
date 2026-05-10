import { Injectable, inject } from '@angular/core';
import { CarService } from './car.service';

/**
 * Pricing AI service.
 *
 * Local mode: returns the seeded mock suggestion already on the Car (deterministic, no key needed).
 * Production: replace `getSuggestion` body with a call to your backend, which calls the Anthropic
 * Messages API (claude-opus-4-7) using a server-held key. Never expose the key in the browser.
 */
@Injectable({ providedIn: 'root' })
export class PricingAiService {
  private cars = inject(CarService);

  async getSuggestion(carId: string): Promise<{ price: number; rationale: string; direction: 'increase' | 'decrease' | 'hold' } | null> {
    const car = this.cars.cars().find((c) => c.id === carId);
    if (!car) return null;
    await new Promise((r) => setTimeout(r, 350 + Math.random() * 450));
    return {
      price: car.aiSuggestedPriceSar,
      rationale: car.aiRationale,
      direction: car.aiSuggestion
    };
  }
}
