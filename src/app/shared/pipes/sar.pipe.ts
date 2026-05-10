import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'sar', standalone: true })
export class SarPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value == null) return '—';
    return `SAR ${Math.round(value).toLocaleString('en-US')}`;
  }
}
