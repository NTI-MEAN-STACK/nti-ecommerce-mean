import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'trunc',
})
export class TruncPipe implements PipeTransform {
  transform(value: string = '', end: number = 80, suffix: string = '...'): string {
    if (!value) return '';
    return value.length > end ? `${value.slice(0, end).trimEnd()}${suffix}` : value;
  }
}
