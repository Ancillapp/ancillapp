import { ComplexAttributeConverter } from 'lit';
import { formatDateToISODay, toLocalTimeZone } from './utils';

export const dateConverter: ComplexAttributeConverter<Date | null> = {
  fromAttribute: (value) => (value ? toLocalTimeZone(new Date(value)) : null),
  toAttribute: (value) => (value ? formatDateToISODay(value) : null),
};

export const requiredDateConverter: ComplexAttributeConverter<Date> = {
  fromAttribute: (value) =>
    value ? toLocalTimeZone(new Date(value)) : new Date(),
  toAttribute: (value) => formatDateToISODay(value),
};
