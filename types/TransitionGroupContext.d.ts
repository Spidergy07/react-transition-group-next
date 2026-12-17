// Type definitions for react-transition-group-next.
// Not part of @types/react-transition-group 4.4.12; written for this fork by
// Spidergy07, 2026.

import { Context } from 'react';

export interface TransitionGroupContextValue {
  isMounting: boolean;
}

declare const TransitionGroupContext: Context<TransitionGroupContextValue | null>;

export default TransitionGroupContext;
