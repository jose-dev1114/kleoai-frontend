import { parse } from 'tldts';

export function isValidUrl(url: string): boolean {
  const result = parse(url); 
  return !!result.publicSuffix;
}