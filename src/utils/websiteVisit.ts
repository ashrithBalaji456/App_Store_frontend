import { publicApi } from '../api/publicApi';
import { queryClient } from '../api/queryClient';

export function trackWebsiteVisit(slug: string): void {
  void publicApi
    .recordWebsiteVisit(slug)
    .then(() => {
      void queryClient.invalidateQueries({ queryKey: ['public'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    })
    .catch(() => {
      // Never block external website navigation if analytics call is interrupted.
    });
}
