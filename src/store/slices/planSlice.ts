import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { apiUrl } from '@/lib/api';
import type { PlanDetails, SubscriptionCtaConfig } from '@/types';

export const DEFAULT_CTA_CONFIG: SubscriptionCtaConfig = {
  buttonText: 'Get Subscription Token',
  badgeText: 'Instant Key Delivery',
  subText: 'Instant Key Delivery',
  modalDescription: 'Choose your preferred payment method to receive your access token',
  cardButtonText: 'Get Subscription / Renew Now',
  whatsappNumber: '+8801303502443',
  whatsappUrl: 'https://wa.me/8801303502443',
  telegramUsername: 'bbt_support',
  telegramUrl: 'https://t.me/bbt_support',
  bkashNumber: '01303502443',
  paymentInstructions:
    'Send Money to the number above and share your TrxID on WhatsApp or Telegram. Your token will be delivered within 5 minutes.',
  ctaLink: 'https://wa.me/8801303502443',
};

export interface PlanState {
  plans: PlanDetails[];
  ctaConfig: SubscriptionCtaConfig;
  loading: boolean;
  error: string | null;
  selectedPlan: PlanDetails | null;
}

const initialState: PlanState = {
  plans: [],
  ctaConfig: DEFAULT_CTA_CONFIG,
  loading: false,
  error: null,
  selectedPlan: null,
};

export interface FetchPlansResponse {
  plans: PlanDetails[];
  ctaConfig?: Partial<SubscriptionCtaConfig>;
}

/**
 * Async Thunk: Fetch dynamic subscription plans and CTA config from Next.js MongoDB backend
 */
export const fetchSubscriptionPlans = createAsyncThunk<
  FetchPlansResponse,
  void,
  { state: { plan: PlanState }; rejectValue: string }
>(
  'plan/fetchSubscriptionPlans',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(apiUrl('/api/plans'), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        return rejectWithValue(
          errorData?.error || `Server responded with status ${response.status}`
        );
      }

      const data = await response.json();
      let plans: PlanDetails[] = [];
      if (data && Array.isArray(data.plans)) {
        plans = data.plans as PlanDetails[];
      } else if (Array.isArray(data)) {
        plans = data as PlanDetails[];
      }

      const ctaConfig = data?.ctaConfig as Partial<SubscriptionCtaConfig> | undefined;
      return { plans, ctaConfig };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error fetching subscription plans';
      return rejectWithValue(message);
    }
  },
  {
    condition: (_, { getState }) => !getState().plan.loading,
  }
);

export const planSlice = createSlice({
  name: 'plan',
  initialState,
  reducers: {
    setSelectedPlan: (state, action: PayloadAction<PlanDetails | null>) => {
      state.selectedPlan = action.payload;
    },
    setCtaConfig: (state, action: PayloadAction<Partial<SubscriptionCtaConfig>>) => {
      state.ctaConfig = { ...state.ctaConfig, ...action.payload };
    },
    clearPlanError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubscriptionPlans.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchSubscriptionPlans.fulfilled,
        (state, action: PayloadAction<FetchPlansResponse>) => {
          state.loading = false;
          state.plans = action.payload.plans;
          if (action.payload.ctaConfig) {
            state.ctaConfig = {
              ...state.ctaConfig,
              ...action.payload.ctaConfig,
            };
          }
          if (!state.selectedPlan && action.payload.plans.length > 0) {
            state.selectedPlan =
              action.payload.plans.find((p) => p.popular) || action.payload.plans[0];
          }
        }
      )
      .addCase(fetchSubscriptionPlans.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to fetch subscription plans';
      });
  },
});

export const { setSelectedPlan, setCtaConfig, clearPlanError } = planSlice.actions;
export default planSlice.reducer;
